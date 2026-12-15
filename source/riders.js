// =============================================================================
// riders.js — rider pictures for the roster, Siren's Shark Bait buggy and
// Dog Star's tug-boat front end.
//
// Coordinates follow the car models: metres, +z is the nose, +y is up, x is
// across the car (+x is the car's right). Wheels always sit on axles at
// z = ±1.55 (the wheel shader spins and steers them about those points).
//
// Material codes passed to face/box/pipe match the rest of the renderer:
//   3 paint · 4 bare metal · 5 glass · 6 rubber / dark · 8 lamp (glows)
//   +10 marks wheel parts (spun and steered by the shader)
//   +32 × stage marks breakaway parts (hidden once o.loss reaches that stage)
// Breakaway stages are the same on every car:
//   1 left side · 2 right side · 3 bonnet / nose · 4 roof gear · 5 rear bumper
// =============================================================================

// -----------------------------------------------------------------------------
// Side-view icons for the roster cards.
// Drawn in the same 128 x 66 frame as the specials' icons (specialIcon in
// specials.js): ground at y = 61, rear wheel centre x = 29, front x = 97.
// One metre on the car is ICON_PX_PER_METRE pixels, so a 0.465 m wheel is the
// same 10 px circle the specials use and the axles land 68 px apart.
// -----------------------------------------------------------------------------
const ICON_PX_PER_METRE=21.9,ICON_GROUND_Y=61,ICON_CENTRE_X=63;
const ICON_OUTLINE='#151719',ICON_GLASS='#273444',ICON_DARK='#1b1d1f',ICON_STEEL='#8e8b82';
const ICON_HEADLAMP='#ffe2a0',ICON_TAILLAMP='#e1301b';
// Car position (z along the car, y up) to a point in the icon, nose to the right.
function iconX(z){return +(ICON_CENTRE_X+z*ICON_PX_PER_METRE).toFixed(1)}
function iconY(y){return +(ICON_GROUND_Y-y*ICON_PX_PER_METRE).toFixed(1)}
// A closed SVG path through a list of [z, y] car points.
function iconPath(points,fill,extra=''){
 return '<path fill="'+fill+'" '+extra+' d="M'+points.map(([z,y])=>iconX(z)+' '+iconY(y)).join('L')+'Z"/>'
}
// An axis-aligned rectangle given by car-space ranges.
function iconRect(z1,z2,y1,y2,fill){
 return '<rect x="'+iconX(Math.min(z1,z2))+'" y="'+iconY(Math.max(y1,y2))+'" width="'+(Math.abs(z2-z1)*ICON_PX_PER_METRE).toFixed(1)+
  '" height="'+(Math.abs(y2-y1)*ICON_PX_PER_METRE).toFixed(1)+'" fill="'+fill+'"/>'
}
// A straight line between two car points.
function iconLine(a,b,colour,width=1.8){
 return '<path fill="none" stroke="'+colour+'" stroke-width="'+width+'" d="M'+iconX(a[0])+' '+iconY(a[1])+'L'+iconX(b[0])+' '+iconY(b[1])+'"/>'
}
// Tyre, rim and hub at both axles. Same look as the specials' icons.
function iconWheels(radius,rimColour){
 const r=radius*ICON_PX_PER_METRE;
 return [-1.55,1.55].map(z=>{
  const x=iconX(z),y=iconY(radius);
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(1)+'" fill="#101013" stroke="#555457"/>'+
   '<circle cx="'+x+'" cy="'+y+'" r="'+(r*.6).toFixed(1)+'" fill="'+rimColour+'"/><circle cx="'+x+'" cy="'+y+'" r="2"/>'
 }).join('')
}
function iconFrame(content){
 return '<svg aria-hidden="true" viewBox="0 0 128 66" fill="'+ICON_GLASS+'" stroke="'+ICON_OUTLINE+'" stroke-width="1.8" stroke-linejoin="round">'+
  '<path stroke="#746b5c" d="M4 61H124"/>'+content+'</svg>'
}

// The roster picture for any rider: specials keep their hand-drawn icons,
// Siren has her buggy and everyone else is drawn from their car's body style.
// Icon for a roster card: the player's custom build when it's fitted to this car.
function rosterIcon(id){
 const b=customOf(id);
 return b?buildIcon(b):riderIcon(id)
}
// Side view of a custom build. Regular bodies show every part; the buggy and the
// specials keep their own drawings, in the build's paint where the icon allows.
function buildIcon(b){
 return isSpecial(b.base)||b.base===SIREN?riderIcon(b.base):bodyStyleIcon(b.base,b)
}
function riderIcon(id){
 if(isSpecial(id))return specialIcon(id);
 if(id===SIREN)return sharkBaitIcon(id);
 return bodyStyleIcon(id)
}

// Side view of a regular car. The numbers mirror carMesh() in renderer.js:
// body length, belt line, roof height, cabin pillars and the extras each
// style or rider carries. Change the model there and update these here.
// build: a custom build on this body (builder.js), drawn with its own paint, parts and alloys.
function bodyStyleIcon(id,build=null){
 const style=drivers[id][2],paint=build?buildPaint(build):drivers[id][3];
 const truck=style==='truck',van=style==='van',sport=style==='sport',dogStar=id===KILO,meatWagon=id===14;
 const lift=truck?.21:0;                                   // Trucks ride higher.
 const length=sport?2.56:2.4,top=1.09+lift;                // Half length; belt line height.
 const roof=dogStar?1.62:van?2.12:truck?1.94:sport?1.28:1.53;
 const cabinBack=dogStar?-1.08:van?-2.08:truck?-.76:sport?-1.88:-1.59;
 const roofBack=cabinBack+(dogStar?.43:van?.09:truck?.17:.68),roofFront=dogStar?.19:sport?-.14:.24,screenBase=sport?1.02:.88;
 const wheel=truck?.58:.465;
 // Body side: along the top through the loft sections, down the nose, back along the sill.
 const bodyTop=dogStar?[[-length,.97],[-1.85,1.21],[-.68,1.11],[.86,1.07],[1.61,1.09],[length,.94]]:
  [[-length,top-.13],[-2.08,top],[-.7,top],[.87,top-.03],[1.82,top-.08],[length,top-(sport?.3:.17)]];
 const bodyBottom=[[length,.48+lift],[2.09,.31+lift],[-2.09,.31+lift],[-length,.42+lift]];
 let svg=iconPath([...bodyTop,...bodyBottom],paint);
 // Glasshouse, then the painted roof panel over it.
 svg+=iconPath([[cabinBack,top-.02],[roofBack,roof],[roofFront,roof],[screenBase,top]],ICON_GLASS);
 svg+=iconPath([[roofBack-.075,roof],[roofBack,roof+.075],[roofFront,roof+.075],[roofFront+.08,roof]],paint);
 // Door shut line and sill.
 svg+=iconLine([-.7,top-.05],[-.7,.45+lift],ICON_OUTLINE,1.2)+iconLine([-2,.42+lift],[2,.42+lift],ICON_DARK,2.4);
 // Lamps: headlamp at the nose, tail lamp at the back.
 svg+=iconRect(length-.12,length+.04,.66+lift,.84+lift,ICON_HEADLAMP)+iconRect(-length-.04,-length+.12,.66+lift,.86+lift,ICON_TAILLAMP);
 // Exhaust stack behind the cab on trucks and vans.
 const look=build?buildLook(build):REGULAR_LOOKS[id];
 if((truck||van)&&look?.exhaust!=='chimney'&&!look?.stackGone)svg+=iconLine([-.925,top],[-.925,roof+.32],ICON_STEEL,2.6)+iconLine([-.925,roof+.32],[-1.06,roof+.44],ICON_DARK,2.6);
 if(meatWagon){
  // Meat Wagon: slatted rescue cage along the box and a spare wheel on the back door.
  for(let j=0;j<6;j++)svg+=iconLine([-1.84,1.19+j*.124],[.52,1.19+j*.124],ICON_DARK,1);
  svg+=iconLine([-1.99,1.13],[-1.83,2.25],ICON_STEEL,1.4)+iconLine([-1.83,2.25],[.35,2.25],ICON_DARK,1.6);
  svg+=iconRect(-2.39,-2.11,1.18,1.99,ICON_DARK)
 }
 if(dogStar){
  // Dog Star: twin turbine housing along the back and the swept stabiliser fin.
  svg+=iconRect(-2.72,-.73,.95,1.63,'#373735')+iconRect(-2.78,-2.69,1.02,1.56,'#ff922e');
  svg+=iconPath([[-2.34,1],[-2.62,2.19],[-2.16,2.12],[-.68,1.02]],paint);
  // Tug-boat nose: lamp bar, push plate and a hanging tyre fender.
  svg+=iconRect(length-.05,length+.05,.74,.88,ICON_HEADLAMP)+iconRect(length+.05,length+.17,.29,.71,ICON_STEEL);
  svg+=iconRect(length+.17,length+.39,.3,.72,ICON_DARK)
 }else if(look&&!look.custom){
  // Unlockables: this car's own lamps, bumper, bonnet, roof gear and exhausts.
  svg+=regularLookIcon(look,{L:length,Y:lift,top,T:roof,rf:roofFront,rb:roofBack,cab:screenBase,back:cabinBack,truck,van,sport,paint})
 }else if(sport&&!look?.ownWing){
  // Rear wing on struts.
  svg+=iconLine([-1.97,top],[-2.24,top+.4],ICON_STEEL,1.4)+iconRect(-2.4,-2.02,top+.37,top+.45,'#373735')
 }
 // Roof light row: Default on every starter, alongside any wing (Meat Wagon's sits on its cage).
 if(!meatWagon&&(!look||look.custom)&&!lookFits(look,'roof'))
  svg+=iconRect(roofFront-.21,roofFront+.05,roof+.08,roof+.25,ICON_HEADLAMP)
 // A custom build's parts go on top of whatever the body already shows.
 if(look?.custom)svg+=regularLookIcon(look,{...buildDims(id,{L:length,Y:lift,top,T:roof,rf:roofFront,rb:roofBack,cab:screenBase,back:cabinBack,truck,van,sport}),paint});
 return iconFrame(svg+iconWheels(wheel,look?.alloy||'#d3c9ac'))
}

// Glyphs for stencilled race numbers, 3 x 5 cells read row by row. The same
// patterns carMesh() paints on every regular car's doors and number plate.
const STENCIL_DIGITS=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001',
 '111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];

// =============================================================================
// Shark Bait — Siren's open-top beach buggy.
// A narrow tub between fully exposed tyres under riveted arches, a pointed
// shark snout with a painted mouth and eye, an open cockpit with seats and
// dash, a roll cage that carries the weapon rig and a lamp bar, an exposed
// V8 with chrome velocity stacks, a dorsal fin rising from the engine valley
// and swept headers into twin chrome tailpipes.
// One table of numbers drives the WebGL model, the Low renderer model and the
// roster icon, so the three always agree.
// =============================================================================
const SHARK_BAIT={
 // Tub body sections for loft(): [z, half width, underside, top, shoulder bevel].
 // Three overlapping lofts: the raised rear deck, the low open cockpit and the
 // snout. The tub stays narrower than the tyres (inner edge x 0.74) so every
 // wheel is fully exposed.
 tub:{
  rear:[[-2.6,.62,.42,.94,.08],[-2.45,.7,.36,1.03,.11],[-1.7,.72,.34,1.05,.12],[-.88,.72,.34,1.04,.12]],
  cockpit:[[-1,.74,.34,.88,.08],[-.15,.76,.33,.9,.08],[.78,.74,.34,.88,.08]],
  nose:[[.7,.72,.34,1,.12],[1.3,.7,.36,.98,.12],[1.9,.58,.39,.88,.1],[2.4,.4,.44,.74,.08],[2.76,.2,.5,.6,.05]]
 },
 cockpit:{back:-.86,front:.68,floor:.902,halfWidth:.66}, // Open cockpit floor panel.
 skin:{x:.78,z:-.1,length:1.45},  // Side skin over the cockpit wall (breaks away like a door).
 cageTop:1.62,                    // Height of the roll cage roof rails.
 cage:{main:-.86,front:.25},      // z of the main hoop and of the front end of the roof rails.
 // Dorsal fin outline [y, z]: leading-edge root, over the tip, back to the trailing root.
 fin:[[1.17,-1.25],[1.5,-1.45],[1.82,-1.78],[2.08,-2.18],[2.16,-2.38],[1.88,-2.22],[1.58,-2.18],[1.36,-2.3],[1.17,-2.45]],
 engine:{z:-1.75,length:1.05,bankX:.28},                  // V8 on the rear deck, two cylinder banks.
 mouth:{from:1.55,to:2.45,low:.52,high:.64,teeth:9},     // Painted mouth on each side of the snout.
 eye:{z:1.95,y:.75},
 headlamp:{x:.34,y:.93,z:2.06},   // Front of the twin nose lamps; also the headlamp glow sprites.
 tailLamp:{x:.5,y:.72,z:-2.66},   // Outer tail lamps; also the tail lamp glow sprites.
 exhaust:{x:.58,y:.48,tip:-2.82}, // Chrome tailpipes; nitro flames come out here.
 raceNumber:31,                   // Stencilled on the side skins and number plate.
 mountHeight:1.66,                // Weapon rig sits on the cage roof rack.
 labelHeight:2.34                 // Name tag above the fin tip.
};
// Every tub section, tail to nose, in one list (cockpit sides drawn at their own height).
function sharkBaitSections(){const t=SHARK_BAIT.tub;return [...t.rear,...t.cockpit,...t.nose]}

// Value of one field of a loft section list at position z, using the same
// Catmull-Rom curve loft() puts through the sections, so details placed with
// it sit on the painted surface. field: 1 half width, 2 underside, 3 top.
function loftValueAt(sections,z,field){
 for(let j=0;j<sections.length-1;j++){
  const B=sections[j],C=sections[j+1];
  if(z<B[0]||z>C[0])continue;
  const A=sections[Math.max(0,j-1)],D=sections[Math.min(j+2,sections.length-1)],t=(z-B[0])/(C[0]-B[0]);
  const a=A[field],b=B[field],c=C[field],d=D[field];
  return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
 }
 return sections[z<sections[0][0]?0:sections.length-1][field]
}

// -----------------------------------------------------------------------------
// WebGL model, built with the same helpers as every regular car (called from
// carMesh() in renderer.js). k holds those helpers and the car's state:
//   face, box, pipe, join, cap  basic shapes (see renderer.js)
//   loft(sections,colour,m)     bevelled pressed-metal body sections
//   panelAt(stage,draw)         parts that break away at that damage stage
//   wheelAndArch(side,end)      the regular cars' detailed wheel and arch
//   rich, far                   close-up detail / distant outline
//   dead, paint, o              wreck state, body colour, the car
//   colours                     the renderer's shared palette
// -----------------------------------------------------------------------------
function sharkBaitMesh(k){
 const {face,box,pipe,loft,panelAt,wheelAndArch,rich,far,dead,paint,o}=k;
 // A custom build (builder.js) replaces these stock parts with its own: fits(slot).
 const look=o.build?buildLook(o.build):null,fits=slot=>lookFits(look,slot);
 const {steel,iron,black,rust,amber,white,lamp}=k.colours;
 const B=SHARK_BAIT,sides=[-1,1],ends=[-1,1],R=wheelSize(o.id);
 const chrome='#d5d6cc',rubber='#111215',tooth='#f2ead6',glass=dead?black:'#244051',
  headLens=dead?black:white,tailLens=dead?black:lamp;
 const tube=(points,radius,colour,material=4,segments=8)=>{for(let j=1;j<points.length;j++)pipe(points[j-1],points[j],radius,colour,material,segments)};
 const cage=B.cageTop,main=B.cage.main,front=B.cage.front;

 // ---- Distant outline: same silhouette, lamps and wheels, far fewer triangles.
 if(far){
  // Box-section rings through each tub part, like the regular cars' far outline.
  for(const part of Object.values(B.tub)){
   const rings=part.map(([z,w,bottom,top])=>[[-w,bottom,z],[-w,top,z],[w,top,z],[w,bottom,z]]);
   for(let j=1;j<rings.length;j++)k.join(rings[j-1],rings[j],paint,3);
   k.cap(rings[0],paint,3);k.cap(rings.at(-1),paint,3)
  }
  for(const s of sides){
   tube([[s*.66,.9,main],[s*.6,cage,main],[s*.6,cage,front],[s*.7,.92,.68]],.045,steel,4,5);
   for(const end of ends)pipe([s*.74,R,end*1.55],[s*1.27,R,end*1.55],R,black,6,9);
   box(s*B.headlamp.x,B.headlamp.y,B.headlamp.z-.05,.2,.16,.1,headLens,dead?6:8);
   box(s*B.tailLamp.x,B.tailLamp.y,B.tailLamp.z+.04,.2,.14,.06,tailLens,dead?6:8)
  }
  for(const x of [-.03,.03])for(let j=1;j<B.fin.length;j++)face([x,1.17,-1.8],[x,...B.fin[j-1]],[x,...B.fin[j]],null,paint,3);
  return
 }

 // ---- Tub: three bevelled lofts, an undertray and chassis rails.
 loft(B.tub.rear,paint,3);
 loft(B.tub.cockpit,paint,3);
 loft(B.tub.nose,paint,3);
 box(0,.33,0,1.3,.1,4.9,black,6);
 for(const s of sides)pipe([s*.46,.3,-2.45],[s*.46,.3,2.45],.05,iron,4);
 const nose=B.tub.nose,noseTop=z=>loftValueAt(nose,z,3),noseWidth=z=>loftValueAt(nose,z,1);

 // ---- Open cockpit: floor, padded rim, bucket seats, harnesses, dash, wheel.
 const C=B.cockpit;
 face([-C.halfWidth,C.floor,C.back],[-C.halfWidth,C.floor,C.front],[C.halfWidth,C.floor,C.front],[C.halfWidth,C.floor,C.back],'#1c1d1e',6);
 for(const s of sides)pipe([s*.71,.91,C.back-.04],[s*.71,.91,C.front+.06],.04,rubber,6,8);
 pipe([-.7,.92,C.front+.07],[.7,.92,C.front+.07],.04,rubber,6,8);
 for(const s of sides){
  const x=s*.34;
  box(x,.98,-.4,.46,.13,.56,rubber,6);                       // Cushion.
  box(x,1.28,-.71,.46,.6,.11,rubber,6);                      // Seat back.
  for(const b of [-1,1])box(x+b*.24,1.15,-.6,.06,.4,.3,'#262729',6); // Side bolsters.
  box(x,1.62,-.73,.26,.14,.1,rubber,6);                      // Head rest.
  if(rich)for(const b of [-1,1]){
   box(x+b*.1,1.32,-.645,.05,.55,.012,'#c8501e',6);          // Harness straps.
   box(x+b*.1,1.04,-.38,.05,.012,.42,'#c8501e',6)
  }
 }
 box(0,1.01,.58,1.3,.18,.14,'#202122',6);                    // Dashboard.
 for(let j=-1;j<=1;j++){
  pipe([.36+j*.13,1.03,.505],[.36+j*.13,1.03,.5],.045,steel,4,rich?12:6);
  pipe([.36+j*.13,1.03,.499],[.36+j*.13,1.03,.497],.035,dead?black:'#e8dcb4',4,rich?12:6)
 }
 pipe([.36,.98,.55],[.36,1.16,.36],.025,steel,4);           // Steering column.
 const rimPoints=Array.from({length:rich?16:8},(_,j)=>{const a=j*TAU/(rich?16:8);return [.36+.16*cos(a),1.2+.15*sin(a),.33-.06*sin(a)]});
 for(let j=0;j<rimPoints.length;j++)pipe(rimPoints[j],rimPoints[(j+1)%rimPoints.length],.022,rubber,6,6);
 for(const a of [PI/2,PI*7/6,PI*11/6])pipe([.36,1.2,.33],[.36+.16*cos(a),1.2+.15*sin(a),.33-.06*sin(a)],.012,steel,4,5);
 pipe([-.02,.92,.05],[-.05,1.18,-.02],.018,steel,4,6);       // Gear lever and knob.
 pipe([-.05,1.18,-.02],[-.055,1.21,-.03],.035,black,6,8);
 // Low raked windscreen in a steel frame with a wiper.
 face([-.66,.97,.78],[.66,.97,.78],[.6,1.32,.6],[-.6,1.32,.6],glass,5);
 tube([[-.66,.97,.78],[-.6,1.32,.6],[.6,1.32,.6],[.66,.97,.78]],.024,steel);
 pipe([.05,.99,.76],[.32,1.17,.67],.01,black,6,5);

 // ---- Side skins over the cockpit walls (stages 1 and 2): bolted steel
 // plates with latches, vents and the stencilled race number, as on every
 // regular car's doors. The tubular nerf bar below them stays on.
 const S=B.skin,digits=String(B.raceNumber);
 for(const s of sides)panelAt(s<0?1:2,()=>{
  const x=s*S.x;
  box(x,.62,S.z,.04,.4,S.length,paint,3);
  box(x+s*.036,.45,S.z,.05,.08,S.length+.1,iron,4);
  box(x+s*.032,.79,S.z-.5,.055,.04,.2,steel,4);
  if(rich){
   for(const z of [-.72,-.38,.18,.52])for(const y of [.47,.77])pipe([x,y,z],[x+s*.04,y,z],.02,steel,4,6);
   for(let j=0;j<3;j++)box(x+s*.03,.64,.22+j*.12,.035,.18,.045,black,6);
   if(o.build?.text?.trim())buildSideText(o.build.text,(bx,y,z,w,h,l,c,m)=>{if(Math.sign(bx)===s)box(bx,y,z,w,h,l,c,m)},Math.abs(x)+.026+buildTextLift(o.build),.64,S.z,S.length-.2,buildTextColour(o.build.trim==='armour'?'#77756c':paint));
   else for(let j=0;j<2;j++){
    const code=STENCIL_DIGITS[+digits[j]];
    for(let i=0;i<15;i++)if(code[i]==='1')box(x+s*.026,.74-Math.floor(i/3)*.05,-.32+s*(j*.21+i%3*.053-.16),.008,.05,.053,'#d8c6a1',3)
   }
  }
 });
 for(const s of sides){
  pipe([s*.88,.44,-.95],[s*.88,.44,.95],.045,steel,4);      // Side nerf bar.
  for(const z of [-.85,0,.85])pipe([s*.7,.46,z],[s*.88,.44,z],.035,iron,4,6);
  box(s*.83,.4,0,.16,.025,.9,iron,4);                         // Step plate.
 }

 // ---- Snout: painted mouth with alternating teeth, a shark eye and twin
 // nose lamps in steel housings with stone guards.
 const M=B.mouth;
 for(const s of sides){
  const onSide=(z,y,lift=.02)=>[s*(noseWidth(z)+lift),y,z];
  face(onSide(M.from,M.low),onSide(M.to,M.low),onSide(M.to,M.high),onSide(M.from,M.high),black,6);
  const step=(M.to-M.from)/M.teeth;
  for(let j=0;j<M.teeth;j++){
   const z=M.from+j*step;
   face(onSide(z,M.high,.026),onSide(z+step,M.high,.026),onSide(z+step/2,M.low+.045,.026),null,tooth,4);
   if(j<M.teeth-1)face(onSide(z+step/2,M.low,.026),onSide(z+step*1.5,M.low,.026),onSide(z+step,M.high-.045,.026),null,tooth,4)
  }
  const eye=onSide(B.eye.z,B.eye.y,.01);
  pipe(eye,[eye[0]+s*.02,eye[1],eye[2]],.075,black,6,rich?16:8);
  pipe([eye[0]+s*.02,eye[1],eye[2]],[eye[0]+s*.024,eye[1],eye[2]],.05,'#5b1d14',6,rich?16:8);
  pipe([eye[0]+s*.024,eye[1]+.025,eye[2]+.02],[eye[0]+s*.028,eye[1]+.025,eye[2]+.02],.016,tooth,4,6);
  const L=B.headlamp,lx=s*L.x;
  if(fits('lamps'))continue;   // Build headlamps replace the twin nose lamps.
  box(lx,noseTop(L.z-.1)+.02,L.z-.1,.08,.1,.12,iron,4);       // Lamp stalk.
  pipe([lx,L.y,L.z-.2],[lx,L.y,L.z-.02],.117,steel,4,14);
  pipe([lx,L.y,L.z-.019],[lx,L.y,L.z-.006],.089,headLens,dead?6:8,16);
  if(rich){
   for(let j=-1;j<=1;j++)box(lx,L.y+j*.045,L.z-.003,.18,.012,.013,iron,4);
   pipe([lx,L.y+.118,L.z-.2],[lx,L.y+.118,L.z],.018,steel,4,5)
  }
 }

 // ---- Bonnet (stage 3): raised access hatch with louvres, hood pins and
 // leather straps, and the front nerf bar with its skid plate.
 panelAt(3,()=>{
  if(!fits('bonnet')){
  loft([[1.02,.32,noseTop(1.02)-.06,noseTop(1.02)+.07,.06],[1.5,.33,noseTop(1.5)-.06,noseTop(1.5)+.08,.06],[1.92,.26,noseTop(1.92)-.06,noseTop(1.92)+.06,.05]],paint,3);
  for(let j=0;j<5;j++){const z=1.14+j*.15;box(0,noseTop(z)+.085,z,.42,.03,.05,iron,4)}
  for(const s of sides){
   pipe([s*.26,noseTop(1.1)+.06,1.1],[s*.26,noseTop(1.1)+.12,1.1],.02,steel,4,6);
   box(s*.18,noseTop(1.7)+.09,1.7,.06,.012,.22,'#4a3424',6)
  }
  }
  if(fits('bumper'))return;   // A build bumper replaces the front nerf bar and skid plate.
  tube([[-.55,.44,2.9],[.55,.44,2.9]],.05,steel,4,10);
  for(const s of sides){
   tube([[s*.55,.44,2.9],[s*.38,.5,2.6]],.045,steel);
   tube([[s*.3,.44,2.9],[s*.22,.68,2.74],[0,.7,2.76]],.035,steel)
  }
  box(0,.36,2.35,.66,.04,.9,iron,4);
  for(const s of sides)pipe([s*.2,.36,2.82],[s*.2,.3,2.92],.03,amber,4,6)
 });

 // ---- Roll cage: main hoop with an X brace, front legs, roof rails, rear
 // braces into the deck and gussets at every joint. It stays on the car.
 for(const s of sides){
  pipe([s*.66,.9,main],[s*.6,cage,main],.048,steel,4);
  pipe([s*.7,.92,.68],[s*.6,cage,front],.042,steel,4);
  pipe([s*.6,cage,front],[s*.6,cage,main],.048,steel,4);
  pipe([s*.6,cage,main],[s*.55,1.05,-2.15],.042,steel,4);
  if(rich)for(const [x,y,z] of [[.6,cage,main],[.6,cage,front],[.66,.92,main],[.7,.93,.68]])box(s*x,y-.04,z,.06,.09,.09,iron,4)
 }
 pipe([-.6,cage,main],[.6,cage,main],.048,steel,4);
 pipe([-.6,cage,front],[.6,cage,front],.042,steel,4);
 pipe([-.63,.98,main],[.6,cage-.04,main],.035,steel,4,6);
 pipe([.63,.98,main],[-.6,cage-.04,main],.035,steel,4,6);
 pipe([.6,1.15,main+.02],[.6,1.5,main+.02],.06,dead?black:'#b8261c',4,rich?12:6); // Fire extinguisher.

 // ---- Roof gear (stage 4): rack under the weapon rig, a bar of four
 // round lamps on the front cross tube, mirrors and the dorsal fin.
 panelAt(4,()=>{
  for(let j=0;j<5;j++)box(0,cage+.035,main+.14+j*.2,1.16,.03,.08,iron,4);
  for(const s of sides)box(s*.6,cage+.035,(main+front)/2,.05,.04,front-main,iron,4);
  for(let j=0;j<(fits('roof')?0:4);j++){
   const x=-.45+j*.3,z=front+.04;
   pipe([x,cage+.13,z-.12],[x,cage+.13,z+.08],.11,iron,4,12);
   pipe([x,cage+.13,z+.081],[x,cage+.13,z+.096],.085,headLens,dead?6:8,14);
   pipe([x,cage+.03,z-.02],[x,cage+.09,z-.02],.02,steel,4,5)
  }
  for(const s of sides){
   pipe([s*.66,1.28,.47],[s*.92,1.33,.42],.02,steel,4,6);
   box(s*.95,1.36,.42,.06,.11,.17,black,6);
   box(s*.98,1.36,.43,.01,.09,.14,'#7d8b8f',5)
  }
  // Dorsal fin: two painted skins fanned from the root, a dark leading and
  // trailing edge, a root fairing and rivets along the base.
  const root=[1.17,-1.82];
  for(const x of [-.032,.032])for(let j=1;j<B.fin.length;j++)face([x,...root],[x,...B.fin[j-1]],[x,...B.fin[j]],null,paint,3);
  tube(B.fin.map(([y,z])=>[0,y,z]),.034,black,6,6);
  box(0,1.19,-1.85,.12,.06,1.25,iron,4);
  if(rich)for(let j=0;j<9;j++)for(const x of [-.06,.06])pipe([x,1.2,-1.3-j*.13],[x*1.25,1.2,-1.3-j*.13],.014,steel,4,5)
 });

 // ---- Exposed V8 on the rear deck: block, two chrome rocker banks, eight
 // flared velocity stacks, pulleys and belt, swept headers into collectors.
 const E=B.engine;
 box(0,1.12,E.z,.74,.16,E.length,'#2a2b2c',4);
 for(const s of sides){
  const bx=s*E.bankX;
  box(bx,1.25,E.z,.2,.1,E.length*.92,chrome,4);
  if(rich)for(let j=0;j<6;j++)pipe([bx-.09,1.25,E.z-.42+j*.17],[bx-.11,1.25,E.z-.42+j*.17],.012,iron,4,5);
  for(let j=0;j<4;j++){
   const z=E.z-.36+j*.24;
   pipe([bx,1.3,z],[bx,1.52,z],.042,chrome,4,rich?12:6,.07);
   pipe([bx,1.52,z],[bx,1.525,z],.058,black,6,rich?12:6)
  }
 }
 pipe([0,1.12,E.z+E.length/2],[0,1.12,E.z+E.length/2+.06],.12,steel,4,rich?16:8);
 pipe([0,1.12,E.z+E.length/2+.06],[0,1.12,E.z+E.length/2+.08],.05,black,6,8);
 box(0,1.2,E.z+E.length/2+.04,.08,.18,.02,black,6);
 for(const s of sides)for(let j=0;j<2;j++){
  const z=-2.2-j*.13;
  tube([[s*.36,1.08,z],[s*.56,1.0,z-.04],[s*.6,.7,z-.1],[s*B.exhaust.x,B.exhaust.y+.04,-2.52]],.034,j?rust:steel,4,6)
 }
 // Engine deck around the block: slatted plates either side.
 for(const s of sides)for(let j=0;j<6;j++)box(s*.56,1.06,-1.15-j*.22,.24,.025,.1,iron,4);

 // ---- Tailpipes: collectors to twin chrome tips.
 for(const s of sides){
  const X=B.exhaust;
  pipe([s*X.x,X.y,-2.5],[s*X.x,X.y,X.tip+.06],.07,steel,4,10);
  pipe([s*X.x,X.y,X.tip+.06],[s*X.x,X.y,X.tip],.085,chrome,4,12);
  pipe([s*X.x,X.y,X.tip],[s*X.x,X.y,X.tip-.005],.06,black,6,10)
 }

 // ---- Tail: dark fascia, round ring tail lamps and amber indicators like
 // the coupes, number plate with the stencilled race number, tow hitch.
 const T=B.tailLamp,rear=B.tub.rear[0][0];
 box(0,.7,rear-.02,1.1,.34,.05,'#101116',6);
 for(const s of sides)for(const x of [T.x-.22,T.x]){
  const lx=s*x;
  pipe([lx,T.y,rear-.04],[lx,T.y,rear-.08],.1,steel,4,16);
  pipe([lx,T.y,rear-.081],[lx,T.y,rear-.094],.088,'#400e09',6,16);
  for(let i=0;i<18;i++){
   const a=i*TAU/18,b=a+TAU/18*.95,ring=(t,r)=>[lx+r*cos(t),T.y+r*sin(t),rear-.098];
   face(ring(a,.082),ring(b,.082),ring(b,.048),ring(a,.048),tailLens,8)
  }
  pipe([lx,T.y,rear-.098],[lx,T.y,rear-.104],.025,dead?black:'#ff6543',8,9)
 }
 for(const s of sides)box(s*.12,T.y,rear-.06,.1,.06,.03,dead?iron:amber,8);
 box(0,.5,rear-.06,.5,.16,.03,'#bea575',3);
 for(let j=0;j<2;j++){
  const pattern=STENCIL_DIGITS[+digits[j]];
  for(let i=0;i<15;i++)if(pattern[i]==='1')box(-.09+j*.11+(i%3)*.028,.555-Math.floor(i/3)*.024,rear-.077,.028,.023,.012,black,6)
 }
 pipe([0,.38,rear],[0,.38,rear-.22],.04,iron,4,8);
 pipe([0,.38,rear-.22],[0,.45,rear-.22],.05,steel,4,8);

 // ---- Rear bumper (stage 5): tube bumper on brackets, with mud flaps.
 panelAt(5,()=>{
  tube([[-.74,.45,-2.74],[.74,.45,-2.74]],.05,steel,4,10);
  for(const s of sides){
   tube([[s*.62,.45,-2.74],[s*.6,.62,-2.6]],.04,steel);
   box(s*1.0,.36,-2.12,.34,.36,.02,black,6);
   pipe([s*.7,.55,-2.1],[s*1.0,.55,-2.11],.02,iron,4,5)
  }
 });

 // ---- Wheels: the regular cars' rounded tyres, tread, spokes and riveted
 // arches, carried here on struts because the tub sits inside the tyres.
 for(const s of sides)for(const end of ends){
  wheelAndArch(s,end);
  const z=end*1.55;
  for(const dz of [-.36,.36]){
   const y=R+(R+.084)*Math.sqrt(1-Math.min(1,(dz/(R+.084))**2));
   pipe([s*.7,.82,z+dz*.6],[s*.98,y-.03,z+dz],.03,iron,4,6)
  }
 }

 // ---- Weathering: rust and grime flecks over the snout and deck, as on the
 // regular cars' rear decks.
 if(rich){
  const random=rng(o.id+109);
  for(let i=0;i<115;i++){
   const z=1+random()*1.25,x=(random()*2-1)*noseWidth(z)*.8,size=random()*.08,y=noseTop(z)+.019;
   face([x,y,z],[x+size,y,z-.013],[x+.01,y+.001,z+.022],null,i%2?rust:iron,3)
  }
  for(let i=0;i<60;i++){
   const x=(random()*2-1)*.62,z=-2.45+random()*.3,size=random()*.07;
   face([x,1.046,z],[x+size,1.046,z-.013],[x+.01,1.047,z+.022],null,i%2?rust:iron,3)
  }
 }

 // ---- Optional rear wing (Garage kit) on struts behind the fin.
 // A custom build: its own front, bonnet and roof gear (regularLook) and wing, trim and exhaust.
 if(look){
  const d=buildDims(o.id,{});
  regularLook(look,{box,pipe,face,panel:panelAt,d,dead,paint,full:rich,far:false,id:o.id});
  buildExtras(look,{box,pipe,face,panel:panelAt,d,dead,paint,full:rich,far:false,id:o.id})
 }
 if(o.kit&&!fits('wing'))panelAt(4,()=>{
  for(const s of sides){pipe([s*.5,1.05,-2.45],[s*.52,1.52,-2.62],.047,steel);box(s*1.05,1.56,-2.62,.043,.25,.5,paint,3)}
  box(0,1.56,-2.62,2.1,.076,.38,iron,4)
 })
}

// -----------------------------------------------------------------------------
// Low renderer model (software.js), built from the same SHARK_BAIT table.
// The Low path draws every car from flat panels and blocks; this keeps the
// buggy's shape, lamps, breakaway stages and wreck colours in that style.
//   face(a,b,c,d,colour,material) · box(x,y,z,w,h,l,colour,material)
//   pipe(a,b,radius,colour,material,segments,endRadius) · panel(stage,draw)
// -----------------------------------------------------------------------------
function sharkBaitBody(o,face,box,pipe,panel,full){
 const B=SHARK_BAIT,dead=o.hp<=0,sides=[-1,1];
 const paint=dead?'#3b3129':o.color,ink='#080b0d',rubber='#111215',steel='#737d82',chrome='#d5d6cc',
  glass=dead?ink:'#293d4a',tooth='#f2ead6',lamp=dead?ink:'#fff0c8',red=dead?ink:'#e12715',trim='#2b2f33';
 const R=wheelSize(o.id),segments=full?7:4;
 const look=o.build?buildLook(o.build):null,fits=slot=>lookFits(look,slot),alloy=look?.alloy;
 const line=(points,radius,colour,material=4)=>{for(let j=1;j<points.length;j++)pipe(points[j-1],points[j],radius,colour,material,segments)};
 // Tub: one ring per loft section, joined into panels and capped at the ends.
 for(const part of Object.values(B.tub)){
  let previous;
  for(const [z,w,bottom,top,bevel] of part){
   const row=[[-w+.07,bottom,z],[-w,bottom+.12,z],[-w,top-bevel,z],[-w+bevel,top,z],[0,top+.017,z],[w-bevel,top,z],[w,top-bevel,z],[w,bottom+.12,z],[w-.07,bottom,z]];
   if(previous)for(let j=0;j<row.length-1;j++)face(previous[j],row[j],row[j+1],previous[j+1],j===0||j===7?trim:paint,3);
   if(!previous||z===part.at(-1)[0])for(let j=2;j<row.length;j++)face(row[0],row[j-1],row[j],null,paint,3);
   previous=row
  }
 }
 box(0,.33,0,1.3,.08,4.9,rubber,6);
 const C=B.cockpit;
 face([-C.halfWidth,C.floor,C.back],[C.halfWidth,C.floor,C.back],[C.halfWidth,C.floor,C.front],[-C.halfWidth,C.floor,C.front],ink,6);
 for(const s of sides){box(s*.34,.98,-.4,.46,.13,.56,rubber,6);box(s*.34,1.28,-.71,.46,.6,.11,rubber,6)}
 face([-.66,.97,.78],[.66,.97,.78],[.6,1.32,.6],[-.6,1.32,.6],glass,5);
 // Side skins, nerf bars.
 for(const s of sides){
  panel(s<0?1:2,()=>box(s*B.skin.x,.62,B.skin.z,.04,.4,B.skin.length,paint,3));
  line([[s*.88,.44,-.95],[s*.88,.44,.95]],.045,steel)
 }
 // Cage, roof rack, lamp bar, fin.
 const top=B.cageTop,main=B.cage.main,front=B.cage.front;
 for(const s of sides)line([[s*.66,.9,main],[s*.6,top,main],[s*.6,top,front],[s*.7,.92,.68]],.045,steel);
 line([[-.6,top,main],[.6,top,main]],.045,steel);line([[-.6,top,front],[.6,top,front]],.042,steel);
 panel(4,()=>{
  for(let j=0;j<5;j++)box(0,top+.035,main+.14+j*.2,1.16,.03,.08,trim,4);
  if(!fits('roof'))for(let j=0;j<4;j++)box(-.45+j*.3,top+.13,front+.1,.18,.16,.06,lamp,dead?6:8);
  for(const x of [-.032,.032])for(let j=1;j<B.fin.length;j++)face([x,1.17,-1.82],[x,...B.fin[j-1]],[x,...B.fin[j]],null,paint,3);
  line(B.fin.map(([y,z])=>[0,y,z]),.034,trim,6)
 });
 // Engine, stacks, tailpipes.
 const E=B.engine;
 box(0,1.12,E.z,.74,.16,E.length,'#2a2b2c',4);
 for(const s of sides){
  box(s*E.bankX,1.25,E.z,.2,.1,E.length*.92,chrome,4);
  for(let j=0;j<4;j++)pipe([s*E.bankX,1.3,E.z-.36+j*.24],[s*E.bankX,1.52,E.z-.36+j*.24],.042,chrome,4,6,.07);
  pipe([s*B.exhaust.x,B.exhaust.y,-2.5],[s*B.exhaust.x,B.exhaust.y,B.exhaust.tip],.075,chrome,4,8)
 }
 // Snout: mouth, teeth, eye, nose lamps.
 const nose=B.tub.nose,M=B.mouth;
 for(const s of sides){
  const onSide=(z,y)=>[s*(loftValueAt(nose,z,1)+.02),y,z];
  face(onSide(M.from,M.low),onSide(M.to,M.low),onSide(M.to,M.high),onSide(M.from,M.high),ink,6);
  const step=(M.to-M.from)/M.teeth;
  for(let j=0;j<M.teeth;j++){const z=M.from+j*step;face(onSide(z,M.high),onSide(z+step,M.high),onSide(z+step/2,M.low+.045),null,tooth,4)}
  const eye=onSide(B.eye.z,B.eye.y);
  pipe(eye,[eye[0]+s*.02,eye[1],eye[2]],.075,ink,6,8);
  const L=B.headlamp;
  if(fits('lamps'))continue;
  pipe([s*L.x,L.y,L.z-.2],[s*L.x,L.y,L.z],.11,steel,4,8);
  pipe([s*L.x,L.y,L.z],[s*L.x,L.y,L.z+.015],.089,lamp,8,8)
 }
 // Front bar (stage 3), rear bumper (stage 5), tail lamps.
 if(!fits('bumper'))panel(3,()=>{line([[-.55,.44,2.9],[.55,.44,2.9]],.05,steel);for(const s of sides)line([[s*.55,.44,2.9],[s*.38,.5,2.6]],.045,steel)});
 panel(5,()=>{line([[-.74,.45,-2.74],[.74,.45,-2.74]],.05,steel);for(const s of sides)box(s*1,.36,-2.12,.34,.36,.02,rubber,6)});
 const T=B.tailLamp,rear=B.tub.rear[0][0];
 box(0,.7,rear-.02,1.1,.34,.05,ink,6);
 for(const s of sides)for(const x of [T.x-.22,T.x])pipe([s*x,T.y,rear-.04],[s*x,T.y,rear-.1],.09,red,8,8);
 // Wheels with arches on struts.
 for(const s of sides)for(const end of sides){
  const z=end*1.55,hub=s*1.009,half=.25;
  const disc=(a,b,radius,colour,material=4)=>pipe([hub+s*a,R,z],[hub+s*b,R,z],radius,colour,10+material,full?32:12);
  disc(-half,half,R,rubber,6);disc(half,half+.02,R*.62,alloy||steel);disc(half+.02,half+.04,R*.22,ink);
  const arch=[];for(let j=0;j<=8;j++){const a=PI*(.05+.9*j/8);arch.push([s*1.1,R+(R+.084)*sin(a),z+(R+.084)*cos(a)])}
  line(arch,.06,paint,3);
  line([[s*.7,.82,z],[s*.98,R+R+.05,z]],.03,steel)
 }
 if(look){
  const d=buildDims(o.id,{});
  regularLook(look,{box,pipe,face,panel,d,dead,paint,full,far:false,id:o.id});
  buildExtras(look,{box,pipe,face,panel,d,dead,paint,full,far:false,id:o.id})
 }
 if(o.kit&&!fits('wing'))panel(4,()=>box(0,1.56,-2.62,2.1,.076,.38,paint,3))
}

// Side view of Shark Bait, drawn from the same SHARK_BAIT numbers as the models.
function sharkBaitIcon(id){
 const B=SHARK_BAIT,paint=drivers[id][3];
 // Tub silhouette: tops of every section tail to nose, then back along the underside.
 const sections=sharkBaitSections().sort((a,b)=>a[0]-b[0]);
 let svg=iconPath([...sections.map(([z,,,top])=>[z,top]),[2.76,.5],[2.2,.42],...[...sections].reverse().map(([z,,bottom])=>[z,bottom])],paint);
 // Painted mouth with teeth, and the eye.
 const M=B.mouth;
 svg+=iconRect(M.from,M.to,M.low,M.high,ICON_DARK);
 const step=(M.to-M.from)/M.teeth;
 for(let j=0;j<M.teeth;j++){
  const z=M.from+j*step;
  svg+=iconPath([[z,M.high],[z+step,M.high],[z+step/2,M.low+.045]],'#f2ead6','stroke="none"')
 }
 svg+='<circle cx="'+iconX(B.eye.z)+'" cy="'+iconY(B.eye.y)+'" r="1.6" fill="'+ICON_DARK+'" stroke="none"/>';
 // Side skin, seat, windscreen, roll cage and lamp bar.
 svg+=iconRect(B.skin.z-B.skin.length/2,B.skin.z+B.skin.length/2,.42,.82,paint);
 svg+=iconRect(-.77,-.65,.95,1.6,ICON_DARK)+iconLine([.78,.97],[.6,1.32],ICON_STEEL,1.4);
 const top=B.cageTop;
 svg+=iconLine([B.cage.main,.9],[B.cage.main,top],ICON_STEEL,1.6)+iconLine([.68,.92],[B.cage.front,top],ICON_STEEL,1.6)+
  iconLine([B.cage.front,top],[B.cage.main,top],ICON_STEEL,1.6)+iconLine([B.cage.main,top],[-2.15,1.05],ICON_STEEL,1.4);
 svg+=iconRect(B.cage.front-.08,B.cage.front+.14,top+.04,top+.22,ICON_HEADLAMP);
 // Engine with chrome stacks, then the dorsal fin.
 svg+=iconRect(B.engine.z-B.engine.length/2,B.engine.z+B.engine.length/2,1.04,1.3,'#d5d6cc');
 for(let j=0;j<4;j++){const z=B.engine.z-.36+j*.24;svg+=iconRect(z-.05,z+.05,1.3,1.52,'#d5d6cc')}
 svg+=iconPath(B.fin.map(([y,z])=>[z,y]),paint);
 // Nose lamp, tail lamp, tailpipe and nerf bar.
 svg+=iconRect(B.headlamp.z-.2,B.headlamp.z,B.headlamp.y-.11,B.headlamp.y+.11,ICON_HEADLAMP);
 svg+=iconRect(-2.68,-2.58,.64,.8,ICON_TAILLAMP)+iconLine([-2.5,B.exhaust.y],[B.exhaust.tip,B.exhaust.y],ICON_STEEL,2.6);
 svg+=iconLine([-.95,.44],[.95,.44],ICON_STEEL,1.6);
 // Riveted arches over both wheels.
 const arch=(R=>(R+.084)*ICON_PX_PER_METRE)(wheelSize(id));
 for(const z of [-1.55,1.55])svg+='<path fill="none" stroke="'+paint+'" stroke-width="3" d="M'+iconX(z-.5)+' '+iconY(.465+.22)+
  'A'+arch.toFixed(1)+' '+arch.toFixed(1)+' 0 0 1 '+iconX(z+.5)+' '+iconY(.465+.22)+'"/>';
 return iconFrame(svg+iconWheels(wheelSize(id),'#d5d6cc'))
}

// -----------------------------------------------------------------------------
// Dog Star's front end. Kilo's car was built from a salvage tug, so the nose
// is a tug's: a bezelled bar of six square work lamps, a ribbed steel push
// plate with hazard bars and bolt heads, a ribbed rubber block and two old
// tyres hung on chains as fenders. Replaces the grille, round headlamps and
// crash bar every other regular car has, in both renderers.
//   box, pipe   the renderer's shapes (see sharkBaitMesh above)
//   panel       breakaway stages: the hanging fenders go at stage 3
//   noseZ       z of the nose surface (the body's half length)
//   dead, full  wreck colours / close-up detail
// -----------------------------------------------------------------------------
const DOG_STAR_LAMPS={x:.6,y:.8};   // Outer work lamps; also where the headlamp glow sprites sit.
// skip.lamps / skip.bumper: a custom build fits its own (builder.js), so leave those out.
function dogStarFront(box,pipe,panel,noseZ,dead,full,skip={}){
 const black='#151718',steel='#77756c',iron='#373735',rubber='#1d1d1c',tire='#242423',lamp=dead?black:'#fff1bf',hazard=dead?iron:'#e8b030';
 const round=full?20:10;
 if(!skip.lamps){
 // Recessed lamp bar: housing, six bezelled square lamps with lens ribs, bolts.
 box(0,DOG_STAR_LAMPS.y,noseZ,1.84,.2,.09,iron,4);
 box(0,DOG_STAR_LAMPS.y,noseZ+.02,1.76,.15,.08,black,6);
 for(let j=0;j<6;j++){
  const x=-.75+j*.3;
  box(x,DOG_STAR_LAMPS.y,noseZ+.055,.2,.13,.03,steel,4);
  box(x,DOG_STAR_LAMPS.y,noseZ+.07,.16,.095,.012,lamp,dead?6:8);
  if(full)for(let r=-1;r<=1;r++)box(x,DOG_STAR_LAMPS.y+r*.028,noseZ+.078,.15,.008,.006,iron,4)
 }
 for(const x of [-.9,.9])for(const y of [-.07,.07])pipe([x,DOG_STAR_LAMPS.y+y,noseZ+.04],[x,DOG_STAR_LAMPS.y+y,noseZ+.07],.018,steel,4,6);
 }
 if(skip.bumper)return;
 // Push plate on hydraulic rams: ribs, two hazard bars and a row of bolt heads.
 box(0,.5,noseZ+.16,1.96,.42,.09,steel,4);
 for(let j=-3;j<=3;j++)box(j*.3,.5,noseZ+.21,.05,.4,.02,iron,4);
 for(const y of [.36,.64])box(0,y,noseZ+.215,1.96,.05,.015,hazard,4);
 if(full)for(let j=-6;j<=6;j++)for(const y of [.32,.68])pipe([j*.15,y,noseZ+.205],[j*.15,y,noseZ+.23],.016,steel,4,6);
 for(const x of [-.7,.7]){
  pipe([x,.5,noseZ-.05],[x,.5,noseZ+.12],.08,iron,4,round);
  pipe([x,.5,noseZ-.02],[x,.5,noseZ+.06],.05,steel,4,round)
 }
 // Hanging fenders (stage 3): a ribbed rubber block and two old tyres on chains.
 panel(3,()=>{
  pipe([0,.28,noseZ+.27],[0,.74,noseZ+.27],.1,rubber,6,round);
  if(full)for(let j=0;j<5;j++)pipe([0,.33+j*.09,noseZ+.27],[0,.35+j*.09,noseZ+.27],.108,black,6,round);
  for(const s of [-1,1]){
   const x=s*.6,z=noseZ+.29;
   // Tyre: stepped rings give a rounded sidewall, then the hole and tread blocks.
   pipe([x,.5,z-.07],[x,.5,z+.07],.2,tire,6,round);
   pipe([x,.5,z+.07],[x,.5,z+.085],.185,rubber,6,round);
   pipe([x,.5,z-.085],[x,.5,z-.07],.185,rubber,6,round);
   pipe([x,.5,z+.085],[x,.5,z+.09],.1,black,6,round);
   pipe([x,.5,z-.09],[x,.5,z-.085],.1,black,6,round);
   if(full)for(let j=0;j<16;j++){
    const a=j*TAU/16;
    box(x+.205*cos(a),.5+.205*sin(a),z,.04,.04,.13,black,6)
   }
   // Chain of alternating links up to the lamp bar.
   const links=5,from=[x,.7,z-.02],to=[x*.9,.9,noseZ+.05];
   for(let j=0;j<links;j++){
    const t0=j/links,t1=(j+1)/links,p=t=>from.map((v,i)=>v+(to[i]-v)*t);
    pipe(p(t0),p(t1),.013,steel,4,5);
    if(full)box(...p((t0+t1)/2),j%2?.012:.03,.03,j%2?.03:.012,steel,4)
   }
  }
 })
}

// =============================================================================
// Unlockable riders' own looks.
// The ten Garage riders share the four stock bodies (coupe, sport, truck, van)
// with the starters. Each gets its own colour (game.js), front end, bonnet and
// roof or rear equipment here, so no two cars look alike. Starters and
// specials have no entry and keep their existing models unchanged.
//   lamps   round · quad · slit · cluster · popup · strobe · pods
//   grille  mesh · bars · teeth · rose
//   bumper  ram · chrome · plough · push · tube · splitter · cowcatcher
//   bonnet  vents · bulge · blower · snorkel · plain
//   roof    bell · rack · crane · beacons · dish · fridge · chimney · sign · reel · horns
//   exhaust quad (extra stacks) · chimney (stacks replace the stock pipe)
//   ownWing the look includes its own rear wing (the Garage wing is not added)
//   accent  trim colour for the equipment; glow for lit details
// The roof-mounted weapon sits mid-roof, so roof gear goes on the front edge
// of the roof, the back of a van roof, the trunk or the truck bed.
// =============================================================================
const REGULAR_LOOKS={
 3:{lamps:'round',grille:'rose',bumper:'ram',bonnet:'vents',roof:'bell',accent:'#a8792f'},
 5:{lamps:'quad',grille:'mesh',bumper:'chrome',bonnet:'bulge',roof:'rack',accent:'#6b5238'},
 6:{lamps:'slit',grille:'teeth',bumper:'plough',bonnet:'snorkel',roof:'crane',exhaust:'quad',accent:'#e0a028'},
 7:{lamps:'strobe',grille:'bars',bumper:'push',bonnet:'plain',roof:'beacons',accent:'#c8262a'},
 8:{lamps:'cluster',grille:'bars',bumper:'tube',bonnet:'vents',roof:'dish',accent:'#a7b07a'},
 9:{lamps:'slit',grille:'mesh',bumper:'splitter',bonnet:'bulge',roof:'fridge',ownWing:true,accent:'#7fe7ff'},
 10:{lamps:'round',grille:'teeth',bumper:'cowcatcher',bonnet:'blower',roof:'chimney',exhaust:'chimney',glow:'#ff7a1a',accent:'#2c2b2a'},
 11:{lamps:'pods',grille:'bars',bumper:'chrome',bonnet:'plain',roof:'sign',accent:'#f2c230'},
 12:{lamps:'popup',grille:'mesh',bumper:'splitter',bonnet:'plain',roof:'reel',accent:'#ffd9a0'},
 13:{lamps:'cluster',grille:'teeth',bumper:'push',bonnet:'blower',roof:'horns',ownWing:true,accent:'#d8ff6a'}
};

// Builds one look with a renderer's drawing helpers (both renderers call it).
//   k.box, k.pipe, k.face   shapes (see sharkBaitMesh)
//   k.panel(stage,draw)     breakaway stages: bumper and bonnet 3, roof gear 4
//   k.d                     body dimensions from the renderer:
//     L front face z · Y ride lift · top belt-line height · T roof height
//     rf / rb roof front / back z · back cabin rear z · truck / van / sport
//   k.dead, k.paint, k.full wreck colours / body colour / close-up detail
//   k.far                   distant outline: lamps and the main silhouette only
function regularLook(look,k){
 const {box,pipe,face,panel,d,dead,paint,full,far}=k,sides=[-1,1];
 const L=d.L,Y=d.Y,top=d.top,T=d.T;
 const steel='#77756c',iron='#373735',black='#151718',chrome='#d2d3ca',rubber='#1d1d1c',
  white=dead?black:'#fff1bf',red=dead?black:'#ff2a1a',blue=dead?black:'#2a6dff',amber=dead?iron:'#ff9a30',
  accent=dead?iron:look.accent,glow=dead?black:(look.glow||look.accent),lit=dead?6:8;
 const seg=14,seg2=8;   // Matches the stock lamps (14 sides) and tubes (8) at every detail level.
 // Optional per-body overrides (builder.js gives them for Dog Star, Shark Bait and the specials):
 //   d.lampY headlamp centre above the ride height · d.R rear face z (default L)
 //   d.fascia false: no bolted-on front panel · d.pins false: no bonnet pins or seams
 const lampY=(d.lampY??.78)+Y,faceZ=L+.04,R=d.R??L;
 // A builder slot left 'stock' keeps the body's own part, so nothing is drawn for it here.
 const front=look.lamps!=='stock'||look.grille!=='stock',fascia=front&&d.fascia!==false;

 // ---- Distant outline: lamps and the roof gear's main block, nothing small.
 if(far){
  if(look.lamps==='slit')box(0,lampY+.1,faceZ,1.5,.06,.06,white,lit);
  else if(look.lamps!=='stock')for(const s of sides)box(s*.66,lampY,faceZ,.3,.14,.06,white,lit);
  const zc=d.van?d.rb+.5:(d.rf+d.rb)/2;
  if(look.roof==='sign'||look.roof==='beacons')box(0,T+.12,d.rf-.12,look.roof==='sign'?.7:1.4,.2,.26,accent,look.roof==='sign'?lit:4);
  if(look.roof==='bell')box(0,T+.45,zc,.7,.9,.6,accent,4);
  if(look.roof==='chimney'||look.roof==='crane')for(const s of sides)box(s*.45,T+.4,-1.6,.25,1.2,.25,iron,4);
  return
 }

 // ---- Front: framed dark fascia, then the grille, lamps and bumper of this look.
 const bolt=(x,y,z)=>pipe([x,y,z],[x,y,z+.025],.018,steel,4,6);
 if(fascia){
 box(0,lampY-.05,L,1.86,.36,.07,black,6);
 for(const y of [lampY+.14,lampY-.24])box(0,y,L+.01,1.9,.035,.08,iron,4);
 for(const s of sides)box(s*.95,lampY-.05,L+.01,.035,.42,.08,iron,4);
 if(full)for(const s of sides)for(const y of [lampY+.14,lampY-.24])for(const x of [.2,.55,.9])bolt(s*x,y,L+.05);
 }
 const grille={
  // slats: the stock grille slats, for a custom front that keeps the Default grille.
  slats(){box(0,lampY-.03,faceZ-.01,.95,.26,.02,black,6);for(let j=-5;j<=5;j++)box(j*.077,lampY-.03,faceZ+.008,.024,.224,.024,steel,4)},
  // none: grille plated over with a riveted steel sheet.
  none(){if(!fascia)return;box(0,lampY-.06,faceZ,.96,.28,.03,steel,4);
   if(full)for(const x of [-.42,0,.42])for(const y of [.1,-.1])bolt(x,lampY-.06+y,faceZ+.015)},
  mesh(){
   box(0,lampY-.06,faceZ-.01,.92,.26,.03,iron,4);
   {   // Mesh: the stock grille's slats are always drawn, so the mesh is too.
    for(let i=-6;i<=6;i++)box(i*.07,lampY-.06,faceZ+.01,.012,.24,.012,steel,4);
    for(let j=-3;j<=3;j++)box(0,lampY-.06+j*.035,faceZ+.012,.9,.01,.012,steel,4);
    for(const s of sides)box(s*.47,lampY-.06,faceZ+.005,.03,.3,.04,chrome,4);for(const y of [lampY+.09,lampY-.21])box(0,y,faceZ+.005,.97,.03,.04,chrome,4)
   }
  },
  bars(){for(let j=0;j<5;j++)box(0,lampY-.17+j*.055,faceZ+.01,.96,.03,.04,chrome,4);
   for(const s of sides)box(s*.49,lampY-.06,faceZ+.01,.03,.32,.05,chrome,4);for(const y of [lampY+.1,lampY-.22])box(0,y,faceZ+.01,1,.03,.05,chrome,4);
   pipe([0,lampY+.1,faceZ+.03],[0,lampY+.1,faceZ+.05],.05,accent,4,12)},
  teeth(){for(let j=-5;j<=5;j++)box(j*.085,lampY-.07,faceZ+.02,.05,.3,.07,steel,4)},
  rose(){
   // Round "rose window" grille: rim, dark centre, eight spokes and an amber boss.
   pipe([0,lampY-.04,faceZ-.02],[0,lampY-.04,faceZ+.02],.2,chrome,4,full?24:12);
   pipe([0,lampY-.04,faceZ+.02],[0,lampY-.04,faceZ+.03],.17,black,6,full?24:12);
   for(let i=0;i<8;i++){const a=i*TAU/8;pipe([0,lampY-.04,faceZ+.035],[.16*cos(a),lampY-.04+.16*sin(a),faceZ+.035],.012,accent,4,5)}
   pipe([0,lampY-.04,faceZ+.03],[0,lampY-.04,faceZ+.05],.045,amber,lit,8);
   for(const s of sides)for(let j=0;j<3;j++)box(s*.36,lampY-.12+j*.07,faceZ+.01,.24,.03,.03,chrome,4)
  }
 };
 if(grille[look.grille])grille[look.grille]();
 // A round lamp: steel housing, glass lens and lens ribs up close.
 const roundLamp=(x,y,z,r)=>{
  pipe([x,y,z-.02],[x,y,z+.07],r,steel,4,16);
  pipe([x,y,z+.06],[x,y,z+.08],r*1.06,chrome,4,16,r*.92);   // Bezel ring.
  pipe([x,y,z+.071],[x,y,z+.083],r*.78,white,lit,16);
  for(let j=-1;j<=1;j++)box(x,y+j*r*.38,z+.086,r*1.5,.01,.01,iron,4);   // Lens ribs, as on the stock lamps.
  if(full)pipe([x,y,z+.084],[x,y,z+.09],r*.18,chrome,4,8)
 };
 const squareLamp=(x,y,z,w,h)=>{
  box(x,y,z,w+.04,h+.04,.05,iron,4);box(x,y,z+.03,w,h,.02,white,lit);
  box(x,y,z+.042,w*.4,h*.5,.01,chrome,4);for(let j=-2;j<=2;j++)box(x+j*w*.2,y,z+.044,.008,h,.006,iron,4)
 };
 const lamps={
  // twin: the stock twin round headlamps, for a custom front that keeps Default lamps.
  twin(){for(const s of sides)for(let j=0;j<2;j++){
   const x=s*(.619+.225*j),y=lampY-.03;
   pipe([x,y,faceZ-.04],[x,y,faceZ+.04],.117,steel,4,seg);
   pipe([x,y,faceZ+.041],[x,y,faceZ+.053],.089,white,lit,16);
   if(full)for(let r=-1;r<=1;r++)box(x,y+r*.045,faceZ+.056,.18,.012,.013,iron,4)}},
  // none: headlamps removed, the openings blanked with bolted steel plates.
  none(){if(!fascia)return;for(const s of sides)for(const x of [.52,.78]){
   box(s*x,lampY,faceZ,.22,.15,.02,iron,4);
   if(full)for(const dx of [-.08,.08])bolt(s*x+dx,lampY,faceZ+.01)}},
  round(){for(const s of sides)roundLamp(s*.68,lampY,faceZ,.15)},
  quad(){for(const s of sides)for(const x of [.52,.78]){squareLamp(s*x,lampY,faceZ,.18,.11);
   if(full){for(const y of [.075,-.075])box(s*x,lampY+y,faceZ+.03,.24,.015,.03,chrome,4);for(const dx of [.115,-.115])box(s*x+dx,lampY,faceZ+.03,.015,.165,.03,chrome,4)}}},
  slit(){box(0,lampY+.12,faceZ,1.66,.09,.05,iron,4);box(0,lampY+.12,faceZ+.03,1.56,.045,.02,white,lit);
   if(full){for(let j=-6;j<=6;j++)box(j*.12,lampY+.12,faceZ+.045,.012,.05,.01,iron,4);
    for(const s of sides){pipe([s*.83,lampY+.12,faceZ-.02],[s*.83,lampY+.12,faceZ+.05],.055,steel,4,12);bolt(s*.76,lampY+.17,faceZ+.02)}
    box(0,lampY+.07,faceZ+.03,1.56,.012,.02,chrome,4)}},
  cluster(){for(const s of sides)for(let j=0;j<3;j++)roundLamp(s*(.5+j*.15),lampY+(j===1?.03:0),faceZ,.06)},
  popup(){
   // Raised pop-up lamp pods on the bonnet's leading edge, with parking lamps below.
   for(const s of sides){
    box(s*.62,top+.12,L-.28,.44,.18,.24,paint,3);
    box(s*.62,top+.12,L-.15,.38,.1,.02,white,lit);
    box(s*.62,top+.025,L-.28,.4,.03,.2,iron,4);
    box(s*.7,lampY-.1,faceZ+.01,.22,.06,.03,amber,lit);
    if(full){for(let j=-1;j<=1;j++)box(s*.62,top+.12+j*.03,L-.138,.36,.006,.006,iron,4);for(const x of [.44,.8])pipe([s*x,top+.04,L-.3],[s*x,top+.04,L-.22],.02,steel,4,8)}
   }
  },
  strobe(){
   for(const s of sides){squareLamp(s*.66,lampY,faceZ,.24,.12);
    box(s*.38,lampY+.11,faceZ+.02,.14,.06,.03,s<0?red:blue,lit);box(s*.9,lampY-.12,faceZ+.02,.1,.06,.03,s<0?red:blue,lit)}
  },
  pods(){
   for(const s of sides){squareLamp(s*.68,lampY+.03,faceZ,.22,.09);
    pipe([s*.42,.42+Y,L+.18],[s*.42,.42+Y,L+.3],.08,chrome,4,seg);pipe([s*.42,.42+Y,L+.301],[s*.42,.42+Y,L+.31],.065,amber,lit,seg);
    if(full){pipe([s*.42,.42+Y,L+.29],[s*.42,.42+Y,L+.31],.088,chrome,4,16,.07);for(let j=-1;j<=1;j++)box(s*.42,.42+Y+j*.025,L+.315,.1,.006,.006,iron,4)}}
  }
 };
 if(lamps[look.lamps])lamps[look.lamps]();
 if(fascia){   // Front plate with the race number, drawn at every detail level like the rear plates.
  const number=String([97,23,61,13,84,52,77,40,18,26,66,38,46,73,86,31][k.id]||97);
  box(0,lampY-.31,L+.06,.5,.15,.02,'#bea575',3);
  for(let j=0;j<2;j++){const code=STENCIL_DIGITS[+number[j]];
   for(let i=0;i<15;i++)if(code[i]==='1')box(-.09+j*.11+(i%3)*.028,lampY-.26-Math.floor(i/3)*.024,L+.075,.028,.023,.012,black,6)}
  for(const s of sides)bolt(s*.21,lampY-.31,L+.07)
 }
 const bumper={
  ram(){
   box(0,.45+Y,L+.16,1.9,.3,.12,steel,4);
   for(const x of [-.6,0,.6])pipe([x,.45+Y,L+.22],[x,.45+Y,L+.62],.075,iron,4,seg2,.004);
   /* bumper hardware: every level */ for(let j=-4;j<=4;j++)for(const y of [.35,.55])pipe([j*.2,y+Y,L+.22],[j*.2,y+Y,L+.24],.016,steel,4,6)
  },
  chrome(){
   box(0,.47+Y,L+.12,1.96,.1,.08,chrome,4);
   for(const s of sides)box(s*.45,.53+Y,L+.16,.08,.24,.06,chrome,4);
   box(0,.47+Y,L+.165,1.7,.02,.01,rubber,6);
   /* bumper hardware: every level */ for(const s of sides){box(s*.45,.66+Y,L+.16,.09,.03,.07,rubber,6);pipe([s*.45,.53+Y,L+.19],[s*.45,.53+Y,L+.21],.025,steel,4,8);for(const x of [.75,.95])bolt(s*x,.47+Y,L+.16)}
  },
  plough(){
   face([-1.05,.22+Y,L+.62],[1.05,.22+Y,L+.62],[1.05,.78+Y,L+.2],[-1.05,.78+Y,L+.2],steel,4);
   // Give the blade real thickness: a back skin, a rolled top lip and closed end cheeks,
   // so it reads as a slab of plate steel rather than a single sheet.
   face([1.05,.22+Y,L+.54],[-1.05,.22+Y,L+.54],[-1.05,.78+Y,L+.12],[1.05,.78+Y,L+.12],iron,4);
   pipe([-1.05,.78+Y,L+.16],[1.05,.78+Y,L+.16],.045,iron,4,seg2);
   for(const s of sides){const x=s*1.05;face([x,.22+Y,L+.62],[x,.22+Y,L+.54],[x,.78+Y,L+.12],[x,.78+Y,L+.2],iron,4);face([x,.78+Y,L+.2],[x,.78+Y,L+.12],[x,.22+Y,L+.54],[x,.22+Y,L+.62],iron,4)}
   for(let j=0;j<4;j++){const x=-.78+j*.52;face([x,.3+Y,L+.57],[x+.26,.3+Y,L+.57],[x+.26,.42+Y,L+.48],[x,.42+Y,L+.48],accent,4)}
   for(const s of sides)pipe([s*.6,.5+Y,L],[s*.6,.5+Y,L+.36],.06,iron,4,seg2);
   /* bumper hardware: every level */ for(let j=-4;j<=4;j++)for(const t of [.25,.75]){const y=mix(.22,.78,t)+Y,z=mix(L+.62,L+.2,t)+.02;pipe([j*.22,y,z],[j*.22,y+.02,z+.02],.02,steel,4,6)}
  },
  push(){
   for(const s of sides)pipe([s*.36,.3+Y,L+.26],[s*.36,.98+Y,L+.22],.045,black,6,seg2);
   for(const y of [.45,.92])pipe([-.5,y+Y,L+.25],[.5,y+Y,L+.25],.045,black,6,seg2);
   box(0,.96+Y,L+.25,.7,.04,.04,white,lit);
   for(const s of sides)pipe([s*.36,.45+Y,L+.25],[s*.36,.45+Y,L],.04,iron,4,seg2);
   /* bumper hardware: every level */ {for(const s of sides)for(const y of [.45,.92])pipe([s*.36,y+Y,L+.21],[s*.36,y+Y,L+.29],.06,iron,4,8);for(let j=0;j<7;j++)box(-.3+j*.1,.96+Y,L+.272,.02,.03,.006,iron,4)}
  },
  tube(){
   for(const y of [.38,.56]){
    pipe([-.85,y+Y,L+.18],[.85,y+Y,L+.18],.045,steel,4,seg2);
    for(const s of sides)pipe([s*.85,y+Y,L+.18],[s*1.02,y+Y,L-.1],.045,steel,4,seg2)
   }
  },
  splitter(){
   box(0,.3+Y,L+.14,2.02,.04,.36,black,6);
   for(const s of sides){box(s*.95,.36+Y,L+.1,.08,.1,.3,accent,4);box(s*.7,.4+Y,L+.05,.3,.03,.12,black,6)}
   /* bumper hardware: every level */ for(let j=-4;j<=4;j++)pipe([j*.22,.32+Y,L+.28],[j*.22,.335+Y,L+.28],.02,steel,4,6)
  },
  cowcatcher(){
   for(let j=0;j<=10;j++){const x=-.9+j*.18;pipe([x,.24+Y,L+.62],[x*.8,.82+Y,L+.12],.035,iron,4,seg2)}
   pipe([-.95,.26+Y,L+.6],[.95,.26+Y,L+.6],.05,steel,4,seg2);
   pipe([-.75,.82+Y,L+.12],[.75,.82+Y,L+.12],.05,steel,4,seg2);
   /* bumper hardware: every level */ for(let j=0;j<=10;j++){const x=-.9+j*.18;pipe([x,.26+Y,L+.58],[x,.26+Y,L+.66],.03,iron,4,6);pipe([x*.8,.82+Y,L+.1],[x*.8,.82+Y,L+.18],.03,iron,4,6)}
  }
 };
 if(bumper[look.bumper])panel(3,()=>{
  bumper[look.bumper]();
  // Mounting brackets and bolt heads where the bumper meets the chassis.
  for(const s of sides){box(s*.62,.4+Y,L+.03,.12,.14,.1,iron,4);if(full)for(const y of [.36,.44])bolt(s*.62,y+Y,L+.08)}
 });

 // ---- Bonnet treatment (breaks away with the nose at stage 3).
 const midBonnet=(d.cab+L)/2;
 const bonnet={
  plain(){
   // Clean bonnet with a raised centre crease and twin washer jets.
   box(0,top+.015,midBonnet,.16,.03,L-d.cab-.2,paint,3);
   if(full)for(const s of sides)pipe([s*.3,top,d.cab+.12],[s*.3,top+.03,d.cab+.1],.018,black,6,8)
  },
  vents(){for(const s of sides){box(s*.42,top+.02,midBonnet,.38,.03,.62,iron,4);
   for(let i=0;i<5;i++)box(s*.42,top+.045,midBonnet-.24+i*.12,.34,.02,.05,black,6)}},
  bulge(){box(0,top+.05,midBonnet,.72,.1,1,paint,3);box(0,top+.12,midBonnet-.05,.52,.06,.8,paint,3);
   box(0,top+.12,midBonnet+.36,.4,.05,.04,black,6);
   if(full){for(let j=0;j<6;j++)box(-.15+j*.06,top+.12,midBonnet+.385,.012,.045,.012,chrome,4);for(const s of sides)box(s*.37,top+.06,midBonnet,.02,.08,.98,iron,4)}},
  blower(){
   // Supercharger through the bonnet: case, drive pulley and belt, intake with throttle plates.
   box(0,top+.16,midBonnet,.5,.26,.6,steel,4);
   pipe([0,top+.1,midBonnet+.3],[0,top+.1,midBonnet+.36],.12,iron,4,seg);
   box(0,top+.18,midBonnet+.34,.06,.2,.02,black,6);
   box(0,top+.37,midBonnet,.42,.16,.42,black,6);
   box(0,top+.46,midBonnet+.05,.36,.03,.3,glow,look.glow?lit:4);
   if(full)for(let i=0;i<6;i++)box(0,top+.3,midBonnet-.22+i*.088,.52,.02,.025,iron,4)
  },
  snorkel(){
   // Raised air intake up the passenger-side pillar.
   pipe([.98,top-.15,d.cab+.15],[.98,top+.35,d.cab-.05],.07,black,6,seg2);
   pipe([.98,top+.35,d.cab-.05],[.9,T-.05,d.rf+.1],.07,black,6,seg2);
   box(.9,T+.02,d.rf+.12,.18,.14,.26,iron,4);
   for(const t of [.25,.6])pipe([.98,mix(top-.15,top+.35,t),mix(d.cab+.15,d.cab-.05,t)],[.98,mix(top-.15,top+.35,t)+.03,mix(d.cab+.15,d.cab-.05,t)],.085,steel,4,10);
   pipe([.9,mix(top+.35,T-.05,.5),mix(d.cab-.05,d.rf+.1,.5)],[.9,mix(top+.35,T-.05,.5)+.03,mix(d.cab-.05,d.rf+.1,.5)-.01],.085,steel,4,10)
  }
 };
 if(bonnet[look.bonnet])panel(3,()=>{
  bonnet[look.bonnet]();
  if(d.pins!==false){   // Hood pins and seams.
   for(const s of sides){
    pipe([s*.55,top+.005,L-.25],[s*.55,top+.05,L-.25],.028,chrome,4,10);   // Hood pin.
    pipe([s*.55,top+.05,L-.25],[s*.5,top+.05,L-.25],.008,steel,4,5);
    box(s*.8,top+.006,midBonnet,.012,.01,L-d.cab-.1,black,6)                // Seam.
   }
   box(0,top+.006,d.cab+.06,1.5,.01,.012,black,6)
  }
 });

 // ---- Roof or rear equipment (stage 4).
 // Trunk gear (rack, dish, reels) sits on the boot unless the body says otherwise (vans: the roof).
 const roofFront=d.rf-.12,trunkZ=d.trunkZ??(d.back-R)/2+.05,trunkY=d.trunkY??top;
 const roof={
  bell(){
   // Bronze bell in a four-post belfry at the back of the van roof.
   const z=d.rb+.45;
   for(const x of [-.35,.35])for(const dz of [-.28,.28])pipe([x,T,z+dz],[x,T+.95,z+dz],.035,iron,4,seg2);
   box(0,T+1,z,.86,.08,.7,iron,4);box(0,T+1.08,z,.56,.08,.46,accent,4);
   pipe([0,T+.92,z],[0,T+.38,z],.07,accent,4,full?16:8,.3);
   pipe([0,T+.38,z],[0,T+.34,z],.3,accent,4,full?16:8,.28);
   pipe([0,T+.62,z],[0,T+.34,z],.02,black,6,5);
   pipe([0,T+.34,z],[0,T+.3,z],.05,black,6,6);
   {   /* Detail drawn at every level. */ for(let j=0;j<4;j++)box(0,T+.62-j*.07,z,.03,.02,.62,iron,4);pipe([0,T+.98,z],[0,T+.92,z],.05,iron,4,8);for(const s of sides)pipe([s*.35,T+.5,z-.28],[s*.35,T+.5,z+.28],.02,iron,4,5)}
  },
  rack(){
   // Trunk rack with three mail crates under straps.
   const z=trunkZ;
   for(const s of sides)pipe([s*.68,trunkY+.06,z-.42],[s*.68,trunkY+.06,z+.42],.03,chrome,4,seg2);
   box(-.34,trunkY+.25,z-.1,.52,.34,.5,accent,3);box(.3,trunkY+.21,z+.05,.48,.27,.42,accent,3);box(0,trunkY+.5,z-.05,.5,.22,.38,'#8a6a45',3);
   for(const dz of [-.15,.15])box(0,trunkY+.28,z+dz,1.25,.5,.03,black,6);
   {   /* Detail drawn at every level. */ for(const [x,y,zz] of [[-.34,.42,-.36],[.3,.35,-.17],[0,.61,-.24]])box(x,trunkY+y,z+zz,.2,.08,.01,'#e8dcb4',4);
    for(const s of sides)for(const dz of [-.42,0,.42])pipe([s*.68,trunkY,z+dz],[s*.68,trunkY+.06,z+dz],.025,chrome,4,8);
    for(const [x,w] of [[-.34,.52],[.3,.48]])for(const dz of [-.2,.2])box(x,trunkY+.1,z+dz,w+.02,.03,.03,iron,4)}
  },
  crane(){
   // Salvage crane in the truck bed: turntable, boom, cable and hook, counterweight.
   const z=-1.35;
   pipe([0,top,z],[0,top+.12,z],.42,iron,4,seg);
   pipe([0,top+.12,z],[0,top+.6,z],.13,accent,4,seg2);
   pipe([0,top+.55,z],[0,top+1.45,-2.55],.09,accent,4,seg2);
   pipe([0,top+1.45,-2.55],[0,top+.62,-2.55],.012,black,6,4);
   pipe([0,top+.62,-2.55],[0,top+.48,-2.6],.04,steel,4,6);
   box(0,top+.3,z+.32,.6,.3,.3,iron,4);
   pipe([0,top+.2,z-.15],[0,top+.95,-1.95],.045,chrome,4,8);   // Hydraulic ram.
   {   /* Detail drawn at every level. */ for(let j=1;j<8;j++){const t=j/8;box(0,top+.55+.9*t,z+(-2.55-z)*t,.2,.03,.03,iron,4)}
    for(const s of sides)pipe([s*.36,top+.12,z-.4],[s*.36,top+.12,z+.4],.04,steel,4,8);pipe([0,top+.48,-2.6],[0,top+.4,-2.62],.06,amber,4,8)}
  },
  beacons(){
   // Emergency light bar on the roof's front edge and roof rails.
   box(0,T+.06,roofFront,1.5,.08,.28,iron,4);
   for(let j=0;j<6;j++)box(-.62+j*.248,T+.14,roofFront,.22,.11,.24,j<3?red:blue,lit);
   for(const s of sides)pipe([s*.8,T+.04,d.rb+.2],[s*.8,T+.04,d.rf-.3],.025,steel,4,seg2);
   {   /* Detail drawn at every level. */ for(let j=0;j<4;j++)pipe([-.62+j*.41,T,roofFront-.4],[-.62+j*.41,T+.35,roofFront-.45],.008,black,6,4);
    for(let j=0;j<6;j++)for(let r=-1;r<=1;r++)box(-.62+j*.248,T+.14+r*.03,roofFront+.125,.2,.008,.006,iron,4);
    for(const s of sides)for(const z of [d.rb+.2,(d.rb+d.rf)/2,d.rf-.3])pipe([s*.8,T,z],[s*.8,T+.04,z],.03,iron,4,8)}
  },
  dish(){
   // Radar dish on a mast over the trunk, plus whip antennas.
   const z=trunkZ;
   pipe([0,trunkY,z],[0,trunkY+.42,z],.05,steel,4,seg2);
   pipe([0,trunkY+.42,z-.04],[0,trunkY+.62,z+.12],.42,'#cfcfc4',4,full?20:10,.05);
   pipe([0,trunkY+.52,z+.04],[0,trunkY+.82,z+.3],.012,black,6,4);
   for(const s of sides)pipe([s*.8,trunkY,-R+.2],[s*.82,trunkY+1.3,-R+.12],.008,black,6,4);
   {   /* Detail drawn at every level. */ for(let i=0;i<8;i++){const a=i*TAU/8;pipe([0,trunkY+.52,z+.04],[.38*cos(a),trunkY+.52+.38*sin(a)*.92,z+.04+.38*sin(a)*.4],.01,steel,4,4)}
    pipe([0,trunkY,z],[0,trunkY+.06,z],.16,iron,4,12);for(const s of sides)pipe([s*.8,trunkY,-R+.2],[s*.8,trunkY+.05,-R+.2],.035,steel,4,8)}
  },
  fridge(){
   // Refrigeration unit on the rear deck with cooling fins and a fan, plus a ducktail lip.
   const z=-R+.5;
   box(0,top+.2,z,.92,.36,.46,'#e8eef0',4);
   /* every level */ for(let j=0;j<8;j++)box(-.35+j*.1,top+.2,z+.24,.02,.3,.04,steel,4);
   pipe([0,top+.2,z-.24],[0,top+.2,z-.27],.13,black,6,seg);
   box(0,top+.39,z,.94,.02,.48,accent,lit);
   face([-.98,top+.02,-R+.06],[.98,top+.02,-R+.06],[.98,top+.18,-R-.12],[-.98,top+.18,-R-.12],paint,3);
   {   /* Detail drawn at every level. */ for(let i=0;i<5;i++){const a=i*TAU/5;pipe([0,top+.2,z-.27],[.11*cos(a),top+.2+.11*sin(a),z-.27],.012,steel,4,4)}
    for(const s of sides)for(const dz of [-.18,.18])pipe([s*.42,top,z+dz],[s*.42,top+.04,z+dz],.03,iron,4,8);box(0,top+.03,z,.98,.04,.5,iron,4)}
  },
  chimney(){
   // Foundry chimney stacks in the bed, glowing at the mouth.
   for(const s of sides){
    const x=s*.45,z=-1.55;
    pipe([x,top,z],[x,T+.85,z],.13,iron,4,seg);
    pipe([x,T+.85,z],[x,T+.95,z],.16,black,6,seg);
    pipe([x,T+.95,z],[x,T+.96,z],.1,glow,lit,seg);
    for(let j=0;j<3;j++)pipe([x,top+.4+j*.45,z],[x,top+.46+j*.45,z],.15,accent,4,seg)
   }
   box(0,top+.18,-1.55,1.2,.3,.5,iron,4);
   box(0,top+.36,-1.3,.7,.12,.02,glow,lit);   // Firebox door glow.
   /* every level */ for(const s of sides)for(let j=0;j<4;j++)pipe([s*.58,top+.08+j*.07,-1.8],[s*.58,top+.08+j*.07,-1.3],.012,steel,4,5)
  },
  sign(){
   // Lit taxi sign on the roof's front edge with stencilled TAXI letters.
   box(0,T+.04,roofFront,.8,.06,.32,black,6);
   box(0,T+.18,roofFront,.72,.22,.26,glow,lit);
   {   /* Detail drawn at every level. */ 
    const glyphs={T:'111010010010010',A:'010101111101101',X:'101101010101101',I:'111010010010111'};
    // Letters on both faces of the sign. The car's +x side is on the viewer's left when the
    // sign is seen from the front, so the front face lays the word out from +x to -x and the
    // rear face from -x to +x; both then read TAXI.
    for(const face of [1,-1])[...'TAXI'].forEach((c,l)=>{for(let i=0;i<15;i++)if(glyphs[c][i]==='1')
     box(face*(.24-l*.16-(i%3)*.036),T+.25-Math.floor(i/3)*.03,roofFront+face*.135,.034,.028,.01,black,6)});
    for(const s of sides){pipe([s*.3,T,roofFront],[s*.3,T+.07,roofFront],.03,chrome,4,8);box(s*.37,T+.18,roofFront,.02,.24,.28,iron,4)}
   }
  },
  reel(){
   // Two film reels standing on the trunk and a projector lamp on the roof's front edge.
   for(const [dz,r] of [[-.22,.3],[.22,.24]]){
    const z=trunkZ+dz,y=trunkY+r+.05;
    pipe([-.04,y,z],[.04,y,z],r,'#2b2b2b',4,full?24:12);
    for(let i=0;i<5;i++){const a=i*TAU/5;pipe([.05,y,z],[.05,y+r*.8*sin(a),z+r*.8*cos(a)],.025,accent,4,5)}
    pipe([.05,y,z],[.06,y,z],r*.25,steel,4,seg2)
   }
   box(0,T+.1,roofFront,.36,.18,.34,iron,4);
   pipe([0,T+.12,roofFront+.17],[0,T+.12,roofFront+.25],.12,steel,4,seg);
   pipe([0,T+.12,roofFront+.251],[0,T+.12,roofFront+.26],.1,white,lit,seg);
   {   /* Detail drawn at every level. */ pipe([0,T+.12,roofFront+.23],[0,T+.12,roofFront+.25],.13,chrome,4,16,.11);
    for(const s of sides)box(s*.19,T+.1,roofFront,.02,.14,.3,steel,4);
    pipe([.05,trunkY+.32,trunkZ-.22],[.05,trunkY+.29,trunkZ+.22],.012,black,6,4);for(let j=0;j<6;j++)box(.07,trunkY+.04,trunkZ-.3+j*.12,.02,.04,.08,'#3a2a1a',4)}
  },
  horns(){
   // Public-address horns on the roof's front edge, and a big rear wing.
   for(const s of sides){
    pipe([s*.25,T+.12,roofFront-.1],[s*.42,T+.16,roofFront+.25],.04,iron,4,seg2,.16);
    pipe([s*.42,T+.16,roofFront+.25],[s*.43,T+.16,roofFront+.26],.15,black,6,seg2)
   }
   box(0,T+.05,roofFront-.1,.5,.08,.2,iron,4);
   for(const s of sides){pipe([s*.6,top,-R+.35],[s*.62,top+.55,-R+.25],.05,steel,4,seg2);box(s*1.08,top+.58,-R+.25,.05,.34,.5,accent,4)}
   box(0,top+.57,-R+.25,2.2,.07,.44,black,6);box(0,top+.62,-R+.25,2.2,.03,.4,accent,4);
   {   /* Detail drawn at every level. */ for(const s of sides)for(const dz of [-.15,.15])pipe([s*.6,top+.53,-R+.25+dz],[s*.6,top+.6,-R+.25+dz],.02,steel,4,6);
    for(const s of sides){pipe([s*.42,T+.16,roofFront+.25],[s*.42,T+.16,roofFront+.27],.05,chrome,4,8);box(s*.25,T+.11,roofFront-.1,.06,.06,.12,steel,4)}}
  }
 };
 if(roof[look.roof])panel(4,()=>roof[look.roof]());

 // ---- Extra exhaust stacks.
 if(look.exhaust==='quad')for(const s of sides)for(const z of [-.88,-1.12]){
  pipe([s*.94,1,z],[s*.94,T+.5,z],.075,chrome,4,seg2);
  pipe([s*.94,T+.5,z],[s*.94,T+.56,z-.06],.08,black,6,seg2)
 }
}

// -----------------------------------------------------------------------------
// Side-view icon parts for an unlockable's look (called from bodyStyleIcon).
// Every position is the one regularLook() above uses for the 3D part, seen
// from the car's right-hand side with the nose to the right:
//   z along the car (front +), y up. d holds the icon's body dimensions with
//   the same names regularLook() reads from the renderer.
// -----------------------------------------------------------------------------
function regularLookIcon(look,d){
 const {L,Y,top,T}=d,accent=look.accent,glow=look.glow||look.accent;
 const iron='#373735',black='#151718',chrome='#d2d3ca',steel=ICON_STEEL;
 const lampY=(d.lampY??.78)+Y,roofFront=d.rf-.12,R=d.R??L,trunkZ=d.trunkZ??(d.back-R)/2+.05,trunkY=d.trunkY??top,midBonnet=(d.cab+L)/2;
 const none=()=>'';   // A slot left stock: the body icon already shows it.
 // A circle in car space, for reels, dishes and round lamps.
 const circle=(z,y,r,fill)=>'<circle cx="'+iconX(z)+'" cy="'+iconY(y)+'" r="'+(r*ICON_PX_PER_METRE).toFixed(1)+'" fill="'+fill+'"/>';
 let svg='';

 // ---- Lamps, drawn over the stock headlamp at the nose.
 const lampIcons={
  round:()=>circle(L+.02,lampY,.13,ICON_HEADLAMP),
  quad:()=>iconRect(L-.1,L+.06,lampY+.01,lampY+.12,ICON_HEADLAMP)+iconRect(L-.1,L+.06,lampY-.12,lampY-.01,ICON_HEADLAMP),
  slit:()=>iconRect(L-.14,L+.06,lampY+.07,lampY+.17,iron)+iconRect(L-.1,L+.07,lampY+.1,lampY+.14,ICON_HEADLAMP),
  cluster:()=>circle(L+.02,lampY+.03,.06,ICON_HEADLAMP)+circle(L+.02,lampY-.1,.06,ICON_HEADLAMP),
  popup:()=>iconRect(L-.4,L-.16,top,top+.21,d.paint)+iconRect(L-.17,L-.14,top+.08,top+.17,ICON_HEADLAMP)+iconRect(L-.04,L+.06,lampY-.13,lampY-.07,'#ff9a30'),
  strobe:()=>iconRect(L-.1,L+.06,lampY-.06,lampY+.06,ICON_HEADLAMP)+iconRect(L-.02,L+.06,lampY+.08,lampY+.14,'#2a6dff'),
  pods:()=>iconRect(L-.1,L+.06,lampY-.02,lampY+.08,ICON_HEADLAMP)+iconRect(L+.18,L+.31,.34+Y,.5+Y,chrome)+iconRect(L+.29,L+.32,.36+Y,.48+Y,'#ff9a30')
 };
 svg+=(lampIcons[look.lamps]||none)();

 // ---- Front bumper.
 const bumperIcons={
  ram:()=>iconRect(L+.1,L+.22,.3+Y,.6+Y,steel)+iconPath([[L+.22,.38+Y],[L+.62,.45+Y],[L+.22,.52+Y]],iron),
  chrome:()=>iconRect(L+.08,L+.16,.42+Y,.52+Y,chrome)+iconRect(L+.13,L+.19,.41+Y,.68+Y,chrome),
  plough:()=>iconPath([[L+.62,.22+Y],[L+.2,.78+Y],[L+.12,.78+Y],[L+.54,.22+Y]],steel)+iconLine([L,.5+Y],[L+.36,.5+Y],iron,2),
  push:()=>iconLine([L+.25,.3+Y],[L+.22,.98+Y],black,2)+iconLine([L,.45+Y],[L+.25,.45+Y],iron,2)+iconRect(L+.2,L+.3,.94+Y,.98+Y,ICON_HEADLAMP),
  tube:()=>iconLine([L-.1,.38+Y],[L+.18,.38+Y],steel,2)+iconLine([L-.1,.56+Y],[L+.18,.56+Y],steel,2)+iconLine([L+.18,.38+Y],[L+.18,.56+Y],steel,1.4),
  splitter:()=>iconRect(L-.04,L+.32,.28+Y,.32+Y,black)+iconRect(L-.05,L+.25,.31+Y,.41+Y,accent),
  cowcatcher:()=>iconPath([[L+.62,.24+Y],[L+.12,.82+Y],[L+.12,.24+Y]],'none')+iconLine([L+.62,.24+Y],[L+.12,.82+Y],iron,2.2)+
   iconLine([L+.37,.24+Y],[L+.12,.53+Y],iron,1.4)+iconLine([L+.12,.24+Y],[L+.62,.24+Y],steel,2)
 };
 svg+=(bumperIcons[look.bumper]||none)();

 // ---- Bonnet.
 const bonnetIcons={
  plain:()=>'',
  vents:()=>iconRect(midBonnet-.31,midBonnet+.31,top,top+.05,iron),
  bulge:()=>iconPath([[midBonnet-.5,top],[midBonnet-.4,top+.15],[midBonnet+.35,top+.15],[midBonnet+.5,top]],d.paint),
  blower:()=>iconRect(midBonnet-.3,midBonnet+.3,top,top+.29,steel)+iconRect(midBonnet-.21,midBonnet+.21,top+.29,top+.45,black)+
   iconRect(midBonnet-.1,midBonnet+.2,top+.44,top+.48,glow),
  snorkel:()=>iconLine([d.cab+.15,top-.15],[d.cab-.05,top+.35],black,3)+iconLine([d.cab-.05,top+.35],[d.rf+.1,T-.05],black,3)+
   iconRect(d.rf-.01,d.rf+.25,T-.05,T+.09,iron)
 };
 svg+=(bonnetIcons[look.bonnet]||none)();

 // ---- Roof or rear equipment.
 const roofIcons={
  bell:()=>{const z=d.rb+.45;
   return iconLine([z-.28,T],[z-.28,T+.95],iron,1.4)+iconLine([z+.28,T],[z+.28,T+.95],iron,1.4)+iconRect(z-.33,z+.33,T+.92,T+.98,iron)+
    iconPath([[z-.13,T+.62],[z+.13,T+.62],[z+.2,T+.36],[z-.2,T+.36]],accent)},
  rack:()=>{const z=trunkZ;
   return iconLine([z-.42,trunkY+.06],[z+.42,trunkY+.06],chrome,1.4)+iconRect(z-.35,z+.15,trunkY+.08,trunkY+.42,accent)+
    iconRect(z-.16,z+.26,trunkY+.08,trunkY+.35,accent)+iconRect(z-.24,z+.14,trunkY+.39,trunkY+.61,'#8a6a45')},
  crane:()=>iconRect(-1.77,-.93,top,top+.12,iron)+iconLine([-1.35,top+.12],[-1.35,top+.6],accent,3)+
   iconLine([-1.35,top+.55],[-2.55,top+1.45],accent,3)+iconLine([-2.55,top+1.45],[-2.55,top+.62],black,1)+
   iconRect(-2.62,-2.5,top+.44,top+.62,steel),
  beacons:()=>iconRect(roofFront-.14,roofFront+.14,T+.02,T+.1,iron)+iconRect(roofFront-.12,roofFront+.12,T+.09,T+.2,'#ff2a1a')+
   iconLine([d.rb+.2,T+.04],[d.rf-.3,T+.04],steel,1),
  dish:()=>{const z=trunkZ;
   return iconLine([-R+.2,trunkY],[-R+.12,trunkY+1.3],black,.8)+iconLine([z,trunkY],[z,trunkY+.42],steel,2)+
    iconPath([[z-.08,trunkY+.2],[z+.32,trunkY+.9],[z+.12,trunkY+.95],[z-.12,trunkY+.5]],'#cfcfc4')},
  fridge:()=>{const z=-R+.5;
   return iconRect(z-.23,z+.23,top+.02,top+.38,'#e8eef0')+iconRect(z-.24,z+.24,top+.37,top+.41,accent)+
    iconPath([[-R+.06,top+.02],[-R-.12,top+.18],[-R-.12,top+.13],[-R+.06,top-.04]],d.paint)},
  chimney:()=>iconRect(-1.8,-1.3,top,top+.33,iron)+iconRect(-1.68,-1.42,top,T+.85,iron)+iconRect(-1.71,-1.39,T+.85,T+.95,black)+
   iconRect(-1.65,-1.45,T+.94,T+.97,glow)+[.4,.85,1.3].map(y=>iconRect(-1.7,-1.4,top+y,top+y+.06,accent)).join(''),
  sign:()=>iconRect(roofFront-.16,roofFront+.16,T+.01,T+.07,black)+iconRect(roofFront-.13,roofFront+.13,T+.07,T+.29,glow),
  reel:()=>[[-.22,.3],[.22,.24]].map(([dz,r])=>circle(trunkZ+dz,trunkY+r+.05,r,'#2b2b2b')+circle(trunkZ+dz,trunkY+r+.05,r*.3,accent)).join('')+
   iconRect(roofFront-.17,roofFront+.17,T+.01,T+.19,iron)+iconRect(roofFront+.17,roofFront+.26,T+.03,T+.21,ICON_HEADLAMP),
  horns:()=>iconPath([[roofFront-.2,T+.1],[roofFront+.25,T+.01],[roofFront+.26,T+.31],[roofFront-.2,T+.14]],iron)+
   iconLine([-R+.35,top],[-R+.25,top+.55],steel,1.6)+iconRect(-R,-R+.47,top+.53,top+.64,accent)
 };
 svg+=(roofIcons[look.roof]||none)();

 // ---- Extra exhaust stacks behind the cab.
 if(look.exhaust==='quad')for(const z of [-.88,-1.12])svg+=iconLine([z,1],[z,T+.5],chrome,2.2)+iconLine([z,T+.5],[z-.06,T+.56],black,2.4);
 if(look.custom){
  // Build-only parts (builder.js): wing, trim and side pipes.
  const wingZ=d.wingZ??-2.21,wingY=d.wingY??top+.42,deckY=d.deckY??top,sill=d.sillY??.36;
  if(look.wing==='ducktail')svg+=iconPath([[-R+.55,deckY],[-R+.05,deckY+.2],[-R,deckY]],d.paint);
  if(look.wing==='gt'||look.wing==='twin'){
   svg+=iconLine([wingZ+.15,deckY],[wingZ-.05,wingY+(look.wing==='twin'?.26:.02)],steel,1.4)+iconRect(wingZ-.21,wingZ+.21,wingY-.035,wingY+.035,black);
   if(look.wing==='twin')svg+=iconRect(wingZ-.21,wingZ+.21,wingY+.205,wingY+.275,black)
  }
  if(look.wing==='fins')svg+=iconPath([[-R+1.25,deckY],[-R+.05,deckY+.62],[-R+.4,deckY+.5],[-R+.35,deckY]],d.paint);
  if(look.trim==='stripes')svg+=iconLine([d.cab,top+.03],[L-.05,top-.05],'#f0ead8',1.2);
  if(look.trim==='skirts'||look.trim==='armour')svg+=iconRect(-1.02,1.02,sill-.1,sill+(look.trim==='armour'?.56:.1),look.trim==='armour'?ICON_STEEL:d.paint);
  if(look.trim==='blades')for(const z of [-1.55,1.55])svg+=iconPath([[z,.465],[z+.42,.465+.15],[z+.3,.465+.3]],chrome)+iconPath([[z,.465],[z-.42,.465-.15],[z-.3,.465-.3]],chrome);
  if(look.pipes)svg+=iconLine([.95,sill+.3],[.82,sill+.06],chrome,2)+iconLine([.82,sill+.06],[-1.05,sill+.06],chrome,2.4)
 }
 return svg
}
