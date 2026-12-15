// Small shared geometry vocabulary for the GPU and canvas renderers.
// -----------------------------------------------------------------------------
// Road hazards: spike pits, oil slicks and launch ramps, one model for both renderers.
// Local coordinates: x across the road, z along it (forward +), y up from the road.
// The trigger footprint is 2.58 m either side and 3.7 m along (handling.js).
//   box(x,y,z,w,h,l,colour,material)   pipe(a,b,r,colour,material,segments,r2)
//   face(a,b,c,d,colour,material)      d may be null for a triangle
//   full                               close-up detail (WebGL); false on Low
// Materials: 4 metal, 6 matte, 8 lit, 3 painted. Faces at road height (y < 0.14)
// are drawn as ground decals by the Low renderer.
// -----------------------------------------------------------------------------
const HAZARD_HALF_WIDTH=2.58,HAZARD_HALF_LENGTH=3.7;
function hazardMesh(kind,box,pipe,face,full){
 const ink=hazardInk[kind],steel='#6f6a61',iron='#34332f',black='#0b0c0d',rust='#7c3a20',blood='#5e0d0c',chrome='#c9c6bb';
 const r=rng(kind==='pit'?911:kind==='oil'?433:277);
 const deck=(x,z,w,l,y,col,m=6)=>face([x-w,y,z-l],[x+w,y,z-l],[x+w,y,z+l],[x-w,y,z+l],col,m);
 const ring=(cx,cz,rx,rz,y,col,m,n,wobble,seed)=>{
  // Irregular closed puddle outline drawn as a fan.
  const edge=Array.from({length:n},(_,j)=>{const a=TAU*j/n,k=1+wobble*(sin(7*a+seed)*.6+cos(4*a+seed*2)*.5);return [cx+rx*sin(a)*k,y,cz+rz*cos(a)*k]});
  for(let j=0;j<n;j++)face([cx,y,cz],edge[j],edge[(j+1)%n],null,col,m)
 };
 // Warning studs along the edges, shared by every hazard so drivers read them from afar.
 const studs=()=>{
  for(const s of [-1,1]){
   for(let i=-3;i<=3;i++){deck(s*2.55,i*1.04,.14,.32,.14,ink,8);if(full)box(s*2.55,.13,i*1.04,.3,.06,.66,iron,4)}
   for(let i=-2;i<=2;i++){deck(i*1.06,s*3.54,.32,.12,.14,ink,8);if(full)box(i*1.06,.13,s*3.54,.66,.06,.26,iron,4)}
  }
 };

 if(kind==='pit'){
  // ---- Spike pit: a bolted steel frame round a black floor bristling with spikes.
  deck(0,0,2.68,3.72,.08,'#101215');
  deck(0,0,2.3,3.32,.095,black);
  // Frame: four box-section beams with hazard chevrons on top and bolts at each corner.
  for(const s of [-1,1]){
   box(s*2.42,.17,0,.24,.18,6.9,steel,4);
   box(0,.17,s*3.42,4.6,.18,.24,steel,4);
   for(let i=-6;i<=6;i++)if(i%2)face([s*2.31,.265,i*.5-.18],[s*2.53,.265,i*.5],[s*2.53,.265,i*.5+.2],[s*2.31,.265,i*.5+.02],ink,8);
   for(let i=-4;i<=4;i++)if(i%2)face([i*.5-.18,.265,s*3.31],[i*.5,.265,s*3.53],[i*.5+.2,.265,s*3.53],[i*.5+.02,.265,s*3.31],ink,8);
  }
  for(const x of [-1,1])for(const z of [-1,1]){
   box(x*2.42,.24,z*3.42,.36,.32,.36,iron,4);                         // Corner block.
   pipe([x*2.42,.4,z*3.42],[x*2.42,.47,z*3.42],.09,ink,8,8);           // Amber marker lamp.
   if(full)for(const [dx,dz] of [[-.12,-.12],[.12,-.12],[-.12,.12],[.12,.12]])pipe([x*2.42+dx,.4,z*3.42+dz],[x*2.42+dx,.43,z*3.42+dz],.025,chrome,4,6)
  }
  // Spike rows: each row on its own rail, spikes staggered and not quite uniform.
  for(let j=-3;j<=3;j++){
   const z=j*.92;
   box(0,.12,z,4.5,.05,.12,iron,4);
   for(let i=-2;i<=2;i++){
    const x=i*.86+(j%2?.43:0);
    if(Math.abs(x)>2.1)continue;
    const h=.5+.16*r(),lean=(r()-.5)*.16,lean2=(r()-.5)*.16,bent=r()<.08;
    const tip=[x+lean+(bent?.22:0),.12+h-(bent?.12:0),z+lean2];
    pipe([x,.12,z],[x,.2,z],.12,iron,4,6,.1);                          // Welded collar.
    pipe([x,.2,z],[mix(x,tip[0],.7),mix(.2,tip[1],.7),mix(z,tip[2],.7)],.075,steel,4,6,.035);
    pipe([mix(x,tip[0],.7),mix(.2,tip[1],.7),mix(z,tip[2],.7)],tip,.035,r()<.3?blood:r()<.5?rust:chrome,4,6,.004)
   }
  }
  if(full){
   // Debris caught on the spikes: a torn tyre tread and a scatter of loose bolts.
   pipe([-1.2,.32,-.4],[-.4,.36,-.2],.09,'#161616',6,8);pipe([-.4,.36,-.2],[.3,.3,-.55],.09,'#161616',6,8);
   for(let k=0;k<8;k++){const x=(r()-.5)*4,z=(r()-.5)*6;box(x,.11,z,.06,.03,.12,chrome,4)}
  }
 }else if(kind==='oil'){
  // ---- Oil slick: a spreading pool with a rainbow sheen, satellite drops, and the
  // split drum it leaked from lying on its side at the kerb end.
  deck(0,0,2.68,3.72,.07,'#14130f');
  ring(0,0,2.55,3.4,.081,'#0f0c18',6,28,.09,1);
  ring(.15,.1,2.15,2.95,.089,'#221c33',6,24,.1,2);
  // Sheen bands: thin offset rings of muted petrol colours.
  // Glossy (glass material) so the slick catches the sky like wet oil does.
  [['#2a2347',1.85,2.55,.097,3],['#1b3a3d',1.55,2.15,.101,4],['#3a3220',1.2,1.75,.105,5],['#221d3a',.9,1.35,.109,6]].forEach(([c,rx,rz,y,seed],k)=>
   ring(.2*sin(k*2),.25*cos(k),rx,rz,y,c,6,22,.12,seed));
  // A few glossy (glass material) highlights where the slick catches the sky.
  if(full)[[-.8,.9,.35,.7],[.6,-.6,.3,.55],[1,1.6,.2,.4]].forEach(([x,z,rx,rz],k)=>ring(x,z,rx,rz,.111,'#1a1726',5,12,.2,k+30));
  ring(-.3,.4,.55,.8,.113,'#08070c',6,16,.15,7);                        // Deep centre.
  for(let k=0;k<9;k++){const a=k*.7+.3,d=2.9+.4*r();ring(d*.78*sin(a),d*cos(a),.12+.16*r(),.12+.2*r(),.085,'#120f1c',6,9,.2,k)}
  // Drum: body, rolled rims, a dent, the split, and oil still running out of it.
  const drum=[1.95,.36,-3.05];
  pipe([drum[0]-.55,.36,drum[2]-.18],[drum[0]+.5,.36,drum[2]+.16],.34,'#27466e',4,full?14:8);
  for(const t of [-.5,0,.45])pipe([drum[0]+t-.02,.36,drum[2]+t*.32-.01],[drum[0]+t+.02,.36,drum[2]+t*.32+.01],.36,'#1b2f4b',4,full?14:8);
  pipe([drum[0]-.57,.36,drum[2]-.19],[drum[0]-.6,.36,drum[2]-.2],.3,black,6,full?12:8);    // Open end.
  if(full){
   box(drum[0]+.1,.66,drum[2],.4,.04,.2,'#f2c230',3);                   // Hazard label.
   pipe([drum[0]-.62,.2,drum[2]-.2],[drum[0]-1.1,.09,drum[2]+.3],.05,'#08070c',6,6,.11)
  }
  for(let k=0;k<5;k++)ring(drum[0]-.9-k*.35,drum[2]+.35+k*.42,.25,.32,.092+k*.001,'#0d0b14',6,8,.2,k+20);
  // Violet drip marks show the slick to a driver at speed.
  for(let i=-1;i<=1;i++)for(let j=0;j<6;j++)deck(i*1.3+.32*sin(j*1.41),j*.47-1.33,.151,.25,.14,ink,8);
 }else{
  // ---- Launch ramp: a steel kicker with tread bars, lit chevrons, side rails and a lip.
  const rise=z=>.09+.48*clamp((z+3.4)/5.9,0,1);                        // Deck height along the ramp.
  deck(0,0,2.68,3.72,.08,'#101215');
  const zs=[-3.4,-1.95,-.5,.95,2.5];
  for(let j=0;j<zs.length-1;j++){
   const a=zs[j],b=zs[j+1];
   face([-2.2,rise(a),a],[2.2,rise(a),a],[2.2,rise(b),b],[-2.2,rise(b),b],'#4b4942',4);
  }
  face([-2.2,rise(2.5),2.5],[2.2,rise(2.5),2.5],[2.2,.08,2.62],[-2.2,.08,2.62],iron,4);   // Lip face.
  for(const s of [-1,1]){
   face([s*2.2,.08,-3.4],[s*2.2,.08,2.62],[s*2.2,rise(2.5),2.5],null,iron,4);           // Side cheek.
   pipe([s*2.32,rise(-3.4)+.12,-3.4],[s*2.32,rise(2.5)+.12,2.5],.06,steel,4,8);          // Rail.
   pipe([s*2.32,rise(-3.4)+.2,-3.4],[s*2.32,rise(2.5)+.2,2.5],.025,ink,8,6);             // Lit strip.
   for(const z of [-2,-.4,1.2,2.4])pipe([s*2.32,.08,z],[s*2.32,rise(z)+.12,z],.045,steel,4,6);
   pipe([s*2.32,rise(2.5)+.12,2.5],[s*2.32,rise(2.5)+.5,2.5],.05,iron,4,6);              // Lip post...
   pipe([s*2.32,rise(2.5)+.5,2.5],[s*2.32,rise(2.5)+.6,2.5],.09,ink,8,8)                 // ...and its lamp.
  }
  // Tread bars across the deck and three chevrons painted up it.
  for(let z=-3.2;z<2.45;z+=.42)box(0,rise(z)+.025,z,4.3,.04,.07,full?chrome:steel,4);
  for(const z of [-2.5,-.4,1.7])for(const s of [-1,1])
   face([0,rise(z+.68)+.04,z+.68],[s*2,rise(z-.35)+.04,z-.35],[s*2,rise(z+.34)+.04,z+.34],[0,rise(z+1.38)+.04,z+1.38],ink,8);
  if(full)for(const s of [-1,1])for(const z of [-3.2,2.3])box(s*2.05,rise(z)+.05,z,.1,.04,.1,chrome,4);
 }
 studs()
}

function spaceSite(o,box,disc){
 const moon=save.map===3,steel='#555967',dark='#222535',sun='#ffc65a',ice='#87d9ff',mint='#67ffd3';
 let r=o.w*.444;
 if(moon&&o.t<3){
  // Airlocked habitats with a pressure dome, observation belt and mast.
  disc(0,r*.52,r,r,'#999da6');
  disc(r*.52,r*.68,r,r*.99,dark);
  disc(r*.68,r*.73,r,r,ice,true);
  for(let j=0;j<5;j++)disc(r*(.73+.145*j),r*(.875+.145*j),r*cos(j*.29),r*cos((j+1)*.29),j===2?steel:'#bdc1ba');
  box(0,r*1.74,0,.14,.79*r,.14,steel);box(0,r*2.15,0,.25,.24,.25,sun,8);
  box(0,1,-r,2.26,2,.52,dark);box(0,2.12,-r,2.4,.2,.62,sun,8)
 }else if(moon){
  box(0,3,0,1,6,1,steel);
  for(let k=-1;k<=1;k++){
   let y=4.2+k*.85,z=k*r*.41;
   box(0,y,z,r*1.92,.32,r*.41,'#283f71',5);
   for(let i=-3;i<=3;i++)box(i*r*.31,y+.17,z,.068,.04,r*.41,'#97a4ad')
  }
  box(0,1,0,r*1.56,2,r*1.23,'#6b675b')
 }else if(o.t%2===0){
  // Grounded scouts, dark cockpits and missing panels.
  disc(-.1,r*.37,r*.38,r,steel);disc(r*.37,r*.46,r,r,dark);
  disc(r*.46,r*.64,r,r*.49,'#878477');disc(r*.64,r*.87,r*.43,r*.22,'#254e4d');
  for(let i=0;i<11;i+=1)if(i%4)box(r*.98*sin(i*.571),r*.417,r*.98*cos(i*.571),r*.14,.16,r*.14,mint,8)
 }else{
  box(0,r*.38,0,1.72*r,.76*r,1.47*r,'#625c51');
  box(0,r*.78,0,1.78*r,.14*r,1.54*r,dark);
  disc(r*.82,r*1.36,r*.26,r*.16,steel);disc(r*1.36,r*1.62,r*.1,r*.64,'#b5afa1');
  box(0,r*1.6,0,.13,r*.6,.13,dark);box(0,r*1.92,0,.23,.19,.23,sun,8);
  box(0,r*.31,-.75*r,r*.87,r*.62,.22,dark)
 }
}
function mothership(box,disc){
 const hull='#3a3f48',trim='#736975',cyan='#6df8cc',dark='#0d1924';
 disc(8.3,11.6,29,39,hull);disc(11.6,12.3,39,39,dark);
 disc(12.3,12.6,39,39,cyan,true);disc(12.6,18,39,16,trim);
 disc(18,21,14,10,'#19424a');disc(21,22,10,4,hull);
 for(let s of [-1,1]){
  box(roadside(s*13),4.26,0,4,8.52,54,hull);
  for(let j=-4;j<=4;j++){
   box(roadside(s*10.98),4,j*6,.39,8,1.26,dark);
   box(roadside(s*10.73),3.8,j*6,.12,6.9,.23,cyan,8);
   box(roadside(s*8.18),7.84,j*6,5.6,1.1,1.63,trim);
   box(roadside(s*8.18),7.26,j*6,4.3,.12,.45,cyan,8);
   box(roadside(s*12),4,j*6,4.25,7.85,.68,hull);
  }
  box(roadside(s*10.68),.34,0,.46,.19,54,cyan,8);
  box(s*4*ROAD_SPREAD,8.22,0,.45,.2,56,cyan,8);
  for(let j of [-1,1]){
   box(roadside(s*13),4,j*27.08,3.8,7.97,.22,dark);
   for(let k=0;k<6;k++)box(roadside(s*13),1.4+k,j*27.28,1.85,.24,.21,cyan,8)
  }
 }
 for(let k=0;k<32;k++){
  let a=k*TAU/32;
  box(38.45*sin(a),11.93,38.45*cos(a),1.85,.42,1.85,k%5?cyan:dark,8)
 }
}
