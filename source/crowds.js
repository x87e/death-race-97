const groups=[{name:'Runner',points:18,speed:3.95},{name:'Worker',points:12,speed:2.28},{name:'Senior',points:8,speed:1.13},{name:'Dog',points:-4,speed:3.4}];
function populate(){
 let r=rng(17402+save.map);dogs=[];
 const count=densities[roaming?save.roamDensity:save.raceDensity];
 const clusters=count===densities.Sparse?13:26;
 if(!count){crowd=[];return}
 for(let j=0;j<clusters;j++){
 let center=at(Math.floor((j+.55)*track.length/clusters)),side=j%2?1:-1;
 // Share the exact Settings count between clusters (some get one more than others).
 const inCluster=Math.round((j+1)*count/clusters)-Math.round(j*count/clusters);
 for(let k=0;k<inCluster;k++){
 let kind=(j+k)%3,home=offset(center,side*(5.35+2.35*(k%3))*ROAD_SPREAD,Math.floor(k/3)*2.29-1.26+r()*.68);
 if(blockage(home))home=offset(home,-side*3.1,0);
 people.push({...home,home,kind,phase:r()*TAU,stride:k,alive:true,jam:0,y:0})
 }
 if(Math.floor((j+1)*8/clusters)>Math.floor(j*8/clusters)){
 let home=offset(center,-side*8.45*ROAD_SPREAD,4.1);
 dogs.push({...home,home,kind:3,phase:r()*TAU,stride:0,alive:true,jam:0,y:0})
 }}
 crowd=people.concat(dogs)
}
function moveCrowd(dt){
 for(let p of crowd)if(p.alive){
 p.jam-=dt;
 if(p.jam<=0){
 p.soaked=Math.max(0,(p.soaked||0)-dt);
 let v=groups[p.kind].speed*(p.soaked?.26:1),alert=cars.some(o=>o.hp>0&&Math.abs(o.v)>6&&(o.x-p.x)**2+(o.z-p.z)**2<256);
 let t=clock*v*.169+p.phase,dir=cos(t)>0?1:-1;
 p.stride+=dt*v*(alert?4.45:2.52);
 let q=offset(p.home,(p.soaked?sin(clock*7+p.phase)*2:0)+sin(t)*3.68*ROAD_SPREAD+(alert?dir*1.75:0),.5*cos(t*.82));
 let d=dist(p,q),step=clamp(dt*v*(alert?1.65:1)/Math.max(d,.01),0,1);
 let x=mix(p.x,q.x,step),z=mix(p.z,q.z,step);
 if(!blockage({x,z},.42)){p.x=x;p.z=z}
 p.a+=angle(q.a+dir*PI*.5-p.a)*.14
 }
 for(let o of cars)if(o.hp>0&&Math.abs(o.v)>3&&o.y<1.35&&(o.x-p.x)**2+(o.z-p.z)**2<(p.kind===3?1.66:2.07)**2){down(p,o,true);break}
 }
}
function windshield(p,o){
 if(save.clean||o!==me)return;
 let side=clamp(((p.x-o.x)*cos(o.a)-(p.z-o.z)*sin(o.a))*.21,-.37,.37);
 let r=rng(781*(stats.down+2)+Math.floor(clock*170)),intensity=Math.min(2.2,1+spray.length*.26);
 for(let i=0;i<(intensity>1.8?3:2);i++){
 let x=clamp(.5+side+(r()-.5)*.49,.06,.94),y=.22+.54*r();
 spray.push({x,y,age:0,seed:Math.floor(r()*9001),size:(.066+r()*.042)*intensity})
 }
 if(spray.length>10)spray.splice(0,spray.length-10)
}
function drawSplashes(){
 if(save.clean||!spray.length)return;
 ctx.save();
 for(let q of spray){
 let r=rng(q.seed),size=H*q.size;
 ctx.globalAlpha=clamp(1.25-q.age*.57,0,1)*.81;
 for(let i=0;i<57;i++){
 let a=r()*TAU,rad=(i?r()**.65*1.78:0)*size,x=q.x*W+cos(a)*rad*1.27,y=q.y*H+sin(a)*rad+q.age*q.age*size*.085;
 let w=size*(i?.012+.083*r()**3:.41);
 ctx.fillStyle=i%3?'#78040a':'#430305';ctx.beginPath();ctx.ellipse(x,y,w*(1+r()),w,a,0,TAU);ctx.fill();
 if(i%6===0){
 ctx.lineWidth=Math.max(1,w*.54);ctx.strokeStyle='#6a0309';ctx.beginPath();ctx.moveTo(x,y);
 ctx.lineTo(x+q.age*1.3,y+q.age*size*r()*.94);ctx.stroke()
 }}
 }
 ctx.restore()
}
function breakApart(p,o,speed){
 p.split=true;
 for(let j=0;j<6;j++){
 let a=o.a+(j%2?1:-1)*(.18+Math.random()*.92),v=speed*(.37+.45*Math.random());
 chunks.push({x:p.x,y:.72+Math.random()*.51,z:p.z,a,age:0,pitch:0,spin:4+Math.random()*9,part:j,
 vx:sin(a)*v,vy:2.8+Math.random()*5,vz:cos(a)*v,color:['#a84424','#849189','#75603e'][p.kind]})
 }
 if(chunks.length>90)chunks.splice(0,chunks.length-90)
}
// Humans that must be down for Streets cleared (dogs never count).
function humansToClear(){return Math.ceil(people.length*STREETS_CLEARED_SHARE)}
// Humans already down, including any still burning or stunned.
function humansDown(){return people.filter(p=>!p.alive).length}
// How many more the player still needs; shown as HUMANS in the race HUD.
function humansLeftToClear(){return Math.max(0,humansToClear()-humansDown())}
function down(p,by,contact=false,effect='hit'){
 if(!p.alive||p.kind!==3&&by!==me&&humansDown()+1>=humansToClear())return;
 p.alive=false;
 let dog=p.kind===3,speed=contact?clamp(by.v*.42,-7,19):2;
 Object.assign(p,{fall:0,tilt:0,y:.93,vx:sin(by.a)*speed,vz:cos(by.a)*speed,vy:contact?3.2:1});
 if(!dog&&(effect==='burn'||effect==='shock')){
 p.effect=effect;p.remaining=effect==='burn'?2.05:.63;p.y=0;p.a=by.a+(Math.random()-.5)*1.6
 }else if(!dog){
 splash(p,by,contact);
 if(contact)windshield(p,by);
 if(!save.clean&&(contact&&Math.abs(by.v)>=22||effect==='burst'))breakApart(p,by,contact?Math.abs(speed):8)
 }
 if(by!==me)return;
 let {name,points}=groups[p.kind];stats.count[p.kind]++;stats.street+=points;
 if(!dog){
 stats.down++;recentHits=recentHits.filter(t=>clock-t<12);recentHits.push(clock);
 if(recentHits.length>=3){heat+=3;recentHits=[]}
 }
 if(contact)soundAt(me,'clunk',.42,.78,40,.12);msg(name+' '+(points>0?'+':'')+points+' scrap',.84)
}
