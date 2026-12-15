// Simulate the district setup with no network or graphics hardware.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const noop=()=>{},saved={},progress=[];
const draw=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
function boot(){
 const nodes={},element=()=>({
  children:Array.from({length:7},()=>({})),style:{},getContext:()=>draw,append:noop,
  setAttribute:(k,v)=>{if(k==='transform')progress.push(v)},classList:{toggle:noop,remove:noop},toDataURL:noop
 });
 let ctx=vm.createContext({
  document:{getElementById:id=>nodes[id]??=element(),createElement:element},window:{},innerWidth:1220,innerHeight:750,
  requestAnimationFrame:noop,setTimeout:fn=>fn(),console,assert,
  localStorage:{getItem:k=>saved[k]||'{"low":true}',setItem:(k,v)=>saved[k]=v}
 });
 const run=s=>vm.runInContext(s,ctx);
 run(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]);
 ctx.requestAnimationFrame=fn=>fn();
 return run
}
async function check(){
 saved.deathRace97v1=JSON.stringify({low:true,roamDensity:'Off'});
 let run=boot();run("assert.equal(save.roamDensity,'Standard')");
 saved.deathRace97v1=JSON.stringify({low:true,roamDensity:'Off',crowdsChosen:true});
 run=boot();run("assert.equal(save.roamDensity,'Off')");
 delete saved.deathRace97v1;
 run=boot();
 run(`
 // Standard is the default for races and free roam.
 assert.equal(save.raceDensity,'Standard');assert.equal(save.roamDensity,'Standard');
 start(true);assert.equal(people.length,densities.Standard);
 // Choosing Off for free roam empties the streets.
 save.roamDensity='Off';start(true);assert.equal(crowd.length,0);
 for(let key of ['Sparse','Standard','Crowded']){
  save.raceDensity=key;save.roamDensity=key;
  for(let free of [true,false]){
   start(free);assert.equal(people.length,densities[key]);assert.equal(dogs.length,8);
   assert.equal(roaming,free)
  }
 }
 save.raceDensity='Sparse';save.roamDensity='Crowded';persist()`);
 run=boot();
 run(`
 assert.equal(save.raceDensity,'Sparse');assert.equal(save.roamDensity,'Crowded');
 start(true);let bank=save.cash;down(people[0],me);down(dogs[0],me);assert.equal(stats.street,14);
 pause();endRoam();assert.equal(save.cash,bank+14);
 save.roamDensity='Off';const dt=1/60;
 for(save.map=0;save.map<maps.length;save.map++){
  start(true);let length=track.reduce((s,p)=>s+dist(p,at(p.i+1)),0);
  console.log(course[0],Math.round(length)+'m',hazards.length,'hazards');
  assert.equal(bounds.r,736*MAP_SCALE); // District boundary grows with the map.assert.ok(track.every(p=>dist(p,bounds)<bounds.r-24));
  for(let kind of ['pit','launch','oil']){
   const p=hazards.find(p=>p.kind===kind);assert.ok(p,kind);
   Object.assign(me,chassis(me.id),offset(p,0,-4.22),{v:22});
   for(let j=0;j<4;j++)drive(me,dt);
   assert.ok(kind==='pit'?me.spiked>0:me.safe>0);renderRace();
   if(kind==='pit'){
    // Spike pits slow and damage the car but never trap it.
    assert.ok(!me.trapped&&me.v>0&&me.v<=me.speed*PIT_SPEED_SHARE);
    for(let n=0;n<134;n++)drive(me,dt);
    assert.ok(!me.trapped&&me.y===0&&me.v>0&&!me.spiked)
   }else if(kind==='oil'){
    assert.ok(me.slick>2);for(let n=0;n<150;n++)drive(me,dt);assert.equal(me.slick,0)
   }else{
    let peak=0,rot=0;
    for(let n=0;n<170;n++){drive(me,dt);peak=Math.max(peak,me.y);rot=Math.max(rot,me.flip)}
    assert.ok(peak>6&&rot>6.2&&!me.air&&!me.flip)
   }
  }
  if(carrier){
   Object.assign(me,chassis(me.id),offset(carrier,0,-45),{v:28});
   keys={KeyW:true};
   for(let j=0;j<170;j++){drive(me,dt);if(j%32===0)renderRace()}
   assert.ok(me.z>carrier.z+36&&me.v>=28);keys={};
   assert.ok(blockage(offset(carrier,roadside(13),0))); // Tunnel wall moved out with the wider road.assert.ok(!blockage(carrier))
  }
 }
 save.map=0;start(true);
 function corner(lock){
  Object.assign(me,chassis(me.id),at(0),{v:31});
  for(let j=0;j<23;j++)motion(me,dt,1,false,lock,1,35);
  return [me.a,Math.abs(me.side),me.v]
 }
 let a=corner(false),b=corner(true);
 console.log('Turn comparison, ordinary and handbrake',a,b);
 assert.ok(b[0]>a[0]*1.3&&b[1]>a[1]*2&&b[2]<a[2]);
 for(let j=0;j<100;j++)motion(me,dt,1,false,false,0,35);
 assert.ok(me.slide<.01&&Math.abs(me.side)<.1);menu();keys={KeyX:true}
 `);
 await run('launch(false)');
 run("assert.equal(mode,'race');assert.equal(clock,-3);assert.equal(people.length,densities.Sparse);assert.ok(!keys.KeyX&&$('loader').hidden)");
 assert.equal(progress.length,5);
 await run('menu();launch(true)');
 run("assert.equal(clock,0);assert.equal(mode,'race');assert.equal(cars.length,1)");
 console.log('Districts, crowds, saves, ship, handling, pads, recovery and both loading sequences passed.')
}
check().catch(e=>{console.error(e);process.exitCode=1})
