function makeEngine(surface){
 const gl=surface.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,depth:true});
 if(!gl||!gl.createShader)throw Error('WebGL unavailable');
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();gpuFailed=true;sky=null;$('warning').hidden=false});
 surface.addEventListener('webglcontextrestored',()=>{engine=null;gpuFailed=false;$('warning').hidden=true;resize()});
 const vs=vertexShader,fs=fragmentShader;
 let prog=gl.createProgram();
 for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
 let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 let loc={},attrs=['pos','nor','col','mat'].map(k=>gl.getAttribLocation(prog,k));
 function u(k,...v){let l=loc[k]??(loc[k]=gl.getUniformLocation(prog,k));if(v.length===4)gl.uniform4f(l,...v);else gl.uniform1f(l,v[0])}
 function tex(size,data,filter){
 let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);return t
 }
 let random=rng(987),grain=tex(256,Uint8Array.from({length:262144},()=>random()*256),gl.LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.uniform1i(gl.getUniformLocation(prog,'grain'),0);gl.uniform1i(gl.getUniformLocation(prog,'depthMap'),1);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,grain);
 let fb=gl.createFramebuffer(),rb=gl.createRenderbuffer(),depth,size=0;
 function shadowTarget(s){
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindTexture(gl.TEXTURE_2D,grain);
 if(size===s)return;
 if(depth)gl.deleteTexture(depth);
 depth=tex(s,null,gl.NEAREST);size=s;
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,depth,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,s,s);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 gl.bindTexture(gl.TEXTURE_2D,grain);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer unavailable')
 }
 
 // Render wet surfaces from a reflected camera. Copying the resolved colour
 // buffers keeps multisampling on the main scene in WebGL 1.
 let capture=null,reflection=null;
 function captureScene(unit,tex,w,h){
 gl.activeTexture(unit);
 if(!tex){
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 }else gl.bindTexture(gl.TEXTURE_2D,tex);
 if(tex.cw===w&&tex.ch===h)gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
 else{gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,w,h,0);tex.cw=w;tex.ch=h}
 gl.activeTexture(gl.TEXTURE1);return tex
 }
 gl.uniform1i(gl.getUniformLocation(prog,'scene'),2);gl.uniform1i(gl.getUniformLocation(prog,'mirror'),3);
 for(let unit of [gl.TEXTURE2,gl.TEXTURE3]){gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,grain)}
 gl.activeTexture(gl.TEXTURE1);

 let data=[],basis=null,meshCache=new Map(),batches=[],sceneKey='',dyn;
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>mul(a,1/(Math.hypot(...a)||1));
 const colorCache={};
 function color(k){if(colorCache[k])return colorCache[k];let v=parseInt(k.slice(1),16);return colorCache[k]=[(v>>16)/255,((v>>8)&255)/255,(v&255)/255]}
 function transform(p){if(!basis)return p;let [x,y,z]=p,{c,s,o}=basis;return [o.x+x*c+z*s,y+(o.y||0),o.z-x*s+z*c]}
 function place(o){basis=o?{o,c:cos(o.a||0),s:sin(o.a||0)}:null}
 function face(a,b,c,d,col,m=7){
 a=transform(a);b=transform(b);c=transform(c);if(d)d=transform(d);
 let N=unit(cross(sub(b,a),sub(c,a))),rgb=color(col);
 const target=tiles?sector(a):data;
 function push(p){target.push(p[0],p[1],p[2],N[0],N[1],N[2],rgb[0],rgb[1],rgb[2],m)}
 push(a);push(b);push(c);if(d){push(a);push(c);push(d)}
 }
 function join(a,b,col,m){for(let i=0;i<a.length;i++){let j=(i+1)%a.length;face(a[i],a[j],b[j],b[i],col,m)}}
 function cap(a,col,m){for(let i=2;i<a.length;i++)face(a[0],a[i-1],a[i],null,col,m)}
 function box(x,y,z,w,h,l,col,m=7){
 let layer=t=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+a*w*.5,y+h*t,z+b*l*.5]),a=layer(-.5),b=layer(.5);
 join(a,b,col,m);cap(a,col,m);cap(b,col,m)
 }
 function pipe(a,b,r,col,m=4,count=8,r2=r){
 let d=unit(sub(b,a)),x=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),y=cross(d,x);
 function ring(o,rad){return Array.from({length:count},(_,i)=>{let t=i*TAU/count;return add(o,add(mul(x,rad*cos(t)),mul(y,rad*sin(t))))})}
 let l=ring(a,r),h=ring(b,r2);join(l,h,col,m);cap(l,col,m);cap(h,col,m)
 }
 function upload(old){
 let buf=old?.buf||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),old?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
 let mesh={buf,count:data.length/10};data=[];return mesh
 }
 function reset(){for(let b of meshCache.values())gl.deleteBuffer(b.buf);meshCache.clear();districtTiles=[];tiles=null;sceneKey=''}
 function cache(key,fn){if(!meshCache.has(key)){place(null);fn();meshCache.set(key,upload())}return meshCache.get(key)}
 function submit(mesh,o={},cast=true){batches.push({mesh,o,cast})}
 // Combine scenery by neighbourhood once per map. The same buffers serve
 // the main camera, shadow map and half-resolution reflection pass.
 let tiles=null,districtTiles=[];
 function sector(a){
  const i=Math.floor(a[0]/160),j=Math.floor(a[2]/160),id=i*4096+j;
  let tile=tiles.get(id);
  if(!tile){tile={x:i*160+80,z:j*160+80,values:[]};tiles.set(id,tile)}
  return tile.values
 }
 function drawDistrict(){
  if(!districtTiles.length){
   tiles=new Map();place(null);
   district();salvage();infrastructure();dressing();roadFeatures();zones.forEach(landmark);
   for(let [id,tile] of tiles){
    data=tile.values;let mesh=upload();
    meshCache.set('tile'+id,mesh);districtTiles.push({x:tile.x,z:tile.z,mesh});
    tile.values=null
   }
   tiles=null;place(null)
  }
  for(let tile of districtTiles){
   let range=dist(tile,cam);
   if(range>[0,388,498,622][tier])continue;
   let depth=(tile.x-cam.x)*sin(cam.a)+(tile.z-cam.z)*cos(cam.a);
   if(depth < -192)continue;
   batches.push({mesh:tile.mesh,o:{},cast:range<226,mirror:range<305})
  }
 }
 function drawBatch({mesh,o}){
 let a=o.a||0;
 const nil=[0,0,0,0];
 u('loss',o.loss||0);u('flip',o.flip||0);
 u('body',o.tilt||o.heave||0,o.pitch||0,o.roll||0,o.id!=null?1:o.part!=null?-2:o.tilt?-1:0);
 u('travel',...(o.travel||nil));u('dent',...(o.dents||nil));u('redInk',...(save.clean?nil:o.stains||nil));
 u('wheels',cos(o.spin||0),sin(o.spin||0),o.id===WRECKER?-wheelSize(o.id):wheelSize(o.id),(o.steer||0)*.29);
 u('pose',o.x||0,o.z||0,cos(a),sin(a));u('focus',origin.x,0,origin.z,o.y||0);
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);
 attrs.forEach((l,i)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,i===3?1:3,gl.FLOAT,false,40,i*12)});
 gl.drawArrays(gl.TRIANGLES,0,mesh.count)
 }

 const steel='#77756c',iron='#373735',black='#151718',tire='#242423',rust='#87452a',amber='#ff9a30',white='#fff1bf',lamp='#ff2010';
 function carMesh(o,rich,far){
 if(isSpecial(o.id))return specialBody(o,face,box,pipe,panelAt,rich);
 let style=drivers[o.id][2],truck=style==='truck',sport=style==='sport',van=style==='van',dead=o.hp<=0,paint=dead?'#382c24':o.color;
 const dogStar=o.id===4;
 // Garage riders' own front, bonnet and roof gear (riders.js), or the player's custom build
 // (builder.js); undefined for every other car. fits(slot): is that stock part replaced?
 const look=o.build?buildLook(o.build):REGULAR_LOOKS[o.id],fits=slot=>lookFits(look,slot);
 const alloy=look?.alloy,rimStyle=look?.custom&&look.wheels!=='stock'?look.wheels:null;
 let R=truck?.58:.465,Y=truck?.21:0,T=dogStar?1.62:van?2.12:truck?1.94:sport?1.28:1.53,back=dogStar?-1.08:van?-2.08:truck?-.76:sport?-1.88:-1.59;
 let length=sport?2.56:2.4,axle=1.55,top=1.09+Y;
 // Siren's Shark Bait buggy (riders.js) is built from the same helpers as
 // every regular car: bevelled lofts, breakaway stages and the shared wheels.
 if(o.id===SIREN)return sharkBaitMesh({face,box,pipe,join,cap,loft,panelAt,wheelAndArch,rich,far,dead,paint,o,
  colours:{steel,iron,black,tire,rust,amber,white,lamp}});
 // Dog Star was built from a salvage tug. Keep the twin turbine housings
 // and swept stabilisers legible at all distances and under a respray.
 if(dogStar){
  const trim=dead?iron:'#e1c899',light=dead?black:'#ff922e';
  for(let s of [-1,1]){
   let x=s*.67;
   const tube=(a,b,r,c,m=4,r2=r)=>pipe([x,1.29,a],[x,1.29,b],r,c,m,far?7:rich?20:12,r2);
   tube(-2.44,-1.12,.368,iron,4,.32);
   tube(-1.12,-.73,.32,paint,3,.13);
   tube(-2.44,-2.69,.34,steel,4,.303);
   tube(-2.69,-2.72,.259,light,dead?6:8);
   tube(-2.72,-2.735,.196,black,6);
   if(!far){
    tube(-2.735,-2.78,.089,steel,4,.04);
    for(let i=0;i<5;i++)tube(-2.36+i*.21,-2.31+i*.21,.373-i*.007,i===2?trim:steel);
    for(let i=0;i<3;i++)box(s*.97,1.31,-2.22+i*.32,.13,.065,.16,light,dead?6:8);
    pipe([s*.43,1.45,-2.23],[s*.16,1.3,-1.12],.047,trim,4,7);
   }
   panelAt(4,()=>{
    const a=[s*.97,1,-2.34],b=[s*1.24,2.19,-2.62],c=[s*1.24,2.12,-2.16],d=[s*.94,1.02,-.68];
    face(a,b,c,d,paint,3);
    pipe(b,c,.05,light,dead?6:8,6);
    if(!far){
     pipe(a,b,.048,iron,4,6);pipe(c,d,.039,trim,4,6);
     for(let side of [-1,1]){
      const stripe=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t)+(i===0?side*.014:0));
      face(stripe(b,a,.2),stripe(c,d,.2),stripe(c,d,.31),stripe(b,a,.31),trim,3)
     }
    }
   })
  }
 }
 if(far){
 // Preserve the vehicle outline and running lights at distance.
 let ring=(w,y,z,l)=>[[-w,y,z],[-w,y,l],[w,y,l],[w,y,z]];
 let a=ring(1.08,.29+Y,-length,length),b=ring(1.14,.83+Y,-length,length),c=ring(1.02,top,.14-length,length-.26);
 join(a,b,paint,3);join(b,c,paint,3);cap(c,paint,3);
 let d=ring(.96,top,back,1.08),e=ring(.82,T,back+(van?.07:.43),.49);
 join(d,e,black,5);cap(e,paint,3);
 for(let s of [-1,1]){
 for(let v of [-1,1]){
 pipe([s*.86,R,v*1.55],[s*1.245,R,v*1.55],R,black,6,9);
 box(s*.77,.72+Y,v*length,.54,.145,.09,dead?iron:v>0?white:lamp,dead?6:8)
 }
 if(s===1&&sport&&!dogStar)box(0,1.29,-2.04,2.36,.08,.48,iron,4)
 }
 if(look)regularLook(look,{box,pipe,face,panel:(k,fn)=>fn(),d:lookDims(),dead,paint,full:false,far:true});
 if(look?.custom)buildExtras(look,{box,pipe,face,panel:(k,fn)=>fn(),d:lookDims(),dead,paint,full:false,far:true,id:o.id});
 return
 }
 function panelAt(k,fn){
 let start=data.length;fn();
 for(let j=start+9;j<data.length;j+=10)data[j]+=32*k
 }
 // One road wheel and its riveted arch: s is the side (-1 left, +1 right),
 // a is the end (-1 rear, +1 front). Shared by every regular car and Shark Bait.
 // This body's dimensions for regularLook() (riders.js). Roof edges use the
 // same formulas as rb / rf below (computed here so the far outline can use them).
 function lookDims(){
  const roofBack=back+(dogStar?.43:van?.09:truck?.17:.68),roofFront=dogStar?.19:sport?-.14:.24;
  const dims={L:length,Y,top,T,rf:roofFront,rb:roofBack,cab:sport?1.02:.88,back,truck,van,sport};
  return o.build?buildDims(o.id,dims):dims
 }
 function wheelAndArch(s,a){
 let z=a*axle,x=s*1.009;
 pipe([0,R,z],[x,R,z],.117,iron);
 // Separate concentric rings and shoulders give each tyre a rounded sidewall.
 let wheelStart=data.length;let rings=[[.74,.83],[.79,.97],[.86,1],[1.17,1],[1.24,.94],[1.257,.78],[1.246,.675],[1.27,.645],[1.274,.575],[1.225,.52]];
 let prevRing,count=rich?32:12;
 for(let [i,[xx,rr]] of rings.entries()){
 let curr=Array.from({length:count},(_,j)=>[s*xx,R+R*rr*sin(j*TAU/count),z+R*rr*cos(j*TAU/count)]);
 if(prevRing)join(prevRing,curr,i>=7?alloy||steel:tire,i>=7?4:6);prevRing=curr
 }
 cap(prevRing,black,6);
 pipe([s*1.2,R,z],[s*1.31,R,z],R*.215,alloy||steel,4,10);
 pipe([s*1.31,R,z],[s*1.324,R,z],R*.136,iron,4,8);
 if(rimStyle)buildRim(rimStyle,alloy,pipe,face,s,s*1.24,R,z,rich);
 if(rich)for(let j=0;j<27;j++){
 let a=j*TAU/27;
 let v=(x,u,r)=>[s*x,R+r*sin(u),z+r*cos(u)];
 face(v(.87,a,R+.006),v(1.18,a+.045,R+.006),v(1.18,a+.109,R+.006),v(.87,a+.063,R+.006),black,6)
 }
 if(rich&&!rimStyle)for(let j=0;j<10;j++){
 let u=j*TAU/10,y=sin(u)*R,w=cos(u)*R;
 pipe([s*1.24,R+y*.135,z+w*.135],[s*1.25,R+y*.56,z+w*.56],.036,j%2?iron:alloy||steel,4,5,.053);
 pipe([s*1.264,R+y*.61,z+w*.61],[s*1.287,R+y*.61,z+w*.61],.014,black,6,5)
 }
 for(let i=wheelStart+9;i<data.length;i+=10)data[i]+=10;
 let r=R+.084,steps=rich?14:7;
 for(let j=0;j<steps;j++){
 let u=-.17+j*(PI+.34)/steps,v=u+(PI+.34)/steps;
 let point=(x,t,d)=>[s*x,R+sin(t)*d,z+cos(t)*d];
 face(point(.94,u,r),point(.94,v,r),point(1.28,v,r),point(1.28,u,r),paint,3);
 face(point(1.28,u,r),point(1.28,v,r),point(1.28,v,r-.055),point(1.28,u,r-.055),iron,4);
 if(rich&&j%2)pipe(point(1.28,u,r-.026),point(1.295,u,r-.026),.017,steel,4,6)
 }
 }
 // Each door carries a removable steel skin, with recessed latches, corner
 // bolts and overlapping sill protection. Components break away in sequence.
 for(let s of [-1,1])panelAt(s<0?1:2,()=>{
 let x=s*1.105;
 box(x,.78+Y,.025,.045,.448,1.49,paint,3);
 box(x+s*.041,.59+Y,.04,.052,.093,1.6,iron,4);
 box(x+s*.037,.939+Y,-.478,.062,.044,.226,steel,4);
 if(rich){
 for(let z of [-.64,-.28,.25,.64])for(let y of [.65,.905])pipe([x,y+Y,z],[x+s*.046,y+Y,z],.023,steel,4,6);
 for(let j=0;j<3;j++)box(x+s*.035,.803+Y,.23+j*.128,.039,.199,.052,black,6)
 }
 });
 panelAt(3,()=>{
 for(let s of [-1,1]){
 box(.61*s,top+.026,1.55,.368,.05,.85,paint,3);
 for(let j=0;j<5;j++)box(.615*s,top+.059,1.24+j*.128,.249,.036,.074,iron,4);
 }
 });
 panelAt(5,()=>{
 for(let s of [-1,1]){
 box(s*.883,.474+Y,-length-.172,.44,.115,.116,steel,4);
 pipe([s*.49,.29+Y,-length-.17],[s*.98,.48+Y,-length-.17],.045,iron,4);
 }
 box(0,.355+Y,-length-.139,1.63,.106,.112,iron,4);
 });
 // Profile lofts define the belt line, shoulder creases and sloped glass.

 function loft(sections,col,m){
 // Interpolated pressed-metal cross sections with bevels and curved shoulders.
 let rings=[];
 for(let j=0;j<sections.length-1;j++){
 let A=sections[Math.max(0,j-1)],B=sections[j],C=sections[j+1],D=sections[Math.min(j+2,sections.length-1)];
 let count=rich?5:2;
 for(let i=0;i<count+(j===sections.length-2?1:0);i++){
 let t=i/count,[z,w,b,H,k]=B.map((v,q)=>q===0?mix(v,C[q],t):v+.5*t*((C[q]-A[q])+t*(2*A[q]-5*v+4*C[q]-D[q]+t*(3*v-A[q]-3*C[q]+D[q]))));
 let thickness=H-b,edge=Math.min(thickness*.26,.082);
 let half=[[0,H+.017],[w*.47,H+.012],[w-k,H],[w-k*.39,H-edge*.23],[w-.023,H-edge*.61],[w,H-edge],[w-.017,b+thickness*.49],[w-.051,b+edge],[w-.094,b+edge*.21],[w*.78,b]];
 rings.push([...half,...half.slice(1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]))
 }}
 cap(rings[0],col,m);cap(rings.at(-1),col,m);
 let count=rings[0].length;
 let ns=rings.map((r,j)=>r.map((p,i)=>unit(cross(sub(r[(i+1)%count],r[(i+count-1)%count]),sub(rings[Math.min(rings.length-1,j+1)][i],rings[Math.max(0,j-1)][i])))));
 let rgb=color(col);
 function vertex(j,i){data.push(...rings[j][i],...ns[j][i],...rgb,m)}
 for(let j=1;j<rings.length;j++)for(let i=0;i<count;i++){
 let k=(i+1)%count;vertex(j-1,i);vertex(j-1,k);vertex(j,k);vertex(j-1,i);vertex(j,k);vertex(j,i)
 }
 }
 if(dogStar){
  loft([[-length,1.02,.43,.97,.12],[-1.85,1.15,.33,1.21,.12],[-.68,1.04,.34,1.11,.1],[.86,1.02,.35,1.07,.09],[1.61,1.14,.36,1.09,.13],[length,.92,.48,.94,.08]],paint,3);
  panelAt(3,()=>{
   loft([[.9,.19,1.01,1.18,.05],[1.55,.31,.99,1.22,.07],[2.31,.18,.92,1.01,.05]],iron,4);
   for(let i=0;i<5;i++)box(0,1.23-i*.014,1.54+i*.084,.47,.039,.04,steel,4)
  })
 }else loft([[-length,.95,.42+Y,top-.13,.14],[-2.08,1.057,.34+Y,top,.12],[-.7,1.04,.34+Y,top,.1],[.87,1.02,.36+Y,top-.03,.08],[1.82,1.07,.39+Y,top-.08,.13],[length,.96,.48+Y,top-(sport?.3:.17),.1]],paint,3);
 box(0,.41+Y,0,1.9,.19,4.18,black,6);
 let rb=back+(dogStar?.43:van?.09:truck?.17:.68),rf=dogStar?.19:sport?-.14:.24,front=sport?1.02:.88;
 loft([[back,.91,top-.09,top+.05,.1],[rb,.797,top-.09,T,.15],[rf,.793,top-.09,T,.148],[front,.942,top-.105,top+.013,.07]],'#244051',5);
 loft([[rb-.075,.783,T-.065,T+.008,.13],[(rf+rb)*.5,.826,T-.067,T+.075,.13],[rf+.08,.8,T-.06,T+.014,.14]],paint,3);
 for(let s of [-1,1]){
 pipe([s*.922,top,front],[s*.77,T,rf],.045,paint,3);
 pipe([s*.91,top,back],[s*.77,T,rb],.07,paint,3);
 pipe([s*.836,top-.022,-.42],[s*.83,T,-.42],.048,iron);
 pipe([s*.956,top-.01,back],[s*.965,top-.01,front],.032,steel);
 pipe([s*.96,top,.56],[s*1.19,top+.13,.49],.029,black);
 pipe([s*1.19,top+.13,.49],[s*1.19,top+.13,.38],.105,iron,4,8,.084);
 pipe([s*1.062,.414+Y,-.88],[s*1.062,.414+Y,.86],.066,steel);
 face([s*1.069,.55+Y,-.82],[s*1.054,top-.14,-.72],[s*1.052,top-.12,.64],[s*1.066,.58+Y,.84],s>0?paint:'#654734',3);
 if(rich){
 // Painted stencil numerals riveted into the door.
 if(o.build?.text?.trim())panelAt(s<0?1:2,()=>buildSideText(o.build.text,(x,y,z,w,h,l,c,m)=>{if(Math.sign(x)===s)box(x,y,z,w,h,l,c,m)},1.134+buildTextLift(o.build),.786+Y,-.2,1.45,buildTextColour(o.build.trim==='armour'?'#77756c':paint)));
 else panelAt(s<0?1:2,()=>{
 let digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
 for(let j=0;j<2;j++){
 let code=digits[+(String([97,23,61,13,84,52,77,40,18,26,66,38,46,73,86,31][o.id]||97)[j])];
 for(let i=0;i<15;i++)if(code[i]==='1')box(s*1.134,.902+Y-Math.floor(i/3)*.058,-.217+s*(j*.243+i%3*.061-.181),.008,.058,.061,'#d8c6a1',3)
 }
 });
 for(let j=0;j<8;j++)pipe([s*1.05,top-.18,-.66+j*.17],[s*1.078,top-.18,-.66+j*.17],.019,steel,4,6);
 for(let j=0;j<4;j++)pipe([s*1.09,.54+Y,.28+j*.115],[s*1.09,.78+Y,.39+j*.115],.029,iron);

 }
 for(let a of [-1,1])wheelAndArch(s,a);
 for(let a of [-1,1]){
 let z=a*length;
 pipe([s*.85,.48+Y,z],[s*1.1,.57+Y,z-a*.24],.078,steel);
 pipe([s*.45,.33+Y,z+a*.09],[s*.46,.94+Y,z+a*.02],.052,iron);
 }
 if(truck||van){
 if(look?.exhaust!=='chimney'&&!look?.stackGone){
 pipe([s*.94,1,-.925],[s*.94,T+.32,-.925],.092,steel,4,12);
 pipe([s*.94,T+.32,-.925],[s*.94,T+.44,-1.06],.095,black);
 }
 }else{
 for(let j=0;j<3;j++)pipe([s*(.74-j*.113),top-.114,1.22],[s*(.74-j*.113),top-.134,1.7],.035,iron)
 }
 }
 for(let j=0;j<(sport?0:4);j++){
 let t=.1+j*.21,y=mix(top+.02,T,t),z=mix(back,rb,t)-.052,w=mix(.93,.79,t);
 box(0,y,z,w*2,.038,.115,iron,4)
 }
 
 // Wraparound tail fascia, inset lamps, cooling slots and diffuser.
 // Starter-specific fabrication. A slatted rescue cage or twin racing fins.
 if(o.id===14){
 for(let s of [-1,1]){
 for(let j=0;j<6;j++)box(s*.997,1.19+j*.124,-.66,.079,.05,2.37,iron,4);
 pipe([s*1.1,1.13,-1.99],[s*.96,2.25,-1.83],.058,steel,4);
 pipe([s*.96,2.25,-1.83],[s*.96,2.25,.35],.061,iron,4);
 box(s*.742,2.215,-1.66,.39,.104,.184,dead?black:'#ff8d32',dead?6:8)
 }
 for(let k=0;k<6;k++)box(0,1.2+k*.142,-2.126,1.79,.082,.072,steel,4);
 for(let s of [-1,1]){
 pipe([s*.73,1.09,-2.185],[s*.73,2.11,-2.185],.042,iron,4,6);
 for(let j=0;j<7;j++)pipe([s*.126+j*s*.118,1.022,-2.386],[s*.217+j*s*.118,1.166,-2.317],.053,j%2?black:'#cf9f52',6,5)
 }
 panelAt(4,()=>{
 pipe([.248,1.586,-2.113],[.248,1.586,-2.333],.405,black,6,32);
 pipe([.248,1.586,-2.33],[.248,1.586,-2.385],.252,iron,4,18);
 for(let i=0;i<24;i++){
 let a=i*TAU/24,x=.248+.404*sin(a),y=1.586+.404*cos(a);
 pipe([x,y,-2.124],[x,y,-2.328],.041,tire,6,5)
 }
 for(let i=0;i<8;i++){
 let a=i*TAU/8;
 pipe([.248,1.586,-2.39],[.248+.206*sin(a),1.586+.206*cos(a),-2.39],.031,steel,4,6)
 }
 pipe([.248,1.586,-2.39],[.248,1.586,-2.412],.093,black,6,10)
 });
 for(let j=0;j<4;j++)box(0,2.193,-1.77+j*.51,2,.054,.11,iron,4)
 }
 if(o.id===15)panelAt(4,()=>{
 for(let s of [-1,1]){
 for(let x of [.95,.995])face([s*x,.97,-2.45],[s*x,1.61,-2.58],[s*x,1.25,-1.71],[s*x,1.046,-1.09],paint,3);
 pipe([s*.977,1.6,-2.57],[s*.977,1.27,-1.71],.034,'#ffd692',8,6);
 box(s*.64,1.092,-2.038,.183,.062,.527,'#cb9e68',3)
 }
 });
 let rear=-length,lightColor=dead?black:lamp;
 let ring=(s,x,y,rd,t,z)=>[s*(x+rd*cos(t)),Y+y+rd*sin(t),rear+z];
 box(0,Y+.769,rear-.029,1.93,.314,.076,'#101116',6);
 for(let s of [-1,1]){
 let lip=(x,y,d)=>[s*x,Y+y,rear+d];
 face(lip(0,.948,-.046),lip(.95,.965,-.028),lip(1.022,1.041,.197),lip(0,1.045,.123),paint,3);
 face(lip(0,1.045,.123),lip(1.022,1.041,.197),lip(1.044,1.098,.464),lip(0,1.109,.56),paint,3);
 face(lip(0,.948,-.046),lip(.95,.965,-.028),lip(.96,.911,-.071),lip(0,.898,-.081),iron,4);
 face(lip(.96,.91,-.061),lip(1.123,.99,.18),lip(1.146,.538,.21),lip(.96,.574,-.07),paint,3);
 face(lip(.11,.58,-.112),lip(.984,.59,-.124),lip(1.113,.398,.105),lip(.33,.343,-.097),iron,4);
 face(lip(.3,.45,-.11),lip(.75,.57,-.15),lip(1.22,.38,.11),lip(.94,.239,-.167),black,6);
 if(sport){
 if(dogStar){
  for(let j=0;j<3;j++)box(s*(.36+j*.24),.77,rear-.114,.127,.214,.035,lightColor,dead?6:8)
 }else if(o.id===15){
 for(let j=0;j<6;j++){
 let x=.34+j*.117;
 face(lip(x,.69,-.099),lip(x+.057,.69,-.099),lip(x+.176,.875,-.099),lip(x+.117,.875,-.099),dead?black:j>3?amber:lamp,8)
 }
 box(0,.781,rear-.111,.59,.041,.022,lightColor,8);
 }else for(let j=0;j<3;j++){
 let y=.692+j*.075;
 face(lip(.17,y,-.091),lip(.956,y+.078,-.091),lip(.937,y+.108,-.092),lip(.19,y+.031,-.092),lightColor,8);
 face(lip(.956,y+.078,-.091),lip(1.115,y+.092,.152),lip(1.115,y+.124,.152),lip(.937,y+.108,-.092),lightColor,8)
 }
 }else if(truck||van){
 for(let j=0;j<4;j++){
 box(s*(.555+j*.123),Y+.752,rear-.093,.083,.239,.027,lightColor,8);
 box(s*(.555+j*.123),Y+.856,rear-.112,.081,.044,.018,dead?iron:amber,8)
 }
 }else{
 for(let j of [0,1]){
 let x=.604+j*.255;
 pipe(lip(x,.759,-.067),lip(x,.759,-.104),.128,steel,4,16);
 pipe(lip(x,.759,-.105),lip(x,.759,-.119),.114,'#400e09',6,16);
 for(let i=0;i<18;i++){
 let t=i*TAU/18,v=t+.344;
 face(ring(s,x,.759,.109,t,-.124),ring(s,x,.759,.109,v,-.124),ring(s,x,.759,.064,v,-.124),ring(s,x,.759,.064,t,-.124),lightColor,8)
 }
 pipe(lip(x,.759,-.121),lip(x,.759,-.13),.032,dead?black:'#ff6543',8,9)
 }}
 for(let i=0;i<5;i++){
 let x=.143+i*.116;
 face(lip(x,.231,-.172),lip(x,.42,-.172),lip(x,.361,.34),lip(x,.117,.47),iron,4)
 }
 if(rich){
 for(let j=0;j<5;j++){
 let x=.188+j*.119;
 pipe(lip(x,.573,-.117),lip(x,.573,-.153),.014,steel,4,6)
 }
 for(let j=0;j<2;j++){
 let x=.787+j*.207;
 pipe(lip(x,.318,.08),lip(x,.318,-.236),.102,steel,4,16);
 pipe(lip(x,.318,-.236),lip(x,.318,-.249),.082,black,6,16)
 }}
 }
 if(!sport){
 for(let j=0;j<5;j++)box(0,Y+.642+j*.057,rear-.089,.875,.016,.025,iron,4);
 for(let j=-5;j<=5;j++)box(j*.073,Y+.75,rear-.089,.009,.224,.015,steel,4);
 }
 box(0,Y+.94,rear-.089,.591,.021,.022,lightColor,8);

 // Dog Star has its own tug-boat nose (riders.js) instead of this grille and round headlamps.
 if(dogStar)dogStarFront(box,pipe,panelAt,length,dead,rich,{lamps:look?.custom&&look.lamps!=='stock',bumper:look?.custom&&look.bumper!=='stock'});
 for(let a of dogStar||fits('front')?[]:[1]){
 let z=a*length;
 pipe([-1,.53+Y,z+a*.055],[1,.53+Y,z+a*.055],.084,steel,4,8);
 box(0,.748+Y,z,1.87,.293,.084,black,6);
 for(let j=-5;j<=5;j++)box(j*.077,.75+Y,z+a*.048,.024,.224,.024,steel,4);
 for(let s of [-1,1])for(let j=0;j<2;j++){
 let x=s*(.619+.225*j),y=.75+Y;
 pipe([x,y,z],[x,y,z+a*.08],.117,steel,4,14);
 pipe([x,y,z+a*.081],[x,y,z+a*.093],.089,dead?black:a>0?white:lamp,dead?6:8,16);
 if(rich)for(let k=-1;k<=1;k++)box(x,y+k*.045,z+a*.096,.18,.012,.013,iron,4)
 }
 }
 box(0,.52+Y,-length-.15,.627,.193,.038,'#bea575',3);
 for(let j=0;j<2;j++){
 let digit=String([97,23,61,13,84,52,77,40,18,26,66,38,46,73,86,31][o.id]||97)[j];
 let pattern=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'][digit];
 for(let i=0;i<15;i++)if(pattern[i]==='1')box(-.11+j*.13+(i%3)*.033,.573+Y-Math.floor(i/3)*.028,-length-.175,.033,.027,.014,black,6)
 }
 for(let s of [-1,1])for(let i=0;i<4;i++)pipe([s*(.52+.117*i),.52+Y,-length-.014],[s*(.52+.117*i),.52+Y,-length-.044],.024,steel,4,6);
 panelAt(4,()=>{
 if(dogStar){
  if(o.kit){
   for(let s of [-1,1])pipe([s*.42,1.48,-2.12],[s*.42,1.89,-2.25],.05,steel);
   box(0,1.92,-2.25,2.31,.08,.39,iron,4)
  }
 }else if((o.kit||sport&&(!look||look.custom))&&!look?.ownWing){
 for(let s of [-1,1]){pipe([s*.77,top,-1.97],[s*.8,top+.4,-2.24],.047,steel);box(s*1.123,top+.43,-2.21,.043,.25,.515,paint,3)}
 box(0,top+.41,-2.21,2.26,.076,.38,iron,4)
 }
 // The wing and the roof light row are independent: a car can carry both. The light
 // row is Default on every starter (Dog Star included); Custom swaps it for other roof
 // gear or takes it off with None. Garage unlockables carry their own roof gear instead.
 if(!fits('roof')&&(!look||look.custom)){
 let z=rf-.08;
 pipe([-.79,T+.14,z],[.79,T+.14,z],.046,iron);
 for(let j=-2;j<=2;j++){
 pipe([j*.29,T+.16,z-.13],[j*.29,T+.16,z+.09],.127,iron,4,12);
 pipe([j*.29,T+.16,z+.091],[j*.29,T+.16,z+.106],.098,dead?black:white,dead?6:8,14)}
 }

 });
 // Wrapped bumpers, exposed reinforcement, vents and cage crossmembers.
 const trim=sport?'#9dbead':truck?'#cfa266':'#97866a';
 for(let s of [-1,1]){
 let x=s*.966;
 pipe([x,top-.028,1.01],[s*.835,top-.118,2.19],.035,trim);
 pipe([s*.985,top-.018,-2.06],[s*.952,top-.013,-.68],.038,steel);
 pipe([s*.92,top,back-.065],[s*.77,T+.035,rb],.037,steel);
 pipe([s*.77,T+.035,rb],[-s*.69,top+.03,back-.065],.039,iron);
 pipe([s*.72,T+.031,rb],[s*.74,T+.037,rf],.04,iron);
 pipe([s*.792,top-.006,.98],[s*.812,top-.069,1.93],.028,black);
 for(let f of dogStar||fits('bumper')?[]:[1]){
 let z=length*f;
 pipe([s*.48,Y+.406,z+f*.135],[s*.98,Y+.405,z+f*.135],.087,iron,4,10);
 pipe([s*.976,Y+.406,z+f*.135],[s*1.178,Y+.456,z-f*.32],.086,steel,4,10);
 pipe([s*.476,Y+.406,z+f*.135],[s*.476,Y+.918,z+.112*f],.061,steel,4,9);
 pipe([s*.48,Y+.914,z+f*.112],[s*.997,Y+.914,z+f*.103],.044,iron);
 pipe([s*.997,Y+.914,z+f*.103],[s*1.068,Y+.722,z-f*.23],.048,iron);
 if(rich)for(let k=0;k<3;k++){
 let x=s*(.52+.21*k);
 pipe([x,Y+.41,z+f*.206],[x,Y+.41,z+f*.248],.026,trim,4,6)
 }
 }
 if(rich){
 for(let j=0;j<4;j++){
 let z=-.75+j*.37;
 pipe([s*1.124,.43+Y,z],[s*1.133,.663+Y,z+.11],.036,iron);
 }
 pipe([s*1.104,.45+Y,-.86],[s*1.104,.45+Y,.89],.074,iron,4,10);
 pipe([s*.48,top-.036,1.09],[s*.48,top-.079,1.87],.044,steel);
 for(let k=0;k<6;k++)box(s*.608,top-.037-k*.008,1.07+k*.128,.18,.034,.06,iron,6);
 for(let j=0;j<4;j++)box(s*.912,top-.04,-1.97+j*.122,.126,.098,.053,black,6);
 for(let k=0;k<4;k++){
 let t=k/3,z=back+(rb-back)*t,y=top+(T-top)*t;
 box(s*(.914-.152*t),y,z-.074,.092,.06,.044,steel,4)
 }
 }
 if((truck||van)&&look?.exhaust!=='chimney'&&!look?.stackGone){
 for(let i=0;i<8;i++)pipe([s*.94,T-.16+i*.057,-.925],[s*.94,T-.139+i*.057,-.925],.11,iron,4,10);
 }else if(!sport){
 pipe([s*.85,top+.013,-1.67],[s*.75,top-.027,-2.26],.054,iron);
 }
 }
 for(let side of dogStar?[]:[1]){
 let z=length*side;
 if(!fits('front'))for(let j=0;j<5;j++)box(0,Y+.651+j*.047,z+side*.079,.81,.015,.035,iron,4);
 if(rich)for(let j=0;j<7;j++)box(-.33+j*.11,Y+.302,z-.09*side,.043,.17,.46,black,6);
 }
 if(rich&&!sport){
 let x=-.86;
 pipe([x,top,-1.87],[x+.091,T+.81,-2.06],.014,black,4,5);
 pipe([x,top,-1.87],[x+.011,top+.19,-1.891],.038,steel);
 if(truck&&!fits('roof')){ // Spare wheel in the bed (look trucks carry their own bed equipment).
 pipe([0,top+.046,-1.46],[0,top+.31,-1.46],.492,black,6,20);
 pipe([0,top+.313,-1.46],[0,top+.33,-1.46],.282,steel,4,14);
 }else if(!van){
 for(let s of [-1,1])box(s*.294,top+.014,-1.862,.29,.035,.482,trim,3)
 }
 }
 if(sport){
 for(let s of [-1,1]){
 pipe([s*.88,.455,-2.13],[s*.88,.509,-2.81],.056,iron);
 box(s*.912,.39,2.33,.41,.058,.64,iron,4)
 }}
 if(truck)box(0,top+.012,-1.52,1.68,.021,1.16,iron,6);
 if(look)regularLook(look,{box,pipe,face,panel:panelAt,d:lookDims(),dead,paint,full:rich,far:false,id:o.id});
 if(look?.custom)buildExtras(look,{box,pipe,face,panel:panelAt,d:lookDims(),dead,paint,full:rich,far:false,id:o.id});
 if(!fits('bonnet')&&!sport)panelAt(3,()=>{
 loft([[1.05,.34,top-.11,top+.13,.09],[1.42,.388,top-.1,top+.225,.07],[1.86,.372,top-.12,top+.178,.08]],steel,4);
 box(0,top+.077,1.869,.583,.115,.019,black,6)
 });
 if(rich){
 let rnd=rng(o.id+109);
 for(let i=0;i<115;i++){
 let x=rnd()*1.72-.86,z=-2.11+rnd()*.42,sz=rnd()*.088;
 face([x,top+.006,z],[x+sz,top+.006,z-.013],[x+.01,top+.007,z+.022],null,i%2?rust:iron,3)
 }
 }
 }

 function oval(x,y,z,w,h,d,col,m=6,count=9,bands=5){
 let prev;
 for(let j=0;j<=bands;j++){
 let t=PI*j/bands,rr=Math.max(.002,sin(t));
 let ring=Array.from({length:count},(_,i)=>[x+w*rr*cos(TAU*i/count),y-h*cos(t),z+d*rr*sin(TAU*i/count)]);
 if(prev)join(prev,ring,col,m);prev=ring
 }
 }
 function dogMesh(step){
 let fur='#976445',muzzle='#39271d';
 oval(0,.53,0,.146,.175,.406,fur,6,10);
 oval(0,.56,-.19,.154,.154,.213,muzzle);
 pipe([0,.51,.19],[0,.76,.37],.139,fur,6,8,.11);
 pipe([0,.66,.298],[0,.713,.325],.146,'#ff487b',8,9);
 oval(0,.764,.395,.123,.121,.15,fur);
 oval(0,.726,.518,.089,.057,.122,muzzle);
 pipe([0,.59,-.31],[step*.32,.813,-.613],.05,muzzle,6,6,.016);
 for(let s of [-1,1]){
 pipe([s*.071,.81,.36],[s*.115,.982,.321],.065,muzzle,6,5,.012);
 oval(s*.063,.792,.511,.017,.019,.015,black);
 for(let f of [-1,1]){
 let swing=f*s*step*.57,x=s*.093,z=f*.254;
 let knee=[x,.234,z-.074+swing*.45];
 pipe([x,.52,z],knee,.063,fur,6,6,.037);
 pipe(knee,[x,.065,z+swing],.042,muzzle,6,6,.031);
 oval(x,.046,z+swing+.025,.046,.042,.081,fur)
 }}
 }
 function skeleton(){
 let glow='#b1ffff',joint=(a,b,r=.031)=>pipe(a,b,r,glow,8,6);
 oval(0,1.637,.105,.128,.145,.119,glow,8);
 oval(0,1.526,.138,.076,.054,.076,glow,8);
 joint([0,.9,0],[0,1.506,.1]);joint([-.128,.89,0],[.128,.89,0],.064);
 for(let s of [-1,1]){
 oval(s*.054,1.646,.211,.041,.048,.023,black);
 for(let j=0;j<4;j++){
 let y=1.14+.07*j;
 joint([0,y,.062],[.148*s,y+.017,.081],.015);
 joint([.148*s,y+.017,.081],[.153*s,y-.019,.145],.014)
 }
 let shoulder=[s*.211,1.37,.072],elbow=[s*.34,1.117,.063],knee=[s*.122,.49,.03];
 joint([0,1.37,.066],shoulder);joint(shoulder,elbow);joint(elbow,[s*.421,1.355,.17]);
 joint([s*.091,.91,0],knee,.045);joint(knee,[s*.171,.073,0],.036);
 joint([s*.171,.073,0],[s*.171,.055,.131])
 }
 }
 function wreckPart(q,human){
 let k=q.part;
 if(human){
 let cloth=k===0||k===2||k===3?q.color:'#342f2b';
 if(k===0){
 oval(0,0,0,.205,.241,.135,cloth);
 oval(0,.324,0,.115,.145,.118,'#b68b6b');
 oval(0,.411,0,.119,.087,.12,black)
 }else if(k===1)oval(0,0,0,.182,.135,.128,cloth);
 else{
 let l=k>3?.38:.247,r=k>3?.089:.06;
 pipe([0,-l,0],[0,l,0],r,cloth,6,8,r*.8);
 oval(0,-l,.03,r,r*.78,r*1.45,k>3?black:'#a37f59')
 }
 oval(0,k===0?-.195:k>1?.22:.098,0,.088,.052,.09,'#7e080b');return
 }
 let [w,h,d]=[[.077,.48,1.44],[.077,.48,1.44],[1.59,.091,.95],[2.26,.099,.41],[1.93,.14,.18],[1.8,.144,1.87]][k];
 if(k===0||k===1){
 box(0,0,0,.045,.448,1.49,q.color,3);
 box(0,-.2,0,.114,.096,1.56,iron,4);
 for(let s of [-1,1]){
 box(s*.037,.169,-.478,.064,.044,.226,steel,4);
 for(let j=0;j<3;j++)box(s*.038,.012,.23+j*.128,.041,.197,.051,black,6)
 }
 }else if(k===4){
 box(0,0,0,1.63,.106,.112,iron,4);
 for(let s of [-1,1]){
 box(s*.883,.116,0,.44,.115,.116,steel,4);
 pipe([s*.49,-.06,0],[s*.98,.13,0],.045,iron,4)
 }
 }else{
 let front=k===5?.7:w*.49;
 let a=[[-w*.48,-h*.4,-d*.5],[w*.5,-h*.5,-d*.5],[front,-h*.4,d*.5],[-front,-h*.6,d*.5]];
 let b=a.map(([x,y,z])=>[x*.95,y+h,z*.97]);
 join(a,b,iron,4);cap(b,q.color,3);cap(a,iron,4);
 if(k===3)for(let s of [-1,1])box(s*1.1,.04,0,.054,.236,.467,q.color,3);
 if(k===2)for(let s of [-1,1])for(let j=0;j<5;j++)box(.58*s,.077,-.28+j*.128,.278,.046,.074,iron,4);
 if(k===5)for(let s of [-1,1])pipe([s*.8,-.06,-.84],[s*.69,-.056,.86],.047,steel)
 }
 }
 function walker(o,step,near){
 if(o.kind===3)return dogMesh(step);
 if(o.effect==='shock'&&Math.floor(o.remaining*10)%2===0)return skeleton();
 let style=near?Math.floor(o.phase*1.21)%5:o.kind??0,skin=['#bf885c','#955b3c','#cb9676','#714b39','#b48268'][style];
 let coat=o.jam>0?'#44c4d1':['#b95127','#586354','#94723d','#653e38','#506475'][style],pants=['#3a3a34','#383535','#354047','#453730','#373626'][style];
 let hood=style===1||style===3,pack=style%2===0,bob=.028*(1-Math.abs(step)*4.7),lean=.1+Math.abs(step)*.32;
 if(o.kind===2){hood=false;lean+=.182;coat='#71658a';pack=false}
 if(o.kind===0){coat='#bb4525';lean+=.084}
 if(o.driver){coat=drivers[chosen][3];hood=false;pack=false}
 if(o.jam>0||o.effect==='shock')coat='#19759b';
 function limb(a,b,r,col,r2=r){pipe(a,b,r,col,6,near?9:5,r2)}
 // Tapered, layered clothing over an articulated walking pose.
 let prev;
 for(let [h,x,z] of [[.79,.178,.132],[.88,.183,.134],[1.03,.143,.119],[1.26,.219,.133],[1.392,.228,.11],[1.449,.09,.088]]){
 let row=Array.from({length:10},(_,i)=>[x*cos(TAU*i/10),h+bob,z*sin(TAU*i/10)+(h-.83)*lean]);
 if(prev)join(prev,row,coat,6);prev=row
 }
 limb([0,.94+bob,.028],[0,1+bob,.038],.172,iron);
 let y=1.606+bob,z=.79*lean;
 limb([0,y-.21,z],[0,y-.084,z],.069,skin);
 oval(0,y,z,.106,.15,.122,skin,6,near?12:6);
 oval(0,y+.07,z-.022,.119,.105,.124,o.kind===2?'#c9bba4':hood?coat:style===0?'#2c2321':'#46352a',6);
 if(o.driver){
 let helmet=paints[save.mask]||drivers[chosen][3];
 oval(0,y,z,.17,.192,.177,helmet,3,14,8);
 oval(0,y+.012,z+.103,.162,.072,.114,black,5,14,6);
 for(let s of [-1,1])limb([s*.19,1.37,.11],[s*.105,.98,.152],.032,iron);
 }else if(o.kind===2){
 oval(0,y+.092,z-.119,.079,.078,.082,'#d1c1af');
 pipe([0,.6,.008],[0,1,.049],.26,coat,6,12,.148);
 pipe([.295,.01,.15],[.281,1.03,.258],.021,steel,4,6);
 }else if(o.kind===0){
 for(let s of [-1,1])limb([s*.14,1.04,.147],[s*.16,1.364,.225],.018,'#ecd2a1');
 }else{
 pipe([0,1.12,.047],[0,1.183,.061],.194,'#b89545',6,10,.2)
 }
 if(near){
 oval(0,y-.041,z+.053,.094,.098,.067,skin);
 limb([0,y+.027,z+.11],[0,y-.032,z+.142],.017,skin,.024);
 for(let s of [-1,1]){
 oval(s*.102,y,z,.02,.035,.025,skin);
 oval(s*.045,y+.016,z+.114,.033,.012,.008,black);
 pipe([s*.019,y+.043,z+.111],[s*.077,y+.052,z+.092],.009,iron,6,5);
 pipe([s*.034,1.02+bob,.156],[s*.036,1.36+bob,.224],.009,steel,4,5)
 }
 if(!o.driver&&!hood&&style!==2){oval(0,y+.028,z+.112,.113,.042,.028,black);oval(0,y+.032,z+.132,.087,.021,.011,'#986748',5)}
 if(hood)oval(0,y,z-.075,.144,.2,.122,coat);
 if(!o.driver&&style===2)oval(0,y+.078,z,.224,.026,.207,iron);
 if(!o.driver&&style===4)oval(0,y+.146,z-.031,.048,.087,.148,rust);
 if(pack){
 oval(0,1.19+bob,-.132,.182,.235,.1,pants);
 for(let s of [-1,1])limb([s*.133,1.09+bob,.128],[s*.151,1.4+bob,.181],.022,iron)
 }
 oval(0,1.435+bob,.095,.142,.063,.14,style%2?rust:'#ada187')
 }
 for(let s of [-1,1]){
 let swing=s*step,rise=Math.max(0,-swing)*.51,hip=[s*.09,.86+bob,0],knee=[s*.105,.49+rise*.75,.077+swing*.47+rise*.48],ankle=[s*.12,.107+rise,swing];
 limb(hip,knee,.106,pants,.079);limb(knee,ankle,.082,pants,.053);
 oval(...knee,.085,.086,.084,pants,6,6,4);
 limb(ankle,[s*.12,.239+rise,swing*.83],.066,iron,.072);
 oval(s*.12,.073+rise,swing+.055,.076,.072,.143,black,6,7,4);
 let shoulder=[s*.205,1.338+bob,.51*lean],elbow=[s*.281,1.076+bob,.05-swing*.64],hand=[s*.233,.918+bob+Math.abs(step)*.41,.22-swing];
 if(o.driver||o.effect==='burn'){elbow[0]*=1.42;elbow[1]=1.43+swing*.48;hand=[s*(.35+swing*.27),1.72+Math.abs(swing)*.62,.15-swing]}
 oval(...shoulder,.084,.096,.093,coat,6,7,4);
 limb(shoulder,elbow,.079,coat,.059);limb(elbow,hand,.065,style===2?skin:coat,.042);
 oval(...hand,.053,.071,.054,style%2?skin:iron,6,7,4);
 if(near){oval(s*.111,.482+rise*.56,knee[2]+.063,.072,.088,.038,iron);box(s*.169,.95+bob,.05,.086,.121,.124,pants,6)}
 }
 }
 let stainsMesh,drawnMarks=-1;
 function groundEffects(){
 if(!save.clean&&marks.length){
 if(drawnMarks!==markVersion){
 for(let mark of marks){
 place(mark);let r=rng(mark.seed);
 for(let j=0;j<71;j++){
 let t=r()*TAU,rad=j===0?0:r()**2*3.73,dx=cos(t)*rad,dz=sin(t)*rad*.8+rad*.41,w=j===0?1.16:.021+r()**3*.24;
 let N=j===0?31:6,ring=Array.from({length:N},(_,i)=>{let a=i*TAU/N,d=w*(.64+r()*.81);return [dx+d*cos(a),.067+j*.00028,dz+d*sin(a)*1.38]});
 for(let i=0;i<N;i++)face([dx,.067+j*.00028,dz],ring[i],ring[(i+1)%N],null,j%3===0?'#6e0e0e':'#8a1412',6)
 }
 }
 place(null);stainsMesh=upload(stainsMesh);drawnMarks=markVersion
 }
 submit(stainsMesh,{},false)
 }
 for(let q of shards){
 place(q);let w=q.size,h=Math.min(.26,q.y-.072)*cos(q.age*9);
 face([-w*.52,0,0],[w*.4,h*.35,-w*.25],[w*.51,0,w*.72],[-w*.47,h,w*.49],q.color,3)
 }
 for(let o of tracks)if(clock-o.time<11&&dist(o,cam)<75){
 place(o);for(let s of [-1,1]){
 let x=s*1.04;
 face([x-.16,.058,-.83],[x+.16,.058,-.83],[x+.16,.058,.84],[x-.16,.058,.84],'#242321',6)
 }}
 place(null)
 }

 // District infrastructure and scattered scrap. Reused meshes keep city detail affordable.
 function outcrop(x,z,rad,top,drift){
 // The collision footprint remains at the base. Eroded faces taper into stacked ledges.
 let rr=rng((10000+top*8711+rad*379+x*1432)|0),N=tier===3?22:tier===2?16:10;
 let sides=Array.from({length:N},(_,j)=>[TAU*(j+rr()*.32)/N,.81+rr()*.24,rr()*.43]);
 let layers=[[0,1],[.11,.98],[.28,.76],[.31,.83],[.55,.74],[.68,.71],[.69,.6],[.79,.58],[.83,.68],[.975,.59],[1,.46]];
 let last=null;
 for(let [i,[u,r]] of layers.entries()){
 let ring=sides.map(([a,f,d])=>{
 let wide=rad*(r*(u>.11?f:.955+rr()*.052)+.038*rr());
 return [x+drift*u+wide*sin(a),u*top+(i?d*(u<.8?1:2.8):-.43),z+wide*cos(a)]
 });
 if(last)join(last,ring,['#864435','#683428','#7d4131','#512e26','#974e3a','#793c2b','#a0573c','#63352b','#5f3225','#8d4731','#ba6951'][i],7);
 last=ring
 }
 cap(last,'#95523c',7)
 }
 function infrastructure(){
 const r=rng(1899+save.map),neon=save.map===1?'#66e5ff':amber;
 for(let i=3;i<track.length;i+=12){
 let p=at(i),s=(i-3)%24?1:-1;
 place(offset(p,roadside(s*15.5)));
 for(let k=-3;k<=3;k++){
 let z=k*2.33;
 pipe([0,0,z],[s*.27,2.32,z],.063,iron,7,5);
 pipe([0,1.83,z],[s*.34,2.61,z],.047,steel,7,4);
 if(k===3)continue;
 if(r()>.29)for(let j=0;j<3;j++){
 let a=j*.71+.1;box(0,a+.3,z+1.15,.15,.62,2.23,j===2&&k%2===0?rust:'#55534a',7);
 box(-s*.092,a+.27,z+1.1,.029,.067,2,iron,6)
 }
 }
 for(let k=0;k<3;k++)pipe([s*.29,2+k*.22,-7],[s*.29,2+k*.22,7],.023,steel,4,4);
 for(let j=0;j<8;j++)r();
 }
 for(let i=9;i<track.length;i+=32){
 place(at(i));
 let h=9+r()*4;
 if(save.map===2){
 // Rock cuts with projecting aerial arrays.
 for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 let x=roadside(s*(21+r()*6)),z=6*j-12,top=(.37+r())*h;
 outcrop(x,z,6.28,top+2,s*1.42)
 }}
 continue
 }
 for(let s of [-1,1]){
 let x=roadside(15*s);
 box(x,h*.5,0,1.2,h,1.4,iron);
 pipe([x,3,0],[x*.53,h,0],.39,steel,7,6);
 for(let j=0;j<6;j++)box(x,1+j*1.27,0,1.29,.141,1.48,j%2?amber:steel,j%2?8:4)
 }
 for(let s of [-1,1]){
 let z=s*1.85;
 const span=39+2*ROAD_WIDENING,bays=Math.ceil((19.2+ROAD_WIDENING)/2.4); // Deck reaches the moved piers.
 box(0,h,z,span,.43,.49,iron);
 box(0,h+2.42,z,span,.24,.31,steel);
 for(let j=-bays;j<bays;j++)pipe([j*2.4,h+(j%2===0?0:2.45),z],[(j+1)*2.4,h+(j%2!==0?0:2.45),z],.117,rust,7,5);
 box(0,h-.25,z,33+2*ROAD_WIDENING,.074,.08,neon,8)
 }
 if(!save.map){
 for(let j=-1;j<=1;j++){
 pipe([-25-ROAD_WIDENING,h+1.1,j],[25+ROAD_WIDENING,h+1.1,j],.46,j?steel:rust,7,10);
 for(let k=-3;k<=3;k++)pipe([k*5,h+1.1,j],[k*5+.3,h+1.1,j],.55,iron,4,10)
 }
 }else{
 box(0,h+.21,0,60,.43,4.9,iron);
 for(let j=-2;j<=2;j++){
 box(j*10,h+2.32,0,9.62,3.24,3.47,'#566567',7);
 for(let k=-3;k<=3;k++)box(j*10+k*1.21,h+2.75,0,.94,1.17,3.49,k===1||k===-2?'#75a7b1':'#162226',k===1||k===-2?8:5);
 box(j*10,h+1.55,0,9.63,.19,3.55,neon,8)
 }
 }
 }
 for(let p of props){
 if(dist(nearest(p),p)>72+ROAD_WIDENING)continue;
 place(p);
 let w=p.w*.46;
 if(save.map===0&&p.t%3!==0){
 for(let j=0;j<9;j++){
 let x=(j-4)*w*.21,y=.42+p.w*.83;
 pipe([x,y,-w*.64],[x,y+1.22,-w*.64],.043,iron,7,4)
 }
 for(let y of [.76,1.59])pipe([-.86*w,y+p.w*.83,-w*.64],[.86*w,y+p.w*.83,-w*.64],.048,steel,4,5);
 for(let t of [-1,1]){
 pipe([t*.64,0,-w],[t*.64,p.w*.91,-w],.078,iron,7,5)
 }
 for(let j=.49;j<p.w*.91;j+=.63)pipe([-.64,j,-w],[.64,j,-w],.048,steel,7,5)
 }else if(save.map===2&&p.t%2===0){
 let y=p.h+2;
 pipe([0,0,0],[0,y,0],.67,steel);
 let center=[0,y,0];
 for(let i=0;i<18;i++){
 let point=t=>[sin(t)*5,y+cos(t)*3.6+2,cos(t)*3.42-2.1],a=point(TAU*i/18),b=point(TAU*(i+1)/18);
 face(center,a,b,null,i%2?'#aa8a6b':steel,7);
 pipe(a,b,.081,iron,4,5);if(i%6===0)pipe(a,[0,y+5,-6],.077,iron,7,5)
 }
 }else if(save.map===1){
 for(let j=0;j<5;j++){
 let y=4+j*4.23;
 box(0,y,-w,w*1.8,.24,1.6,iron);
 box(0,y+.24,-w-.81,w*1.74,.143,.13,j%2?neon:'#c25028',8);
 for(let k=-3;k<=3;k++)box(w*k*.24,y+1.31,-w,.12,2.74,1.22,iron)
 }
 }
 }
 place(null)
 }
 function wreckMesh(){
 let patina='#64392b';
 box(0,.43,0,1.94,.52,4.16,iron);
 for(let s of [-1,1]){
 face([s*.99,.64,-2.18],[s*1.04,.94,-1.63],[s*1.06,.94,1.55],[s*.8,.49,2.07],patina,7);
 pipe([s*.88,.71,-1.61],[s*.69,1.27,-.76],.059,rust);
 pipe([s*.89,.81,1.16],[s*.69,1.21,.29],.067,rust);
 pipe([s*.69,1.27,-.76],[s*.69,1.21,.29],.073,steel);
 for(let z of [-1.32,1.35]){
 pipe([s*.72,.38,z],[s*1.14,.38,z],.414,black,6,10);
 pipe([s*1.14,.38,z],[s*1.17,.38,z],.237,rust,7,9);
 }
 }
 face([-.7,1.24,-.76],[.7,1.25,-.76],[.71,1.19,.29],[-.7,1.21,.29],patina,7);
 face([-1,.84,1.04],[1,.84,1.04],[.8,1.37,1.98],[-.9,1.2,2.1],rust,7)
 }
 function verge(){
 let rnd=rng(747);
 for(let i=0;i<(tier===3?1200:560);i++){
 let q=offset(at(i),roadside((rnd()>.5?1:-1)*(11+24*rnd()**2)),rnd()*6);
 place(q);
 let size=.18+rnd()*.72;
 for(let j=0;j<7;j++){
 let a=rnd()*TAU,x=cos(a)*size,z=sin(a)*size;
 face([x*.15,0,z*.15],[x*.18+.076,0,z*.18],[x*.75,size*rnd(),z*.75],null,save.map===1?'#4a5651':j%2?'#735133':'#493725',6)
 }
 }
 place(null)
 }
 function roadPaint(){
 // Recessed drains, old lane markings and access covers, oriented to the tarmac.
 let scratch=rng(645);
 for(let i=1;i<track.length;i+=2){
 place(at(i));
 for(let s of [-1,1]){
 let x=s*9.33;
 if(i%4===1){
 box(x,.032,0,.56,.045,1.18,iron,4);
 for(let k=-4;k<=4;k++)box(x,.055,.12*k,.41,.009,.078,black,6)
 }
 x=s*6.57;
 for(let j=0;j<5;j++){
 if(scratch()>.89)continue;
 let z=j*.61-1.53;
 face([x,.048,z],[x+.106,.048,z],[x+.106,.048,z+.61],[x,.048,z+.61],'#ac9c7d',2);
 }
 }
 if(i%10===3){
 let x=i%20===3?2.13:-2.13;
 pipe([x,.027,0],[x,.054,0],.55,iron,6,18);
 pipe([x,.053,0],[x,.059,0],.49,'#4b453e',4,18);
 for(let j=-3;j<=3;j++)box(x,.062,j*.108,.6-j*j*.027,.01,.049,black,6)
 }
 }
 place(null);
 for(let i=0;i<track.length;i+=3){
 let o=at(i),bend=angle(at(i+5).a-o.a);
 place(o);
 if(Math.abs(bend)>.24){
 let s=bend>0?-1:1;
 box(s*11.38,1.52,0,1.84,1.7,.11,black,6);
 for(let k of [-1,1])pipe([s*11.78,1.52+k*.64,-.08],[s*10.91,1.52,-.08],.147,amber,8,5)
 }
 for(let j of [-1,1]){
 if(i%9===0)for(let k=0;k<3;k++){
 let z=k*1.23;
 face([j*7,.052,z],[j*8.88,.052,z+1.14],[j*8.88,.052,z+1.67],[j*7,.052,z+.54],'#be985e',2)
 }
 }
 }
 for(let p of gates){
 place(p);
 for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 let z=-j*1.29-3.83;
 face([0,.057,z],[s*1.94,.057,z-1.1],[s*1.94,.057,z-1.71],[0,.057,z-.61],'#d8bd83',2)
 }
 }
 for(let k=-9;k<10;k++)face([k,.058,0],[k+1,.058,0],[k+1,.058,.76],[k,.058,.76],k%2?black:white,2)
 }
 place(null)
 }
 function disc(y,Y,r,R,color,lit=false){
  pipe([0,y,0],[0,Y,0],r,color,lit?8:7,r>18?48:12,R)
 }
 function roadFeatures(){
  for(let o of hazards){
   place(o);
   hazardMesh(o.kind,box,pipe,face,true)
  }
  if(carrier){
   place(carrier);mothership(box,disc);
   // Broken outer ribs and fossil-like remains beside the pressure doors.
   for(let s of [-1,1]){
    for(let k=0;k<10;k++){
     let a=k*TAU/20+(s<0?PI:0);pipe([30*sin(a),9.1,30*cos(a)],[38*sin(a),11.6,38*cos(a)],.29,iron,4,6)
    }
    for(let j=-3;j<=3;j++){
     let z=j*6;
     pipe([roadside(s*10.53),5.5,z],[roadside(s*7.9),7.71,z],.29,steel);
     pipe([roadside(s*10.4),.23,z],[roadside(s*10.4),6.1,z],.117,'#afffe0',8);
     for(let k=0;k<4;k++){
      let x=roadside(s*(10.1-.06*k)),y=1.42+.085*k;
      pipe([roadside(s*10.2),y,z],[x,y+.14,z+.45],.049,'#ccbc92',6,5);
      pipe([roadside(s*10.2),y,z],[x,y+.14,z-.45],.049,'#ccbc92',6,5)
     }
     pipe([roadside(s*10.2),.98,z],[roadside(s*10.1),2.22,z],.088,'#adae87');
     oval(roadside(s*10.1),2.46,z,.34,.54,.42,'#b2b696');
     for(let dir of [-1,1])oval(roadside(s*9.84),2.46,z+dir*.17,.11,.16,.13,black,5,6,3)
    }
   }
  }
  place(null)
 }
 function district(){
 let rand=rng(806+save.map);
 for(let o of props){
 place(o);
 let w=o.w,h=o.h,r=w*.444;
 if(save.map>=3){spaceSite(o,box,disc);continue}
 if(save.map===0){
 if(o.t%3===0){
 let last;
 for(let i=0;i<=7;i++){
 let v=i/7,R=r*(.63+1.4*(v-.71)**2);
 if(last)pipe([0,h*(i-1)/7,0],[0,h*v,0],last,'#826b53',7,16,R);
 last=R
 }
 pipe([0,h,0],[0,h+.57,0],last+.31,iron,7,16);
 }else{
 let H=w*.82;
 pipe([0,0,0],[0,H,0],r,'#71594a',7,16);
 pipe([0,H,0],[0,H+1.25,0],r,steel,7,16,.51);
 for(let j=1;j<=4;j++)pipe([0,H*j/4-.21,0],[0,H*j/4,0],r+.1,iron,4,16);
 for(let j=-1;j<2;j++){
 let y=h*(1+j*.21)+H*.51,x=j*r*.59;
 pipe([x,H,0],[x,y,0],.81,iron,7,9,.51);
 for(let i=0;i<3;i++)pipe([x,y-i*1.3,0],[x,y+.56-i*1.3,0],.57,i===0?amber:rust,i===0?8:7,10)
 }
 for(let j=0;j<3;j++){
 let x=(j-1)*1.22;
 pipe([x,0,-r],[x,H*.7,-r],.32,steel);
 pipe([x,H*.7,-r],[x,H*.7,-r-1.05],.32,steel)
 }
 }
 }else if(save.map===1){
 let H=h*1.7;
 for(let j=0;j<3;j++){
 let x=(j-1)*w*.268,y=H*(.55+.45*rand());
 box(x,y*.5,0,w*.29,y,w*(.65+j*.11),j===1?'#444c4e':'#34383a');
 box(x,y,0,w*.19,y*.12,w*.5,iron);
 pipe([x,y,0],[x,y+6,0],.16,steel);
 for(let i=2;i<y-2;i+=3.12){
 box(x,i,0,w*.301,.48,w*(.66+j*.11),rand()<.25?'#63a9bb':black,rand()<.25?8:6)
 }
 }
 for(let s of [-1,1])box(s*w*.31,H*.33,s*w*.453,.31,H*.53,.31,o.t%2?'#43c4e4':'#e35b3a',8)
 }else{
 let level=h*(.81+rand()*.28);
 outcrop(0,0,r,level,rand()*1.73);
 if(o.t%2){
 for(let s of [-1,1]){
 pipe([s*2,level,0],[0,level+19,0],.163,steel);
 for(let j=0;j<6;j++)pipe([s*(2-j*.33),level+j*3,0],[-s*(1.68-j*.33),level+3+j*3,0],.09,iron,4,5)
 }
 pipe([0,level+18,0],[0,level+24,0],.16,steel);
 pipe([0,level+24,0],[0,level+24.5,0],.35,lamp,8)
 }
 }
 }
 place(null)
 }
 function landmark(o,i){
 place(o);
 if(i===0){
 // A broken ring of gantries around a drive-through salvage yard.
 for(let j=0;j<12;j++){
 let a=j*TAU/12,b=a+TAU/12;
 let p=(t,y,r=35)=>[sin(t)*r,y,cos(t)*r];
 pipe(p(a,0),p(a,14),.55,iron);
 pipe(p(a,13),p(b,13),.68,steel);
 pipe(p(a,14.5),p(b,14.5),.123,amber,8);
 pipe(p(a,7),p(b,13),.28,rust)
 }
 }else if(i===1){
 for(let j=-1;j<=1;j+=2){
 let x=j*21;
 pipe([x,0,0],[x,44,0],1.82,iron,7,10,.94);
 pipe([x,44,0],[x,45,0],1.13,lamp,8);
 for(let t=-3;t<=3;t++)pipe([x,39,0],[x,12,t*13],.128,steel,4,5);
 box(x,11,0,3.8,2,91,steel)
 }
 for(let z=-40;z<=40;z+=20)pipe([-21,11,z],[21,11,z],.81,iron)
 }else{
 for(let j=0;j<3;j++){
 let z=j*15-15;
 for(let s of [-1,1]){
 pipe([s*14,0,z],[s*9,10,z],1.2,steel);
 pipe([s*9,10,z],[0,14,z],1.15,rust);
 pipe([s*8,9,z],[0,12.7,z],.17,'#7de4f5',8)
 }}
 }
 place(null)
 }
 function roadMesh(){
 function quad(a,b,l,r,y,col,m){
 let v=(p,x)=>{let q=offset(p,x);return [q.x,y,q.z]};
 face(v(a,l),v(a,r),v(b,r),v(b,l),col,m)
 }
 for(let [a,b] of roads){
 quad(a,b,-5.4,5.4,.009,save.map===1?'#3c4849':save.map===3?'#535969':'#775c43',0);
 for(let x of [-2,2])quad(a,b,x-.34,x+.34,.014,'#443a32',1)
 }
 for(let p of track){
 let q=at(p.i+1);
 quad(p,q,-roadside(10.8),roadside(10.8),.033,course[4],1);
 for(let s of [-1,1]){
 quad(p,q,roadside(s*9.74),roadside(s*9.89),.044,'#e7dabe',2);
 quad(p,q,roadside(s*10.08),roadside(s*10.76),.045,p.i%2?rust:'#b9ac91',2);
 if(p.i%2)quad(p,q,s*LANE_WIDTH/2-.104,s*LANE_WIDTH/2+.104,.05,'#edac48',2) // Dashed lane divider.
 }
 for(let lane=-1;lane<=1;lane++)for(let s of [-1,1]){
 const x=lane*LANE_WIDTH+s*1.3; // Worn wheel tracks either side of each lane's centre.
 quad(p,q,x-.21,x+.21,.042,'#322f2c',1)
 }
 }
 for(let [i,g] of gates.entries()){
 place(g);
 for(let s of [-1,1]){
 const x=roadside(s*12);
 pipe([x,0,0],[x,8.5,0],.215,iron);
 for(let j=0;j<4;j++)pipe([x,1+j*1.9,0],[x,1.61+j*1.9,0],.24,amber,8);
 pipe([x,5.6,0],[roadside(s*9.2),8.5,0],.155,steel);
 }
 box(0,8.5,0,25+2*ROAD_WIDENING,.88,.58,iron);
 const gateLamps=Math.round(11+ROAD_WIDENING);
 for(let j=-gateLamps;j<=gateLamps;j++)box(j,8.46,0,.76,.39,.65,i===gates.length-1?(j%2?white:black):amber,8);
 place(null)
 }
 for(let p of ramps){
 place(p);
 face([-4,.05,-6],[4,.05,-6],[4,2.5,6],[-4,2.5,6],steel,1);
 for(let s of [-1,1]){
 face([s*4,.05,-6],[s*4,.05,6],[s*4,2.5,6],null,iron,7);
 pipe([s*4,.05,-6],[s*4,2.5,6],.126,amber,8)
 }
 box(0,1.22,5.97,8,2.44,.08,iron);
 place(null)
 }
 }
 function dressing(){
 const r=rng(441);
 for(let i=0;i<track.length;i+=6){
 let p=offset(at(i),roadside(i%12?16:-16)),n=at(i+6>=track.length?0:i+6),q=offset(n,roadside(n.i%12?16:-16));
 place(p);
 pipe([0,0,0],[0,10,0],.177,iron,7,7,.105);
 pipe([-1.6,9.52,0],[1.6,9.52,0],.129,steel);
 pipe([0,7,0],[i%12?-3:3,8,0],.081,iron);
 box(i%12?-3:3,7.89,0,1.4,.137,.35,white,8);
 place(null);
 for(let s of [-1,1]){
 let a=[p.x+s*cos(p.a),9.52,p.z-s*sin(p.a)];
 for(let j=1;j<=7;j++){
 let t=j/7,b=[mix(p.x+s*cos(p.a),q.x+s*cos(q.a),t),9.52-1.92*sin(t*PI),mix(p.z-s*sin(p.a),q.z-s*sin(q.a),t)];
 pipe(a,b,.049,black,6,4);a=b
 }}
 }
 for(let i=0;i<(tier===3?1550:tier===2?720:250);i++){
 let p=offset(at(i),roadside((r()<.5?1:-1)*(11+r()*62)),r()*8),w=.06+r()**3*.79;
 place(p);pipe([0,-.06,0],[.09,w*.47,0],w,i%2?iron:'#67554b',7,5,w*.68)
 }
 place(null)
 }
 function horizonMesh(){
 // A separate silhouette for each district. All geometry here lies beyond the playable basin.
 let r=rng(291+save.map);
 for(let i=0;i<132;i++){
 let a=i*TAU/132,d=bounds.r+110+r()*89,x=bounds.x+d*sin(a),z=bounds.z+d*cos(a);
 place({x,z,a:a+r()*.28});
 if(save.map===1){
 let h=29+Math.pow(r(),2)*132,w=12+r()*19,l=15+r()*22;
 let tone=i%3?'#293440':'#38494d';
 box(0,h*.5,0,w,h,l,tone);
 box(w*.38,h*.38,-l*.37,w*.59,h*.76,l*.51,'#212932');
 let floors=1+Math.floor(r()*4);
 for(let k=0;k<floors;k++){
 let f=1-.21*k;
 box(0,h+2,0,w*f,4.23,l*f,k%2?tone:'#263337');
 h+=4
 }
 if(i%3){
 let mast=r()*21+7;
 pipe([0,h,0],[0,h+mast,0],.63,iron,7,5,.24);
 box(0,h+mast,0,.93,1.22,.93,'#ff533a',8)
 }
 if(i%4===1)box(-w*.31,h*.63,-.51*l,.82,h*.41,.58,'#69c5ce',8);
 }else{
 let last=null;
 let rings=save.map===2?8:5,rad=38+r()*22,top=(.22+Math.pow(r(),1.45))*(save.map===2?102:56);
 let peaks=Array.from({length:12},()=>.83+r()*.28);
 for(let j=0;j<=rings;j++){
 let u=j/rings,rr=rad*(1.-u*(save.map===2?.44:.8))*(j%2?.91:1);
 let next=peaks.map((q,k)=>[rr*q*sin(k*TAU/12)+u*7,top*u*(.6+.4*q)-3,rr*q*cos(k*TAU/12)]);
 if(last)join(last,next,save.map===2?['#713029','#763a2c','#582626'][j%3]:save.map===3?'#545560':'#48382f',7);
 last=next
 }
 cap(last,iron,7);
 if(!save.map&&i%5===0){
 let h=top+16+r()*22;
 box(0,h*.46,0,27,h*.92,19,'#37322f');
 for(let j=-1;j<2;j++){
 let t=h*(1.3+r()*.58);
 pipe([j*9,h*.82,0],[j*9,t,0],3.15,iron,7,8,1.7);
 pipe([j*9,t-2,0],[j*9,t,0],1.92,rust,7,8)
 }}
 }
 }
 place(null)
 }
 let mist;
 function atmosphere(show,car){
 place(null);
 function sprite(x,y,z,w,h,col,m){
 let c=cos(cam.a),s=sin(cam.a),rgb=color(col);
 function corner(u,t){data.push(x+c*w*u,y+h*t,z-s*w*u,u,t,0,...rgb,m)}
 corner(-1,-1);corner(-1,1);corner(1,1);corner(1,1);corner(1,-1);corner(-1,-1)
 }
 let t=show?time:clock+(wreck?.age||0);
 // Soft contact shadows and reflected light pools, drawn in one batch.
 function pool(q,w,d,col=black,light=false){
 let c=cos(q.a||0),s=sin(q.a||0),rgb=color(col);
 function push(u,t){data.push(q.x+c*w*u+s*d*t,.078,q.z-s*w*u+c*d*t,u,t,0,...rgb,light?5:4)}
 push(-1,-1);push(-1,1);push(1,1);push(1,1);push(1,-1);push(-1,-1)
 }
 for(let o of show?[car]:cars)if(dist(o,cam)<64&&!(o===me&&wreck?.last)){
 if((o.y||0)<.74)pool(o,1.88,3.24,'#090907');
 if(tier>1&&o.hp>0)for(let s of [-1,1]){
 for(let f of [-1,1])if((o.y||0)<.24)pool(offset(o,s*1.08,f*1.51),.39,.56,'#040303');
 if(o!==me&&o.hp&&o.y<.4)pool(offset(o,s*.8,-2.56),.43,.83,'#b51b06',true);
 if(o.hp>0&&o.hp<=o.max*.05)pool(offset(o,s*.42,1.22),2.1,2.6,'#ff6707',true);
 }}
 if(!show){
 for(let o of crowd)if(!o.split&&(o.alive||o.effect)&&dist(o,cam)<48)pool(o,.43,.38);
 for(let o of items)if(o.cool<=0&&dist(o,cam)<52)pool(o,1.56,1.56,colors[o.type],true);
 for(let o of panels)if(o.y<1.15&&dist(o,cam)<35)pool(o,.85,1.15);
 for(let b of bursts)if(b.age<1.6)pool(b,4.84-b.age*2.5,4.9-b.age*2.5,'#ff7217',true);
 }

 function flames(o,y,r){
 for(let j=0;j<7;j++){
 let a=2.4*j,w=r*(.55+.17*sin(t*10+j)),h=r*(.895+.35*sin(t*8.5+j*2));
 sprite(o.x+r*.27*sin(a),y+h*.69,o.z+r*.27*cos(a),w,h,'#ff8a24',3)
 }
 for(let j=0;j<17;j++){
 let a=j*2.4,q=(t*.93+j/17)%1;
 sprite(o.x+sin(a+q)*r*(.22+q*.56),y+r*(.5+q*1.96),o.z+r*.44*cos(a),r*.024,r*.069,'#ffbf58',1)
 }
 sprite(o.x,y+r*.47,o.z,r*1.56,r*1.57,'#ff6812',1)
 }
 if(tier>=2){
 for(let i=0;i<track.length;i+=6){
 let p=offset(at(i),roadside(i%12?13:-13));
 if(dist(p,cam)<86)sprite(p.x,7.72,p.z,2.1,1.52,save.map===1?'#8bddff':'#ffad46',2)
 }
 for(let i=0;i<36;i++){
 let u=i*2.39996,dist=38+(i%6)*21;
 sprite(cam.x+sin(u)*dist,2.5+cos(t*.21+i),cam.z+cos(u)*dist,25,6.3,save.map===1?'#77b4c7':save.map===2?'#e57a56':'#d9ac76',2)
 }}

 for(let o of show?[car]:cars)if(dist(o,cam)<90){
 let a=drivers[o.id][2],y=(o.y||0)+(a==='truck'?.21:0),z=a==='sport'?2.56:2.4;
 for(let s of [-1,1]){
 for(let f of [-1,1]){
 const nose=f>0;
 // Where this car's head (nose) or tail lamp glow sits: across, up, along.
 let lampX=o.id===BLACK_DEATH?.58:.716;
 let lampZ=o.id===WRECKER?(nose?2.235:2.329):o.id===TIME_SMASHER?(nose?2.866:2.526):o.id===BLACK_DEATH?(nose?2.76:2.617):z+.135;
 let lampY=o.id===WRECKER?(nose?1.021:.842):o.id===BLACK_DEATH&&nose?.42:o.id===TIME_SMASHER&&nose?.83:.75;
 if(o.id===SIREN){
  // Shark Bait: twin nose lamps and small round tail lamps (riders.js).
  const lamp=nose?SHARK_BAIT.headlamp:SHARK_BAIT.tailLamp;
  lampX=lamp.x;lampY=lamp.y;lampZ=Math.abs(lamp.z)+.04
 }else if(o.id===KILO&&nose){
  // Dog Star: outer lamps of the tug lamp bar.
  lampX=DOG_STAR_LAMPS.x;lampY=DOG_STAR_LAMPS.y;lampZ=z+.08
 }
 // Custom headlamps (builder.js): no glow with None, otherwise glow where the new lamps sit.
 const lamps=nose&&o.build?buildLook(o.build).lamps:'stock';
 if(lamps==='none')continue;
 if(lamps!=='stock'&&lamps!=='twin'){
  const fit=BUILD_BASES[o.id]?.fit||{};
  lampX=lamps==='slit'?.5:.66;lampZ=(fit.L??z)+(lamps==='popup'?-.1:.1);
  lampY=lamps==='popup'?(fit.top??1.09)+.12:(fit.lampY??.78)
 }
 let p=offset(o,s*lampX,f*lampZ);
 let braking=f<0&&o===me&&o.v>1&&(keys.KeyS||keys.ArrowDown||keys.KeyX);
 if(o.hp>0&&(o.dents?.[(s>0?1:0)+(f>0?2:0)]||0)<.42)sprite(p.x,y+lampY,p.z,f>0?.88:braking?1.22:.64,f>0?.71:braking?.89:.46,f>0?'#ffdc82':'#ff2906',1)
 }
 if(!show&&o.hp>0&&o.boosting){
 let flame=offset(o,s*.847,-2.69);sprite(flame.x,y+.389,flame.z,.47,.47,'#67caff',1)
 }
 if(!show&&!wreck&&o!==me&&Math.abs(o.v)>16&&tier>1&&(save.map===1||dist(o,nearest(o))>roadside(10)))for(let j=0;j<4;j++){
 let u=(j/4+t*1.6)%1,p=offset(o,s*(1+u*.63),-1.8-u*3.5);
 sprite(p.x,.11+u*.16,p.z,.37+u*.51,.13+u*.28,save.map===1?'#899fa3':'#b6946e',2)
 }
 }
 if(!show&&o.hp>0&&o.hp<=o.max*.05)flames(offset(o,0,1.43),y+1,1.32);
 if(!show&&o.hp>0&&o.hp<=o.max*.15)for(let j=0;j<9;j++){
 let u=(t*.31+j/9)%1,p=offset(o,u*2,1.3-u*2);
 sprite(p.x,y+1.04+u*4.6,p.z,.51+u*1.37,.72+u*1.58,black,0)
 }
 }
 if(!show){
 for(let b of bursts)if(dist(b,cam)<139){
 let r=b.age;
 if(r<.35)sprite(b.x,b.y,b.z,6.2,5.7,'#fff2ac',1);
 if(r<1.66){
 for(let j=0;j<5;j++){
 let a=j*TAU/5,d=Math.sqrt(r)*1.5;
 flames({x:b.x+d*sin(a),z:b.z+d*cos(a)},b.y-.72+r*.12,(.83+Math.min(1,r*4)*1.62)*(1-r/1.66))
 }
 }
 for(let j=0;j<15;j++){
 let a=j*2.4,d=Math.sqrt(r)*(.6+(j%5)*.71);
 sprite(b.x+d*cos(a),b.y+.22+r*(1+j%4),b.z+d*sin(a),1.1+r*1.4,1.55+r*1.36,'#211c19',0)
 }}
 for(let p of crowd)if(p.effect&&dist(p,cam)<73){
 if(p.effect==='burn')flames(p,.73,.85);
 if(p.effect==='shock')sprite(p.x,1.03,p.z,1.25,2.27,'#59faff',1)
 }
 if(wreck?.runner)flames(wreck.runner,wreck.runner.y+.51,.84)
 }
 if(save.map===0&&tier>=2)for(let p of props){
 if(p.t%3===0||dist(p,cam)>250)continue;
 for(let i=0;i<7;i++){
 let u=((t*.071+i/7)%1+1)%1;
 sprite(p.x+u*17,p.h+p.w*.42+u*26,p.z+u*4,2+u*12,4+u*12,'#433933',0)
 }}
 if(tier>=2&&save.map!==1){
 // Sunlit suspended dust and small embers with different rates of drift.
 for(let j=0;j<(tier===3?170:81);j++){
 let a=j*2.39996,d=4+(j%25)*1.49,x=cam.x+d*sin(a)+sin(t*1.52+j)*1.8,z=cam.z+d*cos(a);
 let y=(j*3.71+t*(.24+.07*(j%5)))%7.4;
 if(point(x,y,z)[2]<2)continue;
 let w=.014+.007*(j%6);
 sprite(x,y,z,w,w*(1.1+(j%3)),j%4?'#ffdf93':'#ff7132',1)
 }}
 if(!show){
 for(let b of bolts)sprite(b.x,b.y,b.z,.94,.9,armory[b.w][3],1);
 for(let e of fx)if(e.fire)sprite(e.x,e.y,e.z,1.96,1.98,e.col,1);
 for(let o of cars)if(o.flash>0){
 let q=offset(o,0,1.24);sprite(q.x,1.88+o.y,q.z,.96,.97,armory[o.slot][3],1)}
 }
 if(!data.length)return;
 mist=upload(mist);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 u('pass',3);drawBatch({mesh:mist,o:{}});gl.disable(gl.BLEND);gl.depthMask(true)
 }
 function salvage(){
 let r=rng(406+save.map);
 let glyphs={M:'101111111101101',N:'101111111111101',5:'111100111001111',2:'111001111100111',A:'010101111101101',S:'111100111001111',H:'101101111101101',F:'111100110100100',L:'100100100100111',O:'111101101101111',D:'110101101101110',R:'110101110101101',E:'111100110100111',X:'101101010101101',9:'111101111001111',7:'111001010010010'};
 for(let i=save.map===2?5:7;i<track.length;i+=23){
 let p=offset(at(i),roadside(i%2?19:-19));place(p);
 for(let s of [-1,1]){
 pipe([s*3,0,0],[s*3,8,0],.23,iron);
 pipe([s*3,1,0],[-s*3,6,0],.11,rust)
 }
 box(0,7,0,12.5,4.55,.38,iron);
 let word=['ASH97','FLOOD','RED97','MOON9','ARE52'][save.map],shade=save.map===1?'#62e7f2':amber;
 for(let j=0;j<word.length;j++)for(let k=0;k<15;k++)if(glyphs[word[j]][k]==='1')box((j-2)*2.22+(k%3-1)*.54,8.18-Math.floor(k/3)*.59,-.21,.509,.55,.056,shade,8);
 for(let s of [-1,1])box(0,7+s*1.866,-.24,12,.125,.1,steel,4)
 }
 for(let p of props){
 if(dist(nearest(p),p)>66+ROAD_WIDENING)continue;
 place(p);
 if(save.map===2){
 for(let i=0;i<8;i++){
 let a=i*TAU/8,x=sin(a)*p.w*.47,z=cos(a)*p.w*.47;
 pipe([x,0,z],[x*.76,r()*p.h*.32,z*.76],p.w*.24,'#6f4031',7,6,p.w*.13)
 }
 }else{
 for(let j=0;j<2;j++){
 let x=p.w*.45*(j?1:-1),z=-p.w*.5;
 box(x,1.2,z,3.25,2.4,2.3,j?rust:steel,7);
 for(let k=0;k<10;k++)box(x-1.46+k*.32,1.24,z-1.19,.081,2.35,.18,iron)
 }
 }
 }
 place(null);
 }
 let origin;

 function concrete(){
 let a=[[-.58,0],[-.56,.28],[-.22,.79],[-.19,1.14],[.19,1.14],[.22,.79],[.56,.28],[.58,0]];
 let ridge=z=>a.map(([x,y])=>[x,y,z]),p=ridge(-3.48),q=ridge(3.48);
 join(p,q,'#877f6e',7);cap(p,iron,7);cap(q,iron,7);
 for(let s of [-1,1]){
 for(let j=-5;j<5;j++){
 let z=j*.652;
 face([s*.225,.804,z],[s*.203,1.122,z+.14],[s*.203,1.122,z+.72],[s*.225,.804,z+.579],j%2?'#c38d34':black,6)
 }
 box(0,1.21,s*2.98,.24,.17,.31,save.map===1?'#5ce6ef':amber,8);
 for(let j of [-2,0,2])box(s*.547,.14,j,.082,.105,.582,black,6)
 }
 }
 function works(variant){
 // The roadside installations have a service face and separate structural frame.
 let wet=save.map===1,red=save.map===2,tone=variant?rust:'#485354',light=wet?'#47d9e9':red?'#ff522a':amber;
 function container(y,z,paint){
 box(0,y,z,8.81,2.7,6.23,paint,7);
 for(let s of [-1,1]){
 for(let k=-8;k<=8;k++)box(s*4.44,y,z+k*.343,.116,2.52,.092,iron,7);
 for(let k of [-1,1])box(0,y+1.27*k,z+s*3.13,8.99,.17,.15,iron,4);
 box(0,y,z+s*3.145,4.1,1.88,.072,black,6);
 for(let j of [-1,1])box(j*1.82,y,z+s*3.21,.113,1.95,.146,steel,4);
 for(let j=0;j<4;j++)box(0,y-.61+j*.39,z+s*3.21,2.64,.113,.087,steel,4)
 }}
 for(let s of [-1,1])container(1.36,s*3.25,s>0?tone:'#604c39');
 if(wet){
 let floors=variant?5:3;
 for(let f=0;f<floors;f++){
 let y=4.36+f*3.17;
 box(0,y,0,7.87,3.17,11.69,f%2?iron:'#405460',7);
 box(0,y-1.41,0,8.8,.29,12.62,steel,4);
 for(let s of [-1,1]){
 for(let j=-4;j<=4;j++){
 box(s*3.98,y,j*1.16,.174,1.51,.86,(j+f)%5===0?'#609599':black,(j+f)%5===0?8:5)
 }
 for(let k=0;k<4;k++)box(s*4.271,y-.61+k*.143,0,.068,.054,11.79,iron,4);
 box(0,y+.91,s*5.89,7.76,.137,.19,f%2?iron:light,f%2?4:8);
 for(let j of [-1,1])box(s*4.23,y,j*4.82,.123,3.21,.127,iron,4);
 }
 }
 for(let j of [-1,1]){
 let top=2.9+floors*3.17;
 box(j*2,top+.72,0,2.13,1.44,4.1,iron);
 pipe([j*2,top,0],[j*2,top+5,0],.082,steel,4,6);
 box(j*2,top+5,0,.18,.25,.18,lamp,8)
 }
 }else if(red){
 // A wind-battered radio dish held above the salvage huts.
 for(let s of [-1,1]){
 pipe([s*3,2.6,0],[s*.84,9,0],.25,iron);
 pipe([s*2.6,4,0],[-s*1.62,6.7,0],.161,steel);
 }
 pipe([0,8,0],[0,10,0],.57,steel);
 let p=(r,a)=>[r*cos(a),9.3+.145*r*r+.42*r*sin(a),r*sin(a)];
 for(let j=0;j<16;j++){
 let a=TAU*j/16,b=TAU*(j+1)/16;
 for(let k=0;k<3;k++)face(p(k*1.29,a),p((k+1)*1.29,a),p((k+1)*1.29,b),k?p(k*1.29,b):null,j%2?steel:'#988878',4);
 pipe(p(3.87,a),p(3.87,b),.08,iron,7,5);
 if(j%4===0)pipe(p(3.8,a),[0,13.9,-1.01],.046,iron,4,5)
 }
 box(0,13.9,-1.01,.35,.41,.35,lamp,8)
 }else{
 let h=variant?10.6:8.35;
 for(let j of [-1,1]){
 let z=j*3.08;
 pipe([0,2.77,z],[0,h,z],2.46,'#73604c',7,20);
 pipe([0,h,z],[0,h+.83,z],2.47,iron,4,18,.97);
 for(let k=0;k<4;k++)pipe([0,3.12+k*1.51,z],[0,3.24+k*1.51,z],2.53,steel,4,16);
 for(let s of [-1,1]){
 pipe([s*3.52,2.61,z],[s*3.52,h-.5,z],.33,rust,7);
 pipe([s*3.52,h-.5,z],[s*2.24,h-.5,z],.34,rust,7);
 for(let k=0;k<6;k++)box(s*4,h-1.6,k*1.92-4.8,.061,1.05,.075,steel,4);
 }
 }
 for(let s of [-1,1]){
 box(s*3.53,h-2.12,0,1.28,.19,12.32,iron);
 for(let j of [-1,1])box(s*4,h-1.23+j*.24,0,.06,.064,11.74,steel,4);
 }
 }
 box(0,2.77,0,9.24,.19,13.18,iron);
 box(4.55,2.59,0,.092,.142,11.97,light,8)
 }
 function smallProp(k){
 if(k==='cone'){box(0,.07,0,.85,.14,.85,black);pipe([0,.14,0],[0,1,0],.33,amber,8,8,.043);pipe([0,.5,0],[0,.63,0],.23,white,6,8,.169)}else if(k==='post'){
 pipe([0,0,0],[0,1.4,0],.115,iron,4,6);pipe([0,1.17,0],[0,1.49,0],.137,amber,8,6)
 }else if(k==='barricade'){
 box(0,.72,0,2.42,.53,.23,iron);
 for(let j=-5;j<5;j++)pipe([j*.21,.48,-.13],[j*.21+.21,.96,-.13],.104,j%2?amber:black,j%2?8:6,4);
 for(let x of [-.92,.92])for(let s of [-1,1])pipe([x,0,s*.51],[x,1.11,0],.071,steel,4,5)
 }else{
 pipe([0,.01,0],[0,1.06,0],.39,k==='drum'?rust:iron,7,12);
 for(let h of [.12,.7,1.04])pipe([0,h,0],[0,h+.055,0],.415,steel,4,10);
 pipe([0,.41,0],[0,.52,0],.396,'#c69950',3,12)
 }
 }
 function newLoot(t){
 let tint=colors[t.type];
 pipe([0,.12,0],[0,.23,0],.91,black,6,8,.84);
 pipe([0,.23,0],[0,.26,0],.82,tint,8,8);
 if(t.type>=5&&!t.service){
  const slot=t.type-5;
  if(slot===15||slot===16){
   let first=data.length;frontMesh(slot,box,pipe,face);
   for(let j=first;j<data.length;j+=10){
    data[j]*=.52;data[j+1]=.61+data[j+1]*.52;data[j+2]=(data[j+2]-3)*.52
   }
  }else rig(slot,.71,box,pipe,oval,false);
  return
 }
 box(0,.93,0,1.14,1.13,1.14,iron);
 for(let s of [-1,1])for(let j of [-1,1]){
 box(s*.51,.94,j*.51,.182,1.24,.182,steel,4);
 box(s*.51,.91,j*.51,.205,.56,.205,tint,8);
 }
 for(let h of [.36,1.46])box(0,h,0,1.27,.093,1.27,black,4);
 for(let i=0;i<4;i++){
 let a=TAU*i/4;
 function stroke(x,y,u,v,r=.052){
 let at=(l,h)=>[cos(a)*l+sin(a)*.59,h+.92,-sin(a)*l+cos(a)*.59];
 pipe(at(x,y),at(u,v),r,tint,8,5)
 }
 if(t.service==='Repair'){
 stroke(-.28,-.31,.14,.12,.085);stroke(.14,.12,.27,.09);stroke(.14,.12,.09,.29)
 }else if(t.service==='Ammo'){
 for(let j=-1;j<=1;j++)stroke(j*.22,-.23,j*.22,.23,.074)
 }else if(t.service==='Fuel'){
 stroke(-.26,-.26,.26,.26);stroke(-.26,.26,.26,-.26);stroke(-.26,.31,.12,.31)
 }else if(t.type===1){
 let h=[[0,-.32],[-.32,.027],[-.31,.21],[-.17,.305],[0,.17],[.17,.305],[.31,.21],[.32,.027],[0,-.32]];
 for(let j=1;j<h.length;j++)stroke(...h[j-1],...h[j],.064)
 }
 else if(t.type===4){stroke(.12,.36,-.14,-.01,.084);stroke(-.14,-.01,.11,.012,.071);stroke(.11,.012,-.11,-.32,.081)}
 else if(t.type===2){for(let j of [-1,1])for(let d of [-.19,.12])stroke(j*.268,d-.037,0,d+.13)}
 else if(t.type===3){for(let j of [-1,1]){stroke(j*.275,.27,0,.34);stroke(j*.275,.27,j*.21,-.12);stroke(j*.21,-.12,0,-.34)}}
 else for(let j=0;j<6;j++)stroke(.27*cos(j*PI/3),.27*sin(j*PI/3),.27*cos((j+1)*PI/3),.27*sin((j+1)*PI/3),.081)
 }
 }
 function render(show){
 const key=save.map+':'+tier;
 if(sceneKey!==key){reset();sceneKey=key}
 batches=[];
 let compact=innerWidth<=660||innerHeight<=600,build=showroomBuild(),car={x:0,z:32,a:-2.33+sin(time*.36)*.27,id:showroomRider(),build,color:build?buildPaint(build):riderPaint(showroomRider()),kit:false,hp:99,slot:showroomSlot()};
 origin=show?car:me;u('aliveCar',origin.hp>0?1:0);
 u('dust',show?0:storm?.density||0);
 const blade=frontSlot(car,true),kit=sideFraming(),split=kit&&compact&&innerWidth>innerHeight&&innerHeight<=600;
 const span=blade?8.65:showroomRider()===TIME_SMASHER?5.92:5.58;
 const center=compact&&!split?.5:kit?.718:.69;
 const scale=compact&&!split?.78:kit?.476:.52;
 let d=Math.max(7,Math.min(12,span*Math.min(1.34*H,W*1.19)/(W*scale)));
 if(show){
  const f=d*W*scale/span;
  const mid=split?.46:compact?(kit?.286:.365):kit?.46:.526;
  camera(0,blade?2.88:1.89,car.z-d,0,f,H*mid-(blade?1.76:.91)*f/d)
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 u('eye',cam.x,cam.y,cam.z,cam.a);u('tilt',cam.pitch||0);u('lens',2*F/W,2*F/H,show?(center-.5)*2+(blade?(compact&&!split?.126:.109):0):0,1-2*horizon/H);
 let light=unit([.42,.267,1]);
 u('player',origin.x,origin.z,cos(origin.a),-sin(origin.a));
 u('light',...light,show?12:tier===3?67:45);
 u('climate',+(save.map===1),+(save.map===2),tier,time);u('region',save.map);
 let velocity=show?0:clamp((Math.abs(me.v)-24)/22,0,1);
 u('screen',W,H,1/(tier===3?2048:1024),velocity);
 let skyPanel=cache('sky',()=>face([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],white));
 const groundReach=1100*MAP_SCALE+100; // Past the horizon scenery around the enlarged district.
 submit(cache('ground',()=>face([-groundReach,0,-groundReach],[groundReach,0,-groundReach],[groundReach,0,groundReach],[-groundReach,0,groundReach],course[3],0)),{},false);
 submit(cache('distant',horizonMesh),{},false);
 submit(cache('road',roadMesh));
 for(let q of breakables)if((show||!q.broken)&&dist(q,cam)<109)submit(cache('loose'+q.kind,()=>smallProp(q.kind)),q);
 for(let [i,o] of obstacles.entries()){
 if(o.kind==='concrete'&&dist(o,cam)<165)submit(cache('jersey',concrete),o);
 if(o.kind==='works'&&dist(o,cam)<(tier===1?135:244))submit(cache('works'+(i%2),()=>works(i%2)),o)
 }
 drawDistrict();
 submit(cache('stencils',roadPaint),{},false);
 if(tier>=2&&save.map!==3)submit(cache('verge',verge));
 let scrapHulk=cache('wreckMesh',wreckMesh);
 for(let [i,o] of props.entries())if(i%3===0&&dist(o,cam)<168)submit(scrapHulk,{...offset(o,0,-o.w*.5-2.15),a:o.a+.58+i,y:-.18});

 for(let o of show?[car]:cars){
 if(!show&&o===me&&wreck?.last&&wreck.age>.08)continue;
 let range=dist(o,cam),behind=point(o.x,0,o.z)[2]<-3.3;
 if(!show&&o!==me&&(range>220||behind&&range>14))continue;
 let rich=show||o===me||(!behind&&range<[0,16,35,62][tier]);
 let far=!rich&&(behind||range>[0,34,56,92][tier]);
 submit(cache(['car',o.id,o.color,o.hp<=0,!!o.kit,rich,far,buildKey(o.build)].join('/'),()=>carMesh(o,rich,far)),o);
 if(o.hp>0&&!far&&(rich||range<70)){
 let y=mountHeight(o)+.083;
 let slot=o.slot||0;
 let front=frontSlot(o,show);
 if(front)submit(cache('blade'+front,()=>frontMesh(front,box,pipe,face)),o);
 if(!front||slot!==front)submit(cache(['rig',slot,y,rich].join('/'),()=>rig(slot,y,box,pipe,oval,rich)),o);
 }
 }
 if(!show){
 for(let p of sites)if(p!==storm&&dist(p,cam)<185){
  let key=['site',p.kind,p.side,p.broken].join('/');
  submit(cache(key,()=>siteMesh(p,box,pipe,face,true)),p,p===hauler||p===wagon)
 }
 for(let o of wreck?.runner?[...crowd,wreck.runner]:crowd){
 let range=dist(o,cam);
 if(o.split||!o.alive&&o.fall>=5||range>116||point(o.x,0,o.z)[2]<-6)continue;
 let near=range<(tier>=2?27:14),phase=Math.floor(o.phase*1.21)%5;
 let step=o.jam>0||o.effect==='shock'?0:Math.round((near?5:2)*sin(o.stride||o.phase));
 let pose=o.kind===3?'dog':o.driver?'driver'+me.id+'-'+save.mask:o.kind+'-'+(near?phase:0);
 let effect=o.effect==='shock'?'arc'+Math.floor(o.remaining*10)%2:o.effect;
 submit(cache(['walker',pose,step,near,o.jam>0,effect].join('/'),()=>walker(o,step*(near?.058:.145),near)),o)
 }
 for(let q of panels)if(dist(q,cam)<83)submit(cache('part'+q.part+q.color,()=>wreckPart(q,false)),q);
 if(!save.clean)for(let q of chunks)if(dist(q,cam)<65)submit(cache('cloth'+q.part+q.color,()=>wreckPart(q,true)),q);
 for(let t of items)if(t.cool<=0&&dist(t,cam)<180&&point(t.x,0,t.z)[2]>-6){
 submit(cache('item'+(t.service||t.type),()=>newLoot(t)),{...t,a:clock*1.18,y:.11*sin(clock*3)})}
 place(null);
 for(let b of bolts){place(b);rocketMesh(b,box,pipe,face,true)}
 for(let m of mines)if(dist(m,cam)<110){place(m);mineMesh(m,box,pipe,face,dist(m,cam)<45)}
 for(let q of roadDrops)if(dist(q,cam)<120){place(q);roadDropMesh(q,box,pipe,face,dist(q,cam)<60)}
 place(null);groundEffects();
 sceneEquipment((a,b,r,col,r2=r,lit=false)=>pipe(a,b,r,col,lit?8:4,6,r2),
  (a,b,c,d,col)=>face(a,b,c,d,col,4));
 for(let e of fx){
 if(e.end)continue;   // Tracers are drawn by sceneEquipment (effects.js).
 if(e.y>0)pipe([e.x,e.y,e.z],[e.x+e.vx*.054,e.y+e.vy*.054,e.z+e.vz*.054],.048,e.col,8,4,.014)
 }
 if(data.length){dyn=upload(dyn);submit(dyn)}
 }
 if(tier>=2){
 shadowTarget(tier===3?2048:1024);
 gl.viewport(0,0,size,size);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);u('pass',1);
 for(let batch of batches)if(batch.cast)drawBatch(batch);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,depth)
 }
 if(tier>=2){
 let w=Math.max(1,Math.floor(W*.5)),h=Math.max(1,Math.floor(H*.5));
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 u('screen',w,h,1/size,0);u('eye',cam.x,-cam.y,cam.z,cam.a);u('tilt',-(cam.pitch||0));   // Mirrored for the reflection pass.
 u('pass',2);drawBatch({mesh:skyPanel,o:{}});
 u('pass',5);
 for(let batch of batches)if(batch.mirror!==false&&batch.mesh!==batches[0].mesh&&batch.mesh!==batches[2].mesh&&batch.mesh!==meshCache.get('verge')&&batch.mesh!==meshCache.get('stencils')&&(!batch.o.x||dist(batch.o,cam)<75))drawBatch(batch);
 reflection=captureScene(gl.TEXTURE3,reflection,w,h);
 u('screen',W,H,1/size,velocity);u('eye',cam.x,cam.y,cam.z,cam.a);u('tilt',cam.pitch||0);
 }
 gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 u('pass',2);drawBatch({mesh:skyPanel,o:{}});
 u('pass',0);for(let batch of batches)drawBatch(batch);
 atmosphere(show,car);
 if(tier>=2){
 capture=captureScene(gl.TEXTURE2,capture,W,H);
 gl.disable(gl.DEPTH_TEST);u('pass',4);drawBatch({mesh:skyPanel,o:{}});gl.enable(gl.DEPTH_TEST)
 }
 }
 return {render,reset}
}
