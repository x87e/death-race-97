// A standalone copy carries the handbook so the link also works over file://.
function openDox(e){
 if(location.protocol!=='file:')return;
 e.preventDefault();
 const page=new Blob([/* EMBED_HANDBOOK */],{type:'text/html;charset=utf-8'});
 location.assign(URL.createObjectURL(page))
}
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&window.isSecureContext&&/^https?:$/.test(location.protocol))
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
