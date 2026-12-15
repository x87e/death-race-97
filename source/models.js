// Cached local meshes. Canvas uses the same stations and silhouettes with
// simplified surfaces, avoiding GPU context requirements in Low detail.
function siteMesh(p,box,pipe,face,full){
 const ink='#151618',rail='#827769',rust='#9b4827',gold='#ef9a24',light='#ffdc92',hot='#ff3722';
 const plate=(x,z,w,l,y,col,m=6)=>face([x-w,y,z-l],[x+w,y,z-l],[x+w,y,z+l],[x-w,y,z+l],col,m);
 const rod=(a,b,r,c,m=4)=>pipe(a,b,r,c,m,6);
 if(p.kind==='acid'||p.kind==='radiation'){
  const acid=p.kind==='acid',r=acid?7.1:10.6,c=p.color;
  const point=(j,d,y)=>[d*cos(j*TAU/48),y,d*sin(j*TAU/48)];
  for(let i=0;i<48;i++){
   const wave=j=>acid?r*(1+.055*sin(j*TAU/6)+.05*cos(j*TAU/16)):r;
   let a=point(i,wave(i),.083),b=point(i+1,wave(i+1),.083);
   face([0,.085,0],a,b,null,acid?(i%2?'#426900':'#3e6309'):'#5a501a',6);
   if(acid||i%3)face(a,b,point(i+1,wave(i+1)-.23,.091),point(i,wave(i)-.23,.091),c,8);
   if(!acid&&i%16<9)face(point(i,2,.105),point(i+1,2,.105),point(i+1,6,.105),point(i,6,.105),c,8)
  }
  if(acid){
   let rand=rng(672);   // r stays the pool radius.
   // Darker deep water towards the middle, in two stepped layers.
   for(const [k,col] of [[.7,'#2d4c06'],[.42,'#1f3805']])for(let i=0;i<24;i++){
    const w=j=>r1*(1+.07*sin(j*TAU/5+k*9)+.06*cos(j*TAU/11)),r1=r*k;
    face([0,.088+k*.01,0],point(i*2,w(i*2),.088+k*.01),point(i*2+2,w(i*2+2),.088+k*.01),null,col,6)
   }
   // Corroded crust: lumpy yellow-brown deposits ringing the shore.
   for(let j=0;j<(full?40:20);j++){
    const a=j*TAU/(full?40:20)+rand()*.1,d=r*(1+.055*sin(a*6/TAU*TAU)+.05*cos(a*16/TAU*TAU))*(.97+.08*rand());
    const x=d*cos(a),z=d*sin(a),w=.25+.35*rand();
    pipe([x,.08,z],[x,.13+.08*rand(),z],w,j%3?'#5f6a1a':'#8a7a2a',3,full?7:5,w*.6)
   }
   // Floating sludge and bubbles, some lit where the surface is hottest.
   for(let j=0;j<46;j++){
    const [x,,z]=point(j,rand()*6.4,.13),d=.065+.35*rand();
    pipe([x,.11,z],[x,.135,z],d,j%3?'#8cca0b':c,j%3?3:8,7,.85*d)
   }
   if(full)for(let j=0;j<6;j++){
    const [x,,z]=point(j*8+3,2+rand()*3.5,.1),w=.4+.5*rand();
    pipe([x,.095,z],[x,.12,z],w,'#3c4a12',3,9,w*.8);pipe([x,.12,z],[x,.13,z],w*.5,'#55621a',3,9,w*.3)
   }
   // Etched cracks running out of the pool into the road.
   for(let j=0;j<10;j++){
    const a=j*TAU/10+rand()*.3;let d=r*.98,y=.072;
    for(let k=0;k<3;k++){const e=d+.8+rand()*.6,b=a+(rand()-.5)*.3;
     face([d*cos(a)-.05*sin(a),y,d*sin(a)+.05*cos(a)],[e*cos(b),y,e*sin(b)],[d*cos(a)+.05*sin(a),y,d*sin(a)-.05*cos(a)],null,'#1a1f0a',6);d=e}
   }
   // The source: a cluster of leaking drums at the pool's outer edge, one tipped over
   // with acid pouring out of it.
   const dx=r*.92,dz=-r*.35;
   for(const [ox,oz,tipped] of [[0,0,true],[.7,.55,false],[1.1,-.35,false]]){
    const x=dx+ox,z=dz+oz;
    if(tipped){
     pipe([x+.5,.36,z],[x-.45,.36,z+.1],.34,'#c9a21c',4,full?14:8);
     for(const t of [-.25,.2])pipe([x+t+.02,.36,z],[x+t-.02,.36,z+.01],.36,'#151515',4,full?14:8);
     pipe([x-.46,.36,z+.1],[x-.5,.36,z+.11],.3,'#0a0a0a',6,full?12:8);
     if(full)pipe([x-.5,.25,z+.1],[x-1.4,.1,z+.25],.07,c,8,6,.14)
    }else{
     pipe([x,.08,z],[x,.95,z],.34,'#c9a21c',4,full?14:8);
     for(const y of [.3,.65])pipe([x,y,z],[x,y+.04,z],.36,'#151515',4,full?14:8);
     pipe([x,.95,z],[x,.98,z],.3,'#8a7012',4,full?12:8);
     if(full){pipe([x+.12,.98,z],[x+.12,1.01,z],.05,'#151515',4,6);box(x,.5,z+.33,.3,.22,.03,'#151515',4);box(x,.5,z+.345,.18,.12,.01,c,8)}
    }
   }
  }else pipe([0,.11,0],[0,.135,0],1.22,c,8,20);
  for(let s of [-1,1]){
   const x=roadside(s*11)-(acid?(p.side||0):0);
   box(x,1,0,.2,2,.2,ink);box(x,1.67,0,.29,.6,.29,c,8);
   for(let i=0;i<3;i++)box(x,.3+i*.35,0,.23,.13,.23,gold,3)
  }
 }else if(p.kind==='bridge'){
  const X=roadside(p.side*16);
  for(let s of [-1,1]){
   const A=(j,l)=>[X*(1-j)+l,.074,s*(12+j*14)];
   face(A(0,-4),A(0,4),A(1,4),A(1,-4),'#856044',7);
   for(let j=0;j<4;j++){
    let k=j/4;
    face(A(k,-2),A(k+.083,0),A(k,2),A(k+.025,0),p.color,8)
   }
   for(let z of [-8,8]){
    box(roadside(10.4*s),1,z,.35,2,.39,ink);
    box(roadside(10.4*s),1.8,z,.43,.53,.47,p.broken?hot:gold,8)
   }
   for(let j=-3;j<=3;j++){
    let z=j*1.98;
    box(roadside(s*10.36),.42,z,.54,.78,1.97,j%2?ink:gold,3)
   }
   if(p.broken){
    const L=(x,z,y)=>[x,y,s*z];
    const half=roadside(10); // Broken deck edge spans the full width of the road.
    face(L(-half,9.7,.086),L(half,9.7,.086),L(half,6.79,.85),L(-half,6.79,.85),rail,4);
    for(let j=-Math.round(half/2);j<Math.round(half/2);j++)face(L(j*2,8.35,.47),L(j*2+1,8.35,.47),L(j*2+1.5,6.78,.89),L(j*2+.5,6.78,.89),gold,8);
    for(let j=-Math.round(half)+1;j<Math.round(half);j+=2)rod(L(j,6.9,.71),L(j+.45,5.4,.18),.065,rust)
   }
  }
  plate(X,0,4,12,.072,'#886644',7);
  for(let z=-10;z<=10;z+=4)for(let s of [-1,1])plate(X+3.6*s,z,.13,1.46,.09,p.color,8);
  if(p.broken)plate(0,0,roadside(10.35),6.84,.092,'#060305');
  else for(let j=-5;j<=5;j++){
   plate(0,j*1.45,roadside(10.25),.69,.086,j%2?'#454644':'#54514a',4);
   for(let u of [-7,-3,3,7])plate(u*ROAD_SPREAD,j*1.45,.14,.69,.102,rust,3)
  }
 }else if(p.kind==='truck'){
  box(0,1.08,0,3.28,1.12,9.92,ink,6);
  box(0,1.91,-1.92,3.5,1.73,6.18,'#743820',3);
  box(0,2.52,2.43,3.37,2.73,3.07,'#bf6125',3);
  box(0,3.15,3.99,3.22,.85,.08,'#162630',5);
  box(0,2.04,4.47,3.19,1.31,1.24,rust,3);
  box(0,1.48,5.11,3.64,.58,.39,rail,4);
  box(0,2.19,5.11,2.04,.81,.09,ink,6);
  for(let j=-4;j<=4;j++)box(.22*j,2.21,5.18,.073,.74,.09,rail,4);
  for(let s of [-1,1]){
   for(let z of [-3.65,-1.63,3.36]){
    const P=x=>[s*x,.947,z];
    pipe(P(1.2),P(1.97),.951,ink,6,full?16:8);
    pipe(P(1.97),P(2.02),.59,rail,4,12);
    pipe(P(2.02),P(2.045),.32,rust,4,10)
   }
   box(s*1.703,3.13,2.87,.08,.94,1.91,'#243238',5);
   box(s*1.26,2.25,5.121,.37,.29,.119,light,8);
   box(s*1.29,1.93,-5.047,.47,.27,.1,hot,8);
   rod([s*1.531,1.62,.57],[s*1.531,4.43,.57],.18,ink);
   for(let j=0;j<6;j++){
    box(s*1.776,2.032,-4.65+j,.09,1.74,.112,rail,4);
    box(s*1.8,2.47,-4.32+j,.09,.184,.42,gold,8)
   }
   box(s*1.21,4.01,2.71,.51,.21,.31,gold,8)
  }
 }else if(p.kind==='wagon'){
  box(0,0,0,2.94,1.19,2.41,'#4f554a',3);
  box(0,.15,1.22,2.49,.46,.16,ink,6);
  box(0,.15,1.33,1.69,.13,.08,p.color,8);
  box(0,-.54,.91,.86,.77,.86,rail,4);
  pipe([0,-.55,1.31],[0,-.55,1.56],.27,p.color,8,10);
  for(let s of [-1,1]){
   box(s*1.8,0,0,1.44,.26,.78,rust,3);
   const x=s*2.6;
   for(let [y,r,c,m] of [[-.42,.86,ink,6],[-.21,.91,gold,3],[.04,.85,rail,4],[.32,.76,ink,6]])
    pipe([x,y,0],[x,y+.21,0],r,c,m,14);
   pipe([x,-.51,0],[x,-.47,0],.63,'#6ce7ff',8,12);
   for(let j=0;j<6;j++)box(s*1.49,.02,-.83+.31*j,.08,.59,.085,ink,6);
   rod([s*.87,.31,-.71],[s*1.22,1.27,-1.18],.052,rail)
  }
 }
}
function drawWeather(){
 const k=storm?.density||0;
 if(!k)return;
 ctx.save();
 const dust=storm.label==='Sand'?'#a96e41':'#746863';
 ctx.globalAlpha=k*(tier&&!gpuFailed?.26:.91);ctx.fillStyle=dust;ctx.fillRect(0,0,W,H);
 const r=rng(939),n=tier?165:70;
 ctx.fillStyle='#f7ddae';
 for(let j=0;j<n;j++){
  const x=(r()+clock*(.62+r()*.34))%1,y=(r()+clock*.12)%1;
  ctx.globalAlpha=k*(.13+r()*.27);ctx.fillRect(x*W,y*H,4+r()*29,1+r()*2)
 }
 // Tail lamps and the radar remain legible at the peak of the storm.
 for(let o of cars){
  if(!o.hp||dist(o,me)>41)continue;
  for(let s of [-1,1]){
   const q=offset(o,s*.71,-2.45),[x,y,z]=point(q.x,o.y+.8,q.z);
   if(z<2||cos(o.a-cam.a)<.14)continue;
   let a=W*.5+x*F/z,b=horizon+y*F/z,R=Math.max(2,F*.142/z);
   for(let i of [3,1]){
    ctx.globalAlpha=k*(i===1?.94:.24);ctx.fillStyle=i===1?'#ff3614':'#ff481b';
    ctx.fillRect(a-R*i,b-R*.39*i,R*2*i,R*.84*i)
   }
  }
 }
 ctx.restore()
}

// Timed attachments appear fully extended in the showroom. The same mesh
// moves to the bumper in play for the duration of the activated effect.
function frontSlot(o,show){
 return show?(o.slot===15||o.slot===16?o.slot:0):o.scoop?16:o.plough?15:0
}
function frontMesh(w,box,pipe,face){
 const ramp=w===16,steel='#736e63',dark='#232323',edge='#f7a11d',light=armory[w][3];
 const strut=(a,b,r,c,m=4)=>pipe(a,b,r,c,m,7);
 for(let s of [-1,1]){
  const A=(x,t,lift=0)=>[s*x,.14+1.87*t+lift,4.18-1.9*t];
  const B=(x,t,lift=0)=>[s*x,.16+t*1.22+lift,3.6-x*.5-.25*t];
  const P=ramp?A:B;
  for(let j=0;j<4;j++){
   let x=j*.41;
   face(P(x,0),P(x+.405,0),P(x+.405,1),P(x,1),j%2?steel:'#544d42',4);
   strut(P(x,.03,.014),P(x,.97,.014),.029,dark);
   for(let h of [.1,.9])strut(P(x+.19,h),P(x+.19,h,.047),.044,'#c9bc95')
  }
  strut(P(0,1),P(1.64,1),.083,edge,3);
  strut(P(0,0),P(1.64,0),.084,dark);
  strut(P(1.64,0),P(1.64,1),.084,edge,3);
  strut([s*1.26,.41,1.6],P(1.55,.75),.105,dark);
  strut([s*1.38,.47,1.98],P(1.56,.64),.066,'#b6c5bf');
  if(ramp){
   for(let j=1;j<=7;j++)strut(A(.03,j/8,.049),A(1.58,j/8,.049),.033,dark);
   strut(A(1.61,0),[s*1.61,.23,2.31],.091,dark);
   strut([s*1.61,.23,2.31],A(1.61,1),.091,dark);
   for(let j of [.2,.5,.8])strut(A(.03,j,.1),A(.63,j+.12,.1),.057,light,8)
  }else{
   for(let j=0;j<4;j++){
    let x=.21+j*.41,q=B(x,.28);
    pipe(q,[q[0],q[1]+.134,q[2]+.68],.159,'#b6aa90',4,7,.009);
    strut(B(x,.66,.03),B(x+.17,.93,.03),.079,j%2?edge:dark,3)
   }
  }
  box(s*1.64,ramp?1.89:1.26,ramp?2.32:2.48,.14,.17,.19,light,8)
 }
}
function rig(w,y,box,pipe,oval,full){
 const steel='#77756c',iron='#373735',black='#151718',rust='#87452a';
 if(w===15||w===16)return;
 let hue=armory[w][3];
 pipe([0,y-.058,-.32],[0,y+.085,-.32],.365,iron,4,14,.285);
 pipe([0,y+.085,-.32],[0,y+.12,-.32],.292,hue,8,14);
 let Y=y+.31;
 if(w>=9){
  if(w===9||w===11||w===12){
   pipe([0,Y,-.68],[0,Y,.74],.184,steel,4,10,w===9?.128:.213);
   for(let i=0;i<5;i++)pipe([0,Y,i*.18-.3],[0,Y,i*.18-.24],.219,i%2?hue:iron,i%2?8:4,10);
   for(let s of [-1,1]){
    if(w===9)pipe([s*.36,Y,-.72],[s*.36,Y,.18],.198,'#276293',4,10);
    if(w===11)pipe([0,Y,1.17],[s*.26,Y,.69],.022,hue,8,5,.065);
    if(w===12)box(s*.23,Y,.81,.17,.32,.57,hue,8)
   }
  }else if(w===10){
   for(let j=0;j<3;j++)pipe([0,Y+j*.16,-.28],[0,Y+.07+j*.16,-.28],.44-j*.07,hue,8,16)
  }else if(w===17){
   for(let s of [-1,1]){pipe([0,Y,-.32],[s*.52,Y,-.32],.074,steel);
    pipe([s*.52,Y,-.32],[s*.52,Y+.06,-.32],.28,hue,8,10)}
  }else{
   for(let s of [-1,1]){
    if(w===13)pipe([s*.29,Y,-.93],[s*.29,Y,.23],.26,'#a64725',4,12);
    if(w===14){
     box(s*.34,Y,-.23,.63,.14,.69,steel,4);
     for(let j=0;j<3;j++)pipe([s*(.15+.19*j),Y,-.21],[s*(.15+.19*j),Y+(w===16?.13:.35),.32],.086,hue,8,5,.012)
    }
    if(w===18)pipe([s*.22,Y-.2,-.32],[s*.22,Y+.32,-.32],.138,steel);
    box(s*.28,Y,-.61,.39,.15,.072,hue,8)
   }
  }
 }else if(w===0){
 for(let side of [-1,1]){
 let x=.21*side;
 box(x,Y,-.33,.24,.26,.78,iron,4);
 box(x,Y+.1,-.36,.17,.112,.65,steel,4);
 pipe([x,Y,0],[x,Y,.86],.077,black,4,10);
 for(let j=0;j<6;j++)pipe([x,Y,.055+j*.095],[x,Y,.09+j*.095],.092,steel,4,8);
 box(x,Y,-.73,.162,.078,.025,hue,8)
 }
 }else if(w===4||w===5){
 for(let side of [-1,1]){
 let x=side*.386;
 box(x,Y,-.3,.62,.5,1.05,iron,4);
 for(let j of [-1,1])for(let k of [-1,1]){
 let X=x+j*.134,H=Y+k*.119;
 pipe([X,H,-.89],[X,H,.46],.133,steel,4,10);
 pipe([X,H,-.912],[X,H,-.891],.105,black,6,10);
 pipe([X,H,-.919],[X,H,-.912],.065,hue,8,10);
 pipe([X,H,.46],[X,H,.73],.109,w===4?rust:'#8d738e',3,9,.018)
 }
 for(let z of [-.58,.07])box(x,Y,z,.654,.57,.052,black,6)
 }
 if(w===5)oval(0,Y+.3,-.18,.174,.174,.174,hue,8)
 }else if(w===6||w===2){
 for(let s of [-1,1]){
 let x=s*.356;
 pipe([x,Y,-.76],[x,Y,.14],.25,w===6?'#a33417':iron,3,14);
 oval(x,Y,-.76,.234,.235,.139,iron,4);
 for(let z of [-.68,-.23])pipe([x,Y,z],[x,Y,z+.065],.268,black,4,12);
 pipe([x,Y,-.9],[x,Y,-.918],.102,hue,8,12)
 }
 if(w===6)pipe([0,Y+.16,-.61],[0,Y+.16,.84],.131,steel,4,12,.21)
 }else if(w===1){
 pipe([0,Y,-.87],[0,Y,.8],.256,iron,4,12,.2);
 for(let j=0;j<6;j++)pipe([0,Y,-.77+j*.22],[0,Y,-.72+j*.22],.266,j%2?hue:steel,j%2?8:4,12)
 }else{
 for(let s of [-1,1]){
 let x=s*(w===3?.41:.29);
 pipe([0,y+.09,-.32],[x,Y+.51,-.26],.091,steel,4,9);
 for(let j=0;j<4;j++)pipe([x,Y+j*.106,-.26],[x,Y+.046+j*.106,-.26],.143,j%2?hue:iron,j%2?8:4,12);
 oval(x,Y+.51,-.26,.127,.12,.12,hue,8)
 }
 if(w===8)pipe([0,Y,-.46],[0,Y+.61,-.46],.18,hue,8,6,.024)
 }
 if(!full)return;
 // Distinct broken-metal housings, coloured telltales and salvaged trim.
 for(let s of [-1,1]){
  const rail=(a,b,r,c,m=4)=>pipe(a,b,r,c,m,7);
  box(s*.355,y+.063,-.31,.119,.11,.71,iron,4);
  for(let j=0;j<4;j++)box(s*.42,y+.067,-.56+j*.16,.028,.054,.074,j===0?hue:'#c6ae7e',j===0?8:4);
  if(w===0||w===1||w===6||w===9||w===11){
   let x=w===0?s*.21:0,z=w===0?.873:w===9?.759:.852,r=w===0?.103:.174;
   if(s>0||w===0){
    rail([x,Y,z-.124],[x,Y,z],r,steel);
    rail([x,Y,z],[x,Y,z+.025],r*.82,black,6);
    rail([x,Y,z+.026],[x,Y,z+.029],r*.41,hue,8)
   }
   box(s*.414,Y-.013,-.501,.157,.237,.342,w===0?'#876039':iron,3);
   for(let j=0;j<4;j++)box(s*.5,Y,-.602+.068*j,.028,.164,.037,steel,4)
  }
  if([2,6,9,13].includes(w)){
   const x=s*(w===9?.36:w===13?.29:.356);
   for(let z of [-.58,-.18])rail([x,Y,z],[x,Y,z+.041],w===9?.211:.268,'#c5af83');
   rail([x,Y+.24,-.45],[x,Y+.304,-.45],.069,hue,8)
  }
  if([3,7,8,10].includes(w)){
   let x=s*(w===3?.41:.29);
   rail([x,Y+.31,-.28],[x*1.29,Y+.676,-.44],.026,steel);
   oval(x*1.29,Y+.676,-.44,.05,.05,.05,hue,8);
   for(let j=0;j<3;j++)box(s*.46,Y-.058+j*.073,-.38,.162,.038,.45,w===8?'#95ceca':iron,4)
  }
  if(w===4||w===5){
   for(let j=0;j<4;j++)box(s*.707,Y+.178-j*.108,-.24,.037,.052,.442,j===0?hue:steel,j===0?8:4);
   for(let i of [-1,1])for(let j of [-1,1]){
    const x=s*.386+i*.134,h=Y+j*.119;
    rail([x,h,.415],[x,h,.472],.125,w===5?'#9e89aa':steel);
    rail([x,h,.546],[x,h,.583],.085,hue,8)
   }
  }
  if(w===12||w===14){
   box(s*.43,Y,-.36,.16,.19,.71,rust,3);
   for(let i=0;i<4;i++)box(s*.516,Y,-.61+i*.14,.024,.146,.064,i%2?black:steel,4)
  }
  if(w===17){
   for(let z of [-.42,.42]){
    let x=s*.578;
    rail([0,Y,-.32],[x,Y+.04,z-.31],.062,iron);
    rail([x,Y,z-.31],[x,Y+.13,z-.31],.107,steel);
    rail([x-.266,Y+.137,z-.35],[x+.266,Y+.137,z-.27],.038,black)
   }
   box(0,Y,-.306,.45,.26,.515,iron,4);box(0,Y,-.018,.22,.109,.09,hue,8)
  }
  if(w===18)for(let i=0;i<5;i++)rail([s*.22,Y-.12+i*.09,-.32],[s*.22,Y-.09+i*.09,-.32],.166,i%2?hue:iron,i%2?8:4)
 }
}
function canvasHardware(o,show=false){
 let {p,box:B,ox,oz}=model(o);
 const {block,tube,face}=canvasParts(p,B,ox,oz);
 const front=frontSlot(o,show);
 if(front)frontMesh(front,block,tube,face);
 if(o.slot!==front||!front)rig(o.slot||0,mountHeight(o)+.083,block,tube,
  (x,y,z,w,h,d,c)=>B(x,y,z,w*1.64,h*1.64,d*1.64,c,-.124),show)
}
function canvasSites(){
 for(let p of sites)if(p!==storm&&dist(p,cam)<98&&visible(p,30)){
  const {p:project,box,ox,oz}=model(p),{block,tube,face}=canvasParts(project,box,ox,oz);
  if(p===hauler||p===wagon)shadow(p,p===wagon?2.8:2,p===wagon?1.4:5.2);
  siteMesh(p,block,tube,(a,b,c,d,col,m)=>{
   if(a[1]<.14&&b[1]<.14&&c[1]<.14)poly((d?[a,b,c,d]:[a,b,c]).map(v=>project(...v)),col,0,true);
   else face(a,b,c,d,col,m)
  },false)
 }
}
