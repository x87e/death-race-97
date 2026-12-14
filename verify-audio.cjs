// Run after node build.cjs. Exercise the real PCM bank and the Web Audio routing
// logic with a silent graph. Browser listening tests still need Web Audio.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const noop=()=>{},param=()=>({value:0,setTargetAtTime(v){assert(Number.isFinite(v));this.value=v},
 cancelScheduledValues:noop,setValueAtTime:noop,linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop});
const node=()=>({connect:noop,gain:param(),pan:param(),frequency:param(),playbackRate:param(),start:noop,stop:noop});
let starts=0,stored=JSON.stringify({mute:true,ambient:180,effects:-1,signals:null,low:true});
class Mixer{
 constructor(){starts++;this.currentTime=0;this.state='running'}
 createBuffer(n,len,hz){assert.equal(hz,22050);const data=new Float32Array(len);return {duration:len/hz,getChannelData:()=>data}}
 createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}
 createGain=node;createStereoPanner=node;createBufferSource=node;createOscillator=node
}
function boot(){
 const ctx=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
 const nodes={},el=()=>({append:noop,style:{},toDataURL:noop,getContext:()=>ctx,children:Array.from({length:7},()=>({}))});
 const context=vm.createContext({atob,performance,requestAnimationFrame:noop,innerWidth:800,innerHeight:600,window:{AudioContext:Mixer},
 document:{getElementById:id=>nodes[id]??=el(),createElement:el},
 localStorage:{getItem:()=>stored,setItem:(k,s)=>stored=s}});
 vm.runInContext(src,context);
 return js=>vm.runInContext(js,context)
}
const run=boot();
run('start(false);soundFrame()');assert.equal(starts,0);
assert(run('save.ambient===100&&save.effects===0&&save.signals===66'));
run('pause();openSettings();save.mute=false;toggleMix();volume("effects",{value:75,nextElementSibling:{}});previewMix({})');
assert.equal(starts,1);assert.equal(run('voices.size'),6);
assert.equal(run('Object.keys(buffers).length'),20);
for(const [name,b] of Object.entries(run('buffers'))){
 const a=b.getChannelData(0),raw=fs.readFileSync('audio/sfx/'+name+'.wav');
 assert.equal(a.length*2,raw.length-44);
 assert(a.some(x=>Math.abs(x)>.1));
 for(let j=0;j<a.length;j++)assert.equal(a[j],raw.readInt16LE(44+j*2)/32768)
}
run('closeSettings();resume();clock=1;soundFrame();me.v=21;me.slide=1;me.boosting=true;soundFrame()');
assert(run('loops.traction && loops.boost && loops.idle && loops.weather && channels.effects.gain.value===.75'));
for(let i=0;i<19;i++){
 run('audio.currentTime+=1;stopMix();fireSound(me,'+i+')');assert.equal(run('voices.size'),1,'kit '+i)
}
run('soundFrame();pause()');assert(run('voices.size===0&&!Object.keys(loops).length'));
run('save.mute=true;toggleMix();resume();soundFrame();beep();fireSound(me,0)');
assert(run('!voices.size&&!Object.keys(loops).length&&output.gain.value===0'));
assert(boot()('save.effects===75'));
console.log('20 PCM masters, 19 loadouts, saved mixer, test sequence, pause, resume and mute passed.');
