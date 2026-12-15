// =============================================================================
// Custom menu (Garage ▸ Custom): customise the car you have selected.
//
// Every car the player can drive has its own customisation: one choice per
// section (headlights, grille, bumper, bonnet, roof gear, wing, trim, exhaust,
// wheels), a side name or number, a body colour and an alloy colour. In each
// section, Default is the car as it comes and None takes that part off.
// Customisation only changes looks: speed, handling and hull are untouched.
//
//   save.custom    car id -> {base, lamps, grille, bumper, bonnet, roof, wing, trim,
//                  exhaust, wheels, paint, alloy, text}. Part fields hold a part id,
//                  'stock' (Default) or 'none'. paint and alloy hold an index into
//                  BUILD_PAINTS / BUILD_ALLOYS, or -1 for the car's own colour.
//   save.parts     parts already bought, as 'slot:id' strings. A part is bought
//                  once and is then free on every car.
//
// Drawing: buildLook() turns a customisation into the look object regularLook()
// (riders.js) understands, plus the sections only customisation has (wing, trim,
// exhaust, wheels, text), which buildExtras(), buildRim() and buildSideText()
// below draw. BUILD_BASES says where parts sit on each body. Everything is drawn
// with the renderer's own helpers, so WebGL and Low share the same models.
// =============================================================================

const BUILD_PAINT_COST=40,BUILD_ALLOY_COST=25,BUILD_TEXT_LIMIT=8;
// Ten body colours. Grilles, lamps, trim and glass keep their stock colours.
const BUILD_PAINTS=[['Blood red','#8e1b17'],['Rust orange','#b2521f'],['Desert sand','#c8a86a'],['Toxic lime','#8fbf2a'],
 ['Army olive','#556035'],['Petrol teal','#1f6f73'],['Cobalt','#2b4f9e'],['Bruise purple','#5b2f6e'],['Gunmetal','#3a3d42'],['Bone white','#ddd6c4']];
// Ten alloy colours for the wheel rims, spokes and hubs.
const BUILD_ALLOYS=[['Chrome','#d7d6cf'],['Gunmetal','#4a4c50'],['Matte black','#1b1c1e'],['Gold','#c9a227'],['Bronze','#8c5a2b'],
 ['Red','#b3261e'],['Blue','#2f5fae'],['Lime','#8fd12a'],['White','#e9e6dc'],['Copper','#b0663a']];

// Part catalogue: slot -> [id, name, price in scrap]. 'stock' is always free.
const BUILD_CATALOGUE={
 lamps:[['none','None (blanked)',0],['round','Round sealed beams',60],['quad','Quad squares',70],['slit','Light slit',80],['cluster','Triple clusters',70],
  ['popup','Pop-up pods',110],['strobe','Strobe bars',90],['pods','Driving pods',90]],
 grille:[['none','None (plated)',0],['mesh','Wire mesh',50],['bars','Chrome bars',50],['teeth','Steel teeth',70],['rose','Rose window',90]],
 bumper:[['none','None',0],['ram','Spiked ram',90],['chrome','Chrome bumper',60],['plough','Plough blade',120],['push','Push bar',80],
  ['tube','Tube bumper',70],['splitter','Race splitter',70],['cowcatcher','Cowcatcher',130]],
 bonnet:[['none','None',0],['plain','Crease and jets',30],['vents','Louvre vents',50],['bulge','Power bulge',60],['blower','Supercharger',140],['snorkel','Snorkel',90]],
 roof:[['none','None',0],['beacons','Light bar',90],['sign','Taxi sign',80],['bell','Belfry',120],['rack','Crate rack',70],
  ['dish','Radar dish',110],['reel','Film reels',110],['horns','PA horns and wing',100],['fridge','Fridge unit',100],
  ['crane','Salvage crane',160],['chimney','Foundry chimneys',150]],
 wing:[['none','None',0],['ducktail','Ducktail',60],['gt','GT wing',110],['twin','Twin deck',140],['fins','Tail fins',90]],
 trim:[['stripes','Racing stripes',40],['skirts','Side skirts',60],['armour','Riveted armour',90],['blades','Hub blades',110]],
 exhaust:[['none','None',0],['side','Side pipes',80],['stacks','Twin stacks',100]],
 wheels:[['five','Five spoke',60],['dish','Turbine dish',50],['wire','Wire spoke',90],['beadlock','Beadlock',80],['blade','Blade fan',100],['steelie','Slotted steel',40]]
};
const BUILD_SLOT_NAMES={lamps:'Headlights',grille:'Grille',bumper:'Bumper',bonnet:'Bonnet',roof:'Roof gear',wing:'Wing',trim:'Trim',exhaust:'Exhaust',wheels:'Wheels'};
// Accent and glow colours that go with each roof or bonnet part (the stock colours
// of the unlockable that first carried it).
const BUILD_ACCENTS={bell:'#a8792f',rack:'#6b5238',crane:'#e0a028',beacons:'#c8262a',dish:'#a7b07a',fridge:'#7fe7ff',chimney:'#2c2b2a',
 sign:'#f2c230',reel:'#ffd9a0',horns:'#d8ff6a',none:'#c8262a'};

// Where parts sit on each base. Regular bodies take the renderer's own dimensions
// and these only add to them; the rest are measured off their models.
//   roofs, wings, trims, exhausts, fronts: which options fit this body at all
//   fit: overrides for regularLook() (see riders.js) and for the extras below
//     wingZ, wingY   rear wing mounting point      deckY  rear deck height for a ducktail
//     sideX, sillY   body side and sill height     doorY, doorZ, doorX  side text centre
//     trunkZ, trunkY where trunk gear sits (vans and the buggy carry it on the roof)
const BUILD_BASES={
 0:{fronts:true,roofs:['beacons','sign','bell','rack','dish','reel','horns','fridge'],wings:['ducktail','gt','twin','fins'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side'],fit:{wingZ:-2.21,deckY:1.09,sideX:1.12,sillY:.36}},
 1:{fronts:true,roofs:['beacons','sign','rack','dish','reel','horns','fridge'],wings:['ducktail','gt','twin','fins'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side'],fit:{wingZ:-2.21,deckY:1.09,sideX:1.12,sillY:.36}},
 2:{fronts:true,roofs:['beacons','sign','bell','rack','dish','reel','crane','chimney'],wings:['gt','fins'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side','stacks'],fit:{wingZ:-2.21,deckY:1.3,sideX:1.12,sillY:.57}},
 4:{fronts:true,roofs:['beacons','sign','rack','dish','reel','fridge'],wings:['ducktail','gt'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side'],
  fit:{rb:-.65,rf:.19,T:1.62,top:1.12,fascia:false,trunkZ:-1.95,trunkY:1.35,wingZ:-2.3,wingY:1.92,deckY:1.3,sideX:1.12,sillY:.36}},
 14:{fronts:true,roofs:['beacons','sign','bell','rack','dish','reel'],wings:['gt'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side','stacks'],
  fit:{trunkZ:-1.1,trunkY:2.14,wingZ:-1.85,wingY:2.2,deckY:2.12,sideX:1.12,sillY:.36}},
 [SIREN]:{fronts:true,roofs:['beacons','sign','rack','dish','reel'],wings:['ducktail'],
  trims:['stripes','blades'],exhausts:[],
  fit:{L:2.66,Y:0,top:.97,T:1.64,rf:.25,rb:-.86,cab:.68,back:-.86,R:2.6,lampY:.56,fascia:false,pins:false,
   trunkZ:-.3,trunkY:1.64,wingZ:-2.5,deckY:1.04,sideX:.8,sillY:.36,doorX:.79,doorY:.8,doorZ:-.1,openTop:true}},
 [TIME_SMASHER]:{fronts:true,roofs:['beacons','sign','rack','dish','reel','fridge'],wings:['ducktail','gt','fins'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side'],
  fit:{L:2.8,Y:0,top:1.08,T:1.525,rf:.26,rb:-.96,cab:1.21,back:-1.68,R:2.45,lampY:.83,fascia:false,pins:false,
   trunkZ:-2.05,trunkY:1.12,wingZ:-2.25,deckY:1.12,roofTop:1.535,sideX:1.14,sillY:.34,doorX:1.14,doorY:.82,doorZ:-.1}},
 [BLACK_DEATH]:{fronts:true,roofs:['beacons','sign','rack','dish','reel','fridge'],wings:['ducktail','gt','fins'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side'],
  fit:{L:2.66,Y:0,top:.93,T:1.46,rf:.12,rb:-.86,cab:1.19,back:-2.24,R:2.5,lampY:.5,fascia:false,pins:false,
   trunkZ:-2.3,trunkY:1.02,wingZ:-2.3,deckY:1.02,roofTop:1.47,sideX:1.14,sillY:.34,doorX:1.14,doorY:.78,doorZ:-.2}},
 [WRECKER]:{fronts:true,roofs:['beacons','sign','bell','rack','dish','reel'],wings:['gt'],
  trims:['stripes','skirts','armour','blades'],exhausts:['side','stacks'],
  fit:{L:2.12,Y:0,top:1.12,T:2.08,rf:.58,rb:-2.05,cab:.98,back:-2.17,R:2.3,lampY:.85,van:true,fascia:false,pins:false,
   trunkZ:-1.0,trunkY:2.1,wingZ:-1.9,wingY:2.16,deckY:2.08,roofTop:2.09,sideX:.95,sillY:.5,doorX:.94,doorY:1.0,doorZ:.25}}
};
// The Garage unlockables share the fits of the starter with the same body style,
// plus the roof gear they come with.
for(const id of [3,5,6,7,8,9,10,11,12,13]){
 const like=BUILD_BASES[{coupe:0,sport:1,truck:2,van:14}[drivers[id][2]]],own=REGULAR_LOOKS[id].roof;
 BUILD_BASES[id]={...like,roofs:like.roofs.includes(own)?like.roofs:[...like.roofs,own]}
}
// Options that fit car id in a section (Default is offered on top of these).
function buildOptions(base,slot){
 const fits=BUILD_BASES[base],all=BUILD_CATALOGUE[slot];
 const allowed=slot==='roof'?['none',...fits.roofs]:slot==='wing'?['none',...fits.wings]:slot==='trim'?fits.trims:
  slot==='exhaust'?['none',...fits.exhausts]:slot==='lamps'||slot==='grille'||slot==='bumper'||slot==='bonnet'?(fits.fronts?all.map(p=>p[0]):[]):all.map(p=>p[0]);
 return all.filter(p=>allowed.includes(p[0]))
}
// Cars that can be customised: every car with a BUILD_BASES entry.
const customisable=id=>!!BUILD_BASES[id];
// A fresh customisation for car id: everything Default.
function newBuild(base){
 return {base,lamps:'stock',grille:'stock',bumper:'stock',bonnet:'stock',roof:'stock',wing:'stock',trim:'stock',exhaust:'stock',
  wheels:'stock',paint:-1,alloy:-1,text:''}
}
// Car id's customisation, or null while everything on it is still Default (so
// the car draws exactly as it comes).
function customOf(id){
 const b=save.custom?.[id];
 if(!b)return null;
 const changed=Object.keys(BUILD_SLOT_NAMES).some(k=>b[k]!=='stock')||b.paint>=0||b.alloy>=0||!!b.text;
 return changed?b:null
}
// The customisation on the car the player is driving.
function activeBuild(){return customOf(save.driver)}
// Body colour of a build (factory paint, or the car's respray, when unpainted).
function buildPaint(b){return b.paint>=0?BUILD_PAINTS[b.paint][1]:playerPaint(b.base)}
// A short string that changes whenever anything visible about a build changes (mesh cache key).
function buildKey(b){return b?[b.base,b.lamps,b.grille,b.bumper,b.bonnet,b.roof,b.wing,b.trim,b.exhaust,b.wheels,b.alloy,b.text].join(':'):''}

// The look object regularLook() draws from. Default takes the car's own part (the
// unlockables' parts come from REGULAR_LOOKS); None leaves that part off. Regular
// bodies get stand-ins for the stock lamps and grille when only one of the two is
// changed, because a new front fascia replaces the whole stock front.
function buildLook(b){
 const own=REGULAR_LOOKS[b.base],pick=k=>b[k]==='stock'&&own?own[k]:b[k];
 const regular=!isSpecial(b.base)&&b.base!==SIREN&&b.base!==KILO;
 let lamps=pick('lamps'),grille=pick('grille');
 if(regular&&(lamps!=='stock'||grille!=='stock')){if(lamps==='stock')lamps='twin';if(grille==='stock')grille='slats'}
 const roof=pick('roof'),bonnet=pick('bonnet'),bumper=pick('bumper');
 const ownExhaust=own?.exhaust||'stock',exhaust=b.exhaust==='stock'?ownExhaust:b.exhaust;
 return {custom:true,base:b.base,lamps,grille,bumper,bonnet,roof,
  accent:b.roof==='stock'&&own?own.accent:BUILD_ACCENTS[roof]||'#c8262a',
  glow:bonnet==='blower'||roof==='chimney'?(b.roof==='stock'&&own?.glow)||'#ff7a1a':undefined,
  // exhaust: 'quad' draws twin stacks behind the cab, 'chimney' the foundry chimneys.
  exhaust:roof==='chimney'?'chimney':exhaust==='stacks'||exhaust==='quad'?'quad':exhaust,
  // stackGone: the stock exhaust stack comes off (replaced by stacks or removed with None).
  stackGone:exhaust==='none'||b.exhaust==='stacks',
  pipes:exhaust==='side',
  ownWing:b.wing!=='stock'||!!(b.wing==='stock'&&own?.ownWing)||roof==='horns'||roof==='fridge',
  wing:b.wing,trim:b.trim,wheels:b.wheels,
  alloy:b.alloy>=0?BUILD_ALLOYS[b.alloy][1]:null,text:b.text}
}
// Is this slot replaced on the car? REGULAR_LOOKS cars replace every front, bonnet and roof part.
function lookFits(look,slot){
 if(!look)return false;
 if(!look.custom)return slot!=='wing';
 if(slot==='front')return look.lamps!=='stock'||look.grille!=='stock';
 if(slot==='wing')return look.wing!=='stock';
 return look[slot]!=='stock'
}
// Body dimensions for a build on base id, merged over the renderer's own.
function buildDims(id,dims){return {...dims,...BUILD_BASES[id]?.fit}}

// -----------------------------------------------------------------------------
// 3 x 5 stencil font for side names and numbers, read row by row.
// -----------------------------------------------------------------------------
const STENCIL_FONT={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',
 F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',
 L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',
 R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',
 X:'101101010101101',Y:'101101010010010',Z:'111001010100111','-':'000000111000000',' ':'000000000000000'};
STENCIL_DIGITS.forEach((code,n)=>STENCIL_FONT[n]=code);
// Clean up typed side text to what the font can draw.
function cleanBuildText(t){return String(t||'').toUpperCase().replace(/[^A-Z0-9 -]/g,'').slice(0,BUILD_TEXT_LIMIT)}
// Stencil text on both sides of the car, centred on (x, y, z), each cell a small raised
// tile. width is the most the text may span along the car.
function buildSideText(text,box,x,y,z,width,colour){
 text=cleanBuildText(text);if(!text.trim())return;
 const cell=Math.min(.061,width/(text.length*4-1)),h=cell*.95;
 const start=z+(text.length*4-1)*cell/2;
 for(const s of [-1,1])[...text].forEach((c,l)=>{
  const code=STENCIL_FONT[c]||STENCIL_FONT[' '];
  for(let i=0;i<15;i++)if(code[i]==='1'){
   // Read left to right from outside the car: on the +x flank the text runs from the tail
   // towards the nose, on the -x flank from the nose towards the tail.
   const along=(l*4+i%3)*cell+cell/2;
   box(s*x,y+2*h-Math.floor(i/3)*h,s<0?start-along:z-(text.length*4-1)*cell/2+along,.012,h,cell,colour,3)
  }
 })
}
// Side text sits on the armour plates when they're fitted, so it stays readable.
const buildTextLift=b=>b?.trim==='armour'?.07:0;
// Text colour that reads on a given paint: cream on dark paint, near-black on light.
function buildTextColour(paint){
 const v=parseInt((paint||'#000000').slice(1),16),lum=.3*(v>>16)+.59*(v>>8&255)+.11*(v&255);
 return lum>130?'#1c1b19':'#d8c6a1'
}

// -----------------------------------------------------------------------------
// Rim styles, drawn on the outside face of a wheel at hubX (signed), radius R.
// mat is added to every material (wheel parts use +10 so the shader spins them).
// -----------------------------------------------------------------------------
function buildRim(style,alloy,pipe,face,s,hubX,R,z,full,mat=0){
 const col=alloy||'#c9c6bb',dark='#1c1d1f',x=f=>hubX+s*f,P=(f,r,a)=>[x(f),R+r*sin(a),z+r*cos(a)];
 // A hoop of short tubes (an annulus: pipe() alone would draw a solid disc).
 const ring=(f,r,c,w=.022,n=full?24:12)=>{for(let j=0;j<n;j++)pipe(P(f,r,j*TAU/n),P(f,r,(j+1)*TAU/n),w,c,4+mat,5)};
 ring(.004,R*.62,col,.03);                                  // Rim lip.
 pipe([x(-.02),R,z],[x(.03),R,z],R*.2,col,4+mat,10);        // Hub.
 pipe([x(.03),R,z],[x(.045),R,z],R*.09,dark,6+mat,8);       // Centre cap.
 if(style==='five'){
  for(let j=0;j<5;j++){const a=j*TAU/5;
   face(P(.012,R*.16,a-.18),P(.012,R*.58,a-.09),P(.012,R*.58,a+.09),P(.012,R*.16,a+.18),col,4+mat);
   face(P(.012,R*.16,a+.18),P(.012,R*.58,a+.09),P(.012,R*.58,a-.09),P(.012,R*.16,a-.18),col,4+mat)}
 }else if(style==='dish'){
  pipe([x(-.004),R,z],[x(.004),R,z],R*.6,col,4+mat,full?28:12);
  for(let j=0;j<8;j++){const a=j*TAU/8;pipe(P(.006,R*.4,a),P(.012,R*.4,a),R*.07,dark,6+mat,8)}
 }else if(style==='wire'){
  for(let j=0;j<(full?24:12);j++){const a=j*TAU/(full?24:12);pipe(P(-.01,R*.18,a),P(.01,R*.6,a+.5),.008,col,4+mat,4)}
 }else if(style==='beadlock'){
  ring(.01,R*.62,dark,.045);                                // Clamping ring.
  for(let j=0;j<(full?16:8);j++){const a=j*TAU/(full?16:8);pipe(P(.012,R*.58,a),P(.03,R*.58,a),.014,col,4+mat,6)}
  for(let j=0;j<6;j++){const a=j*TAU/6;pipe(P(.006,R*.18,a),P(.006,R*.48,a),.025,col,4+mat,6)}
 }else if(style==='blade'){
  for(let j=0;j<6;j++){const a=j*TAU/6;
   face(P(.012,R*.18,a),P(.012,R*.6,a+.55),P(.012,R*.6,a+.8),P(.012,R*.18,a+.3),col,4+mat);
   face(P(.012,R*.18,a+.3),P(.012,R*.6,a+.8),P(.012,R*.6,a+.55),P(.012,R*.18,a),col,4+mat)}
 }else if(style==='steelie'){
  pipe([x(-.004),R,z],[x(.004),R,z],R*.6,col,4+mat,full?28:12);
  for(let j=0;j<6;j++){const a=j*TAU/6;face(P(.009,R*.3,a-.12),P(.009,R*.48,a-.08),P(.009,R*.48,a+.08),P(.009,R*.3,a+.12),dark,6+mat)}
  for(let j=0;j<5;j++){const a=j*TAU/5+.3;pipe(P(.009,R*.14,a),P(.02,R*.14,a),.016,dark,6+mat,6)}
 }
}

// -----------------------------------------------------------------------------
// Build-only body parts: wings, trims and exhausts. Same helpers as regularLook().
//   k: box, pipe, face, panel, d (body dimensions incl. the base's fit), dead,
//      paint, full, far, alloy
// -----------------------------------------------------------------------------
function buildExtras(look,k){
 const {box,pipe,face,panel,d,dead,paint,full,far}=k,sides=[-1,1];
 const steel='#77756c',iron='#373735',black='#151718',chrome='#d2d3ca',accent=dead?iron:look.accent;
 const L=d.L,Y=d.Y,top=d.top,R=d.R??L,seg=full?12:8;
 const sideX=d.sideX??1.12,sillY=(d.sillY??.36)+(d.sillY==null?Y:0);
 // ---- Rear wing (stage 4: it goes with the roof gear when the car is wrecked).
 const wingZ=d.wingZ??-2.21,wingY=d.wingY??top+.42,deckY=d.deckY??top;
 if(look.wing&&look.wing!=='stock'&&look.wing!=='none')panel(4,()=>{
  if(look.wing==='ducktail'){
   // Raised lip moulded into the tail.
   face([-.98,deckY,-R+.55],[.98,deckY,-R+.55],[.98,deckY+.2,-R+.05],[-.98,deckY+.2,-R+.05],paint,3);
   face([-.98,deckY+.2,-R+.05],[.98,deckY+.2,-R+.05],[.98,deckY,-R],[-.98,deckY,-R],paint,3);
   for(const s of sides)face([s*.98,deckY,-R+.55],[s*.98,deckY+.2,-R+.05],[s*.98,deckY,-R],null,paint,3)
  }else if(look.wing==='gt'||look.wing==='twin'){
   // Swan-neck uprights, aerofoil with end plates, and a second deck on the twin.
   const decks=look.wing==='twin'?[0,.24]:[0];
   for(const s of sides){
    pipe([s*.62,deckY,wingZ+.15],[s*.62,wingY+decks.at(-1)+.02,wingZ-.05],.05,steel,4,seg);
    if(full)pipe([s*.62,deckY,wingZ+.15],[s*.62,deckY+.04,wingZ+.15],.08,iron,4,seg)
   }
   for(const dy of decks){
    box(0,wingY+dy,wingZ,2.24,.07,.42,black,6);
    box(0,wingY+dy+.045,wingZ+.05,2.2,.03,.3,paint,3);
    face([-1.12,wingY+dy-.035,wingZ+.21],[1.12,wingY+dy-.035,wingZ+.21],[1.12,wingY+dy+.035,wingZ+.21],[-1.12,wingY+dy+.035,wingZ+.21],iron,4)
   }
   for(const s of sides){
    box(s*1.13,wingY+decks.at(-1)/2,wingZ,.04,.3+decks.at(-1),.56,accent,4);
    if(full)for(const dz of [-.18,.18])pipe([s*1.15,wingY,wingZ+dz],[s*1.17,wingY,wingZ+dz],.018,chrome,4,6)
   }
  }else if(look.wing==='fins'){
   // Twin swept tail fins with a lit marker in each tip.
   for(const s of sides){
    const x=s*.78,a=[x,deckY,-R+1.25],b=[x,deckY+.62,-R+.05],c=[x,deckY+.5,-R+.4],e=[x,deckY,-R+.35];
    face(a,b,c,e,paint,3);face(e,c,b,a,paint,3);
    pipe(a,b,.025,iron,4,6);
    pipe([x,deckY+.55,-R+.12],[x,deckY+.6,-R+.07],.035,dead?black:'#ff3a1a',dead?6:8,6)
   }
  }
 });
 if(far)return;
 // ---- Trim.
 if(look.trim==='stripes'){
  // Twin racing stripes over the bonnet, roof and tail.
  const stripe=dead?iron:'#f0ead8',roofTop=d.roofTop??d.T+.07,deck=d.deckY??top;
  for(const s of sides){
   const x=s*.2;
   box(x,top+.025,(d.cab+L)/2,.16,.012,L-d.cab-.1,stripe,3);
   if(!d.openTop)box(x,roofTop,(d.rf+d.rb)/2,.16,.012,d.rf-d.rb-.15,stripe,3);
   if(!d.van&&!d.openTop)box(x,deck+.025,(d.back-R)/2,.16,.012,Math.max(.2,d.back+R-.3),stripe,3)
  }
 }else if(look.trim==='skirts')for(const s of sides){
  // Flat side skirts between the wheels, with a rubber lip and bolt heads.
  box(s*(sideX+.03),sillY,0,.08,.2,2.05,paint,3);
  box(s*(sideX+.06),sillY-.11,0,.04,.04,2.05,black,6);
  if(full)for(let j=-3;j<=3;j++)pipe([s*(sideX+.07),sillY+.04,j*.3],[s*(sideX+.09),sillY+.04,j*.3],.018,steel,4,6)
 }else if(look.trim==='armour')for(const s of sides)panel(s<0?1:2,()=>{
  // Riveted steel plates over the doors and a sill guard.
  for(const [z,l] of [[-.55,.75],[.3,.8]]){
   box(s*(sideX+.03),sillY+.38,z,.05,.38,l,steel,4);
   if(full)for(const y of [.22,.54])for(const dz of [-.3,0,.3])pipe([s*(sideX+.055),sillY+y,z+dz*l/.8],[s*(sideX+.075),sillY+y,z+dz*l/.8],.02,chrome,4,6)
  }
  box(s*(sideX+.04),sillY+.12,0,.06,.1,2.1,iron,4)
 });
 else if(look.trim==='blades'){
  // Hub blades: three-edged cutters spinning off each wheel's hub.
  for(const s of sides)for(const a of [-1,1]){
   const z=a*1.55,r=wheelSize(k.id??0),x=s*(sideX+.2);
   pipe([s*(sideX+.05),r,z],[x,r,z],.07,iron,4+10,seg);
   for(let j=0;j<3;j++){const t=j*TAU/3;
    face([x,r,z],[x+s*.04,r+.42*sin(t),z+.42*cos(t)],[x+s*.04,r+.3*sin(t+.5),z+.3*cos(t+.5)],null,chrome,4+10);
    face([x+s*.04,r+.3*sin(t+.5),z+.3*cos(t+.5)],[x+s*.04,r+.42*sin(t),z+.42*cos(t)],[x,r,z],null,chrome,4+10)}
  }
 }
 // ---- Exhaust.
 if(look.pipes)for(const s of sides){
  // Side pipes: header collector behind the front wheel, a long chrome run, flared tip.
  const x=s*(sideX+.1),y=sillY+.06;
  pipe([s*(sideX-.05),y+.32,1.05],[x,y,.82],.07,chrome,4,seg);
  pipe([x,y,.82],[x,y,-.95],.075,chrome,4,seg);
  pipe([x,y,-.95],[x,y,-1.05],.095,chrome,4,seg,.085);
  pipe([x,y,-1.05],[x,y,-1.07],.07,black,6,seg);
  if(full)for(let j=0;j<6;j++)box(x,y+.075,.6-j*.28,.12,.02,.16,iron,4)   // Heat shield slats.
 }
}

// -----------------------------------------------------------------------------
// Custom screen (Garage ▸ Custom). Laid out like the Garage: the sections scroll
// in the side panel and the selected car turns in the showroom beside it.
// -----------------------------------------------------------------------------
// Save fields the Custom menu needs. Older saves are moved over once:
//   3-slot builds -> each build becomes its base car's customisation (the build
//   being driven wins if two share a base);
//   the Garage rear wing (bought for 60, toggled for every car) -> a bought GT wing,
//   fitted to every car that showed it.
function customSave(){
 if(!save.custom||typeof save.custom!=='object')save.custom={};
 if(!Array.isArray(save.parts))save.parts=[];
 if(Array.isArray(save.builds)){
  save.builds.forEach((b,i)=>{if(b&&(!save.custom[b.base]||save.build===i))save.custom[b.base]=b});
  delete save.builds;delete save.build
 }
 if(save.wing){if(!save.parts.includes('wing:gt'))save.parts.push('wing:gt');delete save.wing}
 if(save.kit){
  for(const id of [...new Set([...save.owned,...specials])])if(customisable(id)){
   const b=save.custom[id]||=newBuild(id);if(b.wing==='stock')b.wing='gt'
  }
  save.kit=0
 }
}
// The customisation the showroom shows: the one being edited on the Custom screen,
// otherwise the shown car's own customisation.
function showroomBuild(){
 if(mode==='custom')return customOf(chosen);
 return customOf(showroomRider())
}
const ownsPart=(slot,id)=>id==='stock'||id==='none'||save.parts.includes(slot+':'+id);
const partPrice=(slot,id)=>BUILD_CATALOGUE[slot].find(p=>p[0]===id)?.[2]||0;
// The selected car's customisation, created (all Default) on first use.
function editedBuild(){customSave();return save.custom[chosen]||=newBuild(chosen)}

function customise(){
 customSave();
 if(!customisable(chosen))return;
 const panel=document.querySelector?.('.workbench.builder'),scroll=[ui.scrollTop,panel?.scrollTop||0];
 mode='custom';
 const b=editedBuild();
 const swatch=(list,current,fn,price)=>`<div class="swatches">`+
  `<button class="${current<0?'on':''}" title="Default" onclick="${fn}(-1)"><i style="background:${fn==='paintBuild'?playerPaint(chosen):'#c9c6bb'}"></i>Default</button>`+
  list.map(([name,hex],i)=>`<button class="${current===i?'on':''}" title="${name}" onclick="${fn}(${i})" ${current!==i&&save.cash<price?'disabled':''}><i style="background:${hex}"></i>${name}</button>`).join('')+`</div>`;
 const sections=Object.keys(BUILD_SLOT_NAMES).map(key=>{
  const options=buildOptions(b.base,key);
  if(!options.length)return '';
  const choice=(id,name,price)=>{
   const owned=ownsPart(key,id),on=b[key]===id;
   return `<button class="${on?'on':''}" ${!on&&!owned&&save.cash<price?'disabled':''} onclick="fitPart('${key}','${id}')">${name}<b>${on?'Fitted':owned?(id==='stock'||id==='none'?'Free':'Owned'):'⚙ '+price}</b></button>`
  };
  return `<div class="label">${BUILD_SLOT_NAMES[key]}</div><div class="parts">${choice('stock','Default',0)}${options.map(([id,name,price])=>choice(id,name,price)).join('')}</div>`
 }).join('');
 showPage(`<section class="workbench garage builder"><div class="row"><h3>Custom · ${driver[1]}</h3><b>⚙ ${save.cash}</b><button onclick="garage()">Back to garage</button></div>
 <p>One choice per section. Default is the car as it comes; None takes that part off. Parts you buy are yours for every car. A respray is ⚙ ${BUILD_PAINT_COST} and new alloys ⚙ ${BUILD_ALLOY_COST}. Looks only: speed, handling and hull don't change.</p>
 <div class="label">Body colour</div>${swatch(BUILD_PAINTS,b.paint,'paintBuild',BUILD_PAINT_COST)}
 <div class="label">Alloy colour</div>${swatch(BUILD_ALLOYS,b.alloy,'alloyBuild',BUILD_ALLOY_COST)}
 <div class="label">Side name or number</div>
 <div class="row"><input maxlength="${BUILD_TEXT_LIMIT}" placeholder="Up to ${BUILD_TEXT_LIMIT} letters or digits" value="${b.text}" onchange="nameBuild(this.value)"></div>
 ${sections}</section>
 <div id="kitInfo" class="riderInfo">${customInfo(b)}</div>`);
 ui.scrollTop=scroll[0];const fresh=document.querySelector?.('.workbench.builder');if(fresh)fresh.scrollTop=scroll[1]
}
// Summary beside the car.
function customInfo(b){
 const fitted=Object.keys(BUILD_SLOT_NAMES).filter(k=>b[k]!=='stock').map(k=>BUILD_SLOT_NAMES[k]+': '+BUILD_CATALOGUE[k].find(p=>p[0]===b[k])?.[1]);
 return `<div class="label">${driver[0]} &nbsp; / &nbsp; ${riderNumber(chosen)}</div><h3>${b.text||driver[1]}</h3>
 <p>${fitted.length?fitted.join(' · '):'Default parts.'}${b.paint>=0?' · '+BUILD_PAINTS[b.paint][0]+' paint':''}${b.alloy>=0?' · '+BUILD_ALLOYS[b.alloy][0]+' alloys':''}</p>${statBars(driver)}
 <button class="hot" onclick="garage()">Done</button> <button onclick="resetCustom()" ${customOf(chosen)?'':'disabled'}>Reset to default</button>`
}
// Buy (if needed) and fit a part. Default and None are always free.
function fitPart(slot,id){
 const b=editedBuild();
 if(!ownsPart(slot,id)){const price=partPrice(slot,id);if(save.cash<price)return;save.cash-=price;save.parts.push(slot+':'+id)}
 b[slot]=id;persist();customise()
}
function paintBuild(i){
 const b=editedBuild();if(b.paint===i)return;
 if(i>=0){if(save.cash<BUILD_PAINT_COST)return;save.cash-=BUILD_PAINT_COST}
 b.paint=i;persist();customise()
}
function alloyBuild(i){
 const b=editedBuild();if(b.alloy===i)return;
 if(i>=0){if(save.cash<BUILD_ALLOY_COST)return;save.cash-=BUILD_ALLOY_COST}
 b.alloy=i;persist();customise()
}
function nameBuild(text){editedBuild().text=cleanBuildText(text).trim();persist();customise()}
// Everything back to Default. Bought parts stay bought.
function resetCustom(){save.custom[chosen]=newBuild(chosen);persist();customise()}

// Move older saves over (3-slot builds, the Garage rear wing) as soon as the game loads.
customSave();
