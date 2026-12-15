const fs=require('fs'),noop=()=>{},context=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop}),nodes={},element=()=>({style:{},getContext:()=>context,toDataURL:noop,append:noop,children:Array.from({length:7},()=>({}))}),document={getElementById:k=>nodes[k]??=element(),createElement:element},window={},innerWidth=1280,innerHeight=720,localStorage={getItem:()=>JSON.stringify({low:true}),setItem:noop},requestAnimationFrame=noop;
eval(fs.readFileSync("index.html","utf8").split("<script>")[1].split("</script>")[0]+ `
Math.random=rng(1009);
function check(t){if(!t)throw Error("failed "+ui.innerHTML.slice(0,180))}
selectDetail(0);
function handlers(){for(let m of ui.innerHTML.matchAll(/on(?:click|change)="([^"]+)"/g))new Function(m[1])}
guide();handlers();garage();handlers();menu();handlers();chooseKit();handlers();menu();
check(save.owned.length===6&&save.owned.includes(14)&&save.owned.includes(15)&&save.owned.includes(KILO)); // Six Future Riders, Kilo included.
for(save.map=0;save.map<maps.length;save.map++){
start(true);check(roaming&&cars.length===1&&gates.length===9);
mapSize();mapSize();
let remote={...zones[1],x:zones[1].x-36};Object.assign(me,remote);let stash=save.cash;
tick(1/60);check(dist(me,remote)<1&&dist(me,nearest(me))>68);
Object.assign(me,items.find(t=>t.type===0));tick(1/60);check(stats.scrap===20);
Object.assign(me,offset(ramps[0],0,-7));me.v=26;keys.KeyW=true;
for(let k=0;k<48&&!me.air;k++)tick(1/60);
check(me.air&&me.y>2);
pause();handlers();endRoam();check(save.cash===stash+20);
start();pause();resume();
for(let i=0;i<60*300&&mode==='race';i++){tick(1/60);if(i%300===0)renderRace()}
console.log(course[0],mode,clock,cars.map(c=>c.progress),lapGoal,people.filter(p=>p.alive).length);
check(clock>25&&ui.innerHTML.includes("Outraced"));
chosen=1;start();
for(let i=0;i<20000&&mode==='race';i++){
 let p=at(me.progress+3),a=angle(Math.atan2(p.x-me.x,p.z-me.z)-me.a);
  // The scripted driver boosts into radiation and compensates for reversed input.
  const field=sites.find(t=>t.kind==='radiation'),near=dist(me,field)<23;
  if(me.invert)a=-a;
  keys={KeyW:true,ShiftLeft:near,KeyA:a<-.05,KeyD:a>.05};tick(1/60)
}
console.log('Steering test',course[0],clock,rank,me.progress,lapGoal)
check(ui.innerHTML.includes('First across')&&stage===18);handlers();
start();clock=1;cars.slice(1).forEach(c=>hurt(c,999,me));tick(.01);check(ui.innerHTML.includes('Last car standing'));
start();clock=1;people.forEach(p=>down(p,me));tick(.01);check(ui.innerHTML.includes('Streets cleared'));
start();clock=1;keys.KeyW=true;for(let i=0;i<180;i++)tick(1/60);check(me.progress>0);
heat=3;tick(.01);check(combat>0);renderRace();
}
save.map=0;for(let i=0;i<9;i++)buy(i);contract(3);customise();fitPart('wing','gt');tailor();paintCar(2);menu();start();clock=1;
check(me.id===3&&save.mods.every(x=>x>=1)&&me.build?.wing==='gt'&&save.mask&&save.resprays[3]===2&&me.color===paints[2]&&save.cash>=0);
check(cars.length===16);
for(let id=0;id<drivers.length;id++){chosen=id;driver=drivers[id];showroom()}
for(let i=0;i<4;i++){me.cool=0;shoot(me,i);tick(.01);renderRace()}
// Radar scale and orientation at the district boundary, without a browser.
for(let a of [0,1.2,2.7,4.3,5.8]){
 me.x=bounds.x+sin(a)*355;me.z=bounds.z+cos(a)*355;me.a=a;
 let small=radarView(false),[x,y]=small.project(me);
 check(x===100&&y===98);
 let [fx,fy]=small.project(offset(me,0,30));
 check(Math.abs(fx-100)<1e-5&&fy<98);
 let [wx,wy]=radarView(true).project(me);check(wx>=0&&wx<200&&wy>=0&&wy<170);
}
let transform,clear;
let dims=fs.readFileSync('index.html','utf8').match(/id="radar" width="([0-9]+)" height="([0-9]+)"/);
$('radar').width=Number(dims[1]);$('radar').height=Number(dims[2]);
routeMap(new Proxy({setTransform:(...args)=>transform=args,clearRect:(...args)=>clear=args},{get:(o,k)=>o[k]||noop}));
check(Math.abs(transform[0]*clear[2]-510)<1e-4&&Math.abs(transform[3]*clear[3]-434)<1e-4);
let originalZoom=zoom;changeZoom(1.2);check(zoom>originalZoom);
console.log("Radar coverage, heading and zoom passed");
start();clock=1;
let b=cars[1];
Object.assign(me,{x:0,z:0,a:0,v:31});
Object.assign(b,{x:1.2,z:4.1,a:0,v:0});
resolveCars(me,b);
check(me.v<31&&b.v>0&&me.dents[3]>me.dents[0]&&b.dents[0]>b.dents[3]);
check(me.hp<me.max&&b.hp<b.max&&shards.length&&Math.abs(me.yaw)>0);
let peak=0;for(let i=0;i<180;i++){suspension(me,1/60,0,false);peak=Math.max(peak,Math.abs(me.roll))}
check(peak>.005&&Math.abs(me.roll)<.01);
let victim=people[0];Object.assign(victim,offset(me,.45,1.6));down(victim,me,true);
check(me.stains[3]>0&&marks.length===1);
for(let i=0;i<120;i++)debris(1/60);
check(victim.y>=.18&&victim.tilt>1.5);
save.clean=true;down(people[1],me,true);check(marks.length===1);
for(let i=0;i<3;i++){press("KeyV");renderRace()}
console.log("Collision, mesh state, suspension, impact effects and camera tests passed")
for(save.map=0;save.map<maps.length;save.map++){
 start();clock=1;
 check(cars.every(o=>o.max===4*drivers[o.id][6]+(o===me?save.mods[1]*68:0)&&o.slot===0&&o.ammo[0]===120));
 check(rank===5&&me.progress===-2);
 for(let i=0;i<3;i++){
   down(people[i],me,true);tick(1/60);check(i===2?combat>0:!combat);
 }
 start();clock=1;
 cars.slice(3).forEach(o=>hurt(o,999,me));
 let rival=cars[1];rival.x=me.x+150;rival.hp=1;
 hurt(rival,80,cars[2]);check(rival.hp>0);
 hurt(rival,80,me);check(!rival.hp);
 start(true);clock=1;
 for(let w=0;w<armory.length;w++){
   let t=items.find(t=>t.type===5+w);
   Object.assign(me,{x:t.x,z:t.z,y:0});getGear(t,1/60);
   check(me.slot===w&&me.ammo[w]===armory[w][1]&&t.cool>0);
   me.cool=0;shoot(me,w);check(me.ammo[w]<armory[w][1]);
 }
 for(let w of [4,5,6,7]){
   equip(me,w,true);let shots=0;
   while(me.ammo[w]>0&&shots<150){me.cool=0;shoot(me);shots++}
   check(shots===({4:5,5:3,6:100,7:35})[w]&&me.ammo[w]===0&&me.slot!==w);
 }
 for(let kind of ['gate','barricade']){
   start(true);
   let q=obstacles.find(q=>q.kind===kind);
   Object.assign(me,offset(q,0,-2.48));me.v=25;
   hitScenery(me);
   check(kind==='gate'?me.v<0&&me.dents.some(Boolean):q.broken&&me.v<25);
 }
 console.log(course[0],"equipment, combat delay, field protection and solid/breakable props passed");
 start(true);clock=2;
 check(ramps.length&&obstacles.some(o=>o.kind==='concrete')&&obstacles.some(o=>o.kind==='works'));
 for(let ramp of ramps){
    check(dist(ramp,nearest(ramp))>22);
    for(let side of [0,-1,1]){
     let q=offset(ramp,side*7,side?3:9),ang=ramp.a+(side?-side*PI/2:PI);
     Object.assign(me,chassis(me.id),q,{a:ang,v:23,hit:0});keys={KeyW:true};
     for(let i=0;i<24;i++)drive(me,1/60);
     let d=dist(ramp,me);
     check(d>6&&me.y<.2&&!me.air);
     keys={KeyS:true};
     for(let i=0;i<39;i++)drive(me,1/60);
     check(dist(ramp,me)>d+1.25);
    }
 }
 console.log(course[0],ramps.length,"ramps checked from rear and both sides");
}
save.map=0;
for(let length of [3,5]){
 save.laps=length;start();clock=1;
 check(lapGoal===length*track.length);
 for(let i=0;i<length*9;i++){
   let g=nextGate();
   Object.assign(me,offset(g,0,.25),{v:10,side:0,y:0,air:false});
   drive(me,1/60);
   check(stage===i+1);
   if(i+1!==length*9)check(me.progress<lapGoal)
 }
 check(me.progress===lapGoal);
 tick(1/60);check(ui.innerHTML.includes("First across"));
}
console.log("Three- and five-lap finishes passed");
save.clean=false;save.map=1;save.laps=2;
for(let w=0;w<9;w++){
 save.starter=w;chosen=14+w%2;start();
 check(me.id===chosen&&me.slot===w&&me.ammo[0]===120&&me.ammo[w]===armory[w][1]&&cars.slice(1).every(c=>c.slot===0));
}
check(people.length===densities.Standard&&dogs.length===8); // Standard crowd size from Settings.
clock=7;
for(let k=0;k<3;k++)down(people.find(o=>o.kind===k),me,true);
check(stats.street===38&&stats.down===3&&spray.length>=3);
down(dogs[0],me,true);
check(stats.street===34&&stats.down===3&&stats.count[3]===1);
let hot=people[6],arc=people[7],old={...hot};
down(hot,me,false,'burn');down(arc,me,false,'shock');
for(let i=0;i<30;i++)debris(1/60);
check(dist(hot,old)>1&&arc.x===arc.home.x&&arc.remaining>0);
for(let i=0;i<160;i++)debris(1/60);
check(!hot.effect&&!arc.effect&&!spray.length&&hot.tilt>1.5);
me.v=32;down(people[8],me,true);
check(people[8].split&&chunks.length===6);
save.clean=true;down(people[9],me,true);check(!people[9].split&&chunks.length===6);
let cashBefore=save.cash,expected=stats.street+15*(cars.length+1-rank);
finish('Outraced',false);check(save.cash-cashBefore===expected&&ui.innerHTML.includes('Dog × 1')&&ui.innerHTML.includes('>-4<'));
console.log('Starter kits, crowd movement, effects and dog deduction passed');
start();clock=9;stage=3;stats.scrap=120;me.progress=63;let rivalPos=cars[1].x;
for(let n=2;n>=0;n--){
 me.shield=0;
 hurt(me,me.max*.86,null);check(me.loss===5&&panels.length>=5);
 hurt(me,me.max*.101,null);check(me.hp>0&&me.hp<.05*me.max);
 hurt(me,me.max,null);check(mode==='race'&&wreck&&wreck.last===(n===0)&&lives===n&&!!wreck.runner===(n!==0));
 let place=wreck.runner&&{...wreck.runner};
 for(let i=0;i<90;i++){tick(1/60);if(i%30===0)renderRace()}
 check(clock===9&&mode==='race'&&cars[1].x===rivalPos);
 if(n)check(dist(place,wreck.runner)>1);
 for(let k=0;k<220&&wreck;k++)tick(1/60);
 if(n)check(!wreck&&me.max===me.hp&&me.shield>0&&me.progress===63&&stats.scrap===120&&stage===3&&me.slot===8);
 else check(mode==='result'&&ui.innerHTML.includes('Game over'));
}
console.log('Three lives, two escapes, full replacements, score retention and final explosion passed');
console.log("OK")
`);





