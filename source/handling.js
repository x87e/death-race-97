// Track furniture is anchored to the road spline. Leave the racing line clear.
const hazardInk={pit:'#ff763b',oil:'#d795ff',launch:'#39f6e5'};
// Spike pits no longer stop a car. Every car, the player's included, loses half its
// speed on the way in, is held to half its top speed while any wheel is in the pit,
// and takes damage on entry and for as long as it stays in.
const PIT_SPEED_SHARE=.5;            // Fraction of speed kept on entry, and of top speed allowed inside.
const PIT_ENTRY_DAMAGE=10;           // Hit points lost when a car drops into the pit.
const PIT_DAMAGE_PER_SECOND=12;      // Further hit points lost per second spent in it.
const PIT_DAMAGE_STEP=2;             // Ongoing damage is applied in chunks this size (one spark burst each).
const PIT_GRACE=.12;                 // Seconds the slowdown lingers after leaving, so a bounce doesn't reset it.
// True if car o is over hazard p's footprint (same rectangle test for every hazard).
function overHazard(o,p){
 const x=o.x-p.x,z=o.z-p.z;
 return Math.abs(x)<=6&&Math.abs(z)<=6&&Math.abs(x*p.c-z*p.s)<=p.w+.28&&Math.abs(x*p.s+z*p.c)<=p.l+.35
}
// Spike pit contact, checked every frame for every car that is on the ground.
function spikePits(o,dt){
 o.spiked=Math.max(0,(o.spiked||0)-dt);
 if(o.air)return;
 const pit=hazards.find(p=>p.kind==='pit'&&overHazard(o,p));
 if(!pit)return;
 if(!o.spiked){
  // Dropping in: half the speed goes at once, a jolt through the suspension and the first bite.
  o.v*=PIT_SPEED_SHARE;o.side*=PIT_SPEED_SHARE;o.bounce=Math.max(o.bounce,.9);o.pitDamage=0;
  hurt(o,PIT_ENTRY_DAMAGE,null,false);sparks(o,10,'#ffb46a');
  if(o===me){shake=.16;msg('Spike pit',1.1);soundAt(o,'metal',.63,.61)}
 }
 o.spiked=PIT_GRACE;
 o.pitDamage=(o.pitDamage||0)+PIT_DAMAGE_PER_SECOND*dt;
 if(o.pitDamage>=PIT_DAMAGE_STEP){hurt(o,o.pitDamage,null,false);o.pitDamage=0;if(o===me)soundAt(o,'metal',.22,.8,50,.1)}
}
let hazards=[],carrier=null;
function setHazards(){
 hazards=[];
 const startAt=carrier?Math.round(23*MAP_SCALE):10;
 for(let i=startAt,j=0;i<track.length-7;i+=17,j++){
  const kind=['oil','launch','pit'][(j+save.map)%3];
  for(let k=0;k<8;k++){
   let node=at(i+k),side=(j+k)%2?1:-1;
   let p=offset(node,side*(kind==='pit'?6.55:5.8)*ROAD_SPREAD);
   if(gates.some(g=>dist(g,p)<15)||obstacles.some(o=>dist(o,p)<Math.hypot(o.w,o.l)+4.45))continue;
   hazards.push({...p,kind,w:2.58,l:3.7,c:cos(p.a),s:sin(p.a)});break
  }
 }
}
function roadContact(o,dt){
 o.safe=Math.max(0,o.safe-dt);
 o.slick=Math.max(0,o.slick-dt);
 if(o.trapped>0){
  o.trapped=Math.max(0,o.trapped-dt);
  o.v=o.side=o.turnRate=o.yaw=0;o.y=-.58;
  if(!o.trapped){o.safe=2.8;o.y=0;o.v=5;o.bounce=1.4}
  return true
 }
 spikePits(o,dt);   // Every frame: a pit keeps biting for as long as the car is in it.
 if(o.safe||o.air)return false;
 for(let p of hazards){
  if(p.kind==='pit'||!overHazard(o,p))continue;   // Pits slow and damage every frame (spikePits above).
  o.safe=1.7;
  if(p.kind==='oil'){
   o.slick=2.35;o.yaw+=Math.sign(o.steer||o.x-p.x||1)*clamp(Math.abs(o.v)*.052,0,1.24);
   if(o===me)msg('Oil slick',.9)
  }else{
   o.air=1;o.vy=15;o.flight=.001;
   if(o===me){msg('Launch',.6);soundAt(o,'jet',.38,1.93)}
  }
  break
 }
 return false
}
function chassis(id){
 let style=drivers[id][2];
 return {mass:style==='truck'?1.65:style==='van'?1.47:style==='sport'?.93:1.13,side:0,yaw:0,steer:0,turnRate:0,
 roll:0,pitch:0,heave:0,rollRate:0,pitchRate:0,bounce:0,travel:[0,0,0,0],dents:[0,0,0,0],stains:[0,0,0,0],radiated:false,invert:0,acid:0,nextBurn:0,rigHit:-1,onDeck:false,skid:0,slide:0,safe:0,slick:0,spiked:0,pitDamage:0,trapped:0,flight:0,flip:0,air:0,y:0,vy:0}
}
function resetSuspension(o){
 let fresh=chassis(o.id);delete fresh.dents;delete fresh.stains;Object.assign(o,fresh)
}
function bend(o,dx,dz,strength){
 if(o.shield>0)return;
 let x=dx*cos(o.a)-dz*sin(o.a),z=dx*sin(o.a)+dz*cos(o.a);
 let i=(x>0?1:0)+(z>0?2:0),q=clamp(strength/38,.04,1);
 for(let j=0;j<4;j++){
 let weight=((i^j)&1?1-Math.abs(x):1)*((i^j)&2?1-Math.abs(z):1);
 o.dents[j]=Math.min(1,o.dents[j]+q*weight)
 }
 o.pitchRate-=z*q*1.36;o.rollRate-=x*q*1.95;
 if(strength<4)return;
 let site=offset(o,1.08*x,2.26*z);
 sparks(site,Math.floor(3+q*12),'#ffba54',.71+o.y);
 for(let j=0;j<Math.min(10,1+strength*.24);j++){
 let a=Math.random()*TAU;
 shards.push({...site,y:.95+o.y,vx:sin(a)*5+sin(o.a)*o.v*.36,vz:cos(a)*5+cos(o.a)*o.v*.36,vy:2+Math.random()*6,age:0,size:(j===0?.44:.16)*(.5+q),color:j%3===0?o.color:j%3===1?'#777065':'#354044',a})
 }
 if(shards.length>100)shards.splice(0,shards.length-100);
 soundAt(o,strength>14?'crash':'metal',clamp(strength/28,.26,.72),1.13-q*.3,74,.115);
 if(o===me)shake=.16;
}
function suspension(o,dt,accel,dirt){
 let base=o.y,air=o.air,rough=dirt?.057:.009,speed=clamp(Math.abs(o.v)/13,0,1),sum=0,pitch=0,roll=0;
 explore(o,dt);
 if(air&&!o.air){o.bounce=-clamp((base-o.y)*27,1,3);if(o===me)shake=.12}
 for(let j=0;j<4;j++){
 let side=j%2?1:-1,end=j<2?-1:1,p=offset(o,o.id===WRECKER?(end>0?0:.86*side):side,1.55*end);
 let wheel=rough*speed*(sin(p.x*1.16+p.z*.81)+.55*sin(p.z*2.65-p.x*.6));
 for(let r of ramps){
 if(Math.abs(p.x-r.x)>9||Math.abs(p.z-r.z)>9)continue;
 let x=p.x-r.x,z=p.z-r.z,f=x*sin(r.a)+z*cos(r.a);
 if(Math.abs(x*cos(r.a)-z*sin(r.a))<4.3&&f>-6&&f<6)wheel+=clamp((f+6)*.205-o.y,-.24,.32)
 }
 let v=o.travel[j]=mix(o.travel[j],o.air?-.145:wheel,.48);
 sum+=v;pitch+=v*end;roll+=v*side
 }
 let k=160/o.mass,damper=15/Math.sqrt(o.mass);
 function spring(key,rate,target,cap){
 o[rate]+=(k*(target-o[key])-damper*o[rate])*dt;
 o[key]=clamp(o[key]+dt*o[rate],-cap,cap)
 }
 spring('pitch','pitchRate',o.air?clamp(o.vy*.02,-.14,.15):pitch/6.2+clamp(accel*.0022,-.068,.051),.22);
 spring('roll','rollRate',roll*.23+clamp(o.turnRate*o.v*.0028,-.119,.119),.21);
 spring('heave','bounce',sum*.25,.155)
}
function motion(o,dt,gas,boost,drift,turn,top){
 let d=dist(o,nearest(o)),dirt=d>roadside(11);
 if(o===me)o.audioDirt=dirt;
 // Rear lock builds quickly. Lateral momentum survives release while the tyres bite again.
 const speed=Math.hypot(o.v,o.side),weight=clamp((speed-3)/15,0,1);
 const lock=drift&&!o.air;
 o.slide=mix(o.slide,lock?weight:0,1-Math.exp(-dt*(lock?18:4.2)));
 let grip=(dirt?.64:save.map===1?.86:1)*(1-.92*o.slide)*(o.slick?.055:o.acid?.138:o.wet?.11:o.flat?.55:1);
 let old=o.v;
 o.steer=mix(o.steer,turn,Math.min(1,dt*(o===me?11:17)));
 let wanted=o.steer*o.turn*(1+o.slide*1.32)*(o.slick?.44:1)*(o.v<-.5?-1:1)*(.31+.69*Math.min(1,Math.abs(o.v)/9))/(1+Math.abs(o.v)*.014);
 o.turnRate=mix(o.turnRate,wanted,dt*(o.air?1.2:o.slick?2.1:13-6*o.slide)/Math.sqrt(o.mass));
 let da=(o.turnRate*(o.air?.14:1)+o.yaw)*dt;
 o.a+=da;o.yaw*=Math.exp(-dt*(o.air?.56:o.slick?1.1:3.9));
 let f=o.v*cos(da)+o.side*sin(da);
 o.side=(o.side*cos(da)-o.v*sin(da))*Math.exp(-dt*(o.air?.02:13*grip));
 o.v=f;
 if(!o.air){
 if(gas)o.v+=dt*gas*(o.slick?.24:lock?.44:1)*(gas*o.v<0?31:boost?31:15)*(dirt?.81:1)/Math.pow(o.mass,.23);
 else o.v*=Math.exp(-dt*(dirt?.82:.5));
 if(o.v>top)o.v=Math.max(top,o.v-24*dt);
 o.v=Math.max(-12,o.v);
 if(lock){o.v=Math.sign(o.v)*Math.max(0,Math.abs(o.v)-dt*(10+speed*.18));o.side*=Math.exp(-dt*.24)}
 }
 o.x+=(sin(o.a)*o.v+cos(o.a)*o.side)*dt;o.z+=(cos(o.a)*o.v-sin(o.a)*o.side)*dt;
 suspension(o,dt,(o.v-old)/dt,dirt);
 if(!o.air&&(o.slide>.22||Math.abs(o.side)>4.7||old-o.v>.39)&&Math.abs(o.v)>6){
 if(o.skid<=0){tracks.push({...offset(o,0,-1.53),time:clock});o.skid=.042;if(tracks.length>136)tracks.shift()}
 }
 o.skid-=dt;
 // The player's blood-soaked bodywork slowly cleans itself while driving.
 if(o===me)washBlood(o,dt)
}
// ---------------------------------------------------------------------------
// Blood wash-off.
// Each car keeps o.stains: four bodywork quadrants, each from 0 (clean) to
// 1 (soaked). Hitting pedestrians still adds exactly as much blood as before
// (see splash() below). This only takes it away again, a little at a time,
// in proportion to how far the car has travelled. Standing still keeps the
// blood on; driving gradually wears it off, and the renderer's spatter
// pattern shrinks in patches as each quadrant's value falls.
// ---------------------------------------------------------------------------
const BLOOD_WASH_METRES=1200; // Metres of driving that take a fully soaked quadrant back to clean.
function washBlood(o,dt){
 if(!o.stains)return;
 // Distance covered this tick, counting forward, reverse and sideways sliding.
 const metresTravelled=Math.hypot(o.v,o.side)*dt;
 const bloodRemoved=metresTravelled/BLOOD_WASH_METRES;
 for(let quadrant=0;quadrant<o.stains.length;quadrant++){
  o.stains[quadrant]=Math.max(0,o.stains[quadrant]-bloodRemoved)
 }
}
// Ramming. Hull integrity is about four times a car's handling hit points (roughly 300-650),
// so a full-speed ram into a parked car (about 35 m/s) takes some 15% off it.
const RAM_DAMAGE_PER_MS=2.2;    // Hit points per m/s of closing speed (was 0.87).
const RAM_DAMAGE_CAP=110;       // Most one collision can deal (was 42).
const RAM_RECOIL_SHARE=.4;      // The aggressor takes this share of what it deals: deal 50%, lose 20%.
const RAM_RIVAL_SHARE=.75;      // Rival-on-rival rams keep this much (weapons between rivals keep a third).
function commanded(){return !!(keys.KeyW||keys.ArrowUp||keys.KeyS||keys.ArrowDown)}
function resolveCars(a,b){
 if((a.plough||b.plough||a.scoop||b.scoop)&&dist(a,b)<6.2){
  if(frontImpact(a,b)||frontImpact(b,a))return;
  if((a.plough&&b.launchLock)||(b.plough&&a.launchLock))return
 }
 if(Math.abs(a.y-b.y)>1.48||dist(a,b)>5.4||!a.hp&&!b.hp)return;
 let m=2.19,x=0,z=0,la=0,lb=0;
 for(let i of [0,-1.28,1.28])for(let j of [0,-1.28,1.28]){
 let dx=b.x+sin(b.a)*j-a.x-sin(a.a)*i,dz=b.z+cos(b.a)*j-a.z-cos(a.a)*i,d=Math.hypot(dx,dz);
 if(d<m){m=d;x=d?dx/d:1;z=d?dz/d:0;la=i;lb=j}
 }
 if(m>=2.19)return;
 let ia=a.hp?1/a.mass:0,ib=b.hp?1/b.mass:0,push=(2.195-m)/(ia+ib);
 a.x-=x*push*ia;a.z-=z*push*ia;b.x+=x*push*ib;b.z+=z*push*ib;
 let fa=sin(a.a)*x+cos(a.a)*z,sa=cos(a.a)*x-sin(a.a)*z,fb=sin(b.a)*x+cos(b.a)*z,sb=cos(b.a)*x-sin(b.a)*z;
 let va=a.hp?a.v*fa+a.side*sa:0,vb=b.hp?-b.v*fb-b.side*sb:0,impact=va+vb;
 if(impact<=0)return;
 let impulse=1.28*impact/(ia+ib+.23*(ia*(la*sa)**2+ib*(lb*sb)**2));
 a.v-=impulse*ia*fa;a.side-=impulse*ia*sa;b.v+=impulse*ib*fb;b.side+=impulse*ib*sb;
 a.yaw=clamp(a.yaw-impulse*ia*sa*la*.12,-3.4,3.4);b.yaw=clamp(b.yaw+impulse*ib*sb*lb*.12,-3.4,3.4);
 if(impact<4||a.hit>0&&b.hit>0)return;
 // Ram damage. The car that drove into the other harder is the aggressor: its target takes
 // the full hit and it takes RAM_RECOIL_SHARE of that back. When both drive in equally hard
 // they share the damage evenly. Shares blend smoothly between those two cases.
 const damage=Math.min(RAM_DAMAGE_CAP,impact*RAM_DAMAGE_PER_MS);
 const pushA=Math.max(0,va)**2,pushB=Math.max(0,vb)**2,blameA=pushA/(pushA+pushB||1),blameB=1-blameA;
 const ramBonus=car=>car===me?1+save.mods[2]*.22:1;   // The Garage Ram upgrade, whichever side the player is on.
 const toA=damage*(RAM_RECOIL_SHARE+(1-RAM_RECOIL_SHARE)*blameB)*ramBonus(b);
 const toB=damage*(RAM_RECOIL_SHARE+(1-RAM_RECOIL_SHARE)*blameA)*ramBonus(a);
 // Only the car that was driven into holds a grudge against the rammer (brains.js).
 if(a.hp){bend(a,x,z,toA*ia);hurt(a,toA,b,vb>Math.max(7,va)&&commanded(),RAM_RIVAL_SHARE,blameB>=blameA);if(blameB>=blameA)noteAttack(a,b,0,true);a.hit=.31}
 if(b.hp){bend(b,-x,-z,toB*ib);hurt(b,toB,a,va>Math.max(7,vb)&&commanded(),RAM_RIVAL_SHARE,blameA>=blameB);if(blameA>=blameB)noteAttack(b,a,0,true);b.hit=.31}

}
function impactWall(o,nx,nz){
 let f=nx*sin(o.a)+nz*cos(o.a),s=nx*cos(o.a)-nz*sin(o.a),hit=-(f*o.v+s*o.side);
 if(hit<.01)return;
 if(!o.hit&&hit>5){
 bend(o,-nx,-nz,hit*.83);
 if(!roaming)hurt(o,hit*.57,null);
 o.hit=.32;o.yaw=clamp(o.yaw+s*f*hit*.17,-2,2)
 }
 o.v+=hit*1.29*f;o.side+=hit*1.29*s
}
function splash(p,by,contact){
 if(save.clean)return;
 let a=by?.a||p.a;
 marks.push({x:p.x,z:p.z,a,seed:Math.floor(99999*Math.random())});markVersion++;
 if(marks.length>96)marks.shift();
 if(contact&&by){
 let side=((p.x-by.x)*cos(a)-(p.z-by.z)*sin(a))>0?1:0;
 let i=side+(by.v>0?2:0);by.stains[i]=Math.min(1,by.stains[i]+.93);by.stains[i^1]=Math.min(1,by.stains[i^1]+.61)
 by.stains[i^2]=Math.min(1,by.stains[i^2]+.26)
 }
 sparks(p,43,'#9c0716',.93);sparks(p,16,'#650410',1.48)
}
function debris(dt){
 toss(dt);
 for(let q of shards){
 q.age+=dt;q.vy-=15*dt;q.x+=dt*q.vx;q.z+=dt*q.vz;q.y+=dt*q.vy;
 if(q.y<.085){q.y=.085;q.vy*=-.35;q.vx*=.6;q.vz*=.6}
 q.a+=dt*(q.y>.09?7:0)
 }
 shards=shards.filter(q=>q.age<8);
 for(let p of crowd)if(!p.alive&&!p.split&&p.fall<5){
 if(p.remaining>0){
 p.remaining-=dt;
 if(p.effect==='burn'){
 p.a+=sin(p.remaining*12)*dt*2.3;p.stride+=dt*17;let q=offset(p,0,dt*4.6);
 if(blockage(q))p.a+=dt*8;else Object.assign(p,q)
 }
 if(p.remaining>0)continue;
 p.effect=null;p.vx=p.vz=0;p.vy=.6;p.y=.93
 }
 p.fall+=dt;p.x+=dt*p.vx;p.z+=dt*p.vz;p.vy-=13*dt;p.y+=dt*p.vy;
 if(p.y<.18){p.y=.18;p.vy*=-.28;p.vx*=.69;p.vz*=.69}
 p.tilt=mix(p.tilt,1.57,dt*6.5)
 }
}
