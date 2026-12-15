// Encounter sites belong to a single run. A respawn or graphics change keeps
// their state. Start again to roll a fresh layout, including in Free Roam.
let sites=[],bridge,storm,wagon,hauler;
const siteData={
 bridge:['Span','#4eecfc'],acid:['Acid','#aaff32'],radiation:['Rad','#ffe13c'],
 storm:['Ash','#e6b491'],wagon:['Refuse','#ff4e82'],truck:['Rig','#ff933a']
};
function localXZ(p,o){
 const dx=o.x-p.x,dz=o.z-p.z;
 return [dx*cos(p.a)-dz*sin(p.a),dx*sin(p.a)+dz*cos(p.a)]
}
function prepareEncounters(){
 sites=[];
 const r=rng((Math.random()*4294967296)^runId*7919);
 const pool=shuffle(track.filter(p=>dist(p,at(0))>92&&(!carrier||dist(p,carrier)>53)&&
  !gates.some(g=>dist(g,p)<31)&&!ramps.some(g=>dist(g,p)<23)&&!hazards.some(g=>dist(g,p)<14)),r);
 function clear(p,w){
  return !obstacles.some(q=>!q.fragile&&contact(q,p.x,p.z,w))
 }
 function next(kind,locate,space=78){
  for(let gap of [space,45,23])for(let p of pool){
   if(sites.some(s=>dist(s,p)<gap))continue;
   const site=locate(p);if(!site)continue;
   if(sites.some(s=>dist(s,site)<gap*.72))continue;
   let [label,color]=siteData[kind],result={...site,kind,label,color};
   sites.push(result);return result
  }
  throw Error('No free site for '+kind)
 }
 // Check the entire bypass, including both junctions, against solid scenery.
 bridge=next('bridge',p=>{
  if(Math.abs(angle(at(p.i+3).a-at(p.i-3).a))>.45)return;
  let sign=r()<.5?1:-1;
  for(let side of [sign,-sign]){
   let ok=true;
   for(let j=-24;j<=24;j+=3){
    let x=roadside(side*16)*clamp((26-Math.abs(j))/14,0,1);
    if(!clear(offset(p,x,j),3.6)){ok=false;break}
   }
   if(ok)return {...p,side,crossings:0,armed:0,broken:false}
  }
 });
 // The rig follows a clear crossing, never a teleport across the circuit.
 hauler=next('truck',p=>{
  for(let x=-24-ROAD_WIDENING;x<=24+ROAD_WIDENING;x+=3)if(!clear(offset(p,x),3.3))return;
  const side=r()<.5?1:-1;
  if(dist(offset(p,roadside(side*19)),nearest(offset(p,roadside(side*19))))<=roadside(12))return;
  return {...offset(p,roadside(side*19)),home:p,side,phase:0,wait:r()*4}
 });
 hauler.a=hauler.home.a-hauler.side*PI/2;
 wagon=next('wagon',p=>{
  let q=offset(p,(r()<.5?1:-1)*(25+ROAD_WIDENING+17*r()));
  if(dist(q,nearest(q))>roadside(19)&&clear(q,4))return {...q,home:q,y:4.5,jitter:r,cool:1,target:null,fire:0}
 });
 next('acid',p=>offset(p,(r()<.5?-1:1)*3.2*ROAD_SPREAD));
 next('radiation',p=>offset(p,(r()<.5?-1:1)*2.2*ROAD_SPREAD));
 storm=next('storm',p=>({...p,age:-1,density:0}));
 if(save.map===0||save.map===4)storm.label='Sand';
 // Keep collectible counts intact, moving anything above the gap onto the approach.
 for(const t of items)if(dist(t,bridge)<11){
  let [x,z]=localXZ(bridge,t);
  if(Math.abs(x)<roadside(10)&&Math.abs(z)<8)Object.assign(t,offset(bridge,x,z-19))
 }
}
function bridgeContact(o,b){
 const [x,z]=localXZ(b,o);
 if(Math.abs(z)>28||Math.abs(x)>roadside(22))return false;
 if(!b.broken){
  if(Math.abs(x)<roadside(10)&&Math.abs(z)<5&&!o.onDeck)o.onDeck=Math.sign(z)||-1;
  if(o.onDeck&&Math.abs(z)>7){
   if(o.onDeck*z<0)b.crossings++;
   o.onDeck=0;
   if(b.crossings>=3&&!b.armed)b.armed=1.15
  }
  return false
 }
 if(Math.abs(x)>roadside(10.45)){if(!o.air)o.v*=.992;return false}
 if(o.air||o.y>.3||o.safe)return false;
 const ahead=o.v*cos(o.a-b.a);
 if(Math.abs(z)>=6.8&&Math.abs(z)<9.5&&ahead*z<0&&Math.abs(ahead)>=22){
  o.air=1;o.vy=8.4;o.bounce=1.3;return false
 }
 if(Math.abs(z)<6.8){
  o.trapped=1.66;o.v=o.side=o.turnRate=0;o.y=-.59;
  if(o===me)msg('Sinkhole · '+hint('KeyR')+' recover',1.6);
  hurt(o,16,null);return true
 }
 return false
}
function applySites(o,dt){
 o.invert=Math.max(0,o.invert-dt);
 o.acid=Math.max(0,o.acid-dt);
 let inField=false;
 for(const p of sites){
  if(Math.abs(o.x-p.x)>40||Math.abs(o.z-p.z)>40)continue;
  if(p===bridge){
   if(bridgeContact(o,p))return true;
   continue
  }
  if(p.kind==='acid'&&!o.air&&o.y<.3&&dist(p,o)<7.1){
   o.acid=.57;
   if(clock>=o.nextBurn){o.nextBurn=clock+.27;hurt(o,3,null);if(!o.hp)return true}
  }
  if(p.kind==='radiation'&&dist(p,o)<10.6){
   inField=true;
   if(o.boosting&&Math.abs(o.v)>19){o.invert=0;continue}
   if(!o.radiated&&!o.shield&&!o.emp)o.invert=.85
  }
 }
 o.radiated=inField;
 return false
}
function updateEncounters(dt){
 if(bridge.armed>0&&!bridge.broken){
  bridge.armed-=dt;
  if(bridge.armed<=0){
   bridge.broken=true;
   soundAt(bridge,'wreck',.89,.83,145)
   if(dist(me,bridge)<85){msg('Bridge down · jump or detour',2);shake=.19}
   for(let j=-4;j<=4;j++)sparks(offset(bridge,j*2*ROAD_SPREAD),4,'#cb874d',.4)
  }
 }
 if(storm.age<0&&dist(me,storm)<34){storm.age=0;msg(storm.label+' storm · watch radar',1.3)}
 if(storm.age>=0&&storm.age<7){
  storm.age+=dt;storm.density=clamp(Math.min(storm.age*1.5,(7-storm.age)*.8),0,1)
 }
 let t=hauler;
 t.wait-=dt;
 if(t.wait<=0){
  t.phase+=dt*.18;
  const k=t.phase;
  const x=roadside(t.side*19)*cos(k),z=-3.4*sin(2*k);
  const q=offset(t.home,x,z);
  t.a=Math.atan2(q.x-t.x,q.z-t.z);t.x=q.x;t.z=q.z
 }
 t.c=cos(t.a);t.s=sin(t.a);t.w=1.92;t.l=5.22;
 for(const o of cars){
  if(!o.hp||o.y>3.05||dist(o,t)>9)continue;
  for(let j of [0,1.32,-1.32]){
   const q=offset(o,0,j),hit=contact(t,q.x,q.z,1.06);
   if(!hit)continue;
   o.x+=hit.nx*(hit.depth+.02);o.z+=hit.nz*(hit.depth+.02);
   if(clock>o.rigHit){
    o.rigHit=clock+1.3;
    let shove=hit.nx*cos(o.a)-hit.nz*sin(o.a);
    bend(o,-hit.nx,-hit.nz,13);hurt(o,13+Math.abs(o.v)*.44,null);
    o.v*=.37;o.side+=shove*13;o.yaw+=shove*.72;
    if(o===me)msg('Scavenger rig',.85)
   }
   break
  }
 }
 const w=wagon;
 w.cool-=dt;w.fire=Math.max(0,w.fire-dt);
 if(w.cool<=0){
  let best=87,focus=null;
  for(const o of cars){
   const d=dist(o,w);
   if(!o.hp||d>best||dist(o,nearest(o))<=roadside(11))continue;
   let blocked=false;
   for(let j=2;j<d-1;j+=2){
    const u=j/d;
    if(blockage({x:mix(w.x,o.x,u),z:mix(w.z,o.z,u)},mix(w.y,1,u))){blocked=true;break}
   }
   if(!blocked){focus=o;best=d}
  }
  w.target=focus;
  w.cool=focus?1.02+w.jitter()*1.24:.4;
  if(focus){
   w.fire=.17;hurt(focus,11,null);
   soundAt(w,'plasma',.61,.95,116)
   if(focus===me)msg('Refuse Wagon · return to road',1.1)
  }
 }
 if(w.target&&(!w.target.hp||dist(w,w.target)>95||dist(w.target,nearest(w.target))<=roadside(11)))w.target=null;
 const goal=w.target||w.home,d=dist(w,goal);
 if(d>.05){
  w.a=Math.atan2(goal.x-w.x,goal.z-w.z);
  if(!w.target||d>17){
   const q=offset(w,0,Math.min(d,dt*(w.target?9:5)));
   if(dist(q,nearest(q))>roadside(13)&&dist(q,w.home)<64&&!blockage(q,4))Object.assign(w,q)
  }
 }
 w.y=4.6+.31*sin(clock*2.35)
}
function siteNotice(){
 if(me.invert)return 'Radiation · steering reversed';
 if(me.acid)return 'Acid · losing grip';
 if(bridge&&dist(bridge,me)<48){
  if(bridge.broken)return 'Jump at 80 km/h · cyan detour';
  if(bridge.armed)return 'Span collapsing'
 }
 return ''
}
