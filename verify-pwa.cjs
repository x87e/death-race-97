const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const manifest=JSON.parse(read("manifest.webmanifest"));
assert.equal(manifest.start_url,'./index.html');
for(const icon of manifest.icons){
 let b=fs.readFileSync(icon.src);assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');
 assert.equal(b.readUInt32BE(16)+'x'+b.readUInt32BE(20),icon.sizes)
}
const scope='https://example.org/race/',events={},files=new Map(),deleted=[];
const caches={keys:async()=>['other-app','dr97:'+scope+':old'],delete:async k=>deleted.push(k),open:async()=>({
 addAll:async list=>list.forEach(r=>files.set(r.url,read(r.url.slice(scope.length)))),
 match:async url=>files.get(url)
})};
const self={registration:{scope},clients:{claim:async()=>{}},addEventListener:(name,fn)=>events[name]=fn};
vm.runInNewContext(read('sw.js'),{self,URL,Request,caches,fetch:()=>{throw Error('network attempted')}});
async function verify(){
 for(const key of ['install','activate']){
  let promise;events[key]({waitUntil:p=>promise=p});await promise
 }
 assert.equal(files.size,5);assert.deepEqual(deleted,['dr97:'+scope+':old']);
 for(const file of ['','dox.html','index.html?play=1','manifest.webmanifest']){
  let promise;events.fetch({request:new Request(scope+file),respondWith:p=>promise=p});
  assert.equal(await promise,read(file.split('?')[0]||'index.html'))
 }
 const dox=read('dox.html'),game=read('index.html');
 for(const text of ['hello@bozki.co','https://github.com/x87e/death-race-97','agpl-3.0.html','Install PWA'])assert.ok(dox.includes(text));
 let standalone;
 const local={location:{protocol:'file:',assign:page=>standalone=page},URL:{createObjectURL:b=>b},Blob};
 vm.runInNewContext(game.slice(game.indexOf('function openDox('),game.indexOf('if(typeof navigator')),local);
 local.openDox({preventDefault(){}});
 assert.equal(await standalone.text(),dox);
 const nodes={},window={isSecureContext:true,addEventListener:(n,f)=>events[n]=f};
 const document={getElementById:id=>nodes[id]??={style:{}}};
 const code=dox.split('<script>')[1].split('</script>')[0];
 vm.runInNewContext(code,{document,window,navigator:{},location:{protocol:'https:'},matchMedia:()=>({matches:false})});
 let requested=false;
 events.beforeinstallprompt({preventDefault(){},prompt:async()=>requested=true,userChoice:Promise.resolve({outcome:'accepted'})});
 await nodes.installButton.onclick();assert.ok(requested&&nodes.installButton.disabled);
 console.log('PWA icons, subdirectory caching, offline routes, standalone handbook and simulated install prompt passed.')
}
verify().catch(e=>{console.error(e);process.exitCode=1})
