// Free-for-all: attacking rivals builds heat; once enough builds up, every
// driver fights for the rest of the race, each to its own personality (brains.js).
// combat stays positive while it is on.
let freeForAll=false;
// Only the player's explicit recover command can relocate a vehicle.
function recover(o){
 if(o!==me)return;
 resetSuspension(o);
 const p=roaming?nearest(o):at(o.progress);
 Object.assign(o,offset(p,0));o.safe=2;o.v=0;o.stuck=0;o.backout=0;o.target=null;
 follow=o.a;msg('Back on track')
}
// Rejoin on the current section. A chase may end far from the point where
// it started, but it must never skip a gate or move a rival across the map.
function returnLine(o){
 let i=at(o.progress).i;
 let first=0,last=track.length-1;
 for(let gate of gates){
  if(!gate.i)continue;
  if(gate.i>i){last=gate.i-1;break}
  first=gate.i
 }
 let best=Infinity,node=at(o.progress);
 for(let j=first;j<=last;j++){
  const p=track[j],d=(p.x-o.x)**2+(p.z-o.z)**2;
  if(d<best){best=d;node=p}
 }
 return node
}
function manoeuvre(o,diff){
 // Look for space at both ends of the car before reversing out of a jam.
 function room(sign){
  for(let i=3;i<=8;i+=1){
   let p=offset(o,0,i*sign);
   if(blockage(p,.45)||cars.some(c=>c!==o&&Math.abs(c.y-o.y)<1.5&&dist(c,p)<2.3))return i
  }
  return 9
 }
 const back=room(-1),front=room(1);
 o.escapeDir=back>=front||back>=6?-1:1;
 o.escapeSteer=o.escapeDir*(Math.abs(diff)>.25?Math.sign(diff):o.lane>0?-1:1);
 o.backout=.64+.035*(o.id%7);o.stuck=0;
 o.lane=-o.lane;
 return [o.escapeSteer*.56,o.escapeDir,false]
}
function aiDrive(o,dt){
 if(o.backout>0){o.backout-=dt;return [o.escapeSteer*.56,o.escapeDir,false]}
 // Combat first (brains.js); with nothing to fight about the rival races the line.
 const plan=steerBrain(o,dt);
 if(plan)o.rejoin=null;
 else if(!o.rejoin&&dist(o,at(o.progress))>28+ROAD_WIDENING)o.rejoin=returnLine(o);
 let goal=o.rejoin||offset(at(o.progress+3),o.lane);
 let diff=angle(Math.atan2(goal.x-o.x,goal.z-o.z)-o.a),turn=clamp(diff*2.6,-1,1),desired=o.speed*(.87-.48*Math.min(1,Math.abs(diff)));
 if(o.target){
  // Fire when the weapon can bear: rear drops when the target is behind, the rest when lined up.
  const aim=angle(Math.atan2(o.target.x-o.x,o.target.z-o.z)-o.a);
  const rear=o.slot===13||o.slot===14;
  const ready=rear?Math.abs(aim)>2.1:[10,15,16,17,18].includes(o.slot)||Math.abs(aim)<.23;
  if(ready&&dist(o,o.target)<(o.slot===9?19:o.slot===10?35:48)&&
   (o.slot===9||Math.random()<dt*(o.id===4?4:2.6)))shoot(o,o.slot)
 }
 if(!o.air&&!o.frozen&&!o.jam&&Math.abs(o.v)<2)o.stuck+=dt;
 else o.stuck=Math.max(0,o.stuck-dt*2);
 if(o.stuck>1.25)return manoeuvre(o,plan?plan[0]:diff);
 return plan||[turn,o.v<desired?1:-.52,false]
}
function drive(o,dt){
 for(let k of ['cool','hit','turbo','shield','fury','jam'])o[k]=Math.max(0,o[k]-dt);
 o.boosting=false;
 if(updateDevices(o,dt)||roadContact(o,dt))return;
 let user=o===me,[turn,gas,boost]=user?[+!!(keys.ArrowRight||keys.KeyD)-!!(keys.ArrowLeft||keys.KeyA),+!!(keys.ArrowUp||keys.KeyW)-!!(keys.ArrowDown||keys.KeyS),keys.ShiftLeft||keys.ShiftRight]:aiDrive(o,dt);
 o.flash=Math.max(0,o.flash-dt);o.frozen=Math.max(0,o.frozen-dt);if(o.frozen>0){gas*=.28;turn*=.45;o.v*=Math.exp(-dt*1.35)}
 if(!keys.Space||o.fireTap)o.releaseFire=false;
 if(user&&(keys.Space||o.fireTap)&&!o.releaseFire){
  o.fireTap=false;
  const w=o.slot,n=o.ammo[w];shoot(o,w);
  if(w>=10&&o.ammo[w]<n)o.releaseFire=true
 }
 if(user&&roaming)o.hp=me.max;
 if(user)o.hp=Math.min(o.max,o.hp+dt*save.mods[8]*.85);
 let drift=user&&keys.KeyX;
 if(o.jam>0){gas=0;turn=.32*sin(clock*9)}
 if(o.emp){turn=o.steer=o.turnRate=0;o.turbo=0}
 if(o.wet&&!o.emp)turn+=sin(clock*12+o.id)*.36;
 if(o.flat&&!o.emp)turn=turn*.68+o.flat*(.22+.09*sin(o.spin));
 boost=boostState(o,boost,gas,dt);
 if(applySites(o,dt))return;
 if(o.invert&&!o.emp)turn=-turn;
 const weight=o.junk.length?1-.072*o.junk.filter(j=>j.age>=.34).length:1;
 const drag=weight*(o.flat?.68:1)*(o.melt?.54:1)*(o.wet?.61:1);
 let top=o.speed*(boost?1.48:1)*drag;
 if(o.spiked>0){
  // In a spike pit: half top speed, and anything faster bleeds off quickly but never to a stop.
  top*=PIT_SPEED_SHARE;
  const limit=o.speed*PIT_SPEED_SHARE;
  if(Math.abs(o.v)>limit)o.v=Math.sign(o.v)*Math.max(limit,Math.abs(o.v)*Math.exp(-dt*6))
 }
 motion(o,dt,gas*drag,boost,drift,turn,top);
 rampSide(o);hitScenery(o);
 let p=nearest(o),d=dist(p,o);
 let delta=(p.i-at(o.progress).i+track.length)%track.length;
 if(delta>track.length/2)delta-=track.length;
 if(!user){
 if(o.rejoin&&dist(o,o.rejoin)<10){
  o.progress+=o.rejoin.i-at(o.progress).i;
  o.rejoin=null
 }else if(Math.abs(delta)<=3&&d<roadside(15)){
  o.progress+=delta;o.rejoin=null
 }
 }else if(!roaming){
 let gate=nextGate(),last=stage===0?0:(gates[(stage-1)%9].i||0),lap=Math.floor(stage/9),end=gate.i||track.length;
 if(!stage&&o.progress<0&&p.i>=track.length-2&&d<roadside(16))o.progress=p.i-track.length;
 if(p.i>=last&&p.i<end&&d<roadside(16))o.progress=lap*track.length+p.i;
 let forward=(o.x-gate.x)*sin(gate.a)+(o.z-gate.z)*cos(gate.a);
 if(dist(o,gate)<roadside(13.6)&&forward>=0&&forward<5&&o.v*cos(o.a-gate.a)>0){
 o.progress=lap*track.length+end;stage++;
 beep(670,.15,970);msg(stage===(save.laps-1)*9?'Final lap':'Gate '+((stage-1)%9+1)+' / 9',.65)
 }
 if(d>roadside(17)&&Math.abs(o.v)>26)o.v*=Math.exp(-dt*.42)
 }
 if(user&&dist(o,bounds)>bounds.r-16&&until<clock)msg('District edge',.6);
 
 
}
function tick(dt){
 if(wreck){wreckTick(dt);return}
 clock+=dt;if(clock<0){if(ready!==Math.ceil(-clock)){ready=Math.ceil(-clock);beep(410,.15,400)}return}
 if(ready){ready=0;beep(800,.4,900);msg('GO',.75)}
 shake=Math.max(0,shake-dt);heat=Math.max(0,heat-dt*.33);combat=freeForAll?1:Math.max(0,combat-dt);
 // Starting a free-for-all: every rival picks a new target straight away, silently.
 if(!roaming&&heat>=2.5){if(!freeForAll){freeForAll=true;combat=1;for(let o of cars)o.ai=0}heat=0;lastAttack=clock}
 updateEncounters(dt);
 if(!roaming)watchLeader();
 for(let o of cars)if(o.hp>0)drive(o,dt);
 debris(dt);flyBolts(dt);roadEffects(dt);
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++)resolveCars(cars[i],cars[j]);
 moveCrowd(dt);
 for(let t of items){if(t.cool>0){t.cool-=dt;continue}
 if(t.type>=5){getGear(t,dt);continue}
 if(me.hp>0&&me.y<1.8&&dist(me,t)<2.55&&!(t.type===2&&me.emp)){
  t.cool=t.type?24:9999;beep(510,.15,900);msg(loot[t.type]+(t.type?'':' +20'),.85);
  if(!t.type)stats.scrap+=20;
  else if(t.type===1)service(me);
  else if(t.type===2){me.turbo=7;me.nitro=me.cap;me.emptyTank=false}
  else me[t.type===3?'shield':'fury']=7
 }else if(t.type===1||t.type===2){
  if(!dronePickup(t)&&t.type===1){
   // Rivals use a repair for a flat tyre, or when they came here to patch up (brains.js retreat).
   const c=cars.find(c=>c!==me&&c.hp>0&&(c.flat||c.brain?.mode==='retreat')&&dist(c,t)<2.5);
   if(c){service(c);t.cool=16}
  }
 }
 }
 for(let m of mines){m.life-=dt;if(cars.some(c=>c!==m.owner&&c.hp>0&&dist(c,m)<3)||crowd.some(p=>p.alive&&dist(p,m)<2)){splashDamage(m,m.owner,66);m.life=0}}
 mines=mines.filter(m=>m.life>0);
 advanceFx(dt);
 if(wreck)return;
 rank=1+cars.filter(o=>o!==me&&o.hp>0&&(!me.hp||o.progress>me.progress)).length;follow+=angle(me.a-follow)*Math.min(1,dt*7);
 if(roaming){me.hp=me.max;return}
 if(!me.hp)detonate(me);
 else if(cars.slice(1).every(o=>!o.hp))finish('Last car standing',true);
 // Streets cleared once 90% of humans are down and none are still mid-effect (burning or stunned).
 else if(people.length&&!humansLeftToClear()&&!people.some(p=>!p.alive&&p.remaining>0)&&stats.down>0)finish('Streets cleared',true);
 else if(me.progress>=lapGoal)finish('First across',true);
 else if(cars.some(o=>o.hp>0&&o.progress>=lapGoal))finish('Outraced',false)
}
