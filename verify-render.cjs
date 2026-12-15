class Path2D {constructor(s){if(!s||!s.startsWith('M'))throw Error('empty icon')}}
const fs=require('fs'),noop=()=>{},context=new Proxy({createImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop}),nodes={},element=()=>({style:{},addEventListener:noop,getContext:k=>k==='webgl'?gl:context,toDataURL:noop,append:noop,children:Array.from({length:7},()=>({}))}),document={getElementById:k=>nodes[k]??=element(),createElement:element},window={devicePixelRatio:1},innerWidth=1152,innerHeight=innerWidth*9/16,localStorage={getItem:()=>JSON.stringify({owned:[0,1,2,7,11],driver:7,cash:656,mods:[0,0,0,0,0,0,0,0,0]}),setItem:noop},requestAnimationFrame=noop;
// Exercise the rendering paths and validate mesh data. No GPU context required.
const gl=new Proxy({
 FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>1,
 createShader:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
 createBuffer:()=>({}),createTexture:()=>({}),
 bufferData:(_,data)=>{
   if(data.length%30!==0||!data.every(Number.isFinite))throw Error('Invalid triangle batch');
 }
},{get:(o,k)=>k in o?o[k]:noop});
eval(fs.readFileSync("index.html","utf8").split("<script>")[1].split("</script>")[0]+`

// Old save owned [0,1,2,7,11]; it gains the starters it lacked (14, Siren 15 and Kilo 4) = 8 riders.
if(save.cash!==656||save.owned.length!==8||!save.owned.includes(14)||!save.owned.includes(KILO)||chosen!==7)throw Error('migration');
for(let [k,m] of [[0,0],[1,1],[2,2],[3,3],[2,4],[0,4],[0,3]]){
 selectDetail(k);save.map=m;menu();start();
 if(!roaming&&dogs.length!==8)throw Error('population');
 clock=1;time=3;
 for(let w=0;w<armory.length;w++){
  me.cool=0;equip(me,w,true);shoot(me);tick(1/60);renderRace();
  if(k&&gpuFailed)throw Error('GPU tier failed');
 }
 for(let j=0;j<3;j++){
  me.shield=0;hurt(me,10000,null);
  for(let n=0;n<280&&wreck;n++){tick(1/60);if(n%57===0&&wreck)renderRace()}
  if(wreck||gpuFailed)throw Error('escape sequence');
 }
 if(!ui.innerHTML.includes('Game over'))throw Error('no result');
 console.log('HUD, all pickups, 3 wrecks',levels[k],mode);
}
`)

