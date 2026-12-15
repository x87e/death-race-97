// Shared world-space geometry keeps Canvas and WebGL effects in sync.
function sceneEquipment(rod,quad){
 const pointAt=(o,x,y,z)=>{
  if(o.flip){let a=o.flip;[y,z]=[1+(y-1)*cos(a)-z*sin(a),(y-1)*sin(a)+z*cos(a)]}
  const p=offset(o,x,z);return [p.x,(o.y||0)+y,p.z]
 };
 const metal='#726960',dark='#24272b',stripe='#ffb442';
 const t=clock;
 for(let o of cars){
  if(!o.hp||dist(o,cam)>86)continue;
  const P=(x,y,z)=>pointAt(o,x,y,z);
  if(o.boosting){
   let tail=drivers[o.id][2]==='sport'?-2.78:-2.62;
   if(o.id===SIREN)tail=SHARK_BAIT.exhaust.tip; // Shark Bait's flames come from its side pipes.
   for(let s of [-1,1]){
    const len=2.05+.34*sin(38*t+s)+.22*cos(t*57);
    let x=s*(o.id===SIREN?SHARK_BAIT.exhaust.x:.85),y=o.id===SIREN?SHARK_BAIT.exhaust.y:drivers[o.id][2]==='truck'?.53:.34;
    rod(P(x,y,tail+.08),P(x,y,tail-.47),.124,'#d6fbff',.205,true);
    rod(P(x,y,tail-.38),P(x+.05*s,y+.18,tail-len),.221,'#ff5b12',.012,true);
    rod(P(x,y+.113,tail-.42),P(x+.04*s,y+.21,tail-len*.83),.146,'#ffdf62',.018,true);
    for(let j=0;j<3;j++){
     let u=(t*4+j*.33)%1;
     rod(P(x+sin(31*t+j)*.19,y+.14+u*.16,tail-u*len),P(x,y+.16+u*.25,tail-u*len-.34),.041,'#ff8e29',.004,true)
    }
   }
  }
  if(o.jet){
   // Water cannon: a nozzle, five braided streams that droop with distance, loose
   // droplets around them and a splash fan where the jet lands or hits a wall.
   const y=mountHeight(o)+.47,L=o.jetLength;
   rod(P(0,y,.45),P(0,y,.85),.11,metal,.08);
   rod(P(0,y,.85),P(0,y,.95),.13,dark,.13);
   for(let k=-2;k<=2;k++){
    let a=P(0,y,.95);
    for(let j=1;j<=6;j++){
     const u=j/6,b=P(k*u*.9+u*sin(k+t*37)*.32,y-.76*u*u+.17*u*sin(t*41+j),.95+u*(L-.95));
     rod(a,b,.05+u*.07,k===0?'#e4f7ff':k%2?'#5fb8ef':'#a9e2ff',.08+u*.07,true);a=b
    }
   }
   for(let j=0;j<16;j++){
    const u=((t*2.6+j*.137)%1),side=sin(j*2.3)*(.3+u*1.1),lift=cos(j*1.7)*.25*u;
    const q=P(side,y-.76*u*u+lift,.95+u*(L-.95));
    rod(q,[q[0],q[1]-.12,q[2]],.035,'#c8eeff',.02,true)
   }
   const end=P(0,y-.76,L);
   for(let j=0;j<10;j++){
    const a=j*TAU/10+t*3,h=.35+.3*sin(t*19+j);
    rod(end,[end[0]+sin(a)*.8,end[1]+h,end[2]+cos(a)*.8],.05,'#bfe9ff',.015,true)
   }
  }
  if(o.emp){
   for(let j=0;j<7;j++)rod(P(sin(j*4+t*36),1+j*.12,cos(j*4)),P(cos(t*51+j),1.4+j*.12,sin(j*3)),.024,'#73faff',.009,true)
  }
  if(o.tether){
   const from=o.tether.from,a=pointAt(from,0,mountHeight(from)+.32,1),b=P(0,1,-1.75);
   const link=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u)-.36*sin(u*PI),mix(a[2],b[2],u)];
   let count=clamp(Math.ceil(dist(o,from)*2.8),5,82);
   for(let j=0;j<count;j++)rod(link(j/count),link((j+1)/count),j%2?.082:.053,j%2?'#bdac91':'#393939')
  }
  for(let [i,j] of o.junk.entries()){
   const u=Math.min(1,j.age/.34),s=i%2?1:-1;
   let p=P(s*1.12,.85+.44*(i%3),-1.82+.52*i);
   let a=[mix(j.x,p[0],u),p[1]+sin(PI*u),mix(j.z,p[2],u)];
   let b=[a[0]+s*.25,a[1]+.34,a[2]+(j.kind==='barricade'?1.47:.34)];
   rod(a,b,j.kind==='scrap'?.16:.29,j.kind==='cone'?stripe:i%2?'#93492c':metal,j.kind==='cone'?.018:.151)
  }
  if(o.flat)rod(P(o.flat*1.1,.075,-1.63),P(o.flat*1.12,.075,-2.68),.06,'#ffa244',.008,true);
  if(o.drone){
   let y=3.42+.14*sin(t*7),p=P(0,y,-1.38);
   rod(P(0,y,-1.8),P(0,y,-1),.266,metal);
   for(let s of [-1,1]){
    const x=s*.78,a=cos(48*t+s)*.39,b=sin(48*t+s)*.39;
    rod(p,P(x,y+.1,-1.38),.064,dark);
    rod(P(x-a,y+.16,-1.38-b),P(x+a,y+.16,-1.38+b),.049,'#8bf9da',.049,true)
   }
   if(o.beam)rod(p,[o.beam.x,.82,o.beam.z],.039,'#61ffca',.156,true)
  }
  if(o.hop&&o.air)for(let s of [-1,1])for(let z of [-1.48,1.48])
   rod(P(s*.9,.53,z),P(s*.9,-.53*Math.min(1,o.y),z),.118,stripe,.071)
 }
 if(wagon?.fire>0&&wagon.target){
  let w=wagon,t=w.target;
  rod([w.x,w.y-.5,w.z],[t.x,1+t.y,t.z],.077,w.color,.035,true)
 }
 if(sites.length)for(let s of sites){
  if(dist(s,cam)>55)continue;
  if(s.kind==='acid')for(let j=0;j<14;j++){
   let x=sin(j*7)*5,z=cos(j*11)*4,h=(Math.max(0,clock)*2.3+j*.39)%1;
   rod(pointAt(s,x,.19+h*.4,z),pointAt(s,x,.23+h*.4,z),.09*(1-h),'#bbff26',.06,true)
   let height=8*(1-h);
   rod(pointAt(s,x+.19*height,height+.47,z),pointAt(s,x+.19*height-.081,height+.08,z),.014,'#aeeb48',.011,true)
  }
  if(s===wagon)for(let j of [-1,1])rod(pointAt(s,j*2.6,-.51,0),pointAt(s,j*2.6,-1.34+.16*sin(clock*20),0),.47,'#61bade',.05,true)
 }
 for(let q of pulses){
  // EMP: a bright leading ring, a fainter trailing ring, a ground shock band and
  // lightning forks crawling up and down off the front.
  const u=(.62-q.life)/.62,r=u*35;
  const ringAt=(rad,j,y)=>[q.x+sin(j*TAU/36)*rad,y,q.z+cos(j*TAU/36)*rad];
  for(let j=0;j<36;j++){
   rod(ringAt(r,j,.79),ringAt(r,j+1,.79),.1,'#7ffff8',.1,true);
   rod(ringAt(r*.86,j,.55),ringAt(r*.86,j+1,.55),.05,'#2fb9c4',.05,true);
   if(j%2===0)quad(ringAt(r-.6,j,.06),ringAt(r-.6,j+1,.06),ringAt(r+.4,j+1,.06),ringAt(r+.4,j,.06),'#1d6f78')
  }
  for(let f=0;f<9;f++){
   const j=f*4+((Math.floor(t*30)+f)%3);
   let a=ringAt(r,j,.79);
   for(let k=1;k<=3;k++){
    const b=[a[0]+sin(f*7+k*3+t*40)*.35,.79+k*.38*(f%2?1:-.25),a[2]+cos(f*5+k*2+t*37)*.35];
    rod(a,b,.03,'#e6ffff',.02,true);a=b
   }
  }
 }
 // Gun tracers: a hot core inside a coloured glow, with three bullet dashes along it.
 for(let e of fx)if(e.end&&dist(e,cam)<140){
  const a=[e.x,e.y||1.14,e.z],b=[e.end.x,1,e.end.z];
  rod(a,b,.05,e.col,.04,true);
  rod(a,b,.016,'#fffbe6',.012,true);
  for(let k=0;k<3;k++){
   const u=((e.life/.087)*.6+k*.3)%1,c=[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
   const v=Math.min(1,u+.04),d=[mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],v)];
   rod(c,d,.06,'#fff1bf',.06,true)
  }
 }
 // Flamethrower: each fire particle also gets a tapered flame tongue.
 for(let e of fx)if(e.fire&&dist(e,cam)<90){
  rod([e.x,e.y-.25,e.z],[e.x+e.vx*.03,e.y+.55,e.z+e.vz*.03],.28,e.col,.03,true)
 }
 for(let b of bolts)if(dist(b,cam)<140)rocketTrail(b,rod)
}
function mountHeight(o){
 if(isSpecial(o.id))return o.id===WRECKER?2.08:o.id===BLACK_DEATH?1.46:1.525;
 if(o.id===SIREN)return SHARK_BAIT.mountHeight; // Rig sits on the buggy's roll-cage roof rack.
 return o.id===4?1.62:({truck:1.94,van:2.12,sport:1.28,coupe:1.53})[drivers[o.id][2]]
}
function canvasEquipment(){
 function quad(a,b,c,d,col){poly([a,b,c,d].map(v=>point(...v)),col,-.12)}
 sceneEquipment((a,b,w,col,W=w)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const l=Math.hypot(dx,dz)||1;
  let edge=(p,n)=>[p[0]-dz/l*n,p[1],p[2]+dx/l*n];
  if(l<.01||Math.abs(dy)>.2)edge=(p,n)=>[p[0]+C*n,p[1],p[2]-S*n];
  quad(edge(a,w),edge(b,W),edge(b,-W),edge(a,-w),col)
 },quad)
}

// -----------------------------------------------------------------------------
// Dropped and fired equipment, modelled in the item's own frame so both renderers
// share it: WebGL calls these after place(item); Low after model(item) and
// canvasParts. Same helper signatures as hazardMesh() in scenery.js.
// Animated parts read clock, so they are rebuilt every frame (dynamic batch).
// -----------------------------------------------------------------------------
const EQUIPMENT_STEEL='#6f6a61',EQUIPMENT_IRON='#34332f',EQUIPMENT_CHROME='#cfcbbf',EQUIPMENT_HAZARD='#f2b428';

// Proximity mine: ribbed olive casing, pressure plate, hazard band, whip antenna
// and an arming lamp that blinks faster the older the mine gets.
function mineMesh(m,box,pipe,face,full){
 const olive='#4a4f37',lampOn=Math.sin(clock*(6+(42-m.life)*.25))>0;
 pipe([0,0,0],[0,.08,0],.62,'#22241c',6,full?16:8,.66);                  // Dug-in skirt.
 pipe([0,.08,0],[0,.22,0],.56,olive,4,full?16:8,.5);                       // Casing.
 pipe([0,.13,0],[0,.16,0],.575,EQUIPMENT_HAZARD,3,full?16:8);             // Hazard band.
 pipe([0,.22,0],[0,.27,0],.34,EQUIPMENT_STEEL,4,full?14:8,.3);             // Pressure plate.
 pipe([0,.27,0],[0,.29,0],.12,EQUIPMENT_IRON,4,8);
 for(let i=0;i<(full?10:5);i++){const a=i*TAU/(full?10:5);box(.53*sin(a),.15,.53*cos(a),.08,.13,.08,'#3a3e2b',4)}   // Ribs.
 pipe([.3,.22,-.15],[.3,.32,-.15],.07,EQUIPMENT_IRON,4,8);                 // Lamp housing...
 pipe([.3,.32,-.15],[.3,.38,-.15],.055,lampOn?'#ff2b1a':'#4a0905',lampOn?8:4,8);
 pipe([-.32,.22,.1],[-.38,.95,.06],.012,'#151515',6,4);                     // Antenna...
 pipe([-.38,.95,.06],[-.38,.99,.06],.03,'#ff2b1a',lampOn?8:4,6);
 if(full)for(let i=0;i<6;i++){const a=i*TAU/6+.3;pipe([.42*sin(a),.22,.42*cos(a)],[.42*sin(a),.235,.42*cos(a)],.03,EQUIPMENT_CHROME,4,6)}
}

// Napalm line and tyre strip, both laid across the road (local x across, z along).
function roadDropMesh(q,box,pipe,face,full){
 const t=clock,age=(q.fire?8:30)-q.life;
 if(q.fire){
  // Scorched fuel bed with glowing embers, then layered flame tongues and smoke.
  face([-4.1,.07,-.62],[4.1,.07,-.62],[4.1,.07,.62],[-4.1,.07,.62],'#140d08',6);
  face([-3.9,.075,-.4],[3.9,.075,-.4],[3.9,.075,.4],[-3.9,.075,.4],'#3a1205',6);
  for(let i=-12;i<=12;i++){
   const x=i*.32,glow=.5+.5*Math.sin(t*9+i*1.7);
   box(x+.1*Math.sin(i*3),.085,.25*Math.cos(i*2.3),.16,.02,.12,glow>.5?'#ff6a1a':'#a3260a',8)
  }
  pipe([-3.82,.1,0],[3.82,.1,0],.09,'#1a1410',6,6);                        // Fuel hose.
  for(let i=-9;i<=9;i++){
   const x=i*.41,n=Math.sin(t*12+i*2.3)*.5+Math.sin(t*7.3+i*1.1)*.5,h=1.05+.45*n+.25*Math.cos(i*1.7);
   const sway=.18*Math.sin(t*10+i),lean=.15*Math.cos(t*8+i*.7);
   pipe([x,.12,0],[x+sway,h,lean],.34,'#c8260b',8,6,.02);                // Outer flame.
   pipe([x,.14,-.05],[x+sway*.8,h*.8,lean*.8],.25,'#ff6a12',8,6,.02);    // Body.
   pipe([x,.16,-.08],[x+sway*.5,h*.5,lean*.5],.14,'#ffe27a',8,6,.02);    // Hot core.
   if(i%2===0){const u=(t*1.1+i*.17)%1;pipe([x+sway*.6,h*.6+u*.9,lean*.6],[x+sway*.4,h*.6+u*.9+.35,lean*.4],.12*(1-u)+.03,'#ff9a2a',8,5,.01)}  // Licks breaking off the top.
   if(full&&i%3===0){const u=(t*1.6+i*.31)%1;pipe([x+.1,.4+u*2.2,u*.2],[x+.12,.47+u*2.2,u*.2],.02,'#ffd25a',8,4)}   // Sparks.
  }
 }else{
  // Folding caltrop strip: steel scissor links, hinge pins, upright spikes and weighted
  // hazard-painted end blocks with blinking marker lamps.
  const n=10,half=3.8,step=2*half/n,blink=Math.sin(t*7+age)>0;
  for(let i=0;i<n;i++){
   const x0=-half+i*step,x1=x0+step;
   pipe([x0,.1,-.28],[x1,.1,.28],.035,EQUIPMENT_STEEL,4,6);
   pipe([x0,.1,.28],[x1,.1,-.28],.035,EQUIPMENT_STEEL,4,6);
  }
  for(let i=0;i<=n;i++){
   const x=-half+i*step;
   for(const z of [-.28,.28]){
    pipe([x,.06,z],[x,.15,z],.05,EQUIPMENT_IRON,4,6);                    // Hinge pin.
    const tilt=(i+(z>0?1:0))%2?.1:-.1;
    pipe([x,.15,z],[x+tilt*.4,.42,z+tilt],.05,EQUIPMENT_STEEL,4,full?6:4,.003);   // Spike.
    if(full)pipe([x+tilt*.34,.36,z+tilt*.85],[x+tilt*.4,.42,z+tilt],.014,EQUIPMENT_CHROME,4,4,.002)
   }
   if(i%2===1)pipe([x,.1,0],[x,.36,0],.045,EQUIPMENT_STEEL,4,full?6:4,.003)   // Centre spike.
  }
  for(const s of [-1,1]){
   box(s*(half+.25),.14,0,.4,.22,.7,EQUIPMENT_IRON,4);
   for(let k=0;k<3;k++)face([s*(half+.06),.255,-.35+k*.25],[s*(half+.44),.255,-.25+k*.25],[s*(half+.44),.255,-.15+k*.25],[s*(half+.06),.255,-.25+k*.25],EQUIPMENT_HAZARD,3);
   pipe([s*(half+.25),.25,.22],[s*(half+.25),.31,.22],.06,blink?'#ff9a30':'#5a2a08',blink?8:4,8)
  }
 }
}

// Rocket or homing missile, nose forward (+z). The trail is drawn behind it in
// rocketTrail() (world space, shared).
function rocketMesh(b,box,pipe,face,full){
 const body=b.w===5?'#3b2b44':'#4b4a43',band=armory[b.w][3],t=clock;
 pipe([0,0,-.62],[0,0,.45],.12,body,4,full?10:6);                          // Body.
 pipe([0,0,.45],[0,0,.86],.12,band,4,full?10:6,.01);                        // Nose cone.
 pipe([0,0,.2],[0,0,.27],.125,band,8,full?10:6);                            // Lit band.
 if(b.w===5)pipe([0,0,.84],[0,0,.9],.035,'#fff1bf',8,6);                    // Seeker eye.
 for(let i=0;i<4;i++){
  // Cruciform tail fins.
  const a=i*PI/2+PI/4,x=cos(a),y=sin(a);
  face([x*.11,y*.11,-.62],[x*.36,y*.36,-.72],[x*.36,y*.36,-.5],[x*.11,y*.11,-.25],EQUIPMENT_IRON,4);
  face([x*.11,y*.11,-.25],[x*.36,y*.36,-.5],[x*.36,y*.36,-.72],[x*.11,y*.11,-.62],EQUIPMENT_IRON,4)
 }
 pipe([0,0,-.62],[0,0,-.7],.09,EQUIPMENT_IRON,4,8);                         // Nozzle.
 const flick=.75+.25*Math.sin(t*60+b.x);
 pipe([0,0,-.7],[0,0,-.7-.85*flick],.14,'#ff7a1e',8,6,.01);                 // Exhaust flame...
 pipe([0,0,-.7],[0,0,-.7-.5*flick],.08,'#fff1bf',8,6,.01)                   // ...and its core.
}
// Smoke trail behind a rocket, world space: puffs grow and darken with distance.
function rocketTrail(b,rod){
 // One continuous tapered smoke tube from the nozzle back, widening and greying with
 // distance and wavering slightly, never longer than the distance already flown.
 const travelled=(2.7-b.life)*b.rate,at=d=>{
  const j=Math.sin(clock*13+d*1.3)*.06*d;
  return [b.x-sin(b.a)*d+cos(b.a)*j,b.y+d*.03,b.z-cos(b.a)*d-sin(b.a)*j]
 };
 let prev=at(.9);
 for(let k=1;k<=8;k++){
  const d=.9+k*.7;if(d>travelled)break;
  const next=at(d);
  rod(prev,next,.04+k*.014,k<3?'#efe6d6':k<6?'#c9c0b2':'#9c958a',.054+k*.014);prev=next
 }
}
