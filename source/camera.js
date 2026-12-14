function resize(){
 let scale=Math.min(tier>=2?Math.min(window.devicePixelRatio||1,2):1,[700,1366,2048,3840][tier]*quality/Math.max(innerWidth,innerHeight));
 W=canvas.width=Math.round(innerWidth*scale);H=canvas.height=Math.round(innerHeight*scale);sky=null;$('hd').width=W;$('hd').height=H
}
window.onresize=resize;resize();
function noise(){let a=document.createElement('canvas');a.width=a.height=180;let c=a.getContext('2d'),d=c.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}c.putImageData(d,0,0);$('grain').style.backgroundImage='url('+a.toDataURL()+')'}
noise();
