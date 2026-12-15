// Combat and hazard rules, checked against the built game with simulated input.
//   Spike pits: half speed, damage, never a full stop.
//   Rams: the aggressor deals the full hit and takes 40% of it back.
//   Every attack weapon downs pedestrians and dogs.
//   Combat AI: grudges, spreading out, run-up rams, retreats and radio taunts.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},nodes={},storage={},ctx=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
function el(){const tags=new Set();return {style:{},getContext:()=>ctx,children:Array.from({length:7},()=>({})),append:noop,
 toDataURL:noop,setPointerCapture:noop,classList:{add:n=>tags.add(n),remove:n=>tags.delete(n),contains:n=>tags.has(n),toggle:noop}}}
const document={getElementById:id=>nodes[id]??=el(),createElement:el};
const localStorage={getItem:()=>storage.val||'{"low":true}',setItem:(_,v)=>storage.val=v};
const game=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const context=vm.createContext({document,window:{},localStorage,innerWidth:1280,innerHeight:720,requestAnimationFrame:noop,assert,console});
// Each block runs in its own scope so test names don't clash.
const run=code=>vm.runInContext('{'+code+'}',context);
vm.runInContext(game,context);

// ---- Spike pits.
run(`
 Math.random=rng(5);start();clock=1;
 const dt=1/60,pit=hazards.find(p=>p.kind==='pit');
 for(const o of cars)if(o!==me){o.x+=400;o.z+=400}   // Keep rivals well away from the test.
 // Line the player up 14 m before the pit along its length, at full speed, holding the throttle.
 me.a=pit.a;me.x=pit.x-sin(pit.a)*14;me.z=pit.z-cos(pit.a)*14;me.v=me.speed;me.side=0;me.safe=0;me.air=0;me.y=0;
 keys.KeyW=true;
 const before=me.hp;let entered=false,entrySpeed=0,lowest=Infinity,inside=0;
 for(let i=0;i<120;i++){
  const v=me.v;tick(dt);
  if(!entered&&me.spiked>0){entered=true;entrySpeed=v}
  if(me.spiked>0){inside++;lowest=Math.min(lowest,me.v);assert.ok(me.v<=me.speed*PIT_SPEED_SHARE+1e-6,'held to half top speed in the pit')}
 }
 keys.KeyW=false;
 assert.ok(entered,'the player crossed the pit');
 assert.ok(inside>3,'several frames spent in the pit');
 assert.ok(lowest>me.speed*.2,'never brought to a stop: lowest '+lowest.toFixed(1));
 assert.equal(me.trapped,0,'no trapping');
 assert.ok(me.hp<=before-PIT_ENTRY_DAMAGE,'damage taken: '+(before-me.hp).toFixed(1));
 assert.ok(me.spiked===0&&me.v>me.speed*PIT_SPEED_SHARE,'full speed again after leaving');
 console.log('Spike pit: entry '+entrySpeed.toFixed(1)+' m/s, lowest '+lowest.toFixed(1)+', damage '+(before-me.hp).toFixed(1)+', back to '+me.v.toFixed(1));
 // A rival is slowed and damaged the same way.
 const r=cars[1];r.x=pit.x;r.z=pit.z;r.a=pit.a;r.v=r.speed;r.safe=0;r.air=0;r.spiked=0;const rhp=r.hp;
 roadContact(r,dt);
 assert.ok(r.spiked>0&&r.v<=r.speed*PIT_SPEED_SHARE+1e-6&&r.hp<rhp,'rival slowed and damaged');
`);
// ---- Ramming.
run(`
 Math.random=rng(9);start();clock=1;keys.KeyW=false;
 save.mods[2]=0;
 // Park a rival on open ground and drive the player straight into its side at 30 m/s.
 const r=cars[1],hit=(speedA,speedB)=>{
  for(const o of cars){o.hit=0;o.shield=0}
  r.hp=r.max;me.hp=me.max;me.y=r.y=0;me.air=r.air=0;
  r.x=me.x+sin(me.a)*4.4;r.z=me.z+cos(me.a)*4.4;r.a=me.a+PI;r.v=speedB;r.side=0;r.yaw=0;
  me.v=speedA;me.side=0;me.yaw=0;
  resolveCars(me,r);return [me.max-me.hp,r.max-r.hp]
 };
 // Player rams a stationary rival.
 let [mine,theirs]=hit(30,0);
 assert.ok(theirs>60,'a 30 m/s ram is a heavy hit: '+theirs.toFixed(1));
 assert.ok(Math.abs(mine/theirs-RAM_RECOIL_SHARE)<.01,'player takes 40% back: '+(mine/theirs).toFixed(3));
 console.log('Ram at 30 m/s: rival loses '+theirs.toFixed(1)+' ('+(100*theirs/r.max).toFixed(0)+'%), player loses '+mine.toFixed(1));
 // Stationary player rammed by a rival: the rival is the aggressor, so the player takes the full hit.
 r.x=me.x+sin(me.a)*4.4;
 [mine,theirs]=hit(0,30);
 assert.ok(mine>theirs*2,'rammed player takes the bigger share');
 // Equal head-on closing speeds share the damage evenly.
 [mine,theirs]=hit(20,20);
 assert.ok(Math.abs(mine-theirs/RAM_RIVAL_SHARE)<.01||Math.abs(mine-theirs)<.01,'even split head-on');
 // The Garage Ram upgrade adds to the player's hit whichever car is "a".
 save.mods[2]=2;const [,boosted]=hit(30,0);
 me.x+=50;r.x+=50;
 assert.ok(boosted>66*1.4,'ram upgrade applies');
 save.mods[2]=0;
`);
// ---- Weapons against pedestrians and dogs.
run(`
 const dt=1/60,ahead={0:10,1:20,4:14,5:14,6:8,7:10,8:12,9:8,11:20,2:-3,13:-3.6,14:-3.6};
 for(const kind of ['human','dog'])for(const [w,d] of Object.entries(ahead)){
  Math.random=rng(3);start();clock=1;
  for(const o of cars)if(o!==me){o.x+=600;o.z+=600}
  // Clear everyone away, then stand one target in the weapon's path on open road.
  for(const p of crowd){p.x+=900;p.z+=900}
  const p=kind==='dog'?dogs[0]:people[0];
  Object.assign(p,offset(me,0,+d));p.alive=true;p.jam=0;p.y=0;
  me.v=0;me.ammo[w]=armory[w][1];me.slot=+w;me.cool=0;me.jam=0;
  const street=stats.street;shoot(me,+w);
  for(let i=0;i<90&&p.alive;i++){Object.assign(p,{...offset(me,0,+d),y:0});if(+w===9){me.cool=0;shoot(me,9)}tick(dt)}
  assert.equal(p.alive,false,weapons[w]+' should down a '+kind);
  assert.notEqual(stats.street,street,weapons[w]+' scores the '+kind);
 }
 console.log('Every attack weapon downs pedestrians and dogs and scores them.');
`);
// ---- Combat AI.
run(`
 const dt=1/60;
 // Before a free-for-all: shoot one rival from range and only that rival comes for the player.
 Math.random=rng(21);start();clock=1;
 const victim=cars[3];
 for(let i=0;i<6;i++){hurt(victim,8,me,false)}
 for(let i=0;i<60;i++){me.v=0;tick(dt)}
 assert.equal(freeForAll,false,'no free-for-all from a few hits');
 assert.equal(victim.target,me,'the rival that was shot targets the player');
 assert.notEqual(brainOf(victim).mode,'race');
 assert.ok(cars.filter(c=>c!==me&&c!==victim&&c.target===me).length===0,'the others keep racing');
 // A rival rammed by another goes after the rammer.
 const a=cars[5],b=cars[6];
 Object.assign(b,offset(a,0,4.4));b.a=a.a+PI;b.v=0;a.v=30;a.side=b.side=0;a.hit=b.hit=0;a.y=b.y=0;
 resolveCars(a,b);b.ai=0;steerBrain(b,dt);
 assert.equal(b.target,a,'the rammed car hunts the rammer');

 // Free-for-all from the start line: the pack breaks up and fights in different ways.
 Math.random=rng(77);start();clock=1;freeForAll=true;combat=1;for(const o of cars)o.ai=0;
 const spread=()=>{const r=cars.filter(c=>c!==me&&c.hp>0);let s=0,n=0;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){s+=dist(r[i],r[j]);n++}return s/n};
 const startSpread=spread(),h0=cars.map(c=>c.hp),modes=new Set(),cameForMe=new Set();
 for(let i=0;i<60*40;i++){me.v=0;tick(dt);for(const o of cars)if(o!==me&&o.hp>0){modes.add(brainOf(o).mode);if(o.target===me)cameForMe.add(o.id)}}
 const damage=cars.slice(1).reduce((s,c,i)=>s+(h0[i+1]-Math.max(0,c.hp)),0);
 assert.ok(spread()>startSpread*3,'the pack spreads out: '+startSpread.toFixed(0)+' m to '+spread().toFixed(0)+' m');
 for(const m of ['hunt','runup','charge','scavenge'])assert.ok(modes.has(m),'some rival used '+m);
 assert.ok(cameForMe.size>=3,'several rivals came for the player: '+cameForMe.size);
 assert.ok(damage>800,'rivals do real damage to each other: '+damage.toFixed(0));
 console.log('Free-for-all, 40 s: spacing '+startSpread.toFixed(0)+' -> '+spread().toFixed(0)+' m, modes '+[...modes].join('/')+', '+cameForMe.size+' rivals came for the player, '+damage.toFixed(0)+' rival damage');

 // A badly damaged rival retreats to a repair pickup.
 const hurtCar=cars.find(c=>c!==me&&c.hp>0&&brainOf(c).role==='hunter');
 hurtCar.hp=hurtCar.max*.2;hurtCar.ai=0;steerBrain(hurtCar,dt);
 assert.equal(brainOf(hurtCar).mode,'retreat');

 // The player becomes kill leader: a hunter nearby says so on the radio.
 until=0;lastTaunt=-99;me.kills=3;lastLeader=null;
 const voice=cars.find(c=>c!==me&&c.hp>0&&brainOf(c).role==='hunter'&&c!==hurtCar);
 Object.assign(voice,offset(me,0,30));brainOf(voice).lastTaunt=-99;
 watchLeader();
 assert.ok(toast.includes('▸'),'radio taunt shown: '+toast);
 console.log('Radio: '+toast);
`);
// ---- Cameras: Wide chase by default, and the cinematic and top-down views frame the car.
run(`
 assert.equal(save.view,WIDE_CHASE_VIEW,'races start in Wide chase');
 Math.random=rng(3);start();clock=1;time=10;
 for(const view of [CINEMATIC_VIEW,TOP_DOWN_VIEW]){
  save.view=view;
  for(let i=0;i<30;i++){time+=1/30;me.v=20;renderRace()}
  assert.ok([cam.x,cam.y,cam.z,cam.a,cam.pitch].every(Number.isFinite),VIEW_NAMES[view]+' camera is finite');
  const [x,y,z]=point(me.x,(me.y||0)+.5,me.z),sx=W/2+x*F/z,sy=horizon+y*F/z;
  assert.ok(z>1&&sx>0&&sx<W&&sy>0&&sy<H,VIEW_NAMES[view]+' keeps the car on screen');
  if(view===TOP_DOWN_VIEW)assert.ok(cam.pitch>.8&&cam.y>15,'top-down looks steeply down from high up')
 }
 // A kill cuts the cinematic camera to an orbit shot.
 save.view=CINEMATIC_VIEW;cine.lastCut=-99;stats.kills++;time+=.1;renderRace();assert.equal(cine.shot,'orbit');
 save.view=WIDE_CHASE_VIEW
`);
console.log('Combat checks passed.');
