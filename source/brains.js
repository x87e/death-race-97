// =============================================================================
// Rival combat brains.
//
// Every rival has a personality (its role) and a memory of who has hurt it (its
// grudges). Every half second or so it re-thinks what to do; in between it steers
// towards whatever that decision needs. The racing line in aiDrive() is the
// fallback whenever a rival has nothing to fight about.
//
// Roles
//   hunter     goes after the kill leader, the player and anyone it holds a grudge
//              against; keeps a firing distance when it has a ranged weapon.
//   brawler    rams. Backs off to a run-up point, then charges at full boost.
//   scavenger  collects weapons first, then picks on the most damaged car nearby.
//   survivor   keeps racing; only fights whoever hurt it, and retreats early.
//
// Modes (brain.mode)
//   race       follow the racing line (aiDrive's normal driving)
//   hunt       close in on the target and shoot it; circle it when too close
//   runup      drive away from the target to a point on the road 32-60 m off it
//   charge     full throttle and nitro straight at where the target will be
//   scavenge   drive over a weapon pickup
//   retreat    badly damaged: drive over a repair pickup, or race away
//
// Before a free-for-all starts, only a rival with a grudge fights (it hunts the
// car that hurt it) and everyone else keeps racing. Once the free-for-all is on,
// everyone fights to their role for the rest of the race. The same rules apply to
// the player as to any rival: nobody targets the player just for being the player,
// but hunters lean towards the human driver and the kill leader draws a crowd.
// =============================================================================

// Personality of each driver id, in game.js roster order.
const RIVAL_ROLE=['brawler','hunter','brawler','hunter','scavenger','scavenger','hunter','survivor',
 'hunter','scavenger','brawler','survivor','scavenger','hunter','brawler','survivor'];

const BRAIN={
 THINK_MIN:.45,THINK_SPREAD:.6,     // Seconds between decisions (randomised so rivals don't think in step).
 GRUDGE_HALF_LIFE:25,              // A grudge halves every 25 s without fresh damage.
 GRUDGE_PER_HP:1/30,               // Grudge earned per hit point of damage taken.
 GRUDGE_RAM:.6,                    // Extra grudge for being rammed, however light the hit.
 GRUDGE_ACT:1,                     // Grudge at which a rival breaks off to settle it.
 RETREAT_SHARE:{hunter:.3,brawler:.22,scavenger:.35,survivor:.45},   // Hull share that sends each role to repair.
 RETREAT_RESUME:.75,               // Hull share at which a retreating rival rejoins the fight.
 RETREAT_TIME:9,                   // Longest a retreat lasts if no repair is reachable.
 REPAIR_RANGE:260,                 // Farthest a rival will drive for a repair pickup (m).
 WEAPON_RANGE:170,                 // Farthest a rival will drive for a weapon pickup (m).
 RUNUP_MIN:32,RUNUP_MAX:60,        // Run-up distance from the target (m).
 RUNUP_TIME:7,                     // Longest a run-up lasts before charging anyway (s).
 CHARGE_TIME:5,                    // Longest a charge lasts (s).
 STANDOFF:22,                      // Distance a shooter tries to keep from its target (m).
 CROWD_LIMIT:3,                    // Above this many attackers a target is heavily penalised.
 LEADER_KILLS:2,                   // Kills needed to count as the leader everyone hunts.
 TAUNT_GAP:7,TAUNT_CAR_GAP:25,     // Seconds between any two radio taunts, and between one driver's.
 TAUNT_RANGE:140                   // Only drivers this close to the player get on the radio (m).
};
// How each role scores a possible target: weights for nearness, grudge, being the
// kill leader, being the player, and being badly damaged.
const ROLE_TASTE={
 hunter:{near:1,grudge:1,leader:1.4,player:.55,weak:.3},
 brawler:{near:1.6,grudge:1.3,leader:.8,player:.3,weak:.2},
 scavenger:{near:.8,grudge:1,leader:.6,player:.2,weak:1},
 survivor:{near:.3,grudge:1.5,leader:0,player:0,weak:0}
};
// Radio lines, by event. The driver's first name is put in front.
const TAUNTS={
 grudge:["You'll pay for that.","Big mistake.","Now it's personal.","I've got your number.","That's going to cost you."],
 leader:["Everyone wants a piece of you.","Top of the board? Not for long.","There's a price on your head.","Leader's the target. That's you."],
 charge:["Here I come!","Brace yourself.","Hold still.","Coming through!"],
 retreat:["I'll be back for you.","Patching up. Don't go anywhere.","This isn't over."]
};
let lastTaunt=-99,lastLeader=null;

function brainOf(o){
 return o.brain||(o.brain={role:RIVAL_ROLE[o.id]||'hunter',mode:'race',goal:null,until:0,grudge:new Map(),thought:clock,lastTaunt:-99,pickup:null})
}
// Put a line from driver o on the radio if it concerns the player and the channel is free.
function taunt(o,kind){
 const b=brainOf(o);
 if(o===me||!o.hp||clock-lastTaunt<BRAIN.TAUNT_GAP||clock-b.lastTaunt<BRAIN.TAUNT_CAR_GAP||until>clock||dist(o,me)>BRAIN.TAUNT_RANGE)return;
 const lines=TAUNTS[kind];
 msg(drivers[o.id][0].toUpperCase()+' ▸ '+lines[Math.floor(Math.random()*lines.length)],1.7);
 lastTaunt=b.lastTaunt=clock
}
// Called by hurt(): the victim remembers who did it. A big enough grudge makes it
// re-think straight away, which pulls it out of whatever it was doing.
function noteAttack(victim,by,amount,ram=false){
 if(!by||by===victim||victim===me||!victim.hp)return;
 const b=brainOf(victim),before=b.grudge.get(by)||0,after=before+amount*BRAIN.GRUDGE_PER_HP+(ram?BRAIN.GRUDGE_RAM:0);
 b.grudge.set(by,after);
 if(before<BRAIN.GRUDGE_ACT&&after>=BRAIN.GRUDGE_ACT){
  if(by===me)taunt(victim,'grudge');
  if(b.mode!=='retreat')victim.ai=Math.min(victim.ai,.1)
 }
}
// Car with the most kills, if it has enough to count.
function killLeader(){
 let best=null;
 for(const c of cars)if(c.hp>0&&(c.kills||0)>=BRAIN.LEADER_KILLS&&(!best||c.kills>best.kills))best=c;
 return best
}
// Does o hold anything better than the machine gun?
function hasRanged(o){return o.ammo.some((n,w)=>w>0&&w<9&&n>0)||o.ammo[9]>0}
// Nearest pickup of one kind that is available now.
function nearestPickup(o,test,range){
 let best=null,d=range;
 for(const t of items)if(t.cool<=0&&!t.lock&&test(t)){const r=dist(o,t);if(r<d){d=r;best=t}}
 return best
}
// Choose who to fight. Higher score wins.
function chooseTarget(o,b){
 const taste=ROLE_TASTE[b.role],leader=killLeader(),hunters=new Map();
 for(const c of cars)if(c!==o&&c.hp>0&&c.target)hunters.set(c.target,(hunters.get(c.target)||0)+1);
 let best=null,score=-Infinity;
 for(const c of cars){
  if(c===o||c.hp<=0)continue;
  const grudge=b.grudge.get(c)||0;
  if(!freeForAll&&grudge<BRAIN.GRUDGE_ACT)continue;   // Before a free-for-all, only settle scores.
  if(b.role==='survivor'&&grudge<BRAIN.GRUDGE_ACT)continue;
  const crowd=hunters.get(c)||0;
  let s=taste.near*60/(dist(o,c)+25)+taste.grudge*Math.min(4,grudge)+(c===leader?taste.leader:0)+
   (c===me?taste.player:0)+taste.weak*(1-c.hp/c.max)+Math.random()*.35;
  if(crowd>=BRAIN.CROWD_LIMIT)s-=2;else s-=.25*crowd;   // Spread out: don't all pile onto one car.
  if(s>score){score=s;best=c}
 }
 return best
}
// A point on the road between RUNUP_MIN and RUNUP_MAX from the target, as close to
// o as possible, with a little sideways scatter so charges come from different angles.
function runupPoint(o,t){
 const base=nearest(t).i;let best=null,bd=Infinity;
 for(let k=-26;k<=26;k+=2){
  const p=at(base+k),d=dist(p,t);
  if(d<BRAIN.RUNUP_MIN||d>BRAIN.RUNUP_MAX)continue;
  const r=dist(p,o);if(r<bd){bd=r;best=p}
 }
 return best?offset(best,(Math.random()-.5)*2*LANE_WIDTH):offset(o,0,-BRAIN.RUNUP_MIN)
}
// One decision. Sets brain.mode, o.target and brain.goal.
function think(o){
 const b=brainOf(o),elapsed=clock-b.thought;b.thought=clock;
 const fade=Math.pow(.5,elapsed/BRAIN.GRUDGE_HALF_LIFE);
 for(const [c,g] of b.grudge){if(!c.hp||g*fade<.05)b.grudge.delete(c);else b.grudge.set(c,g*fade)}
 o.ai=BRAIN.THINK_MIN+Math.random()*BRAIN.THINK_SPREAD;
 const share=o.hp/o.max,maxGrudge=Math.max(0,...b.grudge.values());
 // Nothing to fight about: race.
 if(!freeForAll&&maxGrudge<BRAIN.GRUDGE_ACT){b.mode='race';o.target=null;return}
 // Badly hurt: go and get repaired, then come back. Keep going until patched up or out of time.
 if(b.mode==='retreat'&&(share<BRAIN.RETREAT_RESUME&&clock<b.until))return;
 if(share<BRAIN.RETREAT_SHARE[b.role]&&b.mode!=='retreat'){
  b.mode='retreat';b.until=clock+BRAIN.RETREAT_TIME;o.target=null;
  b.pickup=nearestPickup(o,t=>t.type===1,BRAIN.REPAIR_RANGE);
  if(dist(o,me)<60)taunt(o,'retreat');
  return
 }
 // Scavengers arm up first; anyone with only the machine gun sometimes detours for a weapon.
 if((b.role==='scavenger'||Math.random()<.3)&&!hasRanged(o)){
  const t=nearestPickup(o,t=>t.type>=5,BRAIN.WEAPON_RANGE);
  if(t){b.mode='scavenge';b.pickup=t;o.target=null;return}
 }
 const target=chooseTarget(o,b);
 if(!target){b.mode='race';o.target=null;return}
 const changed=target!==o.target;o.target=target;
 // Brawlers, and anyone with nothing to shoot, fight by ramming from a run-up.
 if(b.role==='brawler'||!hasRanged(o)&&b.role!=='survivor'){
  if(changed||b.mode!=='runup'&&b.mode!=='charge'){b.mode='runup';b.goal=runupPoint(o,target);b.until=clock+BRAIN.RUNUP_TIME}
  return
 }
 b.mode='hunt'
}
// The kill leader changes: hunters hear about it on the radio if it's the player.
function watchLeader(){
 const leader=killLeader();
 if(leader&&leader!==lastLeader&&leader===me){
  const voice=cars.find(c=>c!==me&&c.hp>0&&brainOf(c).role==='hunter'&&dist(c,me)<BRAIN.TAUNT_RANGE);
  if(voice)taunt(voice,'leader')
 }
 lastLeader=leader
}
// Steering for the current decision: [turn, gas, boost], or null to race.
function steerBrain(o,dt){
 const b=brainOf(o);
 o.ai-=dt;
 if(o.ai<=0||o.target&&!o.target.hp||b.pickup&&b.pickup.cool>0&&b.mode==='scavenge')think(o);
 const drive=(goal,boost=false,gas=1)=>{
  const diff=angle(Math.atan2(goal.x-o.x,goal.z-o.z)-o.a),turn=clamp(diff*2.6,-1,1);
  // Lift off for very sharp turns so the car comes round instead of sliding wide.
  return [turn,Math.abs(diff)>1.3&&o.v>15?.15:gas,boost&&Math.abs(diff)<.35]
 };
 const t=o.target;
 switch(b.mode){
  case 'scavenge':return b.pickup?drive(b.pickup):null;
  case 'retreat':
   if(b.pickup&&b.pickup.cool<=0)return drive(b.pickup,true);
   return null;                                          // No repair in reach: race away from the fight.
  case 'runup':{
   if(!t)return null;
   if(dist(o,b.goal)<10||clock>b.until||dist(o,t)>BRAIN.RUNUP_MAX){b.mode='charge';b.until=clock+BRAIN.CHARGE_TIME;if(t===me)taunt(o,'charge')}
   return drive(b.goal,dist(o,b.goal)>25)
  }
  case 'charge':{
   if(!t)return null;
   const d=dist(o,t),lead=Math.min(1.1,d/45);
   const aim={x:t.x+sin(t.a)*t.v*lead,z:t.z+cos(t.a)*t.v*lead};
   const diff=Math.abs(angle(Math.atan2(t.x-o.x,t.z-o.z)-o.a));
   // Hit, overshot or ran out of time: go round for another run.
   if(d<4.5||d<14&&diff>1.7||clock>b.until){b.mode='runup';b.goal=runupPoint(o,t);b.until=clock+BRAIN.RUNUP_TIME;return drive(b.goal)}
   return drive(aim,d>9)
  }
  case 'hunt':{
   if(!t)return null;
   const d=dist(o,t);
   if(d<BRAIN.STANDOFF*.6){
    // Too close for a shooter: circle out to firing distance on whichever side we're already on.
    const side=Math.sign((o.x-t.x)*cos(t.a)-(o.z-t.z)*sin(t.a))||1;
    return drive({x:t.x+cos(t.a)*side*BRAIN.STANDOFF,z:t.z-sin(t.a)*side*BRAIN.STANDOFF})
   }
   return drive(t,d>70)
  }
 }
 return null
}
