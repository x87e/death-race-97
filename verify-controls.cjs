// Run with node verify-controls.cjs. Each boot evaluates the actual game in a
// fresh JS context. Only the mock browser's persisted string survives a reload.
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{}, storageKey='deathRace97v1';
let saved=JSON.stringify({low:true,cash:975,owned:[0,1,2,5],driver:5,paint:2});
function boot(blocked=false){
 const ctx=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
 const nodes={},touch=[];
 function element(){return {style:{},focus:noop,getContext:()=>ctx,toDataURL:noop,
    children:Array.from({length:7},()=>({})),append:b=>touch.push(b),
    setPointerCapture:noop,classList:{add:noop,remove:noop,toggle:noop}}}
 const document={getElementById:id=>nodes[id]??=element(),createElement:element};
 const localStorage={
  getItem(key){assert.equal(key,storageKey);return saved},
  setItem(key,value){assert.equal(key,storageKey);if(blocked)throw Error('write denied');saved=value}
 };
 const window={}, sandbox=vm.createContext({window,document,localStorage,requestAnimationFrame:noop,
    performance:{now:()=>80},innerWidth:1280,innerHeight:720,console});
 const run=s=>vm.runInContext(s,sandbox);
 run(script);
 function down(code,extras={}){
  let caught=false;
  window.onkeydown({code,target:{tagName:'BODY'},preventDefault(){caught=true},...extras});
  return caught
 }
 const up=code=>window.onkeyup({code});
 const tap=(code,extra)=>{let caught=down(code,extra);up(code);return caught};
 function handlers(){
  for(let node of Object.values(nodes))for(let m of (node.innerHTML||'').matchAll(/on(?:click|change)="([^"]+)"/g))new Function(m[1])
 }
 function bind(id,code,slot=0){
  run("changeKey('"+id+"',"+slot+")");assert.equal(tap(code),true);handlers()
 }
 return {run,down,up,tap,bind,handlers,window,nodes,touch}
}
{
 const {run,down,up,tap,handlers,nodes,window,touch}=boot();
 assert.equal(run('scheme'),'Standard');
 assert.match(nodes.ui.innerHTML,/openSettings/);
 run('start(true)');
 down('KeyW');down('ArrowUp');up('KeyW');assert.ok(run('keys.KeyW'));up('ArrowUp');assert.ok(!run('keys.KeyW'));
 down('ShiftRight');assert.ok(run('keys.ShiftLeft'));up('ShiftRight');
 down('KeyD');window.onblur();assert.equal(run('mode'),'pause');assert.ok(!run('keys.KeyD'));
 assert.match(nodes.ui.innerHTML,/openSettings/);
 run("openSettings();chooseScheme('Alternative')");handlers();
 assert.match(nodes.schemes.innerHTML,/Alternative/);
 tap('Escape');assert.equal(run('mode'),'pause');tap('Escape');assert.equal(run('mode'),'race');
 assert.equal(down('KeyW'),false);assert.ok(!run('keys.KeyW'));up('KeyW');
 down('ArrowUp');run('tick(1/60)');assert.ok(run('me.v>0'));up('ArrowUp');
 const forward=touch.find(b=>b.textContent==='▲');
 forward.onpointerdown({pointerId:4,preventDefault:noop});assert.ok(run('keys.KeyW'));
 down('ArrowUp');forward.onpointerup({pointerId:4});assert.ok(run('keys.KeyW'));up('ArrowUp');assert.ok(!run('keys.KeyW'));
 assert.equal(JSON.parse(saved).controls.scheme,'Alternative');
}
{
 const {run,tap,bind,handlers,nodes,window}=boot();
 assert.equal(run('scheme'),'Alternative');
 run("openSettings();chooseScheme('Custom')");handlers();
 assert.ok(run("bindings.KeyW[0]==='ArrowUp'"));
 bind('KeyW','KeyI');bind('KeyA','KeyJ');bind('KeyS','KeyK');bind('KeyD','KeyL');
 bind('Space','KeyX');assert.equal(run("hint('KeyX')"),'Space');
 bind('KeyW','KeyX',1);assert.ok(run('!!editing'));tap('Escape');
 assert.equal(run("hint('Space')"),'X');
 bind('KeyW','Numpad8',1);bind('KeyW','Backspace',1);assert.equal(run("bindings.KeyW[1]"),'');
 bind('KeyW','Numpad8',1);bind('KeyM','KeyB');bind('KeyP','KeyO');
 bind('KeyV','KeyP');bind('Digit1','KeyF');bind('Equal','KeyZ');bind('ShiftLeft','KeyH');
 run("changeKey('Space',0)");tap('Escape');assert.equal(run('mode'),'settings');assert.equal(run("hint('Space')"),'X');
 run("changeKey('KeyQ',0)");window.onblur();assert.equal(run('editing'),null);
 for(let m of nodes.ui.innerHTML.matchAll(/on(?:click|change)="(save\.(?:mute|view|clean)=[^"]+)"/g))
  run('(function(){'+m[1]+'}).call({value:2})');
 run("chooseScheme('Standard');selectDetail(0);closeSettings();menu()");
 assert.equal(tap('KeyI',{target:{tagName:'INPUT'}}),false);
 assert.equal(run("hint('KeyW')"),'W');handlers()
}
{
 const {run,tap,down,up,nodes}=boot();
 assert.equal(run('scheme'),'Standard');run("openSettings();chooseScheme('Custom');closeSettings();start(true)");
 assert.equal(run('save.cash'),975);assert.ok(run('save.owned.includes(5)&&save.driver===5&&save.paint===2'));
 assert.ok(run('save.mute && save.clean && save.view===2 && tier===0'));
 for(let [key,action] of [['KeyI','KeyW'],['KeyJ','KeyA'],['KeyK','KeyS'],['KeyL','KeyD'],['KeyH','ShiftLeft'],['KeyX','Space'],['Space','KeyX'],['Numpad8','KeyW']]){
  assert.ok(down(key));assert.ok(run('keys.'+action));up(key);assert.ok(!run('keys.'+action))
 }
 down('KeyX');run('tick(1/60)');up('KeyX');assert.equal(run('me.ammo[0]'),119);
 tap('KeyB');assert.ok(run('wideMap'));tap('KeyM');assert.ok(run('wideMap'));
 tap('KeyZ');assert.equal(run('zoom'),1.2);
 down('KeyP');down('KeyP',{repeat:true});up('KeyP');assert.equal(run('save.view'),3); // Bonnet -> Cinematic (five cameras).
 tap('KeyO');assert.equal(run('mode'),'pause');tap('KeyO');assert.equal(run('mode'),'race');
 tap('Escape');run('openSettings()');tap('Escape');assert.equal(run('mode'),'pause');
 run('menu();guide()');assert.match(nodes.ui.innerHTML,/Keyboard · Custom/);assert.match(nodes.ui.innerHTML,/Press B or tap/);
}
{
 const {run,tap}=boot();
 assert.equal(run('scheme'),'Custom');assert.ok(run("hint('KeyW')==='I'&&zoom===1.2&&save.view===3"));
 run('openSettings();resetControls()');tap('Escape');assert.equal(run("hint('KeyW')"),'W');
 const {run:blocked,nodes}=boot(true);
 blocked("openSettings();chooseScheme('Alternative')");assert.match(nodes.saveState.textContent,/unavailable/);
 saved=JSON.stringify({...JSON.parse(saved),controls:{scheme:'Custom',custom:{KeyW:['KeyZ','']}}});
 const {run:fallback}=boot();assert.equal(fallback("hint('KeyW')"),'W');assert.equal(fallback('save.cash'),975)
}
console.log('Controls passed: presets, rebinding, dual inputs, touch, pause, old saves, reload and storage failures.');

