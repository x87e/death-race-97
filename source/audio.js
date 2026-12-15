// Death Race 97 | 22.05 kHz mono samples, mixed in stereo at the device rate.
// No simulation random draws or remote audio requests. See audio/CREDITS.md.
// What the hell is going on?! Talk about obfuscated ffs...
const samples=/* AUDIO_BANK */{};
const mixLabels={engines:'Engines',effects:'Effects',ambient:'Ambience',signals:'Alerts'};
for(const [id,value] of Object.entries({engines:82,effects:85,ambient:64,signals:66})){
 if(!Number.isFinite(save[id]))save[id]=value;
 save[id]=clamp(save[id],0,100)
}
let audio,output,engineState;
const channels={},buffers={},loops={},voices=new Set(),soundRand=rng(97017);
let shotIndex=0,lastSound={};
function soundInit(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context||save.mute)return false;
 try{
  if(!audio){
   audio=new Context();
   output=audio.createGain();output.gain.value=.86;
   const limiter=audio.createDynamicsCompressor();
   limiter.threshold.value=-10;limiter.knee.value=9;limiter.ratio.value=6;
   limiter.attack.value=.002;limiter.release.value=.17;
   output.connect(limiter);limiter.connect(audio.destination);
   for(const id in mixLabels){
    const bus=channels[id]=audio.createGain();bus.gain.value=save[id]/100;bus.connect(output)
   }
   for(const name in samples){
    const raw=atob(samples[name]),b=audio.createBuffer(1,raw.length/2,22050),arr=b.getChannelData(0);
    for(let i=0,j=0;i<arr.length;i++,j+=2){
     const pcm=raw.charCodeAt(j)+256*raw.charCodeAt(j+1);
     arr[i]=(pcm>32767?pcm-65536:pcm)/32768
    }
    buffers[name]=b
   }
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  return true
 }catch{
  audio?.close?.().catch(()=>{});audio=null;return false
 }
}
function smooth(param,value,lag=.025){
 param.setTargetAtTime(value,audio.currentTime,lag)
}
function stopMix(){
 if(!audio)return;
 for(const k in loops){
  const l=loops[k];smooth(l.g.gain,0,.009);l.src.stop(audio.currentTime+.06);delete loops[k]
 }
 for(const v of voices){
  v.g.gain.cancelScheduledValues(audio.currentTime);
  smooth(v.g.gain,0,.005);v.src.stop(audio.currentTime+.035)
 }
 voices.clear();lastSound={}
}
function toggleMix(){
 if(save.mute)stopMix();else soundInit();
 if(audio)smooth(output.gain,save.mute?0:.86,.009)
}
function volume(id,slider){
 save[id]=+slider.value;slider.nextElementSibling.textContent=slider.value+'%';
 if(audio)smooth(channels[id].gain,save[id]/100);
 persist()
}
function mixerPanel(){
 return '<div class="preferences mixer" onpointerdown="cancelKey()"><div class="label">Audio mix</div>'+
 Object.entries(mixLabels).map(([k,name])=>`<label><span>${name}</span><input type="range" aria-label="${name} volume" min="0" max="100" value="${save[k]}" oninput="volume('${k}',this)"><output>${save[k]}%</output></label>`).join('')+
 '<button onclick="previewMix(this)">Test mix</button></div>'
}
function previewMix(btn){
 if(save.mute){btn.textContent='Muted';setTimeout(()=>btn.textContent='Test mix',1100);return}
 if(!soundInit()){btn.textContent='Unavailable';return}
 stopMix();
 playClip('wind','ambient',.47,1,0,0,2.9);
 playClip('rev','engines',.39,.95,0,.04);
 playClip('shot0','effects',.47,1,-.34,1.23);
 playClip('shot1','effects',.47,.96,-.31,1.35);
 playClip('blast','effects',.39,1.13,.32,1.61);
 beep(520,.24,900,.075,2.72);
}
function voice(src,bus,vol,pan=0){
 const g=audio.createGain();g.gain.value=vol;src.connect(g);
 const p=audio.createStereoPanner?.();
 if(p){p.pan.value=pan;g.connect(p);p.connect(channels[bus])}else g.connect(channels[bus]);
 return {src,g,p}
}
function oneShot(v,start,duration,fade=0){
 const end=start+duration;voices.add(v);
 if(fade)v.g.gain.setTargetAtTime(0,end-fade,fade/6);
 v.src.onended=()=>voices.delete(v);v.src.start(start);v.src.stop(end)
}
function playClip(name,bus,vol,rate=1,pan=0,delay=0,duration=0){
 if(!audio||save.mute||vol<.001||!buffers[name]||voices.size>=30)return;
 const src=audio.createBufferSource();src.buffer=buffers[name];src.playbackRate.value=rate;
 oneShot(voice(src,bus,vol,pan),audio.currentTime+delay,duration||src.buffer.duration/rate,duration?Math.min(.18,duration*.4):0)
}
function beep(n=150,d=.12,end=40,v=.07,delay=0){
 if(!audio||save.mute||voices.size>=32)return;
 const a=audio.createOscillator(),t=audio.currentTime+delay;
 a.type='triangle';a.frequency.setValueAtTime(n,t);a.frequency.exponentialRampToValueAtTime(end,t+d);
 const b=voice(a,'signals',0);
 b.g.gain.setValueAtTime(0,t);b.g.gain.linearRampToValueAtTime(v*1.7,t+.006);
 b.g.gain.exponentialRampToValueAtTime(.0001,t+d);oneShot(b,t,d)
}
// Pan relative to the current chase direction, including the rear camera.
function balanceAt(o,d){
 const a=Number.isFinite(cam.a)?cam.a:follow;
 return clamp(((o.x-me.x)*cos(a)-(o.z-me.z)*sin(a))/Math.max(4,d),-.94,.94)
}
function soundAt(o,name,vol=1,rate=1,range=72,cool=.055,bus='effects'){
 if(!audio||save.mute||mode!=='race'||!me)return;
 const own=o===me,d=own?0:dist(o,me);
 if(d>=range||(!own&&voices.size>=19))return;
 const key=name+(own?'_player':'_world'),now=audio.currentTime;
 if(now-lastSound[key]<cool)return;
 lastSound[key]=now;
 const gain=own?1:(1-d/range)/(1+d/18);
 playClip(name,bus,vol*gain,rate*(.96+.08*soundRand()),own?0:balanceAt(o,d))
}
function fireSound(o,w){
 if(!audio||save.mute)return;
 if(!w){soundAt(o,'shot'+(shotIndex++%3),o===me?.62:.37,.92,86,.067);return}
 const [name,v,s]=kitSounds[w];
 soundAt(o,name,v,s,84,w===6||w===9?.135:.075)
}
const kitSounds=[null,['shot1',.66,.62],['clunk',.46,.91],['pulse',.36,1.47],
 ['jet',.55,1.86],['jet',.57,1.49],['jet',.12,1.36],['plasma',.35,1.57],
 ['pulse',.42,1.85],['rush',.057,1.63],['pulse',.44,.69],['metal',.63,1.32],
 ['plasma',.39,.69],['jet',.47,.75],['shift',.51,.82],['clunk',.61,.68],
 ['metal',.57,.72],['pulse',.29,1.18],['clunk',.57,1.26]];
function loopSound(id,name,bus,level,rate,pan=0,lag=.054){
 let l=loops[id];
 if(!l){
  if(level<.0005)return;
  const src=audio.createBufferSource();src.buffer=buffers[name];src.loop=true;
  src.playbackRate.value=rate;l=loops[id]=voice(src,bus,0,pan);
  src.start(0,src.buffer.duration*soundRand())
 }
 smooth(l.g.gain,level,lag);smooth(l.src.playbackRate,rate,lag);
 if(l.p)smooth(l.p.pan,pan,.045)
}
function startMotor(){
 engineState={gear:0,throttle:false,shift:-5,rev:-5,ignite:true}
}
function motorTuning(id){
 if(id===WRECKER)return 1.24;
 if(id===BLACK_DEATH)return .91;
 return ({truck:.73,van:.84,coupe:.92,sport:1.07})[drivers[id][2]]||1
}
function soundFrame(){
 if(!audio||save.mute||!engineState||mode!=='race')return;
 const e=engineState,o=me,speed=Math.abs(o.v),alive=!!o.hp&&!wreck,
  gas=alive&&clock>=0&&!o.jam&&(keys.KeyW||keys.ArrowUp||keys.KeyS||keys.ArrowDown),
  load=gas?1:0,ratio=speed/o.speed,tune=motorTuning(o.id);
 if(e.ignite){playClip('ignition','engines',.57,tune);e.ignite=false}
 if(load&&!e.throttle&&speed<7&&clock-e.rev>1.5){playClip('rev','engines',.27,tune);e.rev=clock}
 e.throttle=load;
 // A small overlap between shift points prevents hunting at a steady speed.
 const gears=[0,.27,.49,.7,.9,1.17,1.55];
 if(alive&&clock-e.shift>.25){
  const before=e.gear;
  if(ratio>gears[before+1]&&before<5)e.gear++;
  else if(before&&ratio<gears[before]-.062)e.gear--;
  if(e.gear!==before){
   e.shift=clock;
   if(e.gear>before)playClip('shift','engines',.145,1.25)
  }
 }
 const step=clamp((ratio-gears[e.gear])/(gears[e.gear+1]-gears[e.gear]),0,1),
  rpm=(.81+.15*e.gear+step*(e.gear?.49:.87)+.17*load+(o.boosting?.15:0))*tune,
  power=alive?(clock-e.shift<.105?.52:1)*(o.emp?.46:1):0,
  rolling=alive&&!o.air?Math.min(1,speed/20):0,rough=o.audioDirt||o.wet||o.acid,
  slip=clamp(Math.max(o.slide,Math.abs(o.side)*.14-.36),0,1);
 loopSound('idle','idle','engines',power*(.18+.07*load),rpm);
 loopSound('motor','motor','engines',power*(.058+.092*load+.03*ratio),rpm*1.13);
 loopSound('traction', 'skid','effects',rolling*slip*(rough?.065:.285),.78+Math.min(.5,speed/76));
 loopSound('boost','jet','engines',o.boosting&&alive?.39:0,1.16+ratio*.27);
 loopSound('road','rush','ambient',rolling*(rough?.205:.058),rough?.63:.97+ratio*.23);
 const dust=storm?.density||0;
 loopSound('weather','wind','ambient',[.245,.23,.155,.075,.21][save.map]+dust*.85,[.94,1.2,.67,.59,.81][save.map]+dust*.53,0,.29);
 loopSound('district','turbine','ambient',[.025,.015,.065,.098,.068][save.map],[.79,.55,1.18,.64,.93][save.map],0,.22);
 // Only the nearest engine on either side gets a voice, even on a full grid.
 let left,right,ld=46,rd=46;
 for(const c of cars){
  if(c===o||!c.hp)continue;
  const d=dist(c,o);if(d>=46)continue;
  if(balanceAt(c,d)<0){if(d<ld){ld=d;left=c}}else if(d<rd){rd=d;right=c}
 }
 nearby('left',left,ld);nearby('right',right,rd);
 const d=dist(hauler,o);
 loopSound('rig','idle','engines',.27*Math.max(0,1-d/51)**2,.68,balanceAt(hauler,d))
}
function nearby(id,c,d){
 loopSound(id,'idle','engines',c ? .173*(1-d/46)**2:0,c?motorTuning(c.id)*(1+Math.abs(c.v)*.03):1,c?balanceAt(c,d):0,.09)
}
