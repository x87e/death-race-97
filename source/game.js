'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d'),ui=$('ui'),hud=$('hud'),sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=a=>Math.atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t;
function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
// ---------------------------------------------------------------------------
// Road and map size. Change these two numbers to resize every circuit.
// The main circuit's white edge lines were at ±9.8 m (about two wide lanes).
// ROAD_WIDENING adds metres to each side, giving three lanes. Anything that
// stands beside the road (posts, gates, fences, signs, bridges, the off-road
// grip line, scenery) moves out by the same amount with roadside(), so the
// spare room on the far left and right stays as it was. Anything that sits
// on the road (traffic lanes, the grid, hazards, pickups, crowds) spreads by
// ROAD_SPREAD to cover the wider carriageway.
// MAP_SCALE enlarges every circuit and its whole district (boundary, outer
// zones, back roads and scenery) by the same factor.
// ---------------------------------------------------------------------------
const ROAD_EDGE_ORIGINAL=9.8;                    // Old distance from centre line to white edge line.
const ROAD_WIDENING=4.9;                         // Metres added on each side: one extra lane in total.
const ROAD_EDGE=ROAD_EDGE_ORIGINAL+ROAD_WIDENING; // White edge lines now sit at ±14.7 m.
const ROAD_SPREAD=ROAD_EDGE/ROAD_EDGE_ORIGINAL;  // 1.5: on-road placements spread by this.
const LANE_WIDTH=2*ROAD_EDGE/3;                  // Three lanes; dashed dividers at ±LANE_WIDTH/2.
const MAP_SCALE=1.25;                            // Circuits and districts are a quarter larger.
// An old lateral offset from the centre line, moved out past the wider road.
// Keeps its side: roadside(11) = 15.9, roadside(-16) = -20.9.
function roadside(x){return x+Math.sign(x)*ROAD_WIDENING}
// Drivers reference reusable body styles. Speed, handling, armour, unlock cost.
const drivers=[
['Rook','Holy Roller','coupe','#a44725',35,2.05,115,0,'A pirate radio preacher. He broadcasts his confessions at 180 km/h.'],
['Nyx','Speedkill','sport','#527c7d',40,2.42,86,0,'Grid runner from the Osaka blackout. She hears tomorrow on dead frequencies.'],
['Flint','Goregrind','truck','#ad884b',31,1.82,156,0,'Last marshal of a flooded oil town. Collects badges from places that no longer exist.'],
['Vesper','Black Mass','van','#4b2d5c',33,2.1,145,320,'An armoured abbess who traded her chapel bells for steel.'],
['Kilo','Dog Star','sport','#c4786c',42,2.27,96,0,'An orbital mechanic stranded on the wrong side of the sky.'],
['Moth','Night Shift','coupe','#262a36',37,2.32,124,740,'A masked courier who delivers final letters to the dead.'],
['Sable','War Widow','truck','#6e1f2a',35,2,164,980,'A scrapyard queen with a taste for opera and a city full of debts.'],
['Zero','Ghost Line','van','#d6d3c8',39,2.18,140,1350,'A runaway traffic AI driving a stolen ambulance. Nobody has seen the passenger.'],
['Hex','Fault Line','coupe','#5b6136',36,2.12,116,390,'A defecting signal officer. Keeps every radio tuned to a different lie.'],
['Jinx','Cold Front','sport','#8fbfd4',39,2.28,94,460,'Ice courier from the polar desalination fields. She only races after dark.'],
['Cinder','Furnace','truck','#d8781d',33,1.92,152,600,'Former foundry chief. He still wears his wedding ring over a welding glove.'],
['Latch','Black Cab','van','#17191b',34,2.05,137,710,'Carries a dead meter and a lifetime of unpaid fares.'],
['Iris','Afterglow','coupe','#b0336f',37,2.21,109,830,'A wandering projectionist hunting the last reel of her favourite film.'],
['Vox','Feedback','sport','#4f9e3a',38,2.37,102,920,'Once the voice of the emergency broadcast network. Now racing to take it back.'],
['Torque','Meat Wagon','van','#4e6f58',34,2.02,148,0,'A rail-yard welder in a cut-down ambulance. She knows every breach in the perimeter.'],
['Siren','Shark Bait','sport','#a93d49',37,2.55,78,0,'She raced the coastal causeway until the sea claimed it. Now she drives a beach buggy with teeth, and the salt never washes out.'],
['Doc','Time Smasher','sport','#bac1c4',39,2.22,119,0,'A clockmaker with a silver time rig. Every time Doc misses a gate, yesterday gets a little longer.'],
['Mike','Black Death','sport','#10141c',43,2.36,89,0,'A night courier who drives by the red sweep of a scanner. The car still talks to an empty control room.'],
['Del','Reliant Wrecker','van','#ffca19',32,2.57,129,0,'A market trader with three wheels and a roof full of contraband. Del swears the fourth wheel was dead weight.']
];
// Closed control polygons in metres. The last point joins the first automatically.
const maps=[
['Ash Basin','#493c39','#e69858','#70523b','#423b35',[[0,0],[0,125],[85,186],[210,152],[258,40],[218,-72],[102,-122],[0,-85]],'Refinery'],
['Flood Zone','#202e38','#99b8b5','#404c4c','#2d3236',[[0,0],[0,105],[105,180],[205,134],[165,22],[286,-35],[255,-155],[96,-137],[0,-72]],'Arcology'],
['Red Signal','#351f30','#de6850','#5c3935','#382e30',[[0,0],[0,150],[110,208],[188,138],[298,166],[366,42],[290,-90],[188,-25],[98,-127],[0,-98]],'Relay'],
['Moon Base','#030615','#343f60','#747588','#353b4c',[[0,0],[0,106],[55,172],[178,201],[213,126],[131,91],[146,35],[247,36],[307,-53],[257,-144],[99,-153],[14,-100]],'Selene'],
['Area 52','#192838','#e5ac6d','#856147','#393632',[[0,0],[0,99],[0,151],[74,187],[174,144],[228,178],[318,113],[285,44],[160,8],[200,-100],[114,-153],[0,-94]],'Hangar']
];
const gear=[['Overdrive','Higher top speed',100,4],['Plating','More hull integrity',90,4],['Ram','More impact damage',80,4],['Nitro','Longer boost reservoir',65,4],['Guns','Higher burst damage',110,3],['Blast','Area damage at target',180,1],['Mines','Drop a proximity charge',160,1],['Jammer','Disrupt nearby drivers and pedestrians',210,1],['Repair rig','Regenerate hull while racing',200,2]];
const paints=['','#bab6a7','#a52d1d','#305e62','#cec137','#35343b'];
// Pedestrians (humans) per race or free roam at each Settings level.
// Standard is the default for both races and free roam.
const densities={Off:0,Sparse:75,Standard:150,Crowded:300};
// Streets cleared: the race is won once this share of the human pedestrians are down.
const STREETS_CLEARED_SHARE=.9;
let save={raceDensity:'Standard',roamDensity:'Standard',starter:0,laps:2,cash:0,total:0,owned:[0,1,2],mods:gear.map(()=>0),nickname:'',paint:0,kit:0,driver:0,map:0,low:false,mute:false,wins:0},persistent=true;
try{Object.assign(save,JSON.parse(localStorage.getItem('deathRace97v1')||'{}'))}catch{persistent=false}
if(!Number.isInteger(save.map)||!maps[save.map])save.map=0;
if(!Object.keys(densities).slice(1).includes(save.raceDensity))save.raceDensity='Standard';
if(!Object.keys(densities).includes(save.roamDensity))save.roamDensity='Standard';
// Free roam used to default to Off, and older saves stored that default.
// Until the player picks a crowd size themselves (save.crowdsChosen), move
// those saves to the new Standard default. A deliberate choice is kept.
if(!save.crowdsChosen&&save.roamDensity==='Off')save.roamDensity='Standard';
// Camera views by index in save.view (cameras in camera.js).
// Every race starts in Wide chase, which shows more of the road around the car.
// Once the player picks a camera themselves (CAM button, camera key or
// Settings), save.viewChosen is set and their choice is kept from then on.
const VIEW_NAMES=['Chase','Wide chase','Bonnet','Cinematic','Top-down'];
const WIDE_CHASE_VIEW=1,BONNET_VIEW=2,CINEMATIC_VIEW=3,TOP_DOWN_VIEW=4;
if(!save.viewChosen||!VIEW_NAMES[save.view])save.view=WIDE_CHASE_VIEW;
// Future Riders: the six free starting riders, shown three per roster page
// in this order. Kilo (Dog Star) joined as the sixth starter.
const KILO=4,SIREN=15;
const starters=[0,1,2,14,SIREN,KILO];
// Stable save IDs. Specials are always available outside of career contracts.
const TIME_SMASHER=16,BLACK_DEATH=17,WRECKER=18;
const specials=[TIME_SMASHER,BLACK_DEATH,WRECKER];
const isSpecial=id=>specials.includes(id);
const selectable=id=>isSpecial(id)||save.owned.includes(id);
// Each car's colour: its own Garage respray if it has one, otherwise factory paint.
const playerPaint=id=>(!isSpecial(id)&&paints[save.resprays?.[id]])||drivers[id][3];
save.owned=[...new Set([...starters,...(Array.isArray(save.owned)?save.owned:[])])]
 .filter(id=>Number.isInteger(id)&&drivers[id]&&!isSpecial(id));
if(!selectable(save.driver))save.driver=starters[0];
// Resprays used to cover the whole fleet (save.paint), so every owned car
// looked identical. They are now stored per car in save.resprays. An old
// fleet respray carries over to the car that was active, and only that car.
if(!save.resprays||typeof save.resprays!=='object'){
 save.resprays={};
 if(save.paint>0&&!isSpecial(save.driver))save.resprays[save.driver]=save.paint
}

function persist(){try{localStorage.setItem('deathRace97v1',JSON.stringify(save));persistent=true}catch{persistent=false}storageLabel()}
let mode='menu',track=[],props=[],cars=[],people=[],items=[],fx=[],mines=[],me,course,driver,chosen=save.driver,clock=0,time=0,cam={},W,H,F,horizon,sky,quality=1,keys={},weapon=0,toast='',until=0,combat=0,heat=0,shake=0,prev=0,acc=0,frame=0;

// Native WebGL renderer. All geometry is generated locally, in metres.
const levels=['Low','Balanced','High','Ultra'];
let tier=save.detail??(save.low?0:2),engine=null,gpuFailed=false,roaming=false,wideMap=false,gates=[],roads=[],zones=[],ramps=[],bounds,stage=0;
function selectDetail(i){
 tier=save.detail=+i;save.low=!tier;quality=1;persist();resize();
 if(engine)engine.reset();if(mode==='menu')menu()
}
function raceLength(){
 return '<select title="Race length" aria-label="Race length" onchange="save.laps=Number(this.value);persist()">'+[2,3,5].map(n=>'<option value="'+n+'" '+(n===save.laps?'selected':'')+'>'+n+' laps</option>').join('')+'</select>'
}
function detailPicker(){
 return '<select title="Graphics quality" aria-label="Graphics quality" onchange="selectDetail(this.value)">'+levels.map((s,i)=>'<option value="'+i+'" '+(i===tier?'selected':'')+'>'+s+'</option>').join('')+'</select>'
}
function gpu(show){
 let surface=$('hd');
 if(tier&&!gpuFailed){
 try{
 if(!engine)engine=makeEngine(surface);
 if(engine){surface.hidden=false;ctx.clearRect(0,0,W,H);engine.render(show);return true}
 }catch(e){console.warn('Graphics fallback',e)}
 gpuFailed=true;
 if($('warning'))$('warning').hidden=false
 }
 surface.hidden=true;if(sky===true)sky=null;return false
}
