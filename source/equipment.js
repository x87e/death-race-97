const armory=[
 ['Machine gun',120,.112,'#ffdc80','M2 8H16V10H23V13H14L12 18H9L10 13H7L5 17H2L4 12H2Z'],
 ['Blast',4,1.5,'#ff773e','M12 1L14 8L21 4L17 11L23 14L16 15L19 22L12 17L6 22L7 15L1 14L7 10L4 4L10 8Z'],
 ['Mines',4,1.3,'#ff5662','M2 14L6 10H18L22 14V18H2ZM10 4H14V9H10ZM3 6L6 4L9 8L6 10ZM21 6L18 4L15 8L18 10Z'],
 ['Jammer',3,4,'#77ffff','M11 5H13V14L17 21H7L11 14ZM4 2L7 4L5 8L7 12L4 14L1 8ZM20 2L17 4L19 8L17 12L20 14L23 8Z'],
 ['Rockets',5,.74,'#ff8038','M3 8L10 10L16 4L22 2L20 9L14 15L16 22L10 18L6 14ZM2 22L4 15L9 20Z'],
 ['Homing',3,1.05,'#f78bff','M12 2L16 8V14L20 18V22L12 18L4 22V18L8 14V8ZM1 1H7V4H4V8H1ZM23 1H17V4H20V8H23Z'],
 ['Flamethrower',100,.075,'#ff5128','M12 1Q18 6 16 12L21 7Q25 21 13 23Q18 16 11 13Q13 19 8 22Q-2 16 6 7L8 13Q13 8 12 1Z'],
 ['Arc coil',70,.17,'#5ccaff','M11 1H20L14 9H21L6 23L10 14H3Z'],
 ['Cryo burst',6,1.24,'#86ffe7','M10 2H14V9L20 5L22 9L16 12L22 15L20 19L14 15V22H10V15L4 19L2 15L8 12L2 9L4 5L10 9Z'],
 ['Water cannon',100,.065,'#47cfff','M12 1Q6 8 6 14A6 6 0 1 0 18 14Q18 8 12 1ZM2 8L5 13L2 16L0 13ZM21 8L24 13L21 16L19 13Z','Hold on target to wash out grip and spin rivals. Knocks pedestrians and dogs flat.'],
 ['EMP pulse',3,3.5,'#64f6eb','M1 8H5L8 14L11 2H14L17 15L19 10H23V14H21L18 22H15L12 10L10 21H7L3 12H1Z','Cuts HUD, boost and steering within 35 m for 2.4 s.'],
 ['Harpoon tether',4,1.8,'#f1cf94','M1 20L14 7L9 5L23 1L19 15L17 10L4 23Z','Hook the car ahead, wrench it sideways and bring it to a stop. With no car in reach it spears a pedestrian or dog.'],
 ['Junk magnet',3,2,'#ffa4d7','M2 2H9V13A3 3 0 0 0 15 13V2H22V13A10 10 0 0 1 2 13ZM3 6V8H8V6ZM16 6V8H21V6Z','Tag a rival for 10 s. Each piece of junk adds drag.'],
 ['Napalm trails',4,2.5,'#ff7832','M1 21L3 10L6 14L9 3L12 16L17 5L18 14L22 9L23 21Z','Drop an 8 s fire line that slows pursuing cars.'],
 ['Tyre strips',5,1.4,'#ebddac','M1 20L4 5L8 18L12 2L16 18L20 5L23 20Z','Drop a spike strip. A flat lasts until repair or replacement.'],
 ['Bulldozer',2,2,'#ffb443','M1 21V11L5 3L8 10L12 1L16 10L19 3L23 11V21L12 17Z','Fit a spiked plough for 10 s. Hit rivals head-on to shove them aside.'],
 ['RampLauncher',2,2,'#b1f677','M1 22L21 9V22ZM2 14L12 4L9 1H20V12L16 8L6 17Z','Fit a ramp for 10 s. Scoop rivals into a rolling jump.'],
 ['Scavenger drone',2,2,'#8cfbd4','M1 2H10V5H7V9H17V5H14V2H23V5H20V13H16L14 17H10L8 13H4V5H1ZM5 16H8V20H16V16H19V23H5Z','Collect fuel, repairs and ammo within 6 m for 15 s.'],
 ['Hydraulic hop',6,1.35,'#d0adff','M2 11L12 1L22 11H16V16H8V11ZM3 18H21V21H3Z','Jump over spikes, barriers, burning fuel and cars.']
];
if(!Number.isInteger(save.starter)||!armory[save.starter])save.starter=0;
const gauges=[6,7,9];
const weapons=armory.map(g=>g[0]),loot=['Scrap','Repair','Turbo','Shield','Fury'],colors=['#ffb133','#ff264b','#54ff6a','#aeacff','#ff743d',...armory.map(g=>g[3])];
function loadout(player){
 let ammo=armory.map(()=>0);ammo[0]=120;
 if(player)for(let w=1;w<=3;w++)if(save.mods[4+w])ammo[w]=armory[w][1];
 let slot=player?save.starter:0;
 if(player)ammo[slot]=armory[slot][1];
 return {ammo,slot,flash:0,frozen:0,lastPlayer:-99,...deviceState()}
}
function equip(o,w,refill=false){
 if(refill)o.ammo[w]=armory[w][1];
 if(o.ammo[w]<=0||!armory[w])return false;
 o.slot=w;
 if(o===me){weapon=w;msg(weapons[w]+' · '+(gauges.includes(w)?'Full':o.ammo[w]),1.15)}
 return true
}
function cycle(o,quiet=false){
 for(let k=1;k<=armory.length;k++){
 let i=(o.slot+k)%armory.length;
 if(o.ammo[i]>0){o.slot=i;if(o===me){weapon=i;if(!quiet)msg(weapons[i],.65)}return}
 }
 if(!quiet&&o===me)msg('Find a weapon pickup',.8)
}
function nextWeapon(){cycle(me)}
const supplyPaths=[
 'M3 5L12 1L21 5V18L12 23L3 18ZM8 10V15L12 17L16 15V10L12 8Z',
 'M12 22L3 13C-4 5 6 -2 12 6C18 -2 28 5 21 13Z',
 'M1 4H7L14 12L7 20H1L8 12ZM11 4H17L24 12L17 20H11L18 12Z',
 'M12 1L22 5V10Q22 18 12 23Q2 18 2 10V5ZM12 5L6 8V11Q6 15 12 19Q18 15 18 11V8Z',
 'M13 1H21L14 10H21L6 24L10 15H3Z'];
const pickupIcons=[];
const servicePaths={
 Fuel:'M5 2H13L15 5H19L21 8V22H3V6H5ZM7 4V7H12V4ZM6 10L10 14L6 18L8 20L12 16L16 20L18 18L14 14L18 10L16 8L12 12L8 8Z',
 Repair:'M14 2L17 1L14 6L18 10L23 7L22 12L18 15H14L6 23L1 18L10 10V6Z',
 Ammo:'M2 7H6V4H18V7H22V21H2ZM8 7H16V6H8ZM5 10V18H8V10ZM10 10V18H13V10ZM15 10V18H18V10Z'
};
const serviceIcons={};
function pickupIcon(c,i,x,y,size,service){
 let d=service?(serviceIcons[service]??=new Path2D(servicePaths[service])):(pickupIcons[i]??=new Path2D(i<5?supplyPaths[i]:armory[i-5][4]));
 c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);c.fillStyle=colors[i];c.fill(d,'evenodd');c.restore()
}
function pickupBadges(){
 if(typeof Path2D==='undefined')return;
 let placed=[];
 for(let t of items.filter(q=>q.cool<=0).sort((a,b)=>dist(a,me)-dist(b,me))){
 let i=t.type,[x,y,z]=point(t.x,2.95,t.z);if(z<3||z>(i?83:34))continue;
 let l=W*.5+x*F/z,top=horizon+y*F/z;
 if(l<0||l>W||top<0||top>H*.83)continue;
 let size=clamp(1.65*F/z,Math.max(18,H*.031),Math.max(24,H*.079))*(i?1:.73);
 if(placed.some(([u,v,d])=>Math.abs(u-l)<(size+d)*.65&&Math.abs(v-top)<(size+d)*.73))continue;
 placed.push([l,top,size]);ctx.save();ctx.translate(l,top);
 ctx.fillStyle='#070a0df5';ctx.strokeStyle=colors[i];ctx.lineWidth=Math.max(1.6,size*.055);
 ctx.beginPath();ctx.arc(0,0,size*.63,0,TAU);ctx.fill();ctx.stroke();
 pickupIcon(ctx,i,0,0,size*.9,t.service);
 if(z<31&&i){
 let name=(t.service||(i===2?'Boost':i<5?loot[i]:armory[i-5][0])).toUpperCase();
 ctx.font='bold '+Math.max(11,H*.018)+'px Consolas,monospace';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#101212';ctx.strokeText(name,0,-size*.78);ctx.fillStyle='#fff4d5';ctx.fillText(name,0,-size*.78)
 }
 ctx.restore()
 }
}
function ammoPanel(o){
 let i=o.slot,g=armory[i],n=o.ammo[i],continuous=gauges.includes(i);
 return '<div class="mag" style="color:'+g[3]+'"><svg viewBox="0 0 24 24"><path fill="currentColor" d="'+g[4]+'"/></svg><div>'+g[0].toUpperCase()+'<div class="stock"><span style="width:'+(100*n/g[1])+'%"></span></div></div><strong>'+(n?continuous?Math.ceil(n*100/g[1])+'%':n+' / '+g[1]:'EMPTY')+'</strong></div>'
}
function supply(){
 // Service caches use the existing heart, boost and ammunition pickup rules.
 for(let i=13;i<track.length-3;i+=27){
  for(let k=0;k<3;k++){
   let p=offset(at(i+k),(i%2?7:-7)*ROAD_SPREAD);
   items.push({...p,type:[2,1,5][k],service:['Fuel','Repair','Ammo'][k],cool:0,lock:0})
  }
 }
 let order=[4,6,5,0,7,8,2,3,1,9,10,11,12,13,14,15,16,17,18,0,5,14,4,11,6,16,0,10,8,7,1,13,3,15,9,17,12,18];
 for(let j=0;j<order.length;j++){
 let k=Math.floor(5+j*(track.length-7)/order.length),p=offset(at(k),(j%2?3.1:-3.1)*ROAD_SPREAD);
 items.push({...p,type:order[j]+5,cool:0,lock:0})
 }
 for(let [j,z] of zones.entries())for(let k=-1;k<=1;k++)items.push({...offset(z,k*5,0),type:5+j*3+k+1,cool:0,lock:0})
}
function getGear(t,dt){
 t.lock=Math.max(0,t.lock-dt);
 if(me.hp>0&&me.y<1.8&&dist(me,t)<2.44){
 if(t.service==='Ammo'){me.ammo[me.slot]=armory[me.slot][1];t.cool=16;msg('Ammo · '+weapons[me.slot],.75);return}
 let w=t.type-5;equip(me,w,true);t.cool=16;t.lock=6;beep(390,.145,1030);return
 }
 if(dronePickup(t))return;
 // Rival pickups are independent so the player always sees a real, available drop.
 if(!t.lock&&combat>0){
 for(let o of cars)if(o!==me&&o.hp>0&&o.y<1.7&&dist(o,t)<2.3){
 equip(o,t.type-5,true);t.lock=12;break
 }}
}
function splashDamage(q,by,power=50,r=9){
 sparks(q,22,'#ff9329');soundAt(q,'blast',.83,1,126);
 for(let c of cars)if(c!==by&&c.hp>0&&dist(c,q)<r)hurt(c,power*(1-.52*dist(c,q)/r),by);
 for(let p of crowd)if(p.alive&&dist(p,q)<r)down(p,by,false,'burst');
 for(let t of breakables)if(!t.broken&&dist(q,t)<r*.6)smash(t,by)
}
function fireLine(o,end,color,y=1.41){
 fx.push({...offset(o,0,1.4),y:y+o.y,end:{x:end.x,z:end.z},life:.087,col:color})
}
function arcadeTarget(o,range,cone,vehicleOnly=false){
 let best=null,score=Infinity;
 for(let c of vehicleOnly?cars:[...cars,...crowd]){
 if(c===o||c.hp<=0||c.alive===false)continue;
 let d=dist(o,c),a=Math.abs(angle(Math.atan2(c.x-o.x,c.z-o.z)-o.a)),s=d*(1+a*1.9);
 if(d<range&&a<cone+1.04/Math.max(d,1)&&s<score){best=c;score=s}
 }
 return best
}
function shoot(o,w=o.slot){
 if(o.cool>0||o.jam>0||o.hp<=0||!armory[w])return;
 if(!o.ammo[w]){cycle(o,true);return}
 if(w===18&&(o.air||o.trapped)||w===17&&o.drone||w===15&&o.plough||w===16&&o.scoop)return;
 let user=o===me,g=armory[w],tint=g[3],factor=user?1:.49;
 o.cool=g[2];o.flash=.09;o.ammo[w]=Math.max(0,o.ammo[w]-(w===7?2:1));
 fireSound(o,w)
 // Firing into empty ground or downing a single walker never starts a fight.
 if(w>=9)activateDevice(o,w);
 else if(w===2){
 mines.push({...offset(o,0,-3),owner:o,life:42})
 }else if(w===3||w===8){
 let freeze=w===8;
 for(let c of cars)if(c!==o&&c.hp>0&&dist(c,o)<(freeze?24:42)){
 if(freeze){c.frozen=3;hurt(c,23*factor,o)}else c.jam=3.2;
 fireLine(o,c,tint);sparks(c,11,tint)
 }
 // The jammer only scrambles people; the cryo burst also freezes those within 24 m solid.
 for(let p of crowd)if(p.alive&&dist(p,o)<32){if(freeze&&dist(p,o)<24)down(p,o,false,'hit');else p.jam=3}
 sparks(o,27,tint)
 }else if(w===4||w===5){
 // Homing locks on a rival car first, or a pedestrian or dog when no car is in the cone.
 let lock=w===5?arcadeTarget(o,92,1.18,true)||arcadeTarget(o,92,1.18):null;
 bolts.push({...offset(o,0,2.7),owner:o,y:1.35+o.y,lock,w,life:2.7,rate:Math.max(0,o.v)+57});
 }else if(w===6){
 for(let t of [...cars,...crowd])if(t!==o&&dist(o,t)<15&&Math.abs(angle(Math.atan2(t.x-o.x,t.z-o.z)-o.a))<.49){
 if(t.alive)down(t,o,false,'burn');else if(t.hp>0)hurt(t,6.7*factor,o)
 }
 for(let i=0;i<11;i++){
 let q=offset(o,(Math.random()-.5)*(i*.47),i+2);
 fx.push({...q,y:1.52,life:.23,vx:sin(o.a)*11,vz:cos(o.a)*11,vy:Math.random()*4,fire:true,col:i%2?'#ff7521':'#ffd363'})
 }
 }else{
 let target=arcadeTarget(o,w===7?35:58,w===7?.38:.14),end=target||offset(o,0,w===1?42:54);
 // Clip the visual effect at the first solid prop.
 let r=dist(o,end);
 for(let j=2;j<r;j+=.48){
 let q={x:mix(o.x,end.x,j/r),z:mix(o.z,end.z,j/r)},wall=blockage(q);
 if(wall){end=q;target=null;if(wall.fragile)smash(wall,o);sparks(q,3,tint);break}
 }
 fireLine(o,end,tint)
 if(w===1)splashDamage(end,o,61*factor);
 else if(target){
 if(target.alive)down(target,o,false,w===7?'shock':'hit');
 else hurt(target,w===7?12*factor:(user?(5+save.mods[4]*1.5)*(o.fury>0?2:1):2.5),o);
 if(w===7){
 // The arc jumps from the target to every car, pedestrian and dog within 12 m.
 for(let c of cars)if(c!==o&&c!==target&&c.hp>0&&dist(c,target)<12){hurt(c,7*factor,o);fireLine(target,c,tint)}
 for(let p of crowd)if(p!==target&&p.alive&&dist(p,target)<12){fireLine(target,p,tint);down(p,o,false,'shock')}
 }
 }
 }
 if(o.ammo[w]<=0){cycle(o,true);if(user)msg(o.ammo[o.slot]?weapons[o.slot]+' equipped':'Out of ammo',.86)}
}
function flyBolts(dt){
 for(let b of bolts){
 b.life-=dt;
 if(b.lock?.hp>0||b.lock?.alive)b.a+=clamp(angle(Math.atan2(b.lock.x-b.x,b.lock.z-b.z)-b.a),-dt*4,dt*4);
 b.x+=sin(b.a)*b.rate*dt;b.z+=cos(b.a)*b.rate*dt;b.y=mix(b.y,1.04,.09);
 let wall=blockage(b,b.y);
 if(wall||b.life<=0||cars.some(o=>o!==b.owner&&dist(o,b)<2.35&&Math.abs(o.y+1-b.y)<1.5)||crowd.some(p=>p.alive&&dist(p,b)<1.27)){
 splashDamage(b,b.owner,(b.w===5?102:89)*(b.owner===me?1:.48),10.4);b.life=0
 }else if(Math.random()<.55)sparks(b,1,armory[b.w][3],b.y)
 }
 bolts=bolts.filter(b=>b.life>0)
}
let follow,stats,lapGoal,rank,ready;
