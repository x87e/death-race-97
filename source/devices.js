// Short-lived arcade equipment. All times advance with simulation ticks.
let roadDrops=[],pulses=[];
function deviceState(){
 return {boosting:false,boostView:0,fireTap:false,emptyTank:false,emp:0,wet:0,sprayDir:0,melt:0,flat:0,
  tether:null,magnet:0,junk:[],pullDelay:0,plough:0,scoop:0,drone:0,
  launchLock:0,hop:0,jet:0,beam:null,rollDir:0,releaseFire:false}
}
function vacuum(o,t){
 o.beam={x:t.x,z:t.z,life:.24};
 if(o===me)beep(690,.08,910,.025)
}
function service(o){
 o.hp=Math.min(o.max,o.hp+o.max*.24);
 o.flat=0;o.dents=o.dents.map(v=>v*.35);o.loss=lossLevel(o)
}
// Speed a water cannon washes a downed pedestrian or dog along the jet (m/s).
const WATER_WASH_SPEED=7.5;
// Speed a harpooned pedestrian or dog is dragged back towards the shooter (m/s).
const HARPOON_REEL_SPEED=9;
// Lock for the targeted devices. A rival car always comes first; with withCrowd set,
// a pedestrian or dog in the same cone is taken when no car is there.
function deviceTarget(o,range,cone,withCrowd=false){
 let c=arcadeTarget(o,range,cone,true)||(withCrowd?arcadeTarget(o,range,cone):null);
 if(!c)return null;
 let d=dist(o,c);
 for(let j=2;j<d-1;j+=.55)
  if(blockage({x:mix(o.x,c.x,j/d),z:mix(o.z,c.z,j/d)},1.35))return null;
 return c
}
function tag(o,c){
 if(o===me&&c!==me){heat+=1.35;lastAttack=clock;c.lastPlayer=clock}
}
function activateDevice(o,w){
 const color=armory[w][3],user=o===me;
 if(w===9){
  o.jet=.12;
  let end=19;
  for(let j=2;j<19;j+=.55)if(blockage(offset(o,0,j),1.25)){end=j;break}
  o.jetLength=end;
  for(let t of [...cars,...crowd]){
   if(t===o||t.hp<=0||t.alive===false||Math.abs(o.y-t.y)>2)continue;
   let x=t.x-o.x,z=t.z-o.z,ahead=x*sin(o.a)+z*cos(o.a),side=x*cos(o.a)-z*sin(o.a);
   if(ahead<0||ahead>end||Math.abs(side)>1.28+.135*ahead)continue;
   if(t.alive){
    // People and dogs in the jet are knocked flat and washed along it.
    down(t,o,false,'hit');
    if(!t.alive){t.vx=sin(o.a)*WATER_WASH_SPEED;t.vz=cos(o.a)*WATER_WASH_SPEED;t.vy=1.6;t.soaked=1.4}
    continue
   }
   if(t.shield>0)continue;
   if(!t.wet){t.sprayDir=Math.sign(side)||((t.id%2)?1:-1);tag(o,t)}
   t.wet=1.1;t.v*=.93;t.side+=t.sprayDir*.62;
   t.yaw=clamp(t.yaw+t.sprayDir*.39,-3,3);sparks(t,2,color,1)
  }
 }else if(w===10){
  pulses.push({x:o.x,z:o.z,life:.62});
  for(let c of cars)if(c!==o&&c.hp>0&&!c.shield&&dist(c,o)<35){
   c.emp=2.4;c.turbo=c.turnRate=c.steer=0;c.boosting=false;tag(o,c);sparks(c,9,color)
  }
 }else if(w===11||w===12){
  let c=deviceTarget(o,w===11?43:55,.26,w===11);
  if(c&&c.alive){
   // Harpoon into a pedestrian or dog: down them and reel the body in towards the car.
   fireLine(o,c,color);down(c,o,false,'hit');
   if(!c.alive){const d=Math.max(1,dist(o,c));c.vx=(o.x-c.x)/d*HARPOON_REEL_SPEED;c.vz=(o.z-c.z)/d*HARPOON_REEL_SPEED;c.vy=2.4}
   return
  }
  if(!c||c.shield>0){
   fireLine(o,c||offset(o,0,32),color);
   if(user)msg(c?'Shielded':'No lock',.65);return
  }
  tag(o,c);
  const side=Math.sign(o.steer)||Math.sign((c.x-o.x)*cos(o.a)-(c.z-o.z)*sin(o.a))||1;
  if(w===11){
   c.tether={from:o,time:0,side,start:c.a};c.turnRate=c.yaw=0;
  }else{
   fireLine(o,c,color);c.magnet=10;c.pullDelay=0;
  }
  if(c===me)msg(w===11?'Tethered':'Magnetised',.7)
 }else if(w===13||w===14){
  roadDrops.push({...offset(o,0,-3.6),owner:o,fire:w===13,life:w===13?8:30});
 }else if(w===15||w===16){
  o.plough=w===15?10:0;o.scoop=w===16?10:0
 }else if(w===17)o.drone=15;
 else if(w===18){o.air=1;o.vy=11.6;o.hop=1.3;o.bounce=2.1}
}
function updateDevices(o,dt){
 for(let k of ['emp','wet','melt','magnet','plough','scoop','drone','launchLock','hop','jet'])
  o[k]=Math.max(0,o[k]-dt);
 if(o.beam&&(o.beam.life-=dt)<=0)o.beam=null;
 if(o.magnet>0){
  o.pullDelay-=dt;
  if(o.pullDelay<=0&&o.junk.length<8){
   let best=null,d=16;
   for(let q of breakables)if(!q.broken){
    let r=dist(o,q);if(r<d){best=q;d=r}
   }
   if(best)best.broken=true;
   // The loose scrap layer also supplies small debris away from roadside props.
   let q=best||offset(o,(o.junk.length%2?1:-1)*5,-3);
   o.junk.push({x:q.x,z:q.z,kind:best?.kind||'scrap',age:0});
   o.pullDelay=best?.7:1.4
  }
  for(let j of o.junk){
   let prev=j.age;j.age+=dt;
   if(prev<.34&&j.age>=.34){o.v*=.91;sparks(o,3,'#ffb069')}
  }
 }else o.junk.length=0;
 if(o.tether){
  const link=o.tether;
  if(link.from.hp<=0){o.tether=null;return false}
  link.time+=dt;
  const t=Math.min(1,link.time/.66);
  o.a=link.start+link.side*1.65*t*t*(3-2*t);
  o.v*=Math.exp(-dt*8);o.side=link.side*9*sin(t*PI);
  o.x+=cos(o.a)*o.side*dt;o.z-=sin(o.a)*o.side*dt;
  suspension(o,dt,-5,false);rampSide(o);hitScenery(o);
  if(t>=1){o.v=o.side=o.yaw=o.turnRate=0;o.tether=null}
  return true
 }
 return false
}
function boostState(o,held,gas,dt){
 if(!held)o.emptyTank=false;
 const burn=held&&gas>0&&!o.emp&&!o.jam&&!o.emptyTank&&o.nitro>0;
 o.nitro=clamp(o.nitro+dt*(burn?-1:.18),0,o.cap);
 if(o.nitro<.00001){o.nitro=0;o.emptyTank=true}
 if(o.nitro>=o.cap)o.emptyTank=false;
 o.boosting=!!(burn&&o.nitro>0||o.turbo>0&&!o.emp);
 o.boostView=mix(o.boostView,o.boosting?1:0,Math.min(1,6*dt));
 return o.boosting
}
function frontImpact(o,t){
 if(!o.hp||!t.hp||t.launchLock||(!o.plough&&!o.scoop)||o.v<3||Math.abs(o.y-t.y)>1.32)return false;
 let x=t.x-o.x,z=t.z-o.z,along=x*sin(o.a)+z*cos(o.a),side=x*cos(o.a)-z*sin(o.a);
 if(along<1.9||along>5.62||Math.abs(side)>2.45)return false;
 if(t.shield>0)return false;
 let s=Math.sign(side)||Math.sign(o.steer)||1;
 t.launchLock=.78;tag(o,t);sparks(t,7,'#ffae42');
 if(o.scoop){
  t.air=1;t.vy=15;t.flight=.001;t.rollDir=Math.random()<.5?-1:1;
  t.y=1.65;t.yaw=s*.92;o.v*=.94
 }else{
  let shove=12+Math.abs(o.v)*.41;
  t.side+=s*shove*cos(o.a-t.a);t.v+=s*shove*sin(t.a-o.a);
  t.yaw+=s*1.72;o.v*=.97;hurt(t,19,o)
 }
 return true
}
function roadEffects(dt){
 for(let p of pulses)p.life-=dt;
 pulses=pulses.filter(p=>p.life>0);
 for(let q of roadDrops){
  q.life-=dt;
  // Pedestrians and dogs who walk into a fire line burn; a spike strip cuts them down.
  // Strips stay down for cars afterwards.
  for(let p of crowd){
   if(!p.alive)continue;
   let x=p.x-q.x,z=p.z-q.z;
   if(Math.abs(x*cos(q.a)-z*sin(q.a))>4.5||Math.abs(x*sin(q.a)+z*cos(q.a))>1.85)continue;
   down(p,q.owner,false,q.fire?'burn':'hit')
  }
  for(let c of cars){
   if(!c.hp||c===q.owner||c.shield||c.air||c.y>.38)continue;
   let x=c.x-q.x,z=c.z-q.z,lateral=x*cos(q.a)-z*sin(q.a);
   if(Math.abs(lateral)>4.5||Math.abs(x*sin(q.a)+z*cos(q.a))>1.85)continue;
   if(q.fire){
    if(!c.melt){c.v*=.56;tag(q.owner,c)}
    c.melt=2.6
   }else if(!c.flat){
    c.flat=Math.sign(lateral)||1;c.yaw+=c.flat*1.12;c.v*=.78;
    q.life=0;tag(q.owner,c);if(c===me)msg('Flat tyre · find repair',1.05);break
   }
  }
 }
 roadDrops=roadDrops.filter(q=>q.life>0)
}
function dronePickup(t){
 if(t.cool)return false;
 for(let o of cars){
  if(o.hp<=0||!o.drone||dist(o,t)>6)continue;
  if(t.type===1){if(o.hp>=o.max&&!o.flat)continue;service(o)}
  else if(t.type===2){if(o.emp)continue;o.nitro=o.cap;o.turbo=7;o.emptyTank=false}
  else if(t.type>=5){
   let w=t.service==='Ammo'?o.slot:t.type-5;
   if(t.service==='Ammo'&&o.ammo[w]>=armory[w][1]&&o.ammo[0]<armory[0][1])w=0;
   if(o.ammo[w]>=armory[w][1])continue;
   o.ammo[w]=armory[w][1]
  }else continue;
  vacuum(o,t);t.cool=16;return true
 }
 return false
}
