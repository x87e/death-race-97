function msg(s,d=1.35){toast=s;until=clock+d}
// A static frame at each real preparation milestone. No network or animation loop.
async function launch(free=false){
 if(mode!=='menu')return;
 const sign=$('loader');
 soundInit();clearInput();mode='loading';ui.hidden=true;sign.hidden=false;
 async function step(n,label){
  $('gospel').setAttribute('transform','translate('+(4+2.96*n)+' 0)');
  sign.classList.toggle('hit',n===100&&!save.clean);
  $('loadbar').style.width=n+'%';$('loadpc').textContent=n+'%';
  $('loadname').textContent=maps[save.map][0]+' / '+label;
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,n===100?365:145)))
 }
 try{
  await step(0,'Surveying route');
  build();
  await step(32,'Placing hazards');
  start(free,true);
  await step(62,'Preparing view');
  updateHud();renderRace();
  await step(86,'Checking systems');
  await new Promise(resolve=>requestAnimationFrame(resolve));
  await step(100,'Ready');
  mode='race';acc=0;
  if(document.hidden)pause()
 }catch(err){console.error(err);menu();throw err}
 finally{sign.hidden=true}
}
function start(free=false,prepared=false){
 raceLevel=save.difficulty;
 lives=3;wreck=null;roadDrops=[];pulses=[];panels=[];bursts=[];chunks=[];spray=[];runId++;recentHits=[];lastAttack=-50;lastTaunt=-99;lastLeader=null;bolts=[];marks=[];markVersion++;shards=[];tracks=[];roaming=free;stage=0;wideMap=false;$('radar').classList?.remove('wide');
 if(!prepared){soundInit();build();mode='race'}ui.hidden=$('shade').hidden=true;hud.hidden=false;clearInput();clock=-3;stats={scrap:0,down:0,kills:0,street:0,count:[0,0,0,0]};weapon=heat=combat=until=shake=0;freeForAll=false;rank=1;toast='';lapGoal=track.length*save.laps;
 // A special takes the player's usual starting slot in the regular field.
 const reserve=isSpecial(chosen)?starters[specials.indexOf(chosen)]:chosen;
 heat=0;acc=0;let r=rng(save.map+99),pool=drivers.map((_,i)=>i).filter(i=>!isSpecial(i)&&i!==reserve&&(i<6||i>=8||save.total>=drivers[i][7]||save.owned.includes(i)));
 cars=[chosen,...pool].map((id,i)=>{
 let grid=roaming?0:i===0?4:i===4?0:i,p=at(-Math.floor(grid/2)),d=drivers[id],hp=i?d[6]*4:playerHull(d,raceLevel),nitro=2.5+(i?0:save.mods[3]);
 const build=i?null:activeBuild();   // The player's Custom parts (builder.js), if any.
 return {...offset(p,(i%2?3:-3)*ROAD_SPREAD),...chassis(id),...loadout(!i),id,build,color:i?d[3]:build?buildPaint(build):playerPaint(id),kit:false,hp,max:hp,loss:0,v:0,speed:d[4]+(i?0:save.mods[0]*2.5),turn:d[5],nitro,cap:nitro,shield:0,fury:0,turbo:0,jam:0,progress:-Math.floor(grid/2),cool:0,hit:0,ai:0,target:null,lane:(i%2?1:-1)*(2+r()*4)*ROAD_SPREAD,stuck:0}
 });me=cars[0];weapon=me.slot;rank=1+cars.filter(c=>c.progress>me.progress).length;follow=me.a;people=[];items=[];fx=[];mines=[];
 populate();
 for(let i=3;i<track.length-2;i+=4)items.push({...offset(at(i),(r()-.5)*14*ROAD_SPREAD),type:i%12===3?1+Math.floor(r()*4):0,cool:0});
 for(let [i,z] of zones.entries()){
 for(let j=0;j<8;j++){let a=j*TAU/8;items.push({x:z.x+16*sin(a),z:z.z+16*cos(a),type:j%3===0?1+i:0,cool:0})}
 }
 // Remote route caches reward leaving the circuit, including in Free roam.
 for(let [j,p] of backRoad.entries()){
  items.push({...p,type:j%2?2:0,cool:0});
  for(let x of [-4,4])items.push({x:p.x+x,z:p.z,type:0,cool:0})
 }
 supply();thinSupplies(rng(runId*1423+save.map));prepareEncounters();
 if(roaming){cars=[me];clock=0;msg('Free roam · '+hint('KeyM')+' for map',2)}
 startMotor();
 ready=roaming?0:4;if(!prepared){updateHud();renderRace()}
}
function sparks(o,n,col,y=1){for(let i=0;i<n;i++){let a=Math.random()*TAU,v=Math.random()*7;fx.push({x:o.x,z:o.z,y,vx:sin(a)*v,vz:cos(a)*v,vy:Math.random()*6,life:.28+Math.random()*.55,col})}}

// Five modular assemblies, followed by catastrophic loss of the shell.
const seams=[.83,.66,.49,.32,.15,0];
let lives=3,wreck=null,panels=[],bursts=[],spray=[],crowd=[],dogs=[],chunks=[];
function lossLevel(o){return seams.reduce((n,t)=>n+(o.hp<=o.max*t?1:0),0)}
function scatter(o,id){
 let style=drivers[o.id][2],tall=style==='van'||style==='truck';
 let poses=[[-1.12,.79,0],[1.12,.79,0],[0,1.15,1.68],[0,1.58,-2.12],[0,.52,-2.57],[0,tall?1.84:1.43,0]];
 let [x,y,z]=poses[id],q=offset(o,x,z),k=2+Math.random()*4;
 panels.push({...q,part:id,y:o.y+y,age:0,pitch:0,spin:4+Math.random()*8,
 vx:sin(o.a)*(o.v*.48+z*k*.5)+cos(o.a)*(x*k+(Math.random()-.5)*3),
 vz:cos(o.a)*(o.v*.48+z*k*.5)-sin(o.a)*(x*k+(Math.random()-.5)*3),
 vy:id===5?10:k+.8,color:o.color});
 if(panels.length>50)panels.shift()
}
function losePanels(o){
 let level=lossLevel(o);
 while(o.loss<level){
 let i=o.loss++;scatter(o,i);
 sparks(o,9,'#ffc573',1.1+o.y);
 for(let k=0;k<4;k++)o.dents[k]=Math.max(o.dents[k],(i+1)*(.034+Math.random()*.059))
 }
}
function detonate(o){
 bursts.push({x:o.x,z:o.z,y:o.y+.94,age:0});
 soundAt(o,'wreck',.87,.96,132,.1)
 for(let j=0;j<19;j++){
 let a=j*2.4,b=3+Math.random()*9;
 shards.push({x:o.x,z:o.z,y:1.13+o.y,vx:sin(a)*b,vy:3+Math.random()*11,vz:cos(a)*b,a,age:0,size:.15+Math.random()*.7,color:j%2?o.color:'#302b26'})
 }
 if(o===me&&!roaming){
 let side=blockage(offset(me,-2.1,0))?1:-1;
 wreck={age:0,last:lives===1,a:me.a,side,runner:null};
 // Preserve held steering and throttle across the short cutaway. Never carry fire.
 for(let k in keys)if(!driveKeys.has(k))delete keys[k];
 lives--;
 if(!wreck.last)wreck.runner={...offset(me,side*.64,-.19),y:me.y,a:me.a+side*1.84,phase:me.id%5/1.21,driver:true,alive:true,jam:0,stride:0};
 toast='';until=0;wideMap=false;$('radar').classList?.remove('wide')
 }
}
function toss(dt){
 for(let q of [...panels,...chunks]){
 q.age+=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.vy-=15.7*dt;q.y+=dt*q.vy;
 if(q.y<.12){q.y=.12;q.vy=Math.abs(q.vy)*.29;q.vx*=.64;q.vz*=.64;q.spin*=.41}
 q.a+=dt*q.spin*.54;q.pitch+=dt*q.spin;
 if(q.y<.17)q.pitch=mix(q.pitch,Math.round(q.pitch/PI)*PI,dt*12)
 }
 panels=panels.filter(q=>q.age<8);chunks=chunks.filter(q=>q.age<4.5);
 for(let b of bursts)b.age+=dt;bursts=bursts.filter(b=>b.age<2.2);
 for(let q of spray)q.age+=dt;spray=spray.filter(q=>q.age<2.65)
}
function respawn(){
 let p=me.progress,place;
 for(let step=0;step<12&&!place;step++){
 let node=at(p-step);
 for(let x of [0,-3.45,3.45,-6.65,6.65].map(x=>x*ROAD_SPREAD)){
 let q=offset(node,x);
 if(cars.some(o=>o!==me&&dist(o,q)<5.35)||[0,-2,2].some(f=>blockage(offset(q,0,f),.45)))continue;
 place=q;break
 }}
 Object.assign(me,place||at(p),chassis(me.id),loadout(true),{hp:me.max,loss:0,air:0,v:0,spin:0,hit:0,nitro:me.cap,shield:3.5,fury:0,turbo:0,jam:0,cool:0,stuck:0});
 // Keep progress, opponents, score and remaining pickups. Racing time was paused.
 follow=me.a;weapon=me.slot;wreck=null;shake=0;
 startMotor()
 combat=heat=0;recentHits=[];ready=0;
 for(let c of cars){c.target=null;c.ai=0}
 msg('Back in · '+lives+(lives===1?' life':' lives')+' · Shield 3s',2.45);updateHud()
}
function wreckTick(dt){
 let w=wreck;w.age+=dt;debris(dt);advanceFx(dt);
 if(w.runner){
 let p=w.runner,t=w.age;
 let d=clamp(t/.48,0,1),q=offset(me,w.side*(.64+d*1.06),-.2);
 if(t<.49){p.x=q.x;p.z=q.z;p.y=me.y*(1-d);p.tilt=0}
 else{
 let q=offset(p,0,dt*3.75);
 if(blockage(q,.7))p.a+=dt*7;else Object.assign(p,q);
 p.a+=sin(t*7)*dt*.54;p.stride=t*15
 }}
 if(w.age>(w.last?3.15:4.15)){
 if(w.last){wreck=null;finish('Game over',false)}else respawn()
 }
}
function wreckView(){
 let {a,side,age:t,last,runner}=wreck;
 let spin=a-side*(.34+t*.91),d=(last?8.1:7.42)+1.21*sin(t)+t*.86;
 let x=me.x,z=me.z;
 if(runner){x=mix(x,runner.x,.42);z=mix(z,runner.z,.42)}
 let y=2.2+me.y*.55+t*.57;
 for(let i=1.3;i<d;i+=.48)if(blockage({x:x-sin(spin)*i,z:z-cos(spin)*i},y)){y+=2.6;break}
 camera(x-sin(spin)*d,y,z-cos(spin)*d,spin,Math.min(W*.78,H*.98),H*.43-(y-1.82)/d*H*.67)
}
function advanceFx(dt){
 for(let e of fx){e.life-=dt;if(!e.end){e.x+=e.vx*dt;e.z+=e.vz*dt;e.y+=e.vy*dt;e.vy-=dt*13}}fx=fx.filter(e=>e.life>0)
}
// rivalShare: how much of a rival-on-rival hit lands (a third by default; rams pass their own).
// grudge: whether the victim remembers it (brains.js); a rammer taking recoil doesn't.
function hurt(o,amount,by,intentional=true,rivalShare=.33,grudge=true){
 if(o.hp<=0||o.shield>0||roaming&&o===me)return;
 if(intentional&&by===me&&o!==me){o.lastPlayer=clock;heat+=clamp(amount*.07,.61,1.55)}
 if(o!==me&&by!==me){amount*=by?rivalShare:.48;
 if(o.hp<=amount&&cars.filter(c=>c!==me&&c.hp>0).length<=2&&dist(me,o)>50&&clock-o.lastPlayer>12){o.hp=Math.max(1,o.hp);o.target=me;return}}
 o.hp=Math.max(0,o.hp-amount);losePanels(o);sparks(o,3,'#ff983b');
 if(grudge)noteAttack(o,by,amount);
 if(o===me){shake=.16;if(by&&amount<8)soundAt(o,'metal',.18,1.57,50,.13)}
 if(!o.hp){if(by&&by!==o)by.kills=(by.kills||0)+1;detonate(o);o.dents=o.dents.map(x=>Math.min(1,x+.57));o.v=o.side=0;sparks(o,32,'#ff6825');if(by===me){stats.kills++;msg(drivers[o.id][0]+' wrecked')}}
}

// Adult pedestrians and a separate animal population.
