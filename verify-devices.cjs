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
Math.random=rng(320);const dt=1/60;
assert.equal(armory.length,19);
let old=preset('Standard');for(let k of gearKeys.slice(9))delete old[k];
old.KeyW[0]='KeyE';save.controls={scheme:'Custom',custom:old};save.starter=18;persist();
`);
touch.length=0;
run=boot();
run(`
assert.equal(scheme,'Custom');assert.equal(hint('KeyW'),'E');assert.ok(validKeys(bindings));
assert.equal(save.starter,18);
const dt=1/60;
for(let w=0;w<19;w++){
 save.starter=w;start(true);assert.equal(me.slot,w);
 assert.ok(items.some(t=>t.type===5+w));assert.equal(me.ammo[w],armory[w][1])
}
function row(w,d=10){
 save.starter=w;start();clock=1;
 cars=cars.slice(0,2);people=[];crowd=[];items=[];
 Object.assign(me,at(0),{a:0,v:0,shield:0});
 Object.assign(cars[1],offset(me,0,d),{v:25,shield:0});
 return cars[1]
}
let c=row(9);
for(let i=0;i<8;i++){me.cool=0;shoot(me)}
assert.ok(c.wet&&c.v<16&&Math.abs(c.yaw)>2);renderRace();
c=row(10);me.turbo=4;me.steer=1;equip(c,10,true);shoot(c);keys={KeyD:true,KeyW:true,ShiftLeft:true};
drive(me,dt);renderRace();
assert.ok(me.emp>0&&!me.boosting&&!me.turbo&&!me.steer);
assert.equal($('dash').style.visibility,'hidden');
for(let i=0;i<150;i++)drive(me,dt);renderRace();
assert.ok(!me.emp&&me.steer>0);assert.equal($('dash').style.visibility,'');
c=row(11);shoot(me);assert.ok(c.tether);renderRace();
for(let i=0;i<41;i++)updateDevices(c,dt);
assert.ok(!c.tether&&Math.abs(c.a)>1.4&&c.v===0&&c.side===0);
motion(c,dt,1,false,false,0,35);assert.ok(c.v>0);
c=row(12);const obstacle={...offset(c,3,0),broken:false,kind:'cone'};breakables=[obstacle];shoot(me);
for(let i=0;i<110;i++)updateDevices(c,dt);
assert.ok(obstacle.broken&&c.junk.length>=2&&c.v<22);renderRace();
for(let i=0;i<500;i++)updateDevices(c,dt);assert.equal(c.junk.length,0);
for(let w of [13,14]){
 c=row(w,-3.6);shoot(me);c.air=1;roadEffects(dt);assert.ok(!c.melt&&!c.flat);
 c.air=0;renderRace();roadEffects(dt);
 if(w===13)assert.ok(c.melt&&c.v<15);
 else {assert.ok(c.flat);resetSuspension(c);assert.ok(c.flat);service(c);assert.ok(!c.flat)}
}
c=row(15,5);me.v=30;shoot(me);resolveCars(me,c);assert.ok(me.v>28&&Math.abs(c.side)>15);renderRace();
c=row(16,5);me.v=30;shoot(me);resolveCars(me,c);assert.ok(c.air&&c.flight&&c.vy>12);renderRace();
for(let i=0;i<48;i++)explore(c,dt);assert.ok(Math.abs(c.flip)>2);
c=row(17);shoot(me);me.hp-=55;me.flat=1;me.nitro=0;me.ammo[0]=4;
for(let type of [1,2,5]){
 let supply={...offset(me,5,0),type,cool:0};
 assert.ok(dronePickup(supply));assert.ok(supply.cool>0)
}
assert.ok(me.nitro===me.cap&&!me.flat&&me.hp===me.max&&me.ammo[0]===120);renderRace();
assert.ok(!dronePickup({...offset(me,7,0),type:2,cool:0}));
c=row(18);shoot(me);for(let i=0;i<32;i++)explore(me,dt);
assert.ok(me.y>3&&me.air);renderRace();
Object.assign(c,offset(me,0,1));let z=c.z;resolveCars(me,c);assert.equal(c.z,z);
for(let i=0;i<100;i++)explore(me,dt);assert.ok(!me.air);
me.nitro=.2;for(let i=0;i<12;i++)boostState(me,true,1,dt);assert.equal(me.nitro,0);
for(let i=0;i<60;i++)assert.ok(!boostState(me,true,1,dt));
assert.ok(me.nitro>.17);boostState(me,false,1,dt);assert.ok(boostState(me,true,1,dt));
let rods=0;sceneEquipment(()=>rods++,()=>{});assert.ok(rods>=12);
start(true);
const button=k=>touch.find(b=>b.className==='touch'+k),pointer=i=>({pointerId:i,preventDefault(){}});
const pressed=['KeyW','KeyD','ShiftLeft','Space'];
pressed.forEach((key,i)=>button(key).onpointerdown(pointer(i)));
tick(dt);assert.ok(me.boosting&&me.air&&me.v>=0&&me.steer>0);
pressed.forEach((key,i)=>button(key).onpointercancel(pointer(i)));assert.equal(heldInputs.size,0);
for(let dims of [[320,568],[844,390],[1024,768]]){[innerWidth,innerHeight]=dims;resize();renderRace();assert.ok(W>0&&H>0)}
console.log('All 19 slots, 10 device effects, nitro, old custom bindings and multi-touch passed.');
`);
