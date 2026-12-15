const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const noop=()=>{},nodes={},draws=new Map(),state={},saved={};
let buffer;
const context=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
const gl=new Proxy({
 FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>1,
 createShader:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
 getUniformLocation:(_,k)=>k,uniform1f:(k,x)=>state[k]=x,uniform4f:(k,...v)=>state[k]=v,
 createBuffer:()=>({}),createTexture:()=>({}),bindBuffer:(_,v)=>buffer=v,
 bufferData:(_,data)=>{assert.ok(data.every(Number.isFinite));buffer.data=data},
 drawArrays:()=>{
  if(state.pass!==0||state.body[3]!==1)return;
  let key=state.pose.slice(0,2).join(',');
  if(!draws.has(key))draws.set(key,buffer.data)
 }
},{get:(o,k)=>k in o?o[k]:noop});
const element=()=>({style:{},addEventListener:noop,getContext:k=>k==='webgl'?gl:context,
 toDataURL:noop,append:noop,children:Array.from({length:7},()=>({}))});
const document={getElementById:id=>nodes[id]??=element(),createElement:element};
const profile={owned:[0,1,2,14,15,4],driver:1,total:2000,paint:3,low:true};
const localStorage={getItem:k=>saved[k]||JSON.stringify(profile),setItem:(k,v)=>saved[k]=v};
const ctx=vm.createContext({document,window:{devicePixelRatio:1},innerWidth:1280,innerHeight:720,localStorage,
 requestAnimationFrame:noop,assert,draws,console,saved});
const run=code=>vm.runInContext(code,ctx);
run(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]);
run(`
 Math.random=rng(1009);
 assert.equal(chosen,1);
 const before=JSON.stringify(save);
 // Pages: Future Riders 1/2 (Rook, Nyx, Flint), Future Riders 2/2 (Torque, Siren, Kilo), Special Vehicles.
 assert.ok(driverCards().includes('Future Riders'));
 browseDrivers(1);
 assert.equal(chosen,1);assert.equal(driver[1],'Speedkill');assert.equal(JSON.stringify(save),before);
 assert.equal($('driverPicker').innerHTML.match(/class="pick /g).length,3);
 assert.ok($('driverPicker').innerHTML.includes('Future Riders'));
 assert.ok($('driverPicker').innerHTML.includes('Kilo')&&$('driverPicker').innerHTML.includes('Dog Star'));
 browseDrivers(1);assert.equal(chosen,1);
 assert.ok($('driverPicker').innerHTML.includes('Special Vehicles'));
 for(const id of specials)assert.ok($('driverPicker').innerHTML.includes(drivers[id][1]));
 selectDriver(4);
 assert.equal(driver[1],'Dog Star');assert.equal(JSON.parse(saved.deathRace97v1).driver,4);
 browseDrivers(-1);assert.equal(chosen,4);start();assert.equal(me.id,4);
 // Resprays belong to one car: the saved fleet-wide respray (paint 3) moved to Speedkill,
 // the car that was active, so Dog Star keeps its factory paint and Speedkill keeps the respray.
 assert.equal(me.color,drivers[4][3]);assert.equal(save.resprays[1],3);assert.equal(playerPaint(1),paints[3]);
 for(let count=6;count<=16;count++){
  save.owned=[...starters,...drivers.map((d,i)=>i).filter(i=>!starters.includes(i))].slice(0,count);
  selectDriver(0);browseDrivers(-1);
  let seen=new Set();
  for(let k=0;k<rosterPages().length;k++){
   let rows=[...driverCards().matchAll(/onclick="selectDriver\\((\\d+)\\)"/g)];
   // Two Future Riders pages, one Special Vehicles page, then Unlocked pages of up to three.
   assert.equal(rows.length,k<3?3:Math.min(3,count-6-3*(k-3)));
   for(let row of rows)seen.add(+row[1]);
   browseDrivers(1)
  }
  assert.equal(seen.size,count+3);assert.equal(chosen,0);
  for(let k=0;k<rosterPages().length;k++)browseDrivers(-1);
  assert.equal(rosterPage,0)
 }
 console.log('Roster browsing, explicit selection and custom paint passed for 6–16 drivers.');
 for(const id of specials){
  selectDriver(id);
  assert.equal(rosterPage,2);assert.equal(JSON.parse(saved.deathRace97v1).driver,id);
  assert.ok(!save.owned.includes(id));
  for(const quality of [0,1,2,3]){
   selectDetail(quality);draws.clear();showroom();
   if(quality){
    assert.ok(!gpuFailed);
    const mesh=draws.get('0,32');
    assert.ok(mesh&&mesh.length>30000);
    const front=new Set(),rear=new Set();
    for(let i=0;i<mesh.length;i+=10){
     if(mesh[i+9]%32<10)continue;
     const x=mesh[i],z=mesh[i+2];
     (z>0?front:rear).add(Math.abs(x)<.3?0:Math.sign(x))
    }
    assert.equal(rear.size,2);assert.equal(front.size,id===WRECKER?1:2);
    assert.equal(front.has(0),id===WRECKER)
   }
   start();clock=1;assert.equal(cars.length,16);assert.equal(me.id,id);
   assert.equal(me.color,drivers[id][3]);assert.equal(save.paint,3);
   tick(1/60);draws.clear();renderRace();
   if(quality)assert.ok(draws.has([me.x,me.z].join(',')));
   me.loss=4;me.hp=0;renderRace()
  }
  console.log(driver[1],'showroom, race, wheels, damage and paint passed across four detail settings')
 }
 // Shark Bait has a body of its own: check its wheels sit on both spinning axles, then race and wreck it.
 selectDriver(SIREN);
 for(const quality of [1,2,3]){
  selectDetail(quality);draws.clear();showroom();assert.ok(!gpuFailed);
  const mesh=draws.get('0,32');
  assert.ok(mesh&&mesh.length>30000);
  const front=new Set(),rear=new Set();
  for(let i=0;i<mesh.length;i+=10){
   if(mesh[i+9]%32<10)continue;
   (mesh[i+2]>0?front:rear).add(Math.sign(mesh[i]))
  }
  assert.equal(front.size,2);assert.equal(rear.size,2);
  start();clock=1;assert.equal(me.id,SIREN);
  tick(1/60);draws.clear();renderRace();assert.ok(draws.has([me.x,me.z].join(',')));
  me.loss=4;me.hp=0;renderRace()
 }
 console.log('Shark Bait showroom, race, wheels and damage passed across three detail settings');
 selectDetail(0);
 selectDriver(4);start();clock=1;keys.KeyW=true;combat=13;
 const field=cars.slice();assert.equal(field.length,16);
 let maxStep=0;
 for(let n=0;n<28*60;n++){
  const old=cars.map(o=>({x:o.x,z:o.z}));
  tick(1/60);
  assert.equal(cars.length,16);
  for(let i=1;i<cars.length;i++){
   assert.equal(cars[i],field[i]);maxStep=Math.max(maxStep,dist(cars[i],old[i]))
  }
 }
 assert.ok(maxStep<3,'Unexpected rival jump '+maxStep);
 console.log('Maximum rival movement in a 28-second combat and rejoin run',maxStep.toFixed(2),'metres per step');
 start();clock=1;
 let rival=cars[1];
 Object.assign(rival,offset(me,3,6),{progress:80,stuck:2.2,target:me,ai:1});
 let old={...rival};combat=20;drive(rival,1/60);
 assert.ok(dist(old,rival)<1&&rival.backout>0);
 combat=0;rival.backout=0;drive(rival,1/60);
 assert.ok(dist(old,rival)<1&&rival.rejoin);
 let oldProgress=rival.progress;
 for(let i=0;i<120;i++)drive(rival,1/60);
 assert.ok(dist(old,rival)>3&&rival.progress===oldProgress);
 console.log('Stalled opponent reverses and drives back without a warp or a free gate.');
 // Arrange the entire field within the view, first through Canvas, then through WebGL.
 start();clock=1;
 const original=vehicle,visibleCars=new Set();
 vehicle=function(o,show){visibleCars.add(o.id);original(o,show)};
 function pack(){
  Object.assign(me,{x:0,z:0,a:0});follow=0;
  cars.slice(1).forEach((c,i)=>Object.assign(c,{x:(i%5-2)*3,z:9+Math.floor(i/5)*6,a:0}));
  draws.clear();visibleCars.clear();renderRace()
 }
 pack();assert.equal(visibleCars.size,16);vehicle=original;
 selectDetail(1);pack();assert.ok(!gpuFailed);
 for(let c of cars)assert.ok(draws.has([c.x,c.z].join(',')),'missing '+drivers[c.id][0]);
 // Compare actual vertex positions, ignoring colours and numbers.
 const nyx=cars.find(c=>c.id===1),kilo=me;
 function heightOf(data){let h=0;for(let i=1;i<data.length;i+=10)h=Math.max(h,data[i]);return h}
 for(let z of [4,19,45]){
  nyx.x=-2;nyx.z=z;nyx.color=kilo.color;kilo.x=2;kilo.z=z;
  // The player always receives the rich mesh. Force both subjects to be rivals.
  me=cars.find(c=>c.id===0);me.x=me.z=me.a=0;follow=0;
  draws.clear();renderRace();
  let a=heightOf(draws.get([-2,z].join(','))),b=heightOf(draws.get([2,z].join(',')));
  assert.ok(b>a+.4,'Similar silhouette at '+z+'m: '+a+', '+b);
 }
 console.log('All 16 visible cars submitted in both drawing paths. Distinct Dog Star geometry at all three mesh distances.')
`);
