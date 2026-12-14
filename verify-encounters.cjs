// Focused integration checks against the built game with simulated browser input.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},nodes={},touch=[],storage={},ctx=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
function el(){const tags=new Set();return {style:{},getContext:()=>ctx,children:Array.from({length:7},()=>({})),append:b=>touch.push(b),
 toDataURL:noop,setPointerCapture:noop,classList:{add:n=>tags.add(n),remove:n=>tags.delete(n),contains:n=>tags.has(n),toggle:noop}}}
const document={getElementById:id=>nodes[id]??=el(),createElement:el};
const localStorage={getItem:()=>storage.val||'{"low":true}',setItem:(_,v)=>storage.val=v};
const game=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const boot=()=>{let context=vm.createContext({document,window:{},localStorage,innerWidth:390,innerHeight:844,requestAnimationFrame:noop,assert,console,touch});
 const run=code=>vm.runInContext(code,context);run(game);return run};
let run=boot();
run(`
 Math.random=rng(701);
 assert.equal(save.difficulty,1);chooseDifficulty();
 for(const [name,line] of difficulties)assert.ok(ui.innerHTML.includes(line));
 save.difficulty=3;persist()
`);
run=boot();
run(`
 Math.random=rng(12);assert.equal(save.difficulty,3);
 const dt=1/60;
 for(save.map=0;save.map<5;save.map++){
  let full,previous,layout;
  for(save.difficulty=0;save.difficulty<4;save.difficulty++){
   start();clock=1;
   if(!raceLevel)full=items.length;
   const count=items.filter(t=>t.type).length,health=items.filter(t=>t.type===1).length;
   assert.equal(items.length,Math.round(full*[1,.7,.6,.55][raceLevel]));
   assert.equal(me.max,Math.round(drivers[me.id][6]*4*[1.15,1,1,.85][raceLevel]));
   assert.ok(cars.slice(1).every(c=>c.max===drivers[c.id][6]*4));
   if(raceLevel)assert.ok(health<previous);
   if(raceLevel===2)assert.equal(health,Math.round(count/7));
   if(raceLevel===3)assert.ok(!items.some(t=>t.type===1||t.service==='Repair'));
   previous=health;
   for(let j=0;j<19;j++)assert.ok(items.some(t=>!t.service&&t.type===j+5));
   assert.equal(new Set(sites.map(p=>p.kind)).size,6);assert.equal(sites.length,6);
   assert.ok(!cars.includes(wagon)&&!cars.includes(hauler));
   for(let p of [wagon,hauler])assert.ok(dist(p,nearest(p))>11);
   const now=sites.map(p=>p.x+' '+p.z).join('/');
   assert.notEqual(now,layout);layout=now;
   for(let p of sites){
    Object.assign(me,offset(p,0,-14));follow=me.a;renderRace()
   }
  }
  console.log(course[0],full,'full drops, four supply levels and all six sites passed')
 }
 save.map=0;save.difficulty=1;start();clock=20;
 const before=sites;respawn();assert.equal(sites,before);me.shield=0;
 let acidSite=sites.find(p=>p.kind==='acid'),rad=sites.find(p=>p.kind==='radiation');
 const put=(p,z=0)=>Object.assign(me,chassis(me.id),offset(p,0,z),{shield:0,boosting:false,v:24,hp:me.max});
 put(acidSite);applySites(me,dt);assert.ok(me.hp<me.max&&me.acid);
 put(rad);keys.KeyD=true;drive(me,dt);assert.ok(me.steer<0&&me.invert);
 put(rad);keys.KeyW=keys.ShiftLeft=true;drive(me,dt);assert.ok(!me.invert&&me.steer>0);keys={};
 for(let o of cars.slice(1,4)){
  Object.assign(o,offset(bridge,0,-2));bridgeContact(o,bridge);
  Object.assign(o,offset(bridge,0,8));bridgeContact(o,bridge)
 }
 assert.equal(bridge.crossings,3);assert.ok(!bridge.broken);
 for(let j=0;j<72;j++)updateEncounters(dt);
 assert.ok(bridge.broken);put(bridge,-9);bridgeContact(me,bridge);assert.ok(me.air);
 put(bridge);bridgeContact(me,bridge);assert.ok(me.trapped);
 Object.assign(me,chassis(me.id),offset(bridge,bridge.side*16));bridgeContact(me,bridge);assert.ok(!me.trapped);
 put(storm);for(let j=0;j<70;j++)updateEncounters(dt);
 assert.equal(storm.density,1);renderRace();
 for(let j=0;j<480;j++)updateEncounters(dt);assert.equal(storm.density,0);
 put(hauler);let old=me.hp;updateEncounters(dt);assert.ok(me.hp<old&&me.rigHit>clock);
 cars=[me];put(nearest(wagon));wagon.cool=0;updateEncounters(dt);assert.equal(me.hp,me.max);
 put(wagon);wagon.cool=0;updateEncounters(dt);assert.ok(me.hp<me.max&&wagon.fire);
 for(let id of [0,16,18]){
  selectDriver(id);chooseKit();
  for(let i=0;i<19;i++){
   previewKit(i);showroom();
   assert.equal(showroomSlot(),i);
   assert.equal(frontSlot({slot:i},true),i===15||i===16?i:0)
  }
 }
 console.log('Saved difficulty, acid, steering reversal and boost, crossing count, gap, bypass, storm, rig, patrol and 57 previews passed.')
`)
