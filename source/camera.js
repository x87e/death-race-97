function resize(){
 let scale=Math.min(tier>=2?Math.min(window.devicePixelRatio||1,2):1,[700,1366,2048,3840][tier]*quality/Math.max(innerWidth,innerHeight));
 W=canvas.width=Math.round(innerWidth*scale);H=canvas.height=Math.round(innerHeight*scale);sky=null;$('hd').width=W;$('hd').height=H
}
window.onresize=resize;resize();
function noise(){let a=document.createElement('canvas');a.width=a.height=180;let c=a.getContext('2d'),d=c.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}c.putImageData(d,0,0);$('grain').style.backgroundImage='url('+a.toDataURL()+')'}
noise();

// =============================================================================
// Race cameras beyond the chase and bonnet views (renderRace in hud.js picks one).
// Both are fully playable: steering always stays relative to the car.
// =============================================================================
let cameraClock=null;   // Last frame time, for smoothing that doesn't depend on tick rate.
function cameraStep(){const t=time,dt=cameraClock===null?0:clamp(t-cameraClock,0,.1);cameraClock=t;return dt}

// ---- Top-down: an angled, high view that swings round behind the car's heading
// and pulls back as speed rises, looking a little ahead of the car.
const TOP_DOWN={
 height:16,          // Camera height above the car at rest (m).
 back:12.5,          // Horizontal distance behind the look point at rest (m).
 zoomPerMs:.012,     // Extra height and distance per m/s of speed (fraction).
 lead:.2,            // Look this many seconds ahead of the car...
 leadMax:7,          // ...but never more than this many metres.
 turnRate:2.4,       // How quickly the view swings round to the heading (per second).
 centre:.6           // Screen row (fraction of height) the look point sits on (lower = more road ahead).
};
let topDownYaw=null;
function topDownCamera(f){
 const dt=cameraStep();
 if(topDownYaw===null||Math.abs(angle(me.a-topDownYaw))>2.6)topDownYaw=me.a;
 topDownYaw+=angle(me.a-topDownYaw)*Math.min(1,dt*TOP_DOWN.turnRate);
 const speed=Math.abs(me.v||0),zoom=1+speed*TOP_DOWN.zoomPerMs,ahead=clamp((me.v||0)*TOP_DOWN.lead,-3,TOP_DOWN.leadMax);
 const look={x:me.x+sin(me.a)*ahead,z:me.z+cos(me.a)*ahead},y=(me.y||0)*.5+TOP_DOWN.height*zoom,back=TOP_DOWN.back*zoom;
 const pitch=Math.atan2(y-(me.y||0)*.5,back);
 camera(look.x-sin(topDownYaw)*back,y,look.z-cos(topDownYaw)*back,topDownYaw,f*.86,H*TOP_DOWN.centre,pitch)
}

// ---- Cinematic: a low, swinging chase camera that lags into corners, with short
// cuts to set-piece shots when something happens: a jump, a heavy hit, a kill.
const CINEMA={
 back:8.4,height:1.85,     // Low chase position (m).
 swing:.3,swingRate:.21,   // Slow side-to-side drift of the chase angle (rad, rad/s).
 lagRate:2.6,              // How quickly the chase angle follows the car (per second).
 lens:1.12,                // Slightly longer lens than the normal chase.
 cooldown:4,               // Shortest gap between two cuts (s).
 heavyHit:.06              // Share of hull lost in one frame that counts as a heavy hit.
};
let cine={shot:'chase',until:0,yaw:null,start:0,anchor:null,lastCut:-99,kills:0,air:false,hp:0};
function cinematicCut(shot,length){
 if(time-cine.lastCut<CINEMA.cooldown)return;
 cine.shot=shot;cine.until=time+length;cine.start=time;cine.lastCut=time;
 const side=Math.random()<.5?-1:1;
 // Fixed trackside spot ahead and to one side: the car flies past it.
 if(shot==='trackside')cine.anchor={...offset(me,side*6.5,16),y:(me.y||0)+1.1};
 cine.side=side
}
// Point the camera at the car from (x, y, z).
function lookAtCar(x,y,z,f){
 const dx=me.x-x,dz=me.z-z,flat=Math.hypot(dx,dz)||1;
 camera(x,y,z,Math.atan2(dx,dz),f,H*.5,Math.atan2(y-((me.y||0)+.9),flat))
}
function cinematicCamera(f){
 const dt=cameraStep();
 // Events that earn a cut.
 if(me.air&&!cine.air&&(me.vy||0)>6)cinematicCut('trackside',1.9);
 if(stats.kills>cine.kills)cinematicCut('orbit',2.3);
 if(cine.hp&&me.hp<cine.hp-me.max*CINEMA.heavyHit)cinematicCut('crane',1.5);
 cine.air=me.air;cine.kills=stats.kills;cine.hp=me.hp;
 if(cine.shot!=='chase'&&(time>cine.until||!me.hp)){cine.shot='chase';cine.yaw=me.a}
 if(cine.shot==='trackside'){
  const a=cine.anchor;
  if(dist(a,me)>40){cine.shot='chase';cine.yaw=me.a}
  else return lookAtCar(a.x,a.y,a.z,f*1.05)
 }
 if(cine.shot==='orbit'){
  const t=time-cine.start,a=me.a+cine.side*(1.2+t*.9);
  return lookAtCar(me.x+sin(a)*7,(me.y||0)+2.3,me.z+cos(a)*7,f)
 }
 if(cine.shot==='crane'){
  const t=(time-cine.start)/1.5;
  return lookAtCar(me.x-sin(me.a)*(6+3*t),(me.y||0)+8+4*t,me.z-cos(me.a)*(6+3*t),f*.95)
 }
 // The low swinging chase.
 if(cine.yaw===null||Math.abs(angle(me.a-cine.yaw))>2.6)cine.yaw=me.a;
 cine.yaw+=angle(me.a-cine.yaw)*Math.min(1,dt*CINEMA.lagRate);
 const yaw=cine.yaw+CINEMA.swing*sin(time*CINEMA.swingRate),back=CINEMA.back+Math.max(0,me.v||0)*.03;
 const y=(me.y||0)+CINEMA.height+(me.heave||0)*.3;
 camera(me.x-sin(yaw)*back,y,me.z-cos(yaw)*back,yaw+.12*sin(time*CINEMA.swingRate+1),f*CINEMA.lens,H*.47,.06)
}
