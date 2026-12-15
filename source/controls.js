// Keyboard codes are translated once, at the input boundary. The simulation
// and the touch buttons use the original primary codes as stable action IDs.
const gearKeys=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','KeyE','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','KeyB','KeyT'];
const keyGroups=[
 ['Driving', {KeyW:'Accelerate',KeyS:'Brake / reverse',KeyA:'Steer left',KeyD:'Steer right',ShiftLeft:'Boost',KeyX:'Handbrake',KeyR:'Recover car'}],
 ['Camera & map', {KeyC:'Look behind',KeyV:'Change camera',KeyM:'District map',Equal:'Zoom in',Minus:'Zoom out'}],
 ['Race', {KeyP:'Pause / resume'}],
 ['Weapons', {Space:'Fire',KeyQ:'Cycle weapon',...Object.fromEntries(weapons.map((name,i)=>[gearKeys[i],name]))}]
];
const actionNames=Object.assign({},...keyGroups.map(g=>g[1]));
const actionIds=Object.keys(actionNames);
const directions={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
const extraKeys={...directions,ShiftLeft:'ShiftRight',Equal:'NumpadAdd',Minus:'NumpadSubtract'};
const schemes=['Standard','Alternative','Custom'];
const keyNames={
 ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'L Shift',ShiftRight:'R Shift',
 ControlLeft:'L Ctrl',ControlRight:'R Ctrl',AltLeft:'L Alt',AltRight:'R Alt',Space:'Space',
 Equal:'= / +',Minus:'−',Backquote:'`',BracketLeft:'[',BracketRight:']',Backslash:'\\',Slash:'/',
 Comma:',',Period:'.',Semicolon:';',Quote:"'",Tab:'Tab',Enter:'Enter',Backspace:'Backspace',
 Insert:'Insert',Delete:'Delete',Home:'Home',End:'End',PageUp:'Page up',PageDown:'Page down',
 CapsLock:'Caps lock',Pause:'Pause',IntlBackslash:'Intl \\',IntlRo:'Intl Ro',IntlYen:'Intl Yen',
 NumpadAdd:'Num +',NumpadSubtract:'Num −',NumpadMultiply:'Num *',NumpadDivide:'Num /',
 NumpadDecimal:'Num .',NumpadEnter:'Num Enter',NumpadEqual:'Num =',NumpadComma:'Num ,'
};
function keyName(code){
 if(Object.hasOwn(keyNames,code))return keyNames[code];
 if(/^Key[A-Z]$/.test(code))return code.slice(3);
 if(/^Digit[0-9]$/.test(code))return code.slice(5);
 if(/^Numpad[0-9]$/.test(code))return 'Num '+code.slice(6);
 if(/^F([1-9]|1[0-9]|2[0-4])$/.test(code))return code;
 return ''
}
function preset(scheme){
 return Object.fromEntries(actionIds.map(id=>[id,scheme==='Alternative'&&directions[id]?
  [directions[id],'']:[id,extraKeys[id]||'']]))
}
function validKeys(table){
 if(!table||typeof table!=='object')return false;
 let used=new Set();
 for(let id of actionIds){
  let pair=table[id];
  if(!Array.isArray(pair)||pair.length!==2||!pair[0])return false;
  for(let code of pair){
   if(code==='')continue;
   if(typeof code!=='string'||!keyName(code)||used.has(code))return false;
   used.add(code)
  }
 }
 return true
}
let scheme=schemes.includes(save.controls?.scheme)?save.controls.scheme:'Standard';
// Keep old custom layouts, including keys now used by the new slots.
if(save.controls?.custom){
 const prev=save.controls.custom,used=new Set(Object.values(prev).flat());
 const spare=[...gearKeys.slice(9),...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>'Key'+c),...Array.from({length:10},(_,i)=>'Numpad'+i)];
 for(const id of gearKeys.slice(9))if(!prev[id]){
  const code=used.has(id)?spare.find(k=>!used.has(k)):id;
  prev[id]=[code,''];used.add(code)
 }
}
let customKeys=validKeys(save.controls?.custom)?save.controls.custom:null;
if(scheme==='Custom'&&!customKeys)customKeys=preset('Standard');
let bindings,byCode=new Map(),heldInputs=new Map(),editing=null,settingsFrom='menu';
function applyControls(){
 bindings=scheme==='Custom'?customKeys:preset(scheme);
 byCode.clear();
 for(let id of actionIds)for(let code of bindings[id])if(code)byCode.set(code,id);
 save.controls={scheme,custom:customKeys};
 $('radar').title=hint('KeyM')+' · District map / Wheel · Zoom'
}
function hint(id){return keyName(bindings[id][0])}
function driveHint(){
 return scheme==='Standard'?'WASD / arrows':scheme==='Alternative'?'Arrow keys':
 ['KeyW','KeyA','KeyS','KeyD'].map(hint).join(' ')
}
function clearInput(){keys={};if(me)me.fireTap=false;heldInputs.clear();document.querySelectorAll?.('#touch .down').forEach(b=>b.classList.remove('down'))}
function holdInput(source,id){
 if(heldInputs.has(source))return;
 heldInputs.set(source,id);press(id)
}
function releaseInput(source){
 let id=heldInputs.get(source);if(!id)return;
 heldInputs.delete(source);
 for(let active of heldInputs.values())if(active===id)return;
 keys[id]=false
}
function chooseScheme(name){
 if(!schemes.includes(name))return;
 if(name==='Custom'&&!customKeys)customKeys=preset(scheme);
 editing=null;scheme=name;applyControls();persist();drawBindings();
 $('scheme'+name)?.focus?.({preventScroll:true})
}
function resetControls(){
 editing=null;customKeys=preset('Standard');applyControls();persist();drawBindings('Custom restored to the Standard keys.')
}
function changeKey(id,index){
 if(scheme!=='Custom')return;
 if(editing?.id===id&&editing.index===index){cancelKey();return}
 editing={id,index};drawBindings('Press a key for '+actionNames[id]+'. Esc cancels.'+(index?' Backspace clears this extra key.':''));
 focusBinding(id,index)
}
function focusBinding(id,index){$('bind'+id+index)?.focus?.({preventScroll:true})}
function cancelKey(){
 if(!editing)return;
 let {id,index}=editing;editing=null;drawBindings();focusBinding(id,index)
}
function captureKey(code){
 let {id,index}=editing;
 if(code==='Escape'){cancelKey();return}
 let clear=index===1&&code==='Backspace';
 if(!clear&&!keyName(code)){bindingMessage('That key is unavailable. Press another key or Esc.');return}
 let previous=customKeys[id][index],other=byCode.get(code);
 let message=actionNames[id]+' set to '+keyName(code)+'.';
 if(clear){code='';message='Extra key cleared for '+actionNames[id]+'.'}
 else if(other&&previous!==code){
  let slot=customKeys[other].indexOf(code);
  if(!previous&&slot===0){
   bindingMessage(keyName(code)+' is the main key for '+actionNames[other]+'. Choose another key or press Esc.');return
  }
  customKeys[other][slot]=previous;
  message=previous?'Swapped '+keyName(previous)+' and '+keyName(code)+'.':'Moved '+keyName(code)+' to '+actionNames[id]+'.'
 }
 customKeys[id][index]=code;
 editing=null;applyControls();persist();drawBindings(message);focusBinding(id,index)
}
applyControls();
function bindingMessage(message){$('keyHelp').textContent=message}
function storageLabel(){
 if(mode==='settings')$('saveState').textContent=persistent?'Saved in this browser':'Storage unavailable · changes last this session'
}
function drawBindings(message){
 let custom=scheme==='Custom';
 $('schemes').innerHTML=schemes.map(s=>'<button id="scheme'+s+'" class="'+(scheme===s?'on':'')+'" aria-pressed="'+(scheme===s)+'" onclick="chooseScheme(this.textContent)">'+s+'</button>').join('');
 $('resetKeys').hidden=!custom;
 bindingMessage(message||(custom?'Select a key and press its replacement. Use + for a second key. Occupied keys swap places.':
  (scheme==='Standard'?'Drive with WASD or the arrow keys.':'Drive with the arrow keys only.')+' Choose Custom to change keys.'));
 function keyButton(id,index){
  let value=bindings[id][index],label=keyName(value),waiting=editing?.id===id&&editing.index===index;
  if(!custom)return value?'<kbd>'+label+'</kbd>':'';
  let desc=(index?'Extra key':'Main key')+' for '+actionNames[id];
  return '<button id="bind'+id+index+'" class="keycap '+(waiting?'waiting':!value?'empty':'')+'" aria-label="'+desc+', '+(label||'unassigned')+'" title="'+desc+'" onclick="changeKey(\''+id+'\','+index+')">'+(waiting?'Press…':label||'+')+'</button>'
 }
 function group([heading,items]){
  return '<section><h3>'+heading+'</h3>'+Object.entries(items).map(([id,title])=>{
   let slot=gearKeys.includes(id)?kitIcon(gearKeys.indexOf(id)):'';
   return '<div class="binding"><span>'+slot+title+'</span><div>'+keyButton(id,0)+keyButton(id,1)+(id==='KeyP'?'<kbd title="Always available">Esc</kbd>':'')+'</div></div>'
  }).join('')+'</section>'
 }
 $('bindings').innerHTML='<div>'+keyGroups.slice(0,2).map(group).join('')+'</div><div>'+keyGroups.slice(2).map(group).join('')+'</div>'
}
function densityPicker(key,title){
 const choices=Object.entries(densities).filter(([,n])=>n||key==='roamDensity');
 return '<label>'+title+' <select aria-label="'+title+' pedestrians" onchange="save.'+key+'=this.value;save.crowdsChosen=true;persist()">'+choices.map(([v,n])=>'<option value="'+v+'" '+(save[key]===v?'selected':'')+'>'+v+(n?' · '+n:'')+'</option>').join('')+'</select></label>'
}
function openSettings(){
 settingsFrom=mode;mode='settings';editing=null;
 showPage(`<div class="modal settings">
 <div class="row settingsHead"><h2>Settings</h2><span id="saveState" role="status"></span><button class="hot" onclick="closeSettings()">Done</button></div>
 <div class="preferences" onpointerdown="cancelKey()"><label>Graphics ${detailPicker()}</label>
 <label>Camera <select aria-label="Camera" onchange="save.view=Number(this.value);save.viewChosen=true;persist()">${VIEW_NAMES.map((v,i)=>'<option value="'+i+'" '+(i===(save.view||0)?'selected':'')+'>'+v+'</option>').join('')}</select></label>
 ${effectOptions()}${difficultyPicker()}</div>
 <div class="preferences crowds" onpointerdown="cancelKey()"><div class="label">Pedestrians <small>Next start</small></div>
 ${densityPicker('raceDensity','Race')}${densityPicker('roamDensity','Free roam')}</div>
 ${mixerPanel()}
 <div class="keyHead">
 <div class="row"><div class="label">Keyboard controls</div><button id="resetKeys" onclick="resetControls()" hidden>Reset custom</button></div>
 <div id="schemes" role="group" aria-label="Keyboard preset"></div>
 <div id="keyHelp" role="status"></div></div>
 <div id="bindings"></div>
 <div class="settingsEnd"><button class="hot" onclick="closeSettings()">Done</button></div>
 </div>`);
 drawBindings();storageLabel()
}
function closeSettings(){
 editing=null;
 if(settingsFrom==='pause')showPause();
 else if(settingsFrom==='guide')guide();
 else menu()
}
function settingsButton(){return '<button onclick="openSettings()">Settings</button>'}
function options(){return detailPicker()+effectOptions()+settingsButton()}
const driveKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
function press(k){
 if(k==='Escape'||k==='KeyP'){if(mode==='race')pause();else if(mode==='pause')resume();else if(mode!=='menu')menu();return}
 if(mode!=='race'){if(k==='Enter'&&mode==='menu'&&document.activeElement?.tagName!=='BUTTON')launch();return}
 if(wreck){if(driveKeys.has(k))keys[k]=true;return}
 if(k==='Space'&&clock>=0&&!me.tether&&!me.trapped)me.fireTap=true;
 keys[k]=true;if(k==='KeyV'){save.view=((save.view||0)+1)%VIEW_NAMES.length;save.viewChosen=true;persist();msg(VIEW_NAMES[save.view],.8)}
 if(k==='Equal'||k==='NumpadAdd')changeZoom(1.2);if(k==='Minus'||k==='NumpadSubtract')changeZoom(1/1.2);if(k==='KeyM')mapSize();if(k==='KeyQ')nextWeapon();if(k==='KeyR'&&clock>=0)recover(me);
 if(gearKeys.includes(k)){let n=gearKeys.indexOf(k);if(!equip(me,n))msg(weapons[n]+' · Find pickup')}
}
function handleKeyboard(e){
 if(mode==='loading'){e.preventDefault();return}
 let code=e.code,tag=e.target?.tagName;
 if(mode==='settings'&&editing){
  e.preventDefault();
  if(!e.repeat&&!e.isComposing)captureKey(code);
  return
 }
 if(mode==='settings'){
  if(code==='Escape'){e.preventDefault();if(!e.repeat)closeSettings()}
  return
 }
 if(tag==='INPUT'||tag==='TEXTAREA'||e.target?.isContentEditable||e.isComposing)return;
 if(mode!=='race'&&tag==='SELECT'&&code!=='Escape')return;
 if(code==='Escape'){
  e.preventDefault();if(!e.repeat)press('Escape');return
 }
 let id=byCode.get(code);
 if(mode==='pause'&&id==='KeyP'&&!(tag==='BUTTON'&&(code==='Enter'||code==='Space'))){
  e.preventDefault();if(!e.repeat)resume();return
 }
 if(mode!=='race'){
  if(!e.repeat&&code==='Enter'&&mode==='menu'&&tag!=='BUTTON')press('Enter');
  return
 }
 if(!id||e.metaKey)return;
 e.preventDefault();
 if(!e.repeat)holdInput(code,id)
}
window.onkeydown=handleKeyboard;
window.onkeyup=e=>releaseInput(e.code);
if(document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause();stopMix()}});
window.onblur=()=>{clearInput();cancelKey();pause();stopMix()};
// ---------------------------------------------------------------------------
// On-screen touch controls (phones, tablets and narrow windows only; game.css
// hides them elsewhere). The buttons are split into three pads so each group
// can be laid out on its own:
//   touchTop   - camera and recover, tucked under the race info bar, top-left
//   touchLeft  - round steer left / right buttons, look-behind and handbrake below
//   touchRight - reverse and gas pedals, fire, weapon cycle and nitro
// Every button keeps the class 'touch' + its action code (e.g. touchKeyW),
// which game.css uses to place and style it.
// ---------------------------------------------------------------------------
function makeTouchPad(id){
 const pad=document.createElement('div');
 pad.id=id;pad.className='touchPad';
 $('touch').append(pad);
 return pad
}
const touchPads={top:makeTouchPad('touchTop'),left:makeTouchPad('touchLeft'),right:makeTouchPad('touchRight')};
// [action code, label, pad]. Labels are the visible text. The pedal arrows
// (▲ ▼) stay in the text for screen readers, but game.css draws the tall
// pedal arrows over them.
const touchButtons=[
 ['KeyV','CAM','top'],['KeyR','↺','top'],
 ['KeyA','◀','left'],['KeyD','▶','left'],['KeyC','REAR','left'],['KeyX','BRAKE','left'],
 ['ShiftLeft','N₂O','right'],['KeyS','▼','right'],['KeyW','▲','right'],['Space','FIRE','right'],['KeyQ','↻','right']
];
// Weapon-cycle button icon: the plain gun from the machine gun's own kit icon
// (equipment.js), filled with the button's text colour so CSS sets its colour.
// The viewBox is cropped to the gun's outline (x 2-23, y 8-18 of the 24x24
// kit icon) so the gun fills the button instead of floating in empty space.
const MACHINE_GUN_SLOT=0,ICON_PATH_FIELD=4,GUN_OUTLINE_VIEWBOX='1 7 23 12';
const basicGunIcon='<svg viewBox="'+GUN_OUTLINE_VIEWBOX+'" aria-hidden="true"><path fill="currentColor" d="'+armory[MACHINE_GUN_SLOT][ICON_PATH_FIELD]+'"/></svg>';
for(const [action,label,padName] of touchButtons){
 const button=document.createElement('button');
 button.textContent=label;
 if(action==='KeyQ')button.innerHTML=basicGunIcon;
 button.title=actionNames[action];
 button.setAttribute?.('aria-label',actionNames[action]);
 button.className='touch'+action;
 if(action==='KeyR'){
  // Recover needs a short, deliberate hold on touch screens so a stray tap
  // near the steering can't send the car back to the track. The button fills
  // while held (game.css) and fires once the hold completes. Keyboard R is instant.
  const RECOVER_HOLD_MS=450;
  const cancel=e=>{clearTimeout(button.hold);button.classList.remove('charging','down');releaseInput('touch'+e.pointerId)};
  button.onpointerdown=e=>{
   e.preventDefault();
   if(mode!=='race')return;
   button.setPointerCapture(e.pointerId);
   button.classList.add('charging');
   clearTimeout(button.hold);
   button.hold=setTimeout(()=>{button.classList.remove('charging');button.classList.add('down');holdInput('touch'+e.pointerId,action)},RECOVER_HOLD_MS)
  };
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=cancel;
  touchPads[padName].append(button);
  continue
 }
 // Press: hold the action for as long as this finger stays on the button.
 // Each finger is tracked by its own pointer id, so several buttons can be
 // held at once (steer + gas + fire).
 button.onpointerdown=e=>{
  e.preventDefault();
  if(mode!=='race')return;
  button.setPointerCapture(e.pointerId);
  holdInput('touch'+e.pointerId,action);
  button.classList.add('down')
 };
 // Release: finger lifted, dragged away or cancelled by the browser.
 button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>{
  releaseInput('touch'+e.pointerId);
  button.classList.remove('down')
 };
 touchPads[padName].append(button)
}
// Keep the top pad just below the race info bar. That bar's height changes
// with the screen (it wraps onto two lines on narrow phones), so it is
// measured rather than guessed. game.css holds a fixed fallback position for
// browsers without ResizeObserver.
const TOP_PAD_GAP_PX=6;
function placeTopPad(){
 const bar=$('top').getBoundingClientRect?.();
 if(bar&&bar.height>0)touchPads.top.style.top=Math.round(bar.bottom+TOP_PAD_GAP_PX)+'px'
}
if(typeof ResizeObserver==='function')new ResizeObserver(placeTopPad).observe($('top'));
window.addEventListener?.('resize',placeTopPad);
let slow=0,lastMenu=-1;
function loop(now){
 let elapsed=(now-prev)/1000||0;prev=now;time=now*.001;
 if(mode==='race'){
 acc+=Math.min(.15,elapsed);
 while(acc>=1/60&&mode==='race'){tick(1/60);acc-=1/60}
 if(mode==='race'){
 if(tier===1&&quality>.58){slow=Math.max(0,slow+(elapsed>.04?1:-.3));if(slow>22){quality*=.79;slow=0;resize()}}
 renderRace();soundFrame()
 }
 }else if(mode!=='loading'&&mode!=='pause'&&mode!=='result'&&!(mode==='settings'&&settingsFrom==='pause')&&(time-lastMenu>.052||!sky)){showroom();lastMenu=time}
 requestAnimationFrame(loop)
}
menu();showroom();requestAnimationFrame(loop);
