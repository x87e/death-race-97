function flatSite(o,isCarrier){
 const {box,p}=model(o);
 function disc(y,Y,r,R,col){
  const n=isCarrier?24:10;
  let ring=(y,r)=>Array.from({length:n},(_,j)=>p(r*sin(j*TAU/n),y,r*cos(j*TAU/n)));
  let a=ring(y,r),b=ring(Y,R);
  for(let j=0;j<n;j++){
   let k=(j+1)%n;poly([a[j],a[k],b[k],b[j]],tint(col,.86+.14*cos(j*TAU/n)))
  }
  poly(cam.y>Y?b:a,col)
 }
 if(isCarrier)mothership(box,disc);else spaceSite(o,box,disc)
}
function flatRoadFeatures(){
 for(let o of hazards)if(visible(o,6)){
  const {p,box,ox,oz}=model(o),{block,tube,face}=canvasParts(p,box,ox,oz);
  // Faces at road height become ground decals; anything raised is sorted with the scene.
  hazardMesh(o.kind,block,tube,(a,b,c,d,col,m)=>{
   if(a[1]<.14&&b[1]<.14&&c[1]<.14&&(!d||d[1]<.14))poly((d?[a,b,c,d]:[a,b,c]).map(v=>p(...v)),col,0,true);
   else face(a,b,c,d,col,m)
  },false)
 }
 if(carrier&&visible(carrier,44))flatSite(carrier,true)
}
function scenery(){
 let view=track.filter(p=>visible(p,14));
 function strip(p,q,a,b,color){let pts=[offset(p,a),offset(q,a),offset(q,b),offset(p,b)];poly(pts.map(k=>point(k.x,.005,k.z)),color,0,true)}
 for(let [a,b] of roads)strip(a,b,-5.4,5.4,'#705b47');
 for(let p of view){
 let q=at(p.i+1);
 if(detail){let r=rng(p.i*213);for(let i=0;i<13;i++){
 let x=(r()-.5)*(74+2*ROAD_WIDENING),z=r()*6;if(Math.abs(x)<roadside(11))continue;
 let a=offset(p,x,z),b=offset(a,r()*2,r()*.5),c=offset(a,r()*2,r()*2);
 poly([a,b,c].map(v=>point(v.x,0,v.z)),i%2?'#18161337':'#ead2aa15',0,true)
 }}
 strip(p,q,-roadside(10.7),roadside(10.7),tint(course[4],p.i%2?1:1.045));
 for(let s of [-1,1]){
 strip(p,q,roadside(9.8*s),roadside(10.55*s),p.i%2?'#b54824':'#cbbd9e');
 if(p.i%2===0)strip(p,q,s*LANE_WIDTH/2-.12,s*LANE_WIDTH/2+.12,'#c2a573'); // Dashed lane divider.
 if(detail)for(let lane=-1;lane<=1;lane++)strip(p,q,lane*LANE_WIDTH+s*1.3-.3,lane*LANE_WIDTH+s*1.3+.3,'#17141337')
 }
 if(detail){let r=rng(677+p.i);for(let i=0;i<7;i++){
 let a=offset(p,(r()-.5)*19*ROAD_SPREAD,r()*6),b=offset(a,r()*.5,1+r()*2),c=offset(a,r()*.22,.3);
 poly([a,b,c].map(v=>point(v.x,.007,v.z)),i%3?'#1412125b':'#c9b39335',0,true)
 }}
 const startHalf=Math.round(roadside(10)); // Chequered start line across the whole road.
 if(!p.i){for(let j=0;j<2*startHalf;j++)strip(p,offset(p,0,1.25),j-startHalf,j-startHalf+1,j%2?'#ddd4bb':'#171614')}
 }
 for(let o of tracks)if(clock-o.time<11&&visible(o,3)){
  let {p}=model(o);
  for(let x of [-1.04,1.04])poly([p(x-.16,.06,-.84),p(x+.16,.06,-.84),p(x+.16,.06,.84),p(x-.16,.06,.84)],'#171717a8',0,true)
 }
 flatRoadFeatures();canvasSites();
 for(let o of props)if(visible(o,16)&&dist(cam,o)>o.w*.88){
 if(save.map>=3){flatSite(o,false);continue}
 let {box:B}=model(o),h=o.h,w=o.w;
 B(0,h*.5,0,w,h,w,save.map===1?'#354042':'#403b37');
 if(detail&&dist(cam,o)<85){
 for(let j=1;j<5;j++){let y=h*j/5;B(0,y,0,w+.16,.42,w+.16,'#232424',-.19);
 if(j===o.t||j===2)B(0,y+.64,0,w+.18,.29,w+.18,save.map===1?'#769a9b':'#bc6637',-.23)}
 B(w*.25,h*.55,0,w*.09,h*1.1,w+.5,'#272624',-.3)
 }B(0,h+1,0,w*.65,2,w*.8,'#312f2c');
 if(save.map===0){B(w*.24,h*.86,0,1.7,h,1.7,'#543a2e');B(w*.24,h*1.35,0,2,.5,2,'#cb6637')}
 if(save.map===1){for(let j=1;j<6;j++)B(0,j*h/6,0,w+.3,.44,w+.3,j===3?'#84c1bb':'#191f21',-.3)}
 if(save.map===2){B(0,h+5,0,.6,16,.6,'#211d1a');B(0,h+13,0,1,1,1,'#ff4935');B(0,h+6,0,9,.6,.6,'#312624')}
 }
 flush();
 for(let p of view)if(p.i===0){
 for(let s of [-1,1]){let {box:B}=model(offset(p,roadside(s*11.4)));
 B(0,p.i?.78:3,0,.35,p.i?1.56:6,.34,'#26221e');B(0,1.38,0,.42,.34,.42,'#ff7d29');
 let bend=angle(at(p.i+3).a-p.a);
 if(Math.abs(bend)>.24&&s*bend<0){B(0,2.1,0,3,1.65,.16,'#26201e');for(let j=-3;j<=3;j++)B(-s*(.7-Math.abs(j)*.44),2.1+j*.21,-.11,.86,.24,.06,'#ffac47',-.36)}
 const reach=roadside(11.4); // Start gantry spans from this post to the centre line.
 if(!p.i){B(-s*reach/2,6,0,reach+.2,1.35,.5,'#24221e');for(let j=1;j<reach;j+=2)B(-s*j,6,0,1,.92,.56,'#f29b47',-.25)}
 }}
 for(let o of obstacles)if(!o.broken&&o.kind!=='tower'&&o.kind!=='hull'&&o.kind!=='rampBack'&&visible(o,6)){
 let h=Math.min(9,o.h);
 model(o).box(0,h*.5,0,2*o.w,h,2*o.l,o.fragile?'#ba542b':'#39322c')
 }
 for(let z of ramps)if(visible(z,9)){
 let {p}=model(z);poly([p(-4,0,-6),p(4,0,-6),p(4,2.5,6),p(-4,2.5,6)],'#725a44');
 }
 for(let g of gates)if(visible(g,12)){let {box:B}=model(g);B(0,7.3,0,24,.54,.58,g===nextGate()?'#4dfde6':'#d18d3a');for(let s of [-1,1])B(s*12,3.6,0,.4,7.2,.4,'#493e37')}
 if(!save.clean)for(let mark of marks)if(visible(mark,3)){
 let {p}=model(mark),r=rng(mark.seed);
 poly(Array.from({length:19},(_,i)=>p(sin(i*TAU/19)*(.68+r()*.84),.07,cos(i*TAU/19)*(.82+r()*1.25))),'#701114',0,true)
 for(let i=0;i<16;i++){
  let a=r()*TAU,d=.82+r()*2.9,x=sin(a)*d,z=cos(a)*d+.69,w=.044+r()*.145;
  poly([p(x-w,.074,z),p(x,.074,z-w),p(x+w,.074,z),p(x,.074,z+w*2)],'#880914',0,true)
 }
 }
 for(let o of wreck?.runner?[...crowd,wreck.runner]:crowd)if((o.alive||o.effect)&&visible(o,1)){
 if(o.kind===3){
 let {box:B}=model(o);B(0,.5,0,.27,.3,.83,'#74432c');B(0,.72,.36,.21,.22,.23,'#bb8551');B(0,.648,.29,.3,.071,.18,'#ff63a4');
 for(let s of [-1,1])for(let f of [-1,1])B(.086*s,.24,.22*f,.081,.38,.077,'#432919');continue
 }
 let {p}=model(o),step=o.jam>0?0:.24*sin(o.stride||o.phase);shadow(o,.43,.38);
 function limb(a,b,r,col){
 
 let points=[a,b].map(([x,y,z])=>p(x,y,z));
 let ring=(v,t)=>[v[0]+r*sin(t),v[1]+r*cos(t),v[2]];
 let t=Math.atan2(points[1][1]-points[0][1],points[1][0]-points[0][0]);
 let q=[];for(let j=0;j<10;j++)q.push(ring(points[j<5?0:1],-t-j*PI/5));poly(q,col)
 }
 let col=o.effect==='shock'?'#ecffff':o.driver?me.color:o.jam>0?'#7dfaff':o.phase>3?'#b58e57':'#c85730';
 limb([0,.94,0],[0,1.32,0],.22,col);limb([0,1.55,0],[0,1.69,0],.116,'#9f7259');limb([0,1.69,0],[0,1.73,0],.128,'#302d28');
 for(let s of [-1,1]){
 limb([s*.1,.84,0],[s*.12,.43,s*step*.5],.104,'#353637');
 limb([s*.12,.43,s*step*.5],[s*.12,.09,s*step],.08,'#272621');
 limb([s*.188,1.34,0],[s*.32,1.08,-s*step*.6],.083,col);
 limb([s*.32,1.08,-s*step*.6],[s*.23,.91,.1-s*step],.059,'#88573e')
 }}
 for(let t of items)if(t.cool<=0&&visible(t,1)){
 let {box:B}=model({...t,a:clock*2}),y=.94+sin(clock*3)*.14;shadow(t,.73,.73);
 B(0,y,0,1.08,1.08,1.08,colors[t.type]);B(0,y,0,1.13,.35,1.13,'#272621',-.08);B(0,y+.6,0,.43,.15,.43,colors[t.type])
 }
 // Mines, napalm lines and tyre strips: the shared models (effects.js), simplified.
 const local=(o,draw)=>{const {p,box,ox,oz}=model(o),{block,tube,face}=canvasParts(p,box,ox,oz);draw(block,tube,face)};
 for(let m of mines)if(visible(m,1))local(m,(b,t,f)=>mineMesh(m,b,t,f,false));
 for(let q of roadDrops)if(visible(q,5))local(q,(b,t,f)=>roadDropMesh(q,b,t,f,false));
 for(let o of cars)if(visible(o,4)&&!(o===me&&(wreck?.last||!wreck&&save.view===2&&!keys.KeyC&&!me.flight))){
 vehicle(o);let y=isSpecial(o.id)?mountHeight(o)+.27:o.id===SIREN?SHARK_BAIT.labelHeight:o.id===4?2.04:({truck:2.18,van:2.38,sport:1.58,coupe:1.82})[drivers[o.id][2]];
 if(o.hp&&(o===me||o.plough||o.scoop))canvasHardware(o);
 else  if(o.hp)for(let s of [-1,1]){let w=o.slot;model(o).box(s*.31,y,-.25,w===0?.17:.46,w===0?.21:.47,1.19,armory[w][3],-.24)}
 }
 canvasEquipment();
 for(let q of save.clean?panels:[...panels,...chunks])if(visible(q,2))model({...q,y:0}).box(0,q.y,0,.53,.18,.62,q.color);
 for(let b of bolts)if(visible(b,1))local(b,(bl,t,f)=>rocketMesh(b,bl,t,f,false));
 for(let e of fx)if(visible(e,2)){if(e.end)continue;if(e.y>0)model({...e,a:0}).box(0,e.y,0,.14,.14,.14,e.col)}
 flush()
}
function flatFire(){
 ctx.save();
 function drawPuff(o,h,r,color){
 let [x,y,z]=point(o.x,h,o.z);if(z<1)return;
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(W*.5+x*F/z,horizon+y*F/z,r*F/z,0,TAU);ctx.fill()
 }
 for(let o of cars)if(o.hp>0&&o.hp<=o.max*.15){
 let p=offset(o,0,1.44);for(let j=0;j<7;j++){let a=(clock+j/7)%1;drawPuff(p,o.y+1.19+a*3,.31+a*.45,'#27262689')}
 if(o.hp<=o.max*.05)drawPuff(p,o.y+1.41,.56,'#ff7819eb')
 }
 for(let p of crowd)if(p.effect==='burn')drawPuff(p,.94,.47,'#ff7a19bf');
 if(wreck?.runner)drawPuff(wreck.runner,.96,.49,'#ff7716c9');
 for(let b of bursts)if(b.age<1.3){
 drawPuff(b,b.y+b.age,1.93-b.age,'#ff471ae3');drawPuff(b,b.y+b.age,1.23-b.age*.9,'#ffde51')
 }
 ctx.restore()
}
// ---------------------------------------------------------------------------
// Rival tracker: a compass arc over the gate arrow showing the nearest rivals
// in range, so the closest target can be found without reading the radar.
//   Position  a rival dead ahead sits at the top of the arc; one behind you
//             slides down to the arc's ends (the full circle of bearings is
//             folded into the arc).
//   Arrow     points at the rival from your heading, so rivals behind point back.
//   Size      grows from TRACKER_MIN to TRACKER_MAX as the rival gets closer.
//   Colour    the rival's own paint with a dark outline; the nearest glows red.
// Range is TRACKER_RANGE_SHARE of the district's width; Settings can switch it off.
// ---------------------------------------------------------------------------
const TRACKER_RANGE_SHARE=.2,TRACKER_COUNT=5,TRACKER_ARC_HALF=PI/2;
const TRACKER_MIN=.42,TRACKER_MAX=1.08;   // Marker scale, relative to the gate arrow.
function rivalTracker(cx,cy){
 const range=TRACKER_RANGE_SHARE*2*bounds.r;
 const rivals=cars.filter(o=>o!==me&&o.hp>0).map(o=>({o,d:dist(o,me)})).filter(r=>r.d<=range)
  .sort((a,b)=>a.d-b.d).slice(0,TRACKER_COUNT);
 if(!rivals.length)return;
 const unit=H/768,radius=H*.062;
 // Faint guide arc so the markers read as one compass.
 ctx.save();ctx.strokeStyle='#fff3dc26';ctx.lineWidth=Math.max(1,1.5*unit);
 ctx.beginPath();ctx.arc(cx,cy,radius,-PI/2-TRACKER_ARC_HALF,-PI/2+TRACKER_ARC_HALF);ctx.stroke();
 // Place each marker on the arc: bearing -PI..PI (0 = straight ahead) folded onto the arc.
 for(const [rank,r] of rivals.entries()){
  r.rank=rank;r.bearing=angle(Math.atan2(r.o.x-me.x,r.o.z-me.z)-me.a);r.along=r.bearing/PI*TRACKER_ARC_HALF
 }
 // Rivals bunched at the same bearing would stack on one spot: fan them out
 // to at least TRACKER_SPACING apart, keeping their left-to-right order. Push
 // apart in both directions and average, so the group stays centred.
 // Spacing = a full-size marker's length (28 px, so rotated arrows clear each other) as an angle on the arc.
 const TRACKER_SPACING=Math.min(TRACKER_ARC_HALF*2/TRACKER_COUNT,28*TRACKER_MAX*unit/radius),byArc=[...rivals].sort((a,b)=>a.along-b.along);
 const right=byArc.map(r=>r.along),left=byArc.map(r=>r.along);
 for(let i=1;i<right.length;i++)right[i]=Math.max(right[i],right[i-1]+TRACKER_SPACING);
 for(let i=left.length-2;i>=0;i--)left[i]=Math.min(left[i],left[i+1]-TRACKER_SPACING);
 byArc.forEach((r,i)=>r.along=clamp((right[i]+left[i])/2,-TRACKER_ARC_HALF,TRACKER_ARC_HALF));
 // Farthest first, so the nearest marker draws on top.
 for(const {o,d,rank,bearing,along} of [...rivals].reverse()){
  const x=cx+radius*sin(along),y=cy-radius*cos(along);
  const size=mix(TRACKER_MIN,TRACKER_MAX,1-d/range)*unit;
  ctx.save();ctx.translate(x,y);ctx.rotate(bearing);ctx.scale(size,size);
  ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,10);ctx.lineTo(0,5);ctx.lineTo(-11,10);ctx.closePath();
  if(rank===0){ctx.shadowColor='#ff2a12';ctx.shadowBlur=14}
  ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#0b0b0aee';ctx.stroke();
  ctx.shadowBlur=0;ctx.fillStyle=o.color;ctx.fill();
  if(rank===0){ctx.lineWidth=1.6;ctx.strokeStyle='#ff5a36';ctx.stroke()}
  ctx.restore()
 }
 ctx.restore()
}
function renderRace(){
 detail=!save.low&&quality>.76;
 let d=(tier?7.75:9.65)+(me.boostView||0)*1.19+Math.max(0,me.v)*.035,f=Math.min(Math.max(W*.79,H*.65),H*.94),a=follow+(keys.KeyC?PI:0);
 if(W<H){f=Math.min(f,W*1.18);d+=.7}
 if(save.view===1)d+=3.6;
 let lag=clamp(me.side*.074,-.75,.75);
 camera(me.x-sin(a)*d-cos(a)*lag,(tier?3.16:4.35)+(me.y||0)*.82+me.heave*.38+shake*Math.random(),me.z-cos(a)*d+sin(a)*lag,a,f,H*.374);
 if(save.view===1)cam.y+=1.42;
 if(save.view===2&&!keys.KeyC&&!me.flight){
 let hood=offset(me,0,1.08);
 camera(hood.x,(me.id===WRECKER?1.84:1.59)+(me.y||0)+me.heave+me.pitch*.7+(drivers[me.id][2]==='truck'?.23:0),hood.z,me.a,f*.91,H*.46+H*me.pitch*.5)
 }
 if(save.view===CINEMATIC_VIEW&&!keys.KeyC)cinematicCamera(f);
 if(save.view===TOP_DOWN_VIEW)topDownCamera(f);
 if(wreck)wreckView();
 if(!gpu(false)){backdrop(false);scenery();flatFire()}
 drawWeather();
 if(wreck){
 ctx.fillStyle='#080808df';ctx.fillRect(0,0,W,H*.081);ctx.fillRect(0,H*.86,W,H*.14);
 ctx.fillStyle='#ffd29a';ctx.font='bold '+Math.max(15,H*.031)+'px Consolas,monospace';ctx.textAlign='center';
 ctx.fillText(wreck.last?'NO LIVES LEFT':'WRECKED    /    '+lives+(lives===1?' LIFE':' LIVES')+' LEFT    /    RETURN IN '+Math.ceil(4.15-wreck.age),W*.5,H*.94);
 $('dash').style.visibility=$('top').style.visibility=$('radar').style.visibility='hidden';$('notice').textContent='';return
 }
 $('dash').style.visibility=$('top').style.visibility=$('radar').style.visibility='';
 if(me.emp>0){
  $('dash').style.visibility=$('radar').style.visibility='hidden';
  $('top').classList?.add('offline');$('notice').textContent='';
  ctx.fillStyle='#87f5fc20';for(let y=0;y<H;y+=9)ctx.fillRect(0,y,W,1);
  return
 }
 $('top').classList?.remove('offline');
 drawSplashes();if(storm.density<.55)pickupBadges();
 let p=nextGate(),diff=angle(Math.atan2(p.x-me.x,p.z-me.z)-me.a);
 for(let o of cars.slice(1)){
 if(o.hp<=0||dist(o,me)>37||storm.density>.55||clock<0)continue;
 let [x,y,z]=point(o.x,2.85,o.z);if(z<4)continue;
 let left=W/2+x*F/z,top=horizon+y*F/z;
 let fs=clamp(H*.017,10,22),name=drivers[o.id][0].toUpperCase(),w=Math.max(fs*4.5,fs*(name.length*.62+1));
 ctx.textAlign='center';ctx.font='bold '+fs+'px monospace';ctx.fillStyle='#101213d9';ctx.fillRect(left-w*.5,top-1.31*fs,w,1.53*fs);ctx.fillStyle='#ffe5be';ctx.fillText(name,left,top-.24*fs);ctx.fillStyle='#ef5530';ctx.fillRect(left-w*.5,top+1,w*o.hp/o.max,Math.max(2,fs*.19))
 }
 if(!roaming){
 let [tx,ty,tz]=point(p.x,10,p.z);
 if(tz>8){
 let left=W/2+tx*F/tz,top=horizon+ty*F/tz;
 ctx.font='bold '+Math.max(12,H*.021)+'px monospace';ctx.textAlign='center';ctx.fillStyle='#091613de';ctx.fillRect(left-55,top-16,110,23);ctx.fillStyle='#5effdf';ctx.fillText((stage%9===8?'LINE':'G'+(stage%9+1))+' · '+Math.round(dist(p,me))+'m',left,top)
 }
 ctx.save();ctx.translate(W/2,H*.15);ctx.rotate(diff);draw([0,-15,12,12,0,6,-12,12],'#ff6724');ctx.restore();
 if(save.tracker!==false)rivalTracker(W/2,H*.15)}
 if(shake){ctx.strokeStyle='#ff3d1a80';ctx.lineWidth=14;ctx.strokeRect(0,0,W,H)}
 if(frame++%3===0)updateHud();else if(!wideMap)routeMap($('radar').getContext('2d'))
}
function updateHud(){
 routeMap($('radar').getContext('2d'));
 let info=roaming?['FREE ROAM',course[0],people.length?'HUMANS '+people.filter(p=>p.alive).length:Math.round(dist(me,bounds))+'m FROM CENTRE',hint('KeyM')+' · MAP','⚙ '+(stats.scrap+stats.street),'ESC · PAUSE']:['P'+rank+'/'+cars.length,'LAP '+clamp(1+Math.floor(me.progress/track.length),1,save.laps)+'/'+save.laps,'RIVALS '+cars.slice(1).filter(o=>o.hp>0).length,'HUMANS '+humansLeftToClear(),'⚙ '+(stats.scrap+stats.street),combat?'COMBAT':'RACE'];
 let top=$('top');if(!top.children.length)top.innerHTML=info.map(()=>'<span></span>').join('')+'<button onclick="pause()">Ⅱ</button>';
 info.forEach((s,i)=>top.children[i].textContent=s);

 const hull=clamp(me.hp/me.max,0,1),power=me.nitro/me.cap;
 function gauge(k,v,col){return '<div class="gauge">'+k+'<i><em style="width:'+100*v+'%;color:'+col+'"></em></i>'+Math.ceil(v*100)+'%</div>'}
 let effects=['trapped','slick','wet','melt','magnet','plough','scoop','drone','shield','turbo','fury'].filter(k=>me[k]>0).map(k=>k.toUpperCase()+' '+Math.ceil(me[k])+'s').join(' · ');
 if(me.flat)effects+='  FLAT TYRE';
 if(me.tether)effects+='  TETHERED';
 if(me.magnet)effects+='  +'+me.junk.length+' JUNK';
 $('dash').innerHTML='<div class="speed"><strong>'+Math.round(Math.hypot(me.v,me.side)*3.6)+'</strong> KM/H'+(roaming?'':'<div class="lives">'+('◆'.repeat(lives)+'◇'.repeat(3-lives))+'<br>'+lives+(lives===1?' LIFE':' LIVES')+'</div>')+'</div>'+gauge('HULL',hull,hull<.32?'#ff3925':'#f9c571')+gauge(me.boosting?'BOOST':power<1?'REGEN':'N₂O',power,me.boosting?'#ff8c33':'#75e0d2')+ammoPanel(me)+(effects?'<div class="aux">'+effects+'</div>':'');
 $('notice').textContent=clock<0?Math.ceil(-clock):clock<until?toast:siteNotice()
}
