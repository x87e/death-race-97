// Software camera and near-plane clipping. Ground is drawn before solid meshes.
let queue=[],C,S,cc={},detail=true;
function tint(hex,k){let key=hex+k;if(cc[key])return cc[key];let v=parseInt(hex.slice(1),16);return cc[key]='rgb('+[v>>16,v>>8&255,v&255].map(x=>clamp(Math.round(x*k),0,255)).join(',')+')'}
// pitch: how far the camera looks down, in radians (0 for the level views). The
// projection centre stays at screen row h; with pitch the true horizon rides up.
let CP=1,SP=0;
function camera(x,y,z,a,f,h,pitch=0){cam={x,y,z,a,pitch};C=cos(a);S=sin(a);CP=cos(pitch);SP=sin(pitch);F=f;horizon=h;queue=[]}
function point(x,y,z){
 x-=cam.x;z-=cam.z;
 if(!SP)return [x*C-z*S,cam.y-y,z*C+x*S];
 // Tilted camera: rotate the forward distance and height about the camera's x axis.
 const ahead=z*C+x*S,up=y-cam.y;
 return [x*C-z*S,-(up*CP+ahead*SP),ahead*CP-up*SP]
}
function visible(o,r){let [x,y,z]=point(o.x,0,o.z);return z>-r&&z<(save.low?112:165)&&Math.abs(x)<r+Math.max(z,0)*W*.55/F}
function poly(v,color,bias=0,ground=false){
 let d=0,clip=false;for(let p of v){d+=p[2];if(p[2]<.35)clip=true}
 d=d/v.length+bias;
 if(clip){let a=v.at(-1),u=[];for(let b of v){if((a[2]<.35)!=(b[2]<.35)){let t=(.35-a[2])/(b[2]-a[2]);u.push([mix(a[0],b[0],t),mix(a[1],b[1],t),.35])}if(b[2]>=.35)u.push(b);a=b}if(u.length<3)return;v=u}
 let pts=[],l=W,r=0,t=H,b=0;for(let p of v){let x=W*.5+p[0]*F/p[2],y=horizon+p[1]*F/p[2];l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);pts.push(x,y)}
 if(r<=0||l>=W||b<=0||t>=H)return;
 if(ground)draw(pts,color);else queue.push([d,pts,color])
}
function draw(v,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);ctx.closePath();ctx.fill()}
function flush(){queue.sort((a,b)=>b[0]-a[0]);for(let q of queue)draw(q[1],q[2]);queue=[]}
function model(o){
 let c=cos(o.a),s=sin(o.a),ox=(cam.x-o.x)*c-(cam.z-o.z)*s,oz=(cam.z-o.z)*c+(cam.x-o.x)*s;
 function p(x,y,z){
 if(o.dents){
 let dmg=o.dents[(x>0?1:0)+(z>0?2:0)];
 y+=o.heave+o.pitch*z+o.roll*x+dmg*.087*sin(z*7+x*9);
 x*=1-dmg*.112;z*=1-.23*dmg;
 if(o.flip){let t=o.flip;[y,z]=[1+(y-1)*cos(t)-z*sin(t),(y-1)*sin(t)+z*cos(t)]}
 }
 return point(o.x+x*c+z*s,y+(o.y||0),o.z+z*c-x*s)}
 function box(x,y,z,w,h,l,col,bias=0){
 let a=x-w/2,b=x+w/2,e=z-l/2,f=z+l/2,g=y-h/2,i=y+h/2;
 if(cam.y>i)poly([p(a,i,e),p(b,i,e),p(b,i,f),p(a,i,f)],tint(col,1.22),bias);
 if(cam.y<g)poly([p(a,g,e),p(b,g,e),p(b,g,f),p(a,g,f)],tint(col,.45),bias);
 if(ox<a||ox>b){let u=ox<a?a:b;poly([p(u,g,e),p(u,g,f),p(u,i,f),p(u,i,e)],tint(col,ox<a?.68:.88),bias)}
 if(oz<e||oz>f){let v=oz<e?e:f;poly([p(a,g,v),p(b,g,v),p(b,i,v),p(a,i,v)],tint(col,oz<e?.64:1),bias)}
 }
 return {box,p,ox,oz}
}
function shadow(o,w,l){let {p}=model(o);poly([p(-w,0,-l),p(w,0,-l),p(w,0,l),p(-w,0,l)],'#080706a8',0,true)}
function vehicle(o,show=false){
 let {box:B,p,ox,oz}=model(o),data=drivers[o.id],body=data[2],truck=body==='truck',van=body==='van',sport=body==='sport',metal='#686256',black='#1a1b19',rust='#753d28',paint=o.hp<=0?'#302823':o.color,roof=truck?2.04:van?2.2:sport?1.35:1.59,high=truck?.22:0,far=!show&&dist(cam,o)>(save.low?20:42);
 shadow(o,1.29,2.58);
 if(isSpecial(o.id))return canvasSpecial(o,p,B,ox,oz,show);
 // Siren's Shark Bait buggy: same body builder as the WebGL renderer (riders.js).
 if(o.id===SIREN){
  const {face,block,tube}=canvasParts(p,B,ox,oz);
  return sharkBaitBody(o,face,block,tube,(stage,draw)=>{if((o.loss||0)<stage)draw()},show)
 }
 B(0,.54+high,0,2.06,.49,4.48,'#36322c');B(0,.89+high,0,2.16,.48,4.34,paint);
 const dogStar=o.id===4;
 // Garage riders' own front, bonnet and roof gear (riders.js), or the player's custom build
 // (builder.js); undefined for every other car. fits(slot): is that stock part replaced?
 const look=o.build?buildLook(o.build):REGULAR_LOOKS[o.id],fits=slot=>lookFits(look,slot),alloy=look?.alloy;
 if(dogStar)roof=1.84;
 let back=dogStar?-.85:van?-2.13:truck?-.78:-1.45,front=sport?.45:.72;
 B(0,(roof+1+high)/2,(front+back)/2,1.81,roof-1-high,front-back,'#222727');
 B(0,roof,(front+back)/2,1.91,.12,front-back+.13,paint);
 for(let s of [-1,1]){
 for(let t of [-1,1]){
 let z=t*1.48,r=truck?.57:.455,x=s*1.05;
 if(far){B(x,r,z,.42,2*r,.88,black);continue}
 let ring=(u,k,j)=>p(u,r+k*r*sin(j*PI/5),z+k*r*cos(j*PI/5));
 for(let j=0;j<10;j++){
 let a=s*.235;
 poly([ring(x-a,1,j),ring(x+a,1,j),ring(x+a,1,j+1),ring(x-a,1,j+1)],j%2?'#181716':'#242320',-.13);
 if(j===0&&ox*s>1.28){for(let [k,col] of [[1,'#121313'],[.66,alloy||'#756d5f'],[.53,'#292826'],[.24,alloy||'#948875']])poly(Array.from({length:10},(_,u)=>ring(x+a,k,u)),col,-.62-(1-k)*.14)}
 }
 B(s*1.06,1.05+high,z,.37,.16,1.24,t*s>0?paint:metal,-.54)
 }
 B(s*.74,.93+high,-2.2,.47,.18,.07,o.hp<=0?black:'#ff3617',-.14);
 if(!dogStar&&!fits('front'))B(s*.78,.95+high,2.21,.44,.22,.08,'#ffe29a',-.14); // Dog Star has a tug lamp bar instead.
 if(dogStar){
  B(s*.66,1.32,-1.68,.69,.59,1.69,metal,-.25);
  B(s*.66,1.32,-2.54,.56,.5,.075,o.hp?'#ff9828':black,-.32);
  B(s*.66,1.32,-2.6,.36,.32,.087,black,-.36);
  if(!far)for(let i=0;i<4;i++)B(s*.66,1.32,-2.26+i*.31,.72,.63,.06,i===2?'#e1c899':black,-.27);
  if((o.loss||0)<4){
   poly([p(s*.96,1,-2.32),p(s*1.24,2.19,-2.62),p(s*1.24,2.12,-2.16),p(s*.95,1.02,-.67)],paint,-.33);
   B(s*1.24,2.15,-2.39,.075,.09,.51,o.hp?'#ff9828':metal,-.39)
  }
 }
 if(far)continue;
 for(let z of [back,front,(back+front)/2])B(s*.9,(roof+1.1+high)/2,z,.09,roof-1.02-high,.105,metal,-.07);
 if((o.loss||0)<(s<0?1:2))B(s*1.106,.76+high,0,.1,.56,1.57,s>0?paint:rust,-.11);
 B(s*1.18,.51+high,0,.12,.13,1.85,metal,-.17);
 B(s*1.1,1.22+high,.55,.33,.12,.19,black,-.17);
 if((truck||van)&&look?.exhaust!=='chimney'&&!look?.stackGone){B(s*.95,1.5,-.98,.145,1.8,.15,metal);B(s*.95,2.42,-.98,.17,.1,.17,black)}
 if(show||detail){
 for(let j=0;j<5;j++)B(s*1.175,.96+high,-.62+j*.3,.045,.045,.045,'#beb09a',-.23);
 for(let j=0;j<3;j++)B(s*.66,1.151+high,1.17+j*.22,.38,.04,.09,black,-.22);
 }
 }
 if(look){
  // Low-renderer body dimensions for regularLook(): front face, belt line, roof and cabin.
  // A build adds its base's mounting points (builder.js) but keeps this body's own shape.
  const {face,block,tube}=canvasParts(p,B,ox,oz),panel=(stage,draw)=>{if((o.loss||0)<stage)draw()};
  const shape={L:2.2,Y:high,top:1.13+high,T:roof,rf:front,rb:back,cab:front,back,truck,van,sport};
  const d=look.custom?{...buildDims(o.id,shape),...shape}:shape;
  regularLook(look,{box:block,pipe:tube,face,panel,d,dead:o.hp<=0,paint,full:show,far,id:o.id});
  if(look.custom){
   buildExtras(look,{box:block,pipe:tube,face,panel,d,dead:o.hp<=0,paint,full:show,far,id:o.id});
   if(!far&&o.build.text?.trim())for(const s of [-1,1])panel(s<0?1:2,()=>buildSideText(o.build.text,(x,y,z,w,h,l,c,m)=>{if(Math.sign(x)===s)block(x,y,z,w,h,l,c,m)},1.16+buildTextLift(o.build),.78+high,0,1.4,buildTextColour(o.build.trim==='armour'?'#77756c':paint)))
  }
 }
 if(far)return;
 if(!save.clean&&o.stains)for(let j=0;j<4;j++)if(o.stains[j]>.15){
 let r=rng(83+j),s=j%2?1:-1,t=j>1?1:-1;
 for(let i=0;i<19;i++){let x=s*r(),y=.68+r()*.41,w=.012+r()*.064;
 poly([p(x,y,t*2.255),p(x+w,y+.06,t*2.255),p(x+.013,y+w+.063,t*2.255)],'#740e12',-.48)}
 }
 if(dogStar){
  // Dog Star's tug-boat nose (riders.js) replaces the shared front grille and bumper.
  const {block,tube}=canvasParts(p,B,ox,oz);
  dogStarFront(block,tube,(stage,draw)=>{if((o.loss||0)<stage)draw()},2.2,o.hp<=0,show,{lamps:look?.custom&&look.lamps!=='stock',bumper:look?.custom&&look.bumper!=='stock'})
 }
 for(let t of dogStar?[-1]:[-1,1]){
 // Front (t = 1): the bar goes with a build bumper, the fascia with build lamps or grille.
 if(t>0&&fits('front')&&fits('bumper'))continue;
 if(!(t>0&&fits('bumper'))&&(t>0||(o.loss||0)<5))B(0,.58+high,t*2.29,2.39,.22,.21,metal,-.13);
 if(t>0&&fits('front'))continue;
 B(0,.91+high,t*2.2,1.02,.36,.09,black,-.14);
 for(let j=-2;j<=2;j++)B(j*.19,.9+high,t*2.27,.05,.34,.055,metal,-.17);
 for(let s of [-1,1])B(s*.54,.69+high,t*2.41,.11,.68,.13,'#48453e',-.15)
 }
 if(!fits('bonnet')){ // Stock bonnet scoop (looks and builds bring their own bonnet).
 B(0,1.19+high,1.36,.73,.21,.84,black,-.13);
 B(0,1.32+high,1.39,.79,.1,.85,metal,-.16);
 B(0,1.22+high,1.81,.62,.106,.08,black,-.21);
 }
 for(let j=0;j<3;j++)B(0,roof-.12-j*.1,back-.045,1.85,.046,.08,metal,-.07);
 if(look&&!look.custom){if((o.loss||0)<4&&o.kit&&!look.ownWing){B(0,1.52+high,-1.98,2.37,.1,.38,paint);for(let s of [-1,1])B(s*.77,1.3+high,-1.98,.08,.5,.15,metal)}}
 else if((o.loss||0)<4){
  // Wing and roof light row are independent; the light row is Default on every starter.
  if((sport&&!dogStar||o.kit)&&!look?.ownWing){B(0,dogStar?1.92:1.52,-1.98,2.37,.1,.38,paint);for(let s of [-1,1])B(s*.77,dogStar?1.7:1.3,-1.98,.08,.5,.15,metal)}
  if(!fits('roof')){B(0,roof+.09,front-.1,1.76,.1,.13,black);for(let j=-2;j<=2;j++)B(j*.32,roof+.19,front-.1,.23,.18,.17,'#dfc48b',-.09)}
 }
 if(show||detail){
 let rand=rng(91);for(let i=0;i<(show?92:14);i++){let x=rand()*2-1,z=.83+rand()*1.24,v=rand()*.16;
 poly([p(x,1.139+high,z),p(x+v,1.139+high,z+.02),p(x+.05,1.139+high,z+.06)],i%2?'#31271f':'#c28654',-.3);
 let y=.56+rand()*.45,u=rand()*1.32-.66;poly([p(1.162,y,u),p(1.162,y-.035,u+v),p(1.162,y+.02,u+.11)],i%2?'#402d20':'#bb8658',-.22)}
 }
}
function backdrop(menu){
 if(!sky){sky=document.createElement('canvas');sky.width=W*2;sky.height=H;let g=sky.getContext('2d'),rand=rng(277+save.map),line=horizon,grad=g.createLinearGradient(0,0,0,line);
 grad.addColorStop(0,course[1]);grad.addColorStop(.87,course[2]);grad.addColorStop(1,save.map===3?'#51546e':'#e7b57e');g.fillStyle=grad;g.fillRect(0,0,2*W,H);
 for(let i=0;i<360;i++){g.fillStyle=i%2?'#2b221b0c':'#edd4ae0b';g.fillRect(rand()*2*W,rand()*line,rand()*W*.43,rand()*H*.023)}
 if(save.map===3){g.fillStyle='#fff';for(let i=0;i<400;i++)g.fillRect(rand()*W*2,rand()*line,1,1)}
 g.fillStyle=save.map===1?'#e2efdb':save.map===3?'#68adf2':'#ffdfa0';g.beginPath();g.arc(.73*W,line-H*.19,H*.115,0,TAU);g.fill();
 for(let l=0;l<3;l++){let col=['#352e302e','#28232966','#1e1e20bf'][l];g.fillStyle=col;g.strokeStyle=col;
 for(let x=0;x<W*2;){let w=H*(.013+rand()*.064),h=H*(.02+rand()**3*(.34-l*.07)),y=line-h;
 if(save.map===3){g.beginPath();g.moveTo(x-w,line);g.lineTo(x,y+h*.59);g.lineTo(x+2*w,line);g.fill();x+=w;continue}
 g.fillRect(x,y,w,h+1);g.fillRect(x+w*.23,y-h*.08,w*.48,h*.1);
 if(rand()<.43){g.fillRect(x+w*.4,y-h*.35,2,h*.36);if(save.map===0){g.fillRect(x,y-h*.28,w*.18,h*.31);g.fillRect(x-w*.035,y-h*.3,w*.25,3)}}
 for(let j=0;j<8;j++){g.fillStyle=save.map===1?'#96eeec66':'#ff973e88';g.fillRect(x+rand()*w,y+rand()*h,1+rand()*3,1);g.fillStyle=col}
 x+=w+rand()*10}}
 if(save.map!==3)for(let i=0;i<6;i++){let x=W*(i*.38+.03),y=line-H*(.24+rand()*.22);g.fillStyle='#211e1c';g.fillRect(x,y,5,line-y);g.fillRect(x-16,y+7,38,4);g.strokeStyle='#282521';for(let j=0;j<3;j++){g.beginPath();g.moveTo(x-12+j*12,y+8);g.quadraticCurveTo(x+W*.19,line+10,x+W*.38,y-26+j*6);g.stroke()}}
 }
 let scroll=menu?0:((cam.a/TAU*W*2)%(W*2)+W*2)%(W*2);
 // A tilted camera lifts the true horizon above the projection centre (off screen when steep).
 const lift=SP?F*SP/CP:0,line=Math.max(0,horizon-lift);
 ctx.drawImage(sky,-scroll,-lift);if(scroll>W)ctx.drawImage(sky,2*W-scroll,-lift);
 let gr=ctx.createLinearGradient(0,line,0,H);gr.addColorStop(0,menu?'#78644f':course[3]);gr.addColorStop(1,menu?'#201e1c':course[3]);ctx.fillStyle=gr;ctx.fillRect(0,line,W,H-line);
}
function showroom(){
 if(gpu(true)){sky=true;return}
 const blade=frontSlot({slot:showroomSlot()},true),kit=sideFraming();
 const span=blade?8.65:6.05,split=kit&&innerHeight<=600&&innerWidth>innerHeight;
 let small=!split&&(innerWidth<=660||innerHeight<=600),a=.89+.18*sin(time*.47),f=Math.min(W*1.05,H*1.17),d=f*span/(W*(small?.73:kit?.47:.51));
 d=Math.max(d,small?7.7:8.65);let mid=(small?.51:kit?.713:.697)-(blade?.055:0);
 camera(sin(a)*d,2.48,cos(a)*d,a+PI,f,small?H*.30:H*.40);backdrop(true);
 let r=rng(66);for(let j=0;j<(save.low?350:1400);j++){let y=r(),x=r()*W;ctx.fillStyle=j%2?'#18161451':'#ebb27b20';ctx.fillRect(x,horizon+y*(H-horizon),r()*y*26+1,y*2)}
 ctx.save();ctx.translate((mid-.5)*W,(small?H*(kit?.284:.377):H*(kit?.46:.51))-horizon-(cam.y-.84)*f/d);
 const build=showroomBuild();
 let o={slot:showroomSlot(),id:showroomRider(),build,color:build?buildPaint(build):riderPaint(showroomRider()),hp:100,kit:false,x:0,z:0,a:0};vehicle(o,true);canvasHardware(o,true);flush();ctx.restore()
}


// Arcade equipment. Each car owns a separate supply and an active slot.
