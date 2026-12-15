// Custom menu checks, run against the built game with no browser:
//   every part (and None) on every car it fits builds a finite mesh in both
//   renderers, in close-up, normal and distant detail, live and wrecked;
//   Default draws the car exactly as it comes; wing and roof lights can be fitted together;
//   parts cost scrap once and are then free on every car;
//   paint and alloy changes cost scrap, Default colours are free;
//   side text is cleaned to what the stencil font can draw;
//   the selected car's customisation goes racing; older saves move over; saves survive a reload.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const noop=()=>{};
// The Low renderer's canvas: record every polygon so its numbers can be checked.
let polys=0,badPolys=0;
const canvas2d=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop}),
 lineTo:(x,y)=>{polys++;if(!Number.isFinite(x)||!Number.isFinite(y))badPolys++}},{get:(o,k)=>o[k]||noop});
const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>1,createShader:()=>({}),getShaderParameter:()=>true,
 getProgramParameter:()=>true,createBuffer:()=>({}),createTexture:()=>({})},{get:(o,k)=>k in o?o[k]:noop});
const element=()=>({style:{},addEventListener:noop,getContext:k=>k==='webgl'?gl:canvas2d,toDataURL:noop,append:noop,
 children:Array.from({length:7},()=>({})),classList:{add:noop,remove:noop,contains:noop,toggle:noop},setPointerCapture:noop});
const saved={};
function boot(){
 let script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
 // Test copy only: expose the WebGL car mesh builder.
 const hook='function carMesh(o,rich,far){';
 assert.equal(script.split(hook).length,2,'carMesh hook point');
 script=script.replace(hook,'globalThis.__carMesh=(o,r,f)=>{data=[];carMesh(o,r,f);const d=data;data=[];return d};'+hook);
 const nodes={},ctx=vm.createContext({document:{getElementById:id=>nodes[id]??=element(),createElement:element,querySelector:()=>null},
  window:{devicePixelRatio:1},innerWidth:1280,innerHeight:720,assert,console,
  localStorage:{getItem:k=>saved[k]||JSON.stringify({low:false}),setItem:(k,v)=>saved[k]=v},requestAnimationFrame:noop});
 vm.runInContext(script,ctx);
 return {run:code=>vm.runInContext(code,ctx),ctx}
}
let {run,ctx}=boot();
run('selectDetail(2);showroom()');

// ---- Every part on every base, both renderers.
const bases=run('drivers.map((d,i)=>i).filter(customisable)');
let meshes=0,lowest=Infinity;
for(const base of bases){
 const slots=run(`Object.keys(BUILD_SLOT_NAMES)`);
 const stockCount=ctx.__carMesh({id:base,color:'#777777',hp:100,x:0,z:0,a:0},true,false).length;
 for(const slot of slots){
  for(const [id] of run(`buildOptions(${base},'${slot}')`)){
   const build=run(`({...newBuild(${base}),${slot}:'${id}',paint:3,alloy:4,text:'TEST 97'})`);
   for(const rich of [true,false])for(const far of [false,true])for(const dead of [false,true]){
    const o={id:base,build,color:run(`buildPaint(${JSON.stringify(build)})`),hp:dead?0:100,x:0,z:0,a:0};
    const d=ctx.__carMesh(o,rich,far);
    assert.ok(d.length>0&&d.every(Number.isFinite),`finite WebGL mesh: base ${base} ${slot} ${id} rich=${rich} far=${far} dead=${dead}`);
    // Swapping a part may drop a heavier stock part (Dog Star's tyre fenders), but never
    // strips the car: the build stays within a quarter of the stock close-up mesh.
    if(rich&&!far&&!dead&&id!=='none'){const ratio=d.length/stockCount;lowest=Math.min(lowest,ratio);
     assert.ok(ratio>=.75,`${slot} ${id} on base ${base} keeps the detail level: ${ratio.toFixed(2)}`)}
    meshes++
   }
   // Low renderer: the same build drawn by the canvas path.
   const before=badPolys;
   ctx.__low=build;
   run(`detail=true;camera(4,2.4,6,PI+.6,900,300);vehicle({id:${base},build:__low,color:buildPaint(__low),hp:100,x:0,z:0,a:0,loss:0},true);flush()`);
   assert.equal(badPolys,before,`finite Low polygons: base ${base} ${slot} ${id}`)
  }
 }
}
console.log(`Lowest close-up triangle ratio against the stock base: ${lowest.toFixed(2)}`);
console.log(`Builder meshes: ${meshes} WebGL variants and ${polys} Low polygons across ${bases.length} bases, all finite.`);

// ---- Default, None, and wing with roof lights.
run(`
 const mesh=b=>__carMesh({id:b.base,build:customOf(b.base)?b:null,color:'#777777',hp:100,x:0,z:0,a:0},true,false).length;
 save.custom={};
 // An all-Default customisation is no customisation: the car draws exactly as it comes.
 save.custom[0]=newBuild(0);assert.equal(customOf(0),null);
 // Holy Roller: GT wing and the Default roof light row together, then None takes the lights off.
 save.custom[0]={...newBuild(0),wing:'gt'};const both=mesh(save.custom[0]);
 save.custom[0]={...newBuild(0),wing:'gt',roof:'none'};const wingOnly=mesh(save.custom[0]);
 assert.ok(both>wingOnly,'the roof light row stays with a wing fitted');
 // An unlockable keeps its own parts on Default: War Widow's crane is still there with a new bumper.
 save.custom[6]={...newBuild(6),bumper:'chrome'};
 assert.equal(buildLook(save.custom[6]).roof,'crane');assert.equal(buildLook(save.custom[6]).lamps,'slit');
 // None on headlights blanks them; None on the exhaust takes the stock stack off.
 save.custom[2]={...newBuild(2),lamps:'none',exhaust:'none'};
 assert.equal(buildLook(save.custom[2]).lamps,'none');assert.ok(buildLook(save.custom[2]).stackGone);
 save.custom={}
`);

// ---- Shopping, colours, text and driving.
run(`
 save.cash=1000;save.owned=[0,1,2,4,14,15];save.parts=[];
 selectDriver(2);customise();
 let b=save.custom[2];
 assert.equal(b.base,2);assert.equal(b.bumper,'stock');
 // A part costs scrap once.
 fitPart('bumper','plough');assert.equal(save.cash,1000-partPrice('bumper','plough'));assert.equal(b.bumper,'plough');
 fitPart('bumper','stock');fitPart('bumper','plough');assert.equal(save.cash,1000-partPrice('bumper','plough'),'owned parts refit for free');
 fitPart('roof','none');assert.equal(save.cash,1000-partPrice('bumper','plough'),'None is free');
 // ...and is then free on another car.
 selectDriver(0);customise();fitPart('bumper','plough');assert.equal(save.cash,1000-partPrice('bumper','plough'));
 // Parts that don't fit a body aren't offered: no crane on a coupe.
 assert.ok(!buildOptions(0,'roof').some(p=>p[0]==='crane'));assert.ok(buildOptions(2,'roof').some(p=>p[0]==='crane'));
 // Colours: a respray and new alloys cost scrap, Default colours are free.
 let cash=save.cash;paintBuild(5);assert.equal(save.cash,cash-BUILD_PAINT_COST);alloyBuild(2);assert.equal(save.cash,cash-BUILD_PAINT_COST-BUILD_ALLOY_COST);
 cash=save.cash;paintBuild(-1);alloyBuild(-1);assert.equal(save.cash,cash);
 // Not enough scrap: nothing changes.
 save.cash=10;fitPart('roof','beacons');assert.equal(save.custom[0].roof,'stock');assert.equal(save.cash,10);
 // Side text is cleaned to letters, digits, spaces and dashes, eight at most.
 nameBuild('mad dog!! #1 extra');assert.equal(save.custom[0].text,'MAD DOG');
 // The selected car races with its customisation; another car races as it comes.
 start();assert.equal(me.id,0);assert.equal(me.build,save.custom[0]);
 menu();selectDriver(1);start();assert.equal(me.build,null);
 // Reset puts everything back to Default but keeps bought parts.
 menu();selectDriver(0);customise();resetCustom();assert.equal(customOf(0),null);assert.ok(save.parts.includes('bumper:plough'));
 nameBuild('mad dog');persist()
`);
// ---- Saved customisations survive a reload, and older saves move over.
({run,ctx}=boot());
run(`
 assert.equal(save.custom[0].text,'MAD DOG');assert.equal(save.custom[2].bumper,'plough');assert.ok(save.parts.includes('bumper:plough'));
 // A save from the 3-slot builder and the old Garage rear wing.
 save.custom=undefined;save.builds=[{...newBuild(14),roof:'bell'},null,{...newBuild(0),bumper:'ram'}];save.build=2;
 save.wing=true;save.kit=1;save.owned=[0,1,2];
 customSave();
 assert.equal(save.custom[14].roof,'bell');assert.equal(save.custom[0].bumper,'ram');assert.equal(save.builds,undefined);
 assert.ok(save.parts.includes('wing:gt'));assert.equal(save.custom[1].wing,'gt');assert.equal(save.custom[0].wing,'gt');assert.equal(save.kit,0)
`);
console.log('Custom menu: Default, None, wing with roof lights, shopping, colours, text, racing, saves and migration passed.');
