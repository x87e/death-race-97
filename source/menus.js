function portrait(id){
 if(id===4&&!(id===chosen&&save.mask))return `<svg viewBox="0 0 120 88" aria-hidden="true">
 <path fill="#888b49" d="M6 88L13 70 32 58 36 50H84L89 58 108 70 114 88Z"/>
 <path fill="#393a2b" d="M19 67L46 59H75L102 67 90 82H29Z"/>
 <path fill="#bcb99a" d="M27 46L32 19 44 5 68 2 84 12 93 36 84 60 73 71H43L31 57Z"/>
 <path fill="#1b2423" d="M32 35L38 20 75 15 86 27 82 48 64 59 43 55Z"/>
 <path fill="#b76626" d="M35 30L42 22 75 18 82 27 80 41 67 50 46 49 38 43Z"/>
 <path fill="#ffd98c" d="M37 32L45 23 71 20 47 28 42 41Z M63 37L65 28 67 37 75 39 67 41 65 48 63 41 56 39Z"/>
 <path stroke="#d9cfa2" stroke-width="3" fill="none" d="M29 43Q20 72 45 83M89 40L96 8M91 44Q103 72 76 83"/>
 <path fill="#797b43" d="M24 32H34V53H24Z M85 27H95V51H85Z M44 57L76 56 71 68 51 68Z"/>
 <path stroke="#202320" stroke-width="3" d="M50 61H70M52 65H68"/></svg>`;
 let col=drivers[id][3];if(id===chosen&&save.mask)col=paints[save.mask];
 return `<svg viewBox="0 0 120 88" aria-hidden="true"><path fill="${col}" d="M6 88L19 70 45 60 39 28 48 7 74 4 84 23 78 60 104 72 116 88"/><path fill="#161616" d="M28 88L37 68 58 80 84 65 95 88M39 26L83 20 79 50 70 64 57 68 43 54"/><path fill="#bba58a" d="M39 29L45 42 60 38 79 39 83 25 56 29"/><path fill="#272623" d="M43 31L59 34 79 29 75 36 58 36 46 39"/><path fill="#fc6c33" d="M46 34L57 35 54 37 46 36M64 34L75 32 74 35 65 36"/><path fill="#807769" d="M44 49L58 41 74 48 69 61 57 65 49 60"/><path stroke="#191a19" stroke-width="3" d="M52 49L55 60M58 46V61M64 48L62 60"/>${[
 '<path fill="#adad9b" d="M37 28L42 11 50 4 69 3 82 11 85 26 63 21"/><path fill="#41291d" d="M56 2H66L63 23H58"/><circle cx="41" cy="51" r="10" fill="#4a4940" stroke="#baa684" stroke-width="3"/>',
 '<path fill="#84bcb8" d="M8 7L49 16 29 0 65 10 93 1 81 16 112 10 81 35 62 14 35 47 42 29 13 37"/><path fill="#467477" d="M35 31L22 71 42 56 48 25M81 24L95 64 78 56"/>',
 '<path fill="#b18a59" d="M11 19L38 21 46 3 59 8 75 3 82 22 112 15 94 29 39 32 17 28"/><path fill="#31251a" d="M40 17L80 15 82 22 38 23"/><path fill="#823520" d="M40 47L79 43 59 76"/>',
 '<path fill="#867967" d="M28 22L39 4L79 2L91 22 89 51 76 52 76 27 43 27 43 54 30 54Z"/><path fill="#d38b38" d="M27 19H94V26H27ZM54 2H64V18H54Z"/><path fill="#95d4cb" d="M38 32H82L75 40H45Z"/>',
 '<path fill="#ab3346" d="M41 40L19 14 45 22 60 0 73 22 105 10 81 38 76 25 61 22 46 26 44 58 26 76Z"/><path fill="#fff1ac" d="M45 28L61 32 80 27 69 38 52 38Z"/>'
 ][id===chosen&&save.mask?(save.mask-1)%3:id===14?3:id===15?4:id>2?6:id]||'<path fill="#afa798" d="M30 40L43 9 60 0 78 11 90 41 62 16"/>'}</svg>`
}
function routeIcon(m){return '<svg viewBox="-32 -240 435 430" preserveAspectRatio="none"><polygon fill="none" stroke="currentColor" stroke-width="19" points="'+m[5].map(p=>p[0]+','+(-p[1])).join(' ')+'"/></svg>'}
function showPage(content){ui.hidden=$('shade').hidden=false;hud.hidden=true;ui.innerHTML=content;ui.scrollTop=0;sky=null;clearInput();stopMix()}
// Browsing never changes the active car.
// Roster pages, in order, three riders per page:
//   Future Riders    - the six free starting riders (game.js starters)
//   Special Vehicles - Time Smasher, Black Death and Reliant Wrecker
//   Unlocked         - riders bought in Garage -> Contracts, oldest first
// Every card shows a side view of the car with the vehicle's name under it.
const RIDERS_PER_PAGE=3;
let rosterPage=0;
function rosterPages(){
 const pages=[];
 // Split a list of rider ids into pages of three under one heading.
 const addPages=(title,ids)=>{for(let i=0;i<ids.length;i+=RIDERS_PER_PAGE)pages.push([title,ids.slice(i,i+RIDERS_PER_PAGE)])};
 addPages('Future Riders',starters);
 addPages('Special Vehicles',specials);
 addPages('Unlocked',save.owned.filter(id=>!starters.includes(id)));
 return pages
}
function driverCards(){
 const pages=rosterPages(),[title,list]=pages[rosterPage];
 return `<div class="row rosterHead"><div class="label" aria-live="polite">${title}</div>
 <div class="rosterNav">
 <button aria-label="Previous riders" onclick="browseDrivers(-1)" ${!rosterPage?'disabled':''}>‹ Prev</button>
 <span>${rosterPage+1} / ${pages.length}</span>
 <button aria-label="Next riders" onclick="browseDrivers(1)" ${rosterPage===pages.length-1?'disabled':''}>Next ›</button>
 <button class="viewAll" onclick="viewAll()">View all</button></div></div>
 <div class="row roster sideviews">${list.map(i=>`<button class="pick ${chosen===i?'on':''}" aria-pressed="${chosen===i}" title="${drivers[i][0]} / ${drivers[i][1]}" onclick="selectDriver(${i})">${rosterIcon(i)}${drivers[i][1]}</button>`).join('')}</div>`
}
// Speed, grip and armour bars for any rider, including fleet upgrades and
// the chosen difficulty's hull (scaled against the best possible values).
function statBars(d){
 const values=[d[4]+save.mods[0]*2.5,d[5],playerHull(d,save.difficulty)],best=[52,2.6,880];
 return '<div class="spec">'+['SPEED','GRIP','ARMOUR'].map((k,i)=>k+'<div><i style="width:'+Math.min(100,values[i]/best[i]*100)+'%"></i></div>').join('')+'</div>'
}

// ---------------------------------------------------------------------------
// Previewing riders. View All and the Garage let the player look at any car
// in the 3D showroom without changing the car they race with (save.driver).
// ---------------------------------------------------------------------------
let previewRider=null;
// Screens that show the car beside a side panel (the weapon picker's layout).
function sideFraming(){return mode==='kit'||mode==='fleet'||mode==='garage'||mode==='custom'}
// The rider whose car the showroom draws: the preview on those screens, else the active rider.
function showroomRider(){return (mode==='fleet'||mode==='garage')&&previewRider!==null?previewRider:chosen}
// Owned cars wear their own respray (if any); cars not yet bought show factory paint.
function riderPaint(id){return isSpecial(id)||save.owned.includes(id)?playerPaint(id):drivers[id][3]}
const riderNumber=id=>String(id+1).padStart(2,'0');

// ---------------------------------------------------------------------------
// View All: every rider in one place. The selected car sits in the showroom
// beside the panel with its stats; the panel holds a grid for each roster
// section. Click a card to look at it, then Choose this to race with it.
// ---------------------------------------------------------------------------
function viewAll(){
 mode='fleet';previewRider=chosen;
 showPage(`<section class="workbench fleet"><div class="row"><h3>All riders</h3><button onclick="menu()">Back</button></div>
 <p>Click any car to look it over, then choose it to race.</p>
 <div id="fleetGroups">${fleetGroups()}</div></section>
 <div id="kitInfo" class="riderInfo">${fleetInfo(previewRider)}</div>`)
}
// One labelled grid per roster section; Unlocked explains how to fill it.
function fleetGroups(){
 const unlocked=save.owned.filter(id=>!starters.includes(id));
 return [['Future Riders',starters],['Special Vehicles',specials],['Unlocked',unlocked]].map(([title,ids])=>
  `<div class="label">${title}</div>`+(ids.length?
  `<div class="roster sideviews fleetGrid">${ids.map(i=>`<button class="pick ${previewRider===i?'on':''} ${chosen===i?'current':''}" aria-pressed="${previewRider===i}" title="${drivers[i][0]} / ${drivers[i][1]}" onclick="previewFleet(${i})">${rosterIcon(i)}${drivers[i][1]}${chosen===i?'<small>Current ride</small>':''}</button>`).join('')}</div>`:
  '<p class="empty">Buy riders in Garage → Contracts and they appear here.</p>')).join('')
}
function previewFleet(i){
 previewRider=i;
 $('fleetGroups').innerHTML=fleetGroups();
 $('kitInfo').innerHTML=fleetInfo(i)
}
function fleetInfo(i){
 const d=drivers[i];
 return `<div class="label">${d[0]} &nbsp; / &nbsp; ${riderNumber(i)}</div><h3>${d[1]}</h3><p>${d[8]}</p>${statBars(d)}
 <button class="hot" onclick="chooseRider()">${chosen===i?'Keep this ride':'Choose this'}</button>`
}
// Race with the previewed car and return to the main menu.
function chooseRider(){if(previewRider!==null)selectDriver(previewRider)}

function browseDrivers(direction){
 rosterPage=clamp(rosterPage+direction,0,rosterPages().length-1);
 $('driverPicker').innerHTML=driverCards()
}
function menu(){
 mode='menu';chosen=save.driver;build();
 rosterPage=rosterPages().findIndex(([,ids])=>ids.includes(chosen));
 showPage(`<header><strong>Wasteland circuit &nbsp; / &nbsp; 1997 &nbsp; / &nbsp; V17</strong><div class="row"><b>⚙ ${save.cash}</b>${raceLength()}${detailPicker()}<button onclick="garage()">Garage</button><button onclick="guide()">Field manual</button><a class="doxLink" href="dox.html" onclick="openDox(event)">Dox Warehouse</a>${settingsButton()}</div></header>
 <h1>Death<br>Race<span>97</span></h1><section class="panel"><div id="driverPicker">${driverCards()}</div>
 <div class="raceSetup"> <button class="loadbtn" onclick="chooseKit()">${kitIcon(save.starter)}<span><small>Starting weapon</small>${weapons[save.starter]}</span><b>›</b></button>
 <button class="loadbtn" onclick="chooseDifficulty()" title="${difficulties[save.difficulty][1]}"><span><small>Difficulty</small>${difficulties[save.difficulty][0]}</span><b>›</b></button></div>
 <p>${driver[8]}</p>${statBars(driver)}</section>
 <div class="caption"><div class="label">${save.nickname||driver[0]} &nbsp; / &nbsp; ${String(chosen+1).padStart(2,'0')}</div><div class="big">${driver[1]}</div></div>
 <footer><div class="row">${maps.map((m,i)=>`<button class="map ${i===save.map?'on':''}" onclick="save.map=${i};persist();menu()">${routeIcon(m)}<b>0${i+1}</b><br>${m[0]}</button>`).join('')}</div><button class="free" onclick="launch(true)">Free roam</button><button class="hot" onclick="launch()">Start race &nbsp; »</button></footer>`)
}
function kitIcon(i){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="'+armory[i][3]+'" d="'+armory[i][4]+'"/></svg>'}
let previewSlot=0;
function showroomSlot(){return mode==='kit'?previewSlot:save.starter}
function previewKit(i){
 previewSlot=i;
 const info=$('kitInfo');
 if(info)info.innerHTML=kitInfo(i)
}
function kitInfo(i){
 const [name,n,,,,desc]=armory[i];
 return '<div class="label">'+(gauges.includes(i)?'Full gauge':n+' in stock')+'</div><h3>'+name+'</h3><p>'+(desc||['Rapid bursts from the roof mount.','An area blast at your target.','Leave a charge behind the car.','Disrupt nearby racers.','Fire an unguided salvo.','Track a rival ahead.','A short-range stream of fire.','Stun nearby targets.','Freeze the pack around you.'][i])+'</p>'
}
function chooseKit(){
 mode='kit';previewSlot=save.starter;
 showPage(`<section class="workbench"><div class="row"><h3>Starting weapon</h3><button onclick="menu()">Back</button></div>
 <p>Preview a kit, then select it to fit. Every car carries 120 machine gun rounds.</p>
 <div class="kitlist">${armory.map(([name,n],i)=>`<button class="${save.starter===i?'on':''}" onpointerenter="previewKit(${i})" onfocus="previewKit(${i})" onclick="save.starter=${i};persist();menu()">${kitIcon(i)}${name}</button>`).join('')}</div></section>
 <div id="kitInfo">${kitInfo(previewSlot)}</div>`)
}
function selectDriver(i){if(!selectable(i))return;save.driver=i;persist();menu()}
function modal(title,body,buttons){showPage('<div class="modal"><div class="label">Death Race 97 &nbsp; / &nbsp; ⚙ '+save.cash+'</div><br><h2>'+title+'</h2>'+body+'<br><div class="row">'+buttons+'</div></div>')}
function buy(i){let price=gear[i][2]*(save.mods[i]+1);if(save.cash>=price&&save.mods[i]<gear[i][3]){save.cash-=price;save.mods[i]++;persist();garage()}}
function tailor(){
 if(!save.tailored){if(save.cash<75)return;save.cash-=75;save.tailored=true}
 save.mask=((save.mask||0)+1)%paints.length;persist();garage()
}
// ---------------------------------------------------------------------------
// Salvage garage. Laid out like the weapon picker so the 3D car stays in
// view: upgrades, custom driver and contracts in the side panel, and the
// previewed car with its stats and an Unlock / Select button beside it.
// Clicking a contract only previews it; buying is a separate, deliberate step.
// ---------------------------------------------------------------------------
function garage(){
 const panel=document.querySelector?.('.workbench.garage'),scroll=[ui.scrollTop,panel?.scrollTop||0];
 if(mode!=='garage'||previewRider===null)previewRider=chosen;
 mode='garage';
 showPage(`<section class="workbench garage"><div class="row"><h3>Salvage garage</h3><b>⚙ ${save.cash}</b><button onclick="menu()">Return to grid</button></div>
 <p>Permanent upgrades apply to your whole fleet. ${persistent?'Progress saves in this browser.':'Storage blocked. Progress lasts this session.'}</p><div class="grid">${gear.map(([name,desc,cost,max],i)=>{let n=save.mods[i],price=cost*(n+1);return `<button onclick="buy(${i})" ${n>=max||save.cash<price?'disabled':''}>${name} ${n}/${max} <b>${n>=max?'MAX':'⚙ '+price}</b><small>${desc}</small></button>`}).join('')}</div>
 <h3>Custom driver</h3><p>Choose a base driver below. A callsign is free. ${isSpecial(chosen)?driver[1]+' keeps its factory colours.':'A respray changes this car only and costs 40 scrap.'} Custom fits bumpers, lights, wings, trims, wheels, roof gear, a side name or number and new paint to the car you have selected. Unlock custom helmets for 75, then cycle through designs for free.</p>
 <div class="row"><input maxlength="16" placeholder="Callsign" value="${save.nickname}" onchange="save.nickname=this.value.replace(/[^a-z0-9 _-]/gi,'').trim();this.value=save.nickname;persist()"><select ${isSpecial(chosen)?'disabled':''} onchange="paintCar(+this.value)">${paints.map((p,i)=>'<option value="'+i+'" '+((isSpecial(chosen)?0:save.resprays[chosen]||0)===i?'selected':'')+'>'+['Factory','Bone','Oxide','Petrol','Sulphur','Carbon'][i]+'</option>').join('')}</select><button onclick="tailor()" ${!save.tailored&&save.cash<75?'disabled':''}>${save.tailored?'Helmet '+(save.mask||'Stock')+' ›':'Helmet ⚙75'}</button><button class="hot" onclick="customise()" ${customisable(chosen)?'':'disabled'}>Custom</button></div>
 <div class="pick garagePortrait">${portrait(chosen)}</div>
 <h3>Contracts</h3><p>Click a rider to inspect their car before you spend any scrap.</p>
 <div class="grid contracts">${drivers.map((d,i)=>isSpecial(i)?'':contractCard(i)).join('')}</div></section>
 <div id="kitInfo" class="riderInfo">${garageInfo(previewRider)}</div>`);
 ui.scrollTop=scroll[0];const fresh=document.querySelector?.('.workbench.garage');if(fresh)fresh.scrollTop=scroll[1]
}
// A contract card: side view, rider and car, price or status, biography.
function contractCard(i){
 const d=drivers[i],owned=save.owned.includes(i);
 const status=owned?(chosen===i?'Active':'Owned'):'⚙ '+d[7];
 return `<button class="${previewRider===i?'on':''} ${owned?'':'locked'}" aria-pressed="${previewRider===i}" onclick="previewGarage(${i})">${rosterIcon(i)}<span>${d[0]} / ${d[1]} <b>${status}</b><small>${d[8]}</small></span></button>`
}
function previewGarage(i){previewRider=i;garage()}
// The previewed car's details and what can be done with it.
function garageInfo(i){
 const d=drivers[i],owned=isSpecial(i)||save.owned.includes(i),short=d[7]-save.cash;
 const action=owned?(chosen===i?'<button class="hot" disabled>Active ride</button>':`<button class="hot" onclick="contract(${i})">Select</button>`):
  `<button class="hot" onclick="contract(${i})" ${short>0?'disabled':''}>Unlock &nbsp; ⚙ ${d[7]}</button>`+(short>0?`<small class="short">Need ⚙ ${short} more scrap</small>`:'');
 return `<div class="label">${owned?'':'Locked &nbsp; / &nbsp; '}${d[0]} &nbsp; / &nbsp; ${riderNumber(i)}</div><h3>${d[1]}</h3><p>${d[8]}</p>${statBars(d)}${action}`
}
function contract(i){if(isSpecial(i))return;previewRider=i;if(!save.owned.includes(i)){if(save.cash<drivers[i][7])return;save.cash-=drivers[i][7];save.owned.push(i)}chosen=save.driver=i;driver=drivers[i];persist();garage()}
// Respray the active car only (0 = back to factory paint, free).
function paintCar(i){if(isSpecial(chosen))return;if(!i||save.cash>=40){save.resprays[chosen]=i;if(i)save.cash-=40;persist()}garage()}
// The old Garage rear wing is now the GT wing in Custom (customSave() moves saves over).

function guide(){
 mode='guide';modal('Field manual',`<p>1997. The grid failed eleven winters ago. The last working transmitters carry a single programme. Win a Death Race and your district gets power until dawn.</p>
 <h3>Road hazards</h3><p>Orange spike pits halve your speed and chew the car up for as long as you stay in them, but you can always drive out. Violet oil streaks cut grip. Turquoise chevrons launch a full flip. Tap ${hint('KeyX')} as you turn at speed, release and countersteer to catch a slide. The foot brake still reverses.</p>
 <h3>Rivals</h3><p>Every rival remembers who shot or rammed it and comes after that driver. In a free-for-all, hunters chase the kill leader and you, brawlers back off and charge on nitro, scavengers arm up first and survivors keep racing unless provoked. Badly damaged rivals go for repairs and come back.</p>
 <h3>Pedestrians</h3><p>Settings lets you set separate race and Free roam crowds for your next start. Each offers Sparse (${densities.Sparse}), Standard (${densities.Standard}) and Crowded (${densities.Crowded}). Free roam also has Off. Street points count when you bank your haul. In a race, take down ${Math.round(STREETS_CLEARED_SHARE*100)}% of the humans to win by clearing the streets; HUMANS in the top bar counts down how many are left to get.</p>
 <h3>New routes</h3><p>Follow the outer dirt trails for extra scrap and jump ramps. Moon Base has lower gravity. On Area 52 the start straight runs through the crashed carrier. Look for the green lights on the pressure doors.</p>
 <h3>Open districts</h3><p>Choose Free roam to explore without rivals or a countdown. Pause to bank collected scrap and exit. The outer ring marks the district limit. Low uses the software renderer. Balanced adapts resolution, High adds dynamic shadows and Ultra raises resolution, shadow quality and detail range.</p><h3>Three lives</h3><p>Press Next on the grid to browse Special Vehicles. Pick a car, then choose your starting weapon. A wreck costs one life. Racing pauses for the rescue camera, then your next car arrives with your chosen equipment and 3.5 seconds of shielding. Your scrap, gates and lap progress carry over. The third wreck ends the race. Look for smoke at 15% hull and fire at 5%.</p><h3>Street scores</h3><p>Fast adult runners earn 18 scrap, workers 12 and slower seniors 8. Dogs with pink collars cost 4 scrap each. They are marked in pink on the radar and are excluded from the human count. The Blood setting also switches off the screen splashes and breakup effects.</p><h3>Obstacles</h3><p>Small barricades, posts and drums break at speed. Concrete walls, heavy structures and the high ends of ramps stop your car. Approach a ramp from its low end and accelerate over the lip.</p><h3>Three ways to win</h3><p>Complete all selected laps first, be the last car running, or clear every pedestrian before a rival finishes. All drivers count towards the street total. Only your own hits pay out. Three pedestrian hits within 12 seconds or sustained combat trigger a free-for-all that lasts the rest of the race, with every driver fighting every other. The last two rivals prioritise you. Only you can clear the final pedestrian. Avoid combat for 22 seconds to resume racing.</p>
 <h3>Keyboard · ${scheme}</h3><p><b>${driveHint()}</b> Drive, steer and reverse &nbsp; <b>${hint('ShiftLeft')}</b> Boost &nbsp; <b>${hint('KeyX')}</b> Handbrake &nbsp; <b>${hint('KeyC')}</b> Look back &nbsp; <b>${hint('KeyV')}</b> Camera &nbsp; <b>${hint('KeyR')}</b> Return to course &nbsp; <b>Esc / ${hint('KeyP')}</b> Pause</p>
 <p><b>${hint('Space')}</b> Fire · <b>${hint('KeyQ')}</b> Cycle stocked weapons · Use the keys below to select a slot. Every driver starts with 120 machine gun rounds. Drive through a glowing weapon icon to fit that weapon immediately and refill it. A depleted weapon switches to the next stocked slot. Garage purchases add reserve gear at the start.</p><div class="armList">${armory.map(([name,n,delay,color,path],i)=>'<div><svg viewBox="0 0 24 24"><path fill="'+color+'" d="'+path+'"/></svg> '+hint(gearKeys[i])+' '+name+' · '+(i===6?'fuel':i===7?'charge':i===9?'water':n)+(armory[i][5]?'<p>'+armory[i][5]+'</p>':'')+'</div>').join('')}</div>
 <h3>Boost and equipment</h3><p>Hold throttle and ${hint('ShiftLeft')} to burn nitro. The flame stops when the tank empties. Release boost to recharge or keep holding for an automatic restart at full charge. A green boost pickup refills the tank and grants seven seconds of turbo. Timed equipment stays active after you change slots. Tap fire again after switching. A red heart also repairs a flat tyre.</p>
 <p>On touchscreens use the gun button to cycle, hold ↺ briefly to recover, CAM for the camera and REAR to look back. Hold several buttons together to steer, accelerate and fire.</p>
 <p><b>Radar</b> The white arrow marks your car. Rivals are red, pedestrians are cream and the next gate is turquoise. Pass the nine gates in sequence each lap. Drive through the marked gate in the race direction. Take any route between gates. ${hint('KeyV')} cycles chase, wide and bonnet cameras. Press ${hint('KeyM')} or tap the radar for a north-up overview. Tap the − and + corners to zoom on touchscreens. The small map follows your heading. Use ${hint('Equal')} and ${hint('Minus')} or the mouse wheel over it to zoom. Blue squares mark salvage sites. Orange markers show ramps.</p>
 <h3>District hazards</h3><p>Green acid strips grip and hull. Boost through the yellow radiation field to avoid reversed steering. In a dust cloud, follow the red lights and radar. The bridge drops after three crossings. Hit the jump above 22 m/s or follow the cyan detour. Watch for the crossing truck. The Refuse Wagon patrols off-road and attacks cars away from the circuit.</p>
 <p><b>Crates</b> Orange nuts give scrap. Red hearts restore 24% of your hull and replace lost panels. Green chevrons give a speed boost, violet shields block damage and orange lightning doubles machine gun damage. Scrap, hits, wrecks and placement pay even on defeat.</p>`,options()+'<button class="hot" onclick="menu()">Back</button>')
}
function effectOptions(){return '<button onclick="save.clean=!save.clean;persist();this.textContent=save.clean?\'Blood off\':\'Blood on\'">'+(save.clean?'Blood off':'Blood on')+'</button>'+'<button onclick="save.mute=!save.mute;toggleMix();persist();this.textContent=save.mute?\'Muted\':\'Sound on\'">'+(save.mute?'Muted':'Sound on')+'</button>'+'<button title="Rival tracker: arrows around the gate arrow point to the nearest rivals" onclick="save.tracker=save.tracker===false;persist();this.textContent=save.tracker===false?\'Tracker off\':\'Tracker on\'">'+(save.tracker===false?'Tracker off':'Tracker on')+'</button>'}
function pause(){if(mode==='race')showPause()}
function showPause(){mode='pause';modal('Paused','<p>'+difficulties[raceLevel][0]+' · '+course[0]+' · '+driver[1]+(roaming?' · Free roam':' · '+save.laps+' laps')+'</p><p>'+driveHint()+' drive · '+hint('Space')+' fire · '+hint('ShiftLeft')+' boost · '+hint('KeyX')+' handbrake · '+hint('KeyQ')+' cycle · '+hint('KeyR')+' recover</p>',options()+(roaming?'<button onclick="endRoam()">Bank scrap &amp; exit</button>':'<button onclick="menu()">Abandon</button>')+'<button class="hot" onclick="resume()">Resume</button>')}
function endRoam(){if(mode==='pause'&&roaming){let net=stats.scrap+stats.street;save.cash=Math.max(0,save.cash+net);save.total+=Math.max(0,net);persist();menu()}}
function resume(){soundInit();mode='race';ui.hidden=$('shade').hidden=true;hud.hidden=false;sky=null;clearInput();prev=performance.now()}
function finish(title,won){
 if(mode!=='race')return;mode='result';let place=Math.max(10,(cars.length+1-rank)*15),haul=stats.scrap+stats.street+stats.kills*45+place+(won?180:0),old=save.total;
 save.cash=Math.max(0,save.cash+haul);save.total+=Math.max(0,haul);if(won)save.wins++;persist();
 let entrants=drivers.slice(6,8).filter(d=>old<d[7]&&save.total>=d[7]);
 modal(title,`<p>${course[0]} / ${save.nickname||driver[0]} / ${Math.floor(clock/60)}m ${Math.floor(clock%60)}s</p><h3>End of race haul</h3>${[['Collected scrap',stats.scrap],...groups.map((g,i)=>[g.name+' × '+stats.count[i],stats.count[i]*g.points]),['Wrecks × '+stats.kills,stats.kills*45],['Position '+rank+' / '+cars.length,place],['Victory bonus',won?180:0]].map(([a,b])=>'<p class="row">'+a+'<b>'+(b>=0?'+':'')+b+'</b></p>').join('')}<hr><h3>${haul>=0?'+':''}${haul} scrap</h3><p>Career wins ${save.wins} &nbsp; Lifetime scrap ${save.total}</p>${entrants.map(d=>'<p>New rival on the grid · '+d[0]+'</p>').join('')}`,'<button onclick="menu()">Grid</button><button onclick="garage()">Garage</button><button class="hot" onclick="start()">Race again</button>')
 beep(won?210:90,.6,won?760:23)
}
