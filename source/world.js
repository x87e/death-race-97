// A shared collision grid handles the same landmarks in both renderers.
let obstacles=[],cells=new Map(),breakables=[],bolts=[],recentHits=[],lastAttack=-50;
const bin=(x,z)=>Math.floor(x/18)*4096+Math.floor(z/18);
function solids(){
 obstacles=[];cells.clear();breakables=[];
 function put(origin,x,z,w,l,h,kind,round=false,fragile=false){
 let q={...offset(origin,x,z),w,l,h,kind,round,fragile,broken:false,c:cos(origin.a),s:sin(origin.a)};
 obstacles.push(q);if(fragile)breakables.push(q);
 let r=Math.hypot(w,l)+3;
 for(let i=Math.floor((q.x-r)/18);i<=Math.floor((q.x+r)/18);i++)
 for(let j=Math.floor((q.z-r)/18);j<=Math.floor((q.z+r)/18);j++){
 let k=i*4096+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)
 }
 }
 if(carrier)for(let side of [-1,1])put(carrier,roadside(side*13),0,2,27,9,'hull');
 for(let [i,p] of props.entries()){
 let r=save.map===1?.42:save.map===0&&p.t%3===0?.576:.444;
 put(p,0,0,p.w*r,p.w*r,p.h,'tower',save.map!==1);
 if(i%3===0)put({...offset(p,0,-p.w*.5-2.15),a:p.a+.58+i},0,0,1.06,2.03,1.15,'hulk');
 if(dist(nearest(p),p)<66&&save.map!==2)for(let s of [-1,1])put(p,s*p.w*.45,-p.w*.5,1.6,1.16,2.4,'container')
 }
 for(let p of track){
 if(p.i%4===0)for(let s of [-1,1])put(p,roadside(s*11),0,.136,.136,1.55,'post',true,true);
 if(p.i%6===0)put(p,roadside(p.i%12?16:-16),0,.2,.2,10,'pole',true);
 if(p.i%3===0){
 let bend=angle(at(p.i+5).a-p.a);
 if(Math.abs(bend)>.24)put(p,roadside(bend>0?-11.38:11.38),0,.92,.13,2.4,'chevron')
 }
 }
 for(let g of gates)for(let s of [-1,1])put(g,roadside(12*s),0,.235,.235,8.5,'gate',true);
 for(let i=save.map===2?5:7;i<track.length;i+=23)for(let s of [-1,1])put(at(i),roadside(i%2?19:-19)+3*s,0,.24,.24,8,'sign',true);
 let r=rng(1899+save.map);
 for(let i=3;i<track.length;i+=12){
 let s=(i-3)%24?1:-1,p=offset(at(i),roadside(s*15.5));
 put(p,0,0,.155,7.13,2.52,'fence');
 for(let k=0;k<6;k++)r();
 for(let j=0;j<4;j++)put(p,-s*(.72+r()*1.64),r()*5-6,.42,.42,1.06,j%2?'drum':'barrel',true,true)
 }
 for(let i=9;i<track.length;i+=32){
 let p=at(i);r();
 for(let s of [-1,1])if(save.map!==2)put(p,roadside(s*15),0,.66,.72,10,'bridge');
 else for(let j=0;j<4;j++){put(p,roadside(s*(21+r()*6)),6*j-12,6.15,6.15,6,'rocks',true);r()}
 }
 for(let j=0;j<12;j++)put(zones[0],35*sin(TAU*j/12),35*cos(TAU*j/12),.59,.59,14,'column',true);
 for(let s of [-1,1]){
 put(zones[1],s*21,0,1.8,1.8,44,'column',true);
 for(let j=-1;j<=1;j++)put(zones[2],s*13.6,j*15,1.3,1.3,10,'column',true)
 }
 // Keep the backs and sides clear of off-road buttresses and pillars.
 function runway(p){
 if(dist(nearest(p),p)<22+ROAD_WIDENING||zones.some(q=>dist(q,p)<44)||ramps.some(q=>dist(q,p)<36))return false;
 for(let z=-11;z<=15;z+=2)for(let x of [-5,0,5]){
 let q=offset(p,x,z),near=cells.get(bin(q.x,q.z));
 if(near?.some(s=>contact(s,q.x,q.z,2.85)))return false
 }
 return true
 }
 // Prefer one jump on each original trail. If a trail has no safe runway,
 // relocate its jump to open ground along a second trail.
 let target=0;
 function addJump(a,b){
 let len=dist(a,b);
 for(let j=0;j<Math.ceil(len*.34);j++){
 let d=len*.46+Math.ceil(j/2)*(j%2?3.5:-3.5);
 if(d<29||d>len-25)continue;
 let p=offset(a,0,d);
 if(runway(p)){ramps.push(p);return true}
 }
 }
 for(let [a,b] of roads)if(a.jump){target++;addJump(a,b)}
 for(let [a,b] of roads)if(ramps.length<target)addJump(a,b);
 for(let p of ramps)put(p,0,5.94,4,.09,2.47,'rampBack');
 // Keep turnoffs clear. Both renderers and physics use these same footprints.
 function clearSite(p,r){
 if(dist(nearest(p),p)<r+10.9+ROAD_WIDENING||zones.some(q=>dist(p,q)<r+33))return false;
 for(let [a,b] of roads){
 let x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z),0,1);
 if(Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t)<r+5.6)return false
 }
 return obstacles.every(q=>dist(q,p)>r+Math.hypot(q.w,q.l))
 }
 for(let i=4;i<track.length;i+=9){
 let s=i%2?1:-1,node=at(i),p=offset(node,roadside(12.39*s));
 // A concrete block just inside a fence leaves a slot only slightly wider
 // than a car, and a sliding car can wedge in it and be squeezed through
 // the block. Where a block overlaps a fence on its side, butt it up
 // against the fence instead so there is no slot.
 const fence=obstacles.find(q=>q.kind==='fence'&&dist(q,p)<11);
 if(fence){
  const across=(fence.x-node.x)*cos(node.a)-(fence.z-node.z)*sin(node.a);
  if(Math.sign(across)===s)p=offset(node,across-s*(fence.w+.58+.05))
 }
 if(!roads.some(([a,b])=>dist(p,b)<18)&&dist(nearest(p),p)>11.69+ROAD_WIDENING&&!ramps.some(q=>dist(q,p)<14))
 put(p,0,0,.58,3.49,1.15,'concrete');
 for(let direction of [s,-s]){
 for(let width of [25,34,47].map(w=>w+ROAD_WIDENING)){
 let site=offset(node,direction*width);
 if(!clearSite(site,8.3))continue;
 site.a+=direction===1?PI:0;
 put(site,0,0,4.55,6.55,[13,22,14,11,12][save.map],'works');
 break
 }
 }
 }
 // A few wrecks, roadworks and loose drums intrude into the outer lanes.
 for(let i=6;i<track.length-3;i+=13){
 let p=at(i),s=i%2?1:-1;
 put(p,roadside(7.87*s),0,1.22,.55,1.07,'barricade',false,true);
 put(p,roadside(6.05*s),-1,.43,.43,1.1,'drum',true,true);
 put(p,roadside(9.16*s),-2.4,.39,.39,1,'cone',true,true)
 }
}
function contact(q,x,z,r){
 let u=x-q.x,v=z-q.z,a=u*q.c-v*q.s,b=u*q.s+v*q.c;
 if(Math.abs(a)>q.w+r||Math.abs(b)>q.l+r)return;
 let dx=q.round?a:a-clamp(a,-q.w,q.w),dz=q.round?b:b-clamp(b,-q.l,q.l),d=Math.hypot(dx,dz),depth=(q.round?q.w:0)+r-d;
 if(depth<=0)return;
 if(d>.00001){dx/=d;dz/=d}
 else if(q.round){dx=1;dz=0}
 else if(q.w-Math.abs(a)<q.l-Math.abs(b)){dx=Math.sign(a||1);dz=0;depth+=q.w-Math.abs(a)}
 else{dz=Math.sign(b||1);dx=0;depth+=q.l-Math.abs(b)}
 return {nx:dx*q.c+dz*q.s,nz:dz*q.c-dx*q.s,depth}
}
function smash(q,o){
 q.broken=true;sparks(q,13,'#ffbd60',.76);
 for(let j=0;j<7;j++){
 let a=j*2.4;shards.push({...q,y:1,vx:sin(a)*4+sin(o.a)*o.v*.45,vz:cos(a)*4+cos(o.a)*o.v*.45,vy:2+j*.58,age:0,size:j===0?.94:.31,color:j%2?'#773b25':'#d59538',a})
 }
 soundAt(q,'metal',.52,1.24);
 if(o===me)shake=.105
}
function hitScenery(o){
 const list=cells.get(bin(o.x,o.z));if(!list)return;
 let sx=sin(o.a),cz=cos(o.a);
 for(let q of list){
 if(q.broken||o.y+.16>=q.h||q.kind==='rampBack')continue;
 for(let j of [1.36,0,-1.36]){
 let c=contact(q,o.x+sx*j,o.z+cz*j,1.057);
 if(!c)continue;
 let speed=Math.hypot(o.v,o.side);
 if(q.fragile&&speed>4.1){
 smash(q,o);o.v*=q.kind==='post'?.95:.72;o.side*=.75;
 if(q.kind!=='post'){o.yaw+=.21*Math.sign(c.nx*cz-c.nz*sx);if(!roaming)hurt(o,Math.min(9,speed*.19),null)}
 break
 }
 o.x+=c.nx*(c.depth+.004);o.z+=c.nz*(c.depth+.004);impactWall(o,c.nx,c.nz)
 }
 }
}
function blockage(o,y=1.1){
 let nearby=cells.get(bin(o.x,o.z));
 return nearby?.find(q=>!q.broken&&q.h>=y&&contact(q,o.x,o.z,.095))
}
function rampSide(o){
 // Resolve a solid wedge from the outside. The exposed wall pushes outward
 // even after a car-to-car impulse has buried the nose in the mesh.
 for(let q of ramps){
 let x=o.x-q.x,z=o.z-q.z,c=cos(q.a),s=sin(q.a),side=x*c-z*s,f=x*s+z*c;
 if(Math.abs(side)>6.6||f<-6.6||f>8.6||o.y>2.19)continue;
 let u=sin(o.a-q.a),v=cos(o.a-q.a),w=5.07+Math.abs(u)*1.36,end=7.07+Math.abs(v)*1.36;
 let over=(clamp(f,-6,6)+6)*.2042;
 if(Math.abs(side)>=w||f>=end||o.y+.5>=over)continue;
 let sx=Math.sign(side||1),rear=end-f<=w-Math.abs(side)||f>5.91&&Math.abs(side)<4.05;
 let nx=rear?s:sx*c,nz=rear?c:-sx*s;
 let depth=(rear?end-f:w-Math.abs(side))+.015;
 o.x+=nx*depth;o.z+=nz*depth;
 impactWall(o,nx,nz);
 if(o!==me){o.backout=.87;o.escapeDir=sin(o.a)*nx+cos(o.a)*nz<0?-1:1;o.escapeSteer=sx}
 }
}

// Each back road loops between salvage sites via its own remote cache.
// Coordinates are offsets from the district centre in metres.
const outerRoutes=[
 [[-346,452],[-94,542],[175,446],[365,475],[573,241],[571,-128]],
 [[-591,92],[-542,-182],[-285,-294],[-295,-512],[23,-577],[159,-431]],
 [[-544,344],[-260,381],[-51,570],[152,418],[392,423],[563,147],[497,-116]],
 [[-568,-93],[-436,-430],[-132,-584],[169,-581],[425,-436]],
 [[-312,512],[-47,428],[182,541],[338,354],[558,249],[615,-15]]
];
let backRoad=[];
function routes(){
 let cx=track.reduce((s,p)=>s+p.x,0)/track.length,cz=track.reduce((s,p)=>s+p.z,0)/track.length;
 bounds={x:cx,z:cz,r:736*MAP_SCALE};                     // District boundary radius.
 carrier=save.map===4?{x:0,z:96*MAP_SCALE,a:0}:null;     // Crashed carrier on Area 52's start straight.
 gates=Array.from({length:9},(_,i)=>at(Math.round((i+1)*track.length/9)));
 zones=[
 {x:cx,z:cz,a:0,name:['Foundry','Dry Dock','The Pit','Tycho','Ground Zero'][save.map]},
 {x:cx-436*MAP_SCALE,z:cz+194*MAP_SCALE,a:.34,name:['Skybridge','Breakwater','Array 6','Ice Mine','Black Site'][save.map]},
 {x:cx+390*MAP_SCALE,z:cz-332*MAP_SCALE,a:-.41,name:['Kilns','Spillway','Red Pass','Airlock 9','Hangar 18'][save.map]}
 ];
 roads=[];ramps=[];
 function link(a,b,jump){
 let angle=Math.atan2(b.x-a.x,b.z-a.z),len=dist(a,b);
 let p={...a,a:angle},q={...b,a:angle};roads.push([p,q]);
 if(jump&&len>85)p.jump=true
 }
 for(let i=0;i<9;i++)link(i===8?zones[2]:i===0?zones[1]:zones[0],gates[i],i%2===0);
 for(let i=0;i<3;i++)link(zones[i],zones[(i+1)%3],true);
 backRoad=(outerRoutes[save.map]||[]).map(([x,z])=>({x:cx+x*MAP_SCALE,z:cz+z*MAP_SCALE}));
 let trail=[zones[1],...backRoad,zones[2]];
 for(let i=1;i<trail.length;i++)link(trail[i-1],trail[i],i===2||i===trail.length-2);
 function clear(p){
 if(zones.some(o=>dist(o,p)<42))return false;
 return roads.every(([a,b])=>{let dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
 return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz)>p.w*.72+6})
 }
 props=props.filter(clear);
 let r=rng(765+save.map);
 for(let i=0;i<Math.round(235*MAP_SCALE**2);i++){
 let a=r()*TAU,d=(65+r()*632)*MAP_SCALE,p={x:cx+d*sin(a),z:cz+d*cos(a),w:7+r()*17,h:9+r()*41,t:i%5,a:r()*3};
 if(dist(nearest(p),p)>p.w*.72+16+ROAD_WIDENING&&clear(p)&&props.every(o=>dist(p,o)>p.w*.6+o.w*.6+4))props.push(p)
 }
}
function nextGate(){return gates[stage%gates.length]}
function explore(o,dt){
 o.spin=((o.spin||0)+o.v*dt/wheelSize(o.id))%TAU;
 let height=0;
 for(let ramp of ramps){
 let dx=o.x-ramp.x,dz=o.z-ramp.z,c=cos(ramp.a),s=sin(ramp.a),z=dx*s+dz*c;
 if(Math.abs(dx*c-dz*s)<4.35&&z>=-6&&z<=6&&((z+6)*.205<o.y+.5)){
 height=(z+6)*2.45/12;
 if(z>5&&o.v*cos(o.a-ramp.a)>12&&!o.air){o.air=1;o.vy=o.v*cos(o.a-ramp.a)*.24}
 }}
 o.y=Math.max(height,(o.y||0)+(o.vy||0)*dt);
 let gravity=save.map===3?13:18;
 if(o.y>height||o.air)o.vy=(o.vy||0)-gravity*dt;
 if(o.flight){o.flight+=dt;let t=clamp((o.flight*gravity/30-.08)/.84,0,1);o.flip=(o.rollDir||1)*TAU*t*t*(3-2*t)}
 if(o.y<=height&&!(o.vy>0)){o.vy=0;o.air=o.flight=o.flip=o.rollDir=0}
 let r=dist(o,bounds);
 if(r>bounds.r){
 o.x=bounds.x+(o.x-bounds.x)*bounds.r/r;o.z=bounds.z+(o.z-bounds.z)*bounds.r/r;o.v*=-.32;
 if(o===me)msg('District boundary',1)
 }
}
function mapSize(){
 wideMap=!wideMap;$('radar').classList?.toggle('wide',wideMap);updateHud()
}

let zoom=clamp(Number(save.zoom)||1,.55,2.6);
function radarView(wide){
 let centre=wide?bounds:me,angle=wide?0:me.a;
 const scale=wide?74/bounds.r:1.09*zoom/(1+Math.abs(me.v)*.006),c=cos(angle),s=sin(angle);
 return {scale,project(p){
 let x=p.x-centre.x,z=p.z-centre.z;
 return [100+(x*c-z*s)*scale,(wide?85:98)-(x*s+z*c)*scale]
 }}
}
function tapMap(e){
 let box=$('radar').getBoundingClientRect();
 let x=(e.clientX-box.left)*200/box.width,y=(e.clientY-box.top)*170/box.height;
 if(!wideMap&&y>143&&x>=130){changeZoom(x<165?1/1.2:1.2);return}
 mapSize()
}
function changeZoom(k){
 zoom=save.zoom=clamp(zoom*k,.55,2.6);persist();if(mode==='race')updateHud()
}
$('radar').onwheel=e=>{e.preventDefault();if(!wideMap)changeZoom(e.deltaY<0?1.2:1/1.2)};
function routeMap(c){
 const wide=wideMap,{scale,project:P}=radarView(wide),canvas=$('radar');
 c.setTransform(canvas.width/200,0,0,canvas.height/170,0,0);
 c.clearRect(0,0,200,170);
 c.fillStyle=wide?'#0a1013':'#0a1013ed';c.fillRect(0,0,200,170);
 function line(a,b,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...P(a));c.lineTo(...P(b));c.stroke()}
 function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 function marker(o,r,col){let [x,y]=P(o);disk(x,y,r+.66,'#0a1013');disk(x,y,r,col)}
 function label(txt,x,y,color,size=6,align='center'){c.fillStyle=color;c.textAlign=align;c.font='bold '+size+'px Consolas,monospace';c.fillText(txt,x,y)}
 for(let i=0;i<9;i++){c.fillStyle='#c6e7ff0c';c.fillRect(25*i,0,.55,170);c.fillRect(0,25*i,200,.55)}
 c.strokeStyle='#a25943';c.lineWidth=1;c.beginPath();c.arc(...P(bounds),bounds.r*scale,0,TAU);c.stroke();
 for(let b of props){let [x,y]=P(b);c.save();c.translate(x,y);c.rotate(b.a-(wide?0:me.a));c.fillStyle='#313637';c.fillRect(-b.w*scale*.5,-b.w*scale*.5,b.w*scale,b.w*scale);c.restore()}
 c.lineCap='round';c.lineJoin='round';
 for(let [a,b] of roads)line(a,b,'#735a43',scale*7);
 for(let col of ['#bda889','#4a4944']){
 c.beginPath();c.moveTo(...P(track[0]));for(let p of track)c.lineTo(...P(p));c.closePath();c.lineWidth=Math.max(3,scale*19*ROAD_EDGE/ROAD_EDGE_ORIGINAL)-(col==='#4a4944'?1.6:0);c.strokeStyle=col;c.stroke()
 }
 if(!roaming){for(let i=1;i<=track.length;i+=2)line(at(i-1),at(i),'#d0be9688',.9)}
 for(let o of ramps){let [x,y]=P(o);c.save();c.translate(x,y);c.rotate(o.a-(wide?0:me.a));c.fillStyle='#ff7036';c.fillRect(-2,-1,4,2);c.fillRect(-1,-3,2,2);c.restore()}
 if(!wide)for(let p of hazards)marker(p,2.45,hazardInk[p.kind]);
 if(carrier){let [x,y]=P(carrier);label('UFO',x,y-6,'#9affe7',wide?5:8)}
 for(let o of zones){marker(o,wide?2.3:4,'#6aa7c6');let [x,y]=P(o);label(o.name.toUpperCase(),x,y-5,'#a6d6eb',wide?4.4:7)}
 for(let o of items)if(!o.cool){let [x,y]=P(o),r=wide?.86:2.3;if(!wide&&o.type&&x>=0&&y>=0&&x<=200&&y<=170&&typeof Path2D!=='undefined'){disk(x,y,5,'#05070c');pickupIcon(c,o.type,x,y,8,o.service)}else{c.fillStyle=colors[o.type];c.fillRect(x-r,y-r,2*r,2*r)}}
 for(let p of people)if(p.alive)marker(p,wide?.81:1.83,'#fce2b6');
 for(let p of dogs)if(p.alive)marker(p,wide?.96:2.38,'#ff75c8');
 for(let p of sites){
  if(p===storm&&storm.age>=7)continue;
  if(p===bridge){
   const k=roadside(p.side*16),path=[[0,-26],[k,-12],[k,12],[0,26]].map(([x,z])=>offset(p,x,z));
   for(let i=1;i<path.length;i++)line(path[i-1],path[i],p.color,1.37)
  }
  const [x,y]=P(p),col=p.broken?'#ff7834':p.color;
  marker(p,wide?2.25:4,col);
  label(p.broken?'GAP':p.label.toUpperCase(),x,y-6,col,wide?4.5:7)
 }
 for(let o of cars)if(o!==me&&o.hp>0)marker(o,wide?1.5:3.15,'#ff4838');
 if(!roaming){
 let g=nextGate(),[gx,gy]=P(g);
 for(let [i,o] of gates.entries()){
 if(wide){let [x,y]=P(o);disk(x,y,3.7,g===o?'#55ffdf':'#313b3e');label(i+1,x,y+1.6,g===o?'#081919':'#fff1ce',4.8)}
 else line(offset(o,roadside(-11)),offset(o,roadside(11)),g===o?'#64ffe0':'#d0b88988',g===o?3:1)
 }
 if(!wide){
 let m=Math.max(1,Math.abs(gx-100)/90,(98-gy)/73,(gy-98)/48),x=100+(gx-100)/m,y=98+(gy-98)/m;
 if(m>1||dist(me,g)>13){disk(x,y,6.6,'#5effde');label(stage%9+1,x,y+3,'#071613',9)}
 }}
 c.save();c.translate(...P(me));if(wide)c.rotate(me.a);c.fillStyle='#fff';c.strokeStyle='#080e0f';c.lineWidth=1.25;c.beginPath();c.moveTo(0,-8);c.lineTo(5.3,6);c.lineTo(0,3);c.lineTo(-5.3,6);c.closePath();c.fill();c.stroke();c.restore();
 c.fillStyle='#080e10ec';c.fillRect(0,0,200,wide?10:15);c.fillRect(0,wide?160:155,200,15);
 label(wide?'N ↑   /   '+course[0].toUpperCase():'▲  '+(roaming?'FREE ROAM':'GATE '+(stage%9+1)+'  /  9'),6,wide?7:10,'#f1e8d6',wide?5:8,'left');
 label(roaming?'SALVAGE':Math.round(dist(me,nextGate()))+' M',194,wide?7:10,'#5effdf',wide?5:8,'right');
 label(hint('KeyM')+(wide?'  CLOSE':'  DISTRICT'),6,wide?167:165,'#dfd0b6',wide?5:7,'left');
 if(!wide){
 c.fillStyle='#384042';c.fillRect(131,155,22,15);c.fillRect(177,155,23,15);
 label('−',142,166,'#fff',12);label('+',189,166,'#fff',12);label(zoom.toFixed(1)+'×',165,165,'#dfd0b6',7)
 }
 else label('●  RIVALS     ○  HUMANS     ■  PICKUPS',194,167,'#efd6ae',4.6,'right')
}

let marks=[],shards=[],runId=0,tracks=[],markVersion=0;
