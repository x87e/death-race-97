// No dependencies. Preserve classic script order for double-click offline play.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'source',name),'utf8').trimEnd().replaceAll('\r\n','\n');
const scripts=[
  "game.js",
  "audio.js",
  "difficulty.js",
  "encounters.js",
  "models.js",
  "scenery.js",
  "shaders.js",
  "specials.js",
  "riders.js",
  "builder.js",
  "renderer.js",
  "world.js",
  "handling.js",
  "camera.js",
  "circuits.js",
  "software.js",
  "equipment.js",
  "devices.js",
  "effects.js",
  "race.js",
  "crowds.js",
  "brains.js",
  "simulation.js",
  "hud.js",
  "menus.js",
  "offline.js",
  "controls.js"
];
const handbook=fs.readFileSync(path.join(__dirname,'dox.html'),'utf8');
// Keep the editable PCM masters in the source package. Only the sample data
// is needed at runtime, with no fetch, decoder or file:// origin restrictions.
const folder=path.join(__dirname,'audio','sfx'),bank={};
for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.wav')).sort()){
 const b=fs.readFileSync(path.join(folder,file));
 if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,16)!=='WAVEfmt '||
    b.readUInt32LE(16)!==16||b.readUInt16LE(20)!==1||b.readUInt16LE(22)!==1||
    b.readUInt32LE(24)!==22050||b.readUInt16LE(34)!==16||b.toString('ascii',36,40)!=='data'||
    b.readUInt32LE(40)!==b.length-44)throw Error(file+' must be a plain mono PCM16 22050 Hz WAV');
 bank[path.basename(file,'.wav')]=b.subarray(44).toString('base64')
}
const js=scripts.map(read).join('\n\n').replace('/* AUDIO_BANK */{}',()=>JSON.stringify(bank))
 .replace('/* EMBED_HANDBOOK */',()=>JSON.stringify(handbook).replaceAll('<','\\u003c'));
new (require('node:vm').Script)(js,{filename:'game.js'});
const html=read('shell.html').replace('/* GAME_CSS */',()=>read('game.css')).replace('/* GAME_JS */',()=>js);
fs.writeFileSync(path.join(__dirname,'index.html'),html+'\n');
require('./icons.cjs');
const version=require('node:crypto').createHash('sha256').update(html).update(read('worker.js'));
for(const file of ['manifest.webmanifest','icon-192.png','icon-512.png'])version.update(fs.readFileSync(path.join(__dirname,file)));
fs.writeFileSync(path.join(__dirname,'sw.js'),read('worker.js').replace('BUILD_ID',version.digest('hex').slice(0,16))+'\n');
console.log('Built standalone game and offline PWA');
