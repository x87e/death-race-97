// Specials use the same body stations in both renderers. +z is the nose.
// Icons are compact side elevations so the cars stay recognisable on phones.
function specialIcon(id){
 const van=id===WRECKER,black=id===BLACK_DEATH;
 const body=van?
 '<path fill="#ffca19" d="M14 52V21L19 17H86L96 36L113 38V53Z"/><path d="M70 35V20H84L92 35ZM11 46H115M26 17V11H68V17M38 11V7H61V11"/><path fill="#352e23" d="M24 25H56V28H24ZM31 30H61V32H31Z"/>':
 black?
 '<path fill="#0b0f17" stroke="#a8b0b9" d="M5 52L7 37L33 32L47 24H69L87 36L108 40L123 47L120 52Z"/><path d="M9 38L6 32H24M46 26H68L81 36H43Z"/><path stroke="#ff3925" stroke-width="3" d="M111 45H122"/>':
 '<path fill="#b9c1c3" d="M7 51V36L31 34L40 24H69L90 36L122 40L126 51Z"/><path d="M5 27L28 33V36H7ZM41 36V26H68L84 36ZM9 43H120M34 34V20H50M30 26V15"/><path stroke="#e48e3b" d="M10 35H29"/>';
 return '<svg aria-hidden="true" viewBox="0 0 128 66" fill="#273444" stroke="#151719" stroke-width="1.8" stroke-linejoin="round"><path stroke="#746b5c" d="M4 61H124"/>'+body+
 [29,97].map(x=>'<circle cx="'+x+'" cy="51" r="10" fill="#101013" stroke="#555457"/><circle cx="'+x+'" cy="51" r="6" fill="'+(black?'#454d56':'#d3c9ac')+'"/><circle cx="'+x+'" cy="51" r="2"/>').join('')+'</svg>'
}
function wheelSize(id){return id===WRECKER?.39:drivers[id]?.[2]==='truck'?.58:.465}
function specialBody(o,face,box,pipe,panel,full){
 const van=o.id===WRECKER,black=o.id===BLACK_DEATH,silver=o.id===TIME_SMASHER,dead=o.hp<=0;
 const paint=dead?'#3b3129':o.color,rubber='#111215',ink='#080b0d',steel='#737d82',bright='#d5d6cc',glass=dead?ink:'#293d4a',
 trim=van?'#b37e19':black?'#303840':'#747d82',red=dead?ink:'#e12715',lamp=dead?ink:'#fff0c8';
 const sides=[-1,1],r=wheelSize(o.id),width=van?.93:1.13;
 // A custom build (builder.js) swaps these stock parts for its own: fits(slot).
 const look=o.build?buildLook(o.build):null,fits=slot=>lookFits(look,slot),alloy=look?.alloy,
  rimStyle=look&&look.wheels!=='stock'?look.wheels:null;
 const wire=(pts,d,c,m=4)=>{for(let j=1;j<pts.length;j++)pipe(pts[j-1],pts[j],d,c,m,full?7:4)};
 const across=(z,y,w)=>[[-w,y,z],[w,y,z]];
 // Transverse stations [z, half-width, shoulder, centre height]. Crown the
 // bonnet, crease the shoulders, and tuck the sills behind the tyres.
 const stations=van?[[-2.21,.86,1.21,1.27],[-2.08,.93,1.23,1.29],[.92,.93,1.23,1.28],[1.94,.91,1.10,1.16],[2.09,.85,1.06,1.11]]:
 black?[[-2.51,.97,.92,1.01],[-2.28,1.12,.97,1.04],[-1.4,1.13,.99,1.06],[.88,1.13,.96,1.04],[1.56,1.11,.955,1.01],[2.19,1.07,.82,.89],[2.53,.96,.66,.75]]:
 [[-2.4,1.05,1.03,1.12],[-2.16,1.13,1.06,1.16],[-.85,1.13,1.06,1.15],[1.08,1.13,1.03,1.11],[1.88,1.12,.995,1.055],[2.73,1.06,.92,.995]];
 const floor=van?.435:.315;
 function ring([z,w,h,t]){
  return [[-w+.075,floor,z],[-w,h-.15,z],[-w,h,z],[-w+.12,t-.016,z],[0,t,z],[w-.12,t-.016,z],[w,h,z],[w,h-.15,z],[w-.075,floor,z]]
 }
 let last;
 for(let q of stations){
  const row=ring(q);
  if(last)for(let j=0;j<row.length-1;j++)face(last[j],row[j],row[j+1],last[j+1],j===0||j===7?(black?paint:trim):paint,3);
  if(!last||q===stations.at(-1))for(let j=2;j<row.length;j++)face(row[0],row[j-1],row[j],null,paint,3);
  last=row
 }
 box(0,floor,silver?.17:.01,2*width-.24,.1,van?4.07:silver?4.94:4.62,rubber,6);
 // Glazed cabin, pillars, rain gutters and roof return.
 const [tail,back,front,cowl,base,roof,bw,rw]=van?[-2.17,-2.05,.58,.98,1.22,2.08,.9,.806]:
  black?[-2.24,-.86,.12,1.19,.995,1.46,1.007,.84]:[-1.68,-.96,.26,1.21,1.07,1.525,1.025,.85];
 const A=across(tail,base,bw),B=across(back,roof,rw),C=across(front,roof,rw),D=across(cowl,base,bw);
 face(...A,B[1],B[0],glass,5);face(...C,D[1],D[0],glass,5);
 face(...B,C[1],C[0],paint,3);
 wire(C,.039,paint);wire(B,.041,paint);wire(D,.031,rubber);
 for(let i=0;i<2;i++){
  let s=sides[i],x=s*width;
  const post=van?-.34:black?-.67:-.77;
  face(van?[s*bw,base,post]:A[i],van?[s*rw,roof,post+.04]:B[i],C[i],D[i],glass,5);
  wire([A[i],B[i],C[i],D[i]],van?.051:.042,paint,3);
  wire([A[i],D[i]],.036,paint,3);
  wire([[s*bw,base,post],[s*rw,roof,post+.04]],.053,paint,3);
  if(van){
   face(A[i],B[i],[s*rw,roof,post+.04],[s*bw,base,post],paint,3);
   wire([[s*bw,base,.59],[s*rw,roof,.42]],.018,rubber);
  }
  // Breakaway mirrors, handles and rocker panels.
  panel(i+1,()=>{
   const z=van?1.55:cowl-.24,y=van?1.38:base+.075;
   pipe([s*(width-.15),y-.12,z-.1],[s*(width+.07),y,z],.022,steel);
   box(s*(width+.09),y,z,.225,.105,.118,van?bright:rubber,4);
   box(x,base-.10,post+.17,.046,.046,.21,van?bright:ink,4);
   box(x*.962,floor+.038,0,.075,.095,1.92,van?trim:rubber,4)
  });
  if(full){
   wire([[x,base-.055,post],[x,.84,post-.06],[x*.965,floor+.08,post-.12],[x*.965,floor+.08,.86],[x,.84,.935],[x,base-.04,cowl-.16]],.009,ink);
   wire([[s*.08,base+.04,cowl-.014],[s*.88,base+.056,cowl-.044]],.013,rubber);
  }
  // Two rear wheels. The van has one centrally steered front wheel.
  for(let end of sides){
   if(van&&end>0&&i)continue;
   const single=van&&end>0,z=end*1.55,hub=single?0:s*(van?.86:1.03),half=van?.134:.185;
   const disc=(a,b,R,c,m=4,N=full?32:12)=>pipe([hub+s*a,r,z],[hub+s*b,r,z],R,c,10+m,N);
   disc(-half,half,r,rubber,6);
   if(single)continue;
   disc(half,half+.016,r*.84,'#222224',6);
   disc(half+.016,half+.024,r*.695,alloy||(van?'#e6d2a4':bright));
   disc(half+.024,half+.032,r*.625,alloy?(rimStyle?ink:alloy):black?rubber:van?'#c6a76c':steel);
   disc(half+.032,half+.055,r*.257,alloy||(black?ink:bright));
   disc(half+.055,half+.065,r*.122,ink);
   if(rimStyle)buildRim(rimStyle,alloy,pipe,face,s,hub+s*(half+.04),r,z,full,10);
   else if(full){
    let n=silver?28:van?5:12;
    for(let j=0;j<n;j++){
     const a=j*TAU/n,dy=cos(a)*r,dz=sin(a)*r;
     const P=(f,w)=>[hub+s*(half+w),r+dy*f,z+dz*f];
     if(silver)pipe(P(.27,.035),P(.61,.035),.013,bright,14,5);
     else pipe(P(.456,.032),P(.456,.038),van?.049:.021,black?steel:rubber,16,7)
    }
   }
   let arch=[];
   for(let j=0;j<=12;j++){
    const a=PI*j/12;
    arch.push([x*1.005,r+(r+.059)*sin(a),z+(r+.059)*cos(a)])
   }
   wire(arch,van?.035:.027,black?trim:paint,3);
   if(silver)wire(arch.map(([a,b,c])=>[a*1.027,b+.035,c]),.021,steel)
  }
 }

 // Model-specific details are grouped by damage stage just like regular cars.
 if(silver){
  box(0,.797,2.754,2.085,.285,.08,rubber,6);
  if(!fits('bumper')){
  box(0,.535,2.763,2.205,.213,.167,'#383c40',6);
  box(0,.713,2.86,2.17,.044,.055,bright,4);
  }
  box(0,.766,-2.414,2.117,.346,.095,rubber,6);
  box(0,.79,-2.47,.463,.208,.034,'#d17a3c',4);
  if(full&&!fits('grille'))for(let j=0;j<6;j++)box(0,.71+.036*j,2.8,.84,.011,.021,steel,4);
  for(let s of sides){
   if(!fits('lamps'))for(let j=0;j<2;j++)box(s*(.586+.266*j),.829,2.81,.226,.148,.046,lamp,8);
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)box(s*(.351+.14*j),.674+k*.095,-2.474,.123,.076,.051,j===4&&!dead?'#f88715':k||dead?red:bright,k?8:4);
   box(s*1.113,.758,.13,.051,.068,4.57,rubber,6);
   box(s*.74,1.2,-1.631,.59,.213,1.06,steel,4);
   // Slanted open exhaust stacks, subdivided into six dark cells.
   panel(4,()=>{
    const x=s*.587;
    let front=across(-1.69,1.476,.231),rear=across(-2.586,1.824,.315);
    function port(points,y,z){return points.map(([u,v,w])=>[x+u,v+y,w+z])}
    let a=port(front,0,0),b=port(front,-.32,.06),c=port(rear,0,0),d=port(rear,-.737,.185);
    face(...a,c[1],c[0],'#454b51',4);face(...d,c[1],c[0],ink,6);
    for(let j of [0,1])face(a[j],b[j],d[j],c[j],'#282d30',4);
    wire([c[0],c[1],d[1],d[0],c[0]],.026,rubber);
    wire([[x,1.09,-2.43],[x,1.83,-2.604]],.021,steel);
    for(let j=1;j<=2;j++)wire(port(rear,-.246*j,.061*j-.023),.021,steel)
   });
   panel(3,()=>{
    let curve=[[s*1.066,.41,-2.479],[s*1.142,.83,-2.33],[s*1.148,1.095,-1.946],[s*1.135,1.176,-1.034],[s*.918,1.592,-.704],[s*.48,1.593,-.712]];
    wire(curve,.039,bright);
    wire(curve.map(([x,y,z])=>[x,y+.058,z-.035]),.023,rubber);
    wire([[s*1.104,.58,2.832],[s*1.15,.932,2.191],[s*1.16,1.014,1.59],[s*1.163,.893,1.202],[s*1.114,.306,.928],[s*1.123,.303,-.98]],.022,steel);
    if(full)for(let j=0;j<4;j++)wire([[s*.31,1.63,-1.61],[s*.9,1.302+j*.049,-1.75],[s*.96,1.302+j*.049,-1.26],[s*.79,1.521,-.95]],.021,['#aa3521','#1688b3','#d49938',ink][j])
   });
   pipe([s*.77,.364,-2.29],[s*.77,.364,-2.57],.079,steel);
  }
  panel(3,()=>{
   if(!fits('roof')){   // Rear-deck reactor: a build's roof or trunk gear takes its place.
   box(0,1.277,-1.666,1.23,.259,.875,rubber,6);
   pipe([0,1.345,-1.61],[0,1.531,-1.61],.437,steel,4,20);
   pipe([0,1.531,-1.61],[0,1.642,-1.61],.312,rubber,6,16);
   pipe([0,1.642,-1.61],[0,1.936,-1.61],.101,bright,4);
   }
   if(!fits('bonnet')){
   box(0,1.107,1.98,.965,.119,.599,'#53473a',4);
   for(let j=-2;j<=2;j++){
    let x=j*.166;
    pipe([x,1.119,1.789],[x,1.237,1.789],.067,steel);
    wire([[x,1.21,1.79],[x,1.319,1.9],[x,1.273,2.05],[x,1.172,2.135]],.019,j%2?rubber:'#955528')
   }
   }
  })
 }else if(black){
  // The nose runs forward to a shallow central point beneath the scanner.
  for(let s of sides){
   face([0,.751,2.522],[s*.977,.665,2.522],[s*.86,.534,2.607],[0,.517,2.767],paint,3);
   face([0,.517,2.767],[s*.86,.534,2.607],[s*.953,.31,2.612],[0,.28,2.726],ink,6);
   wire([[0,.284,2.754],[s*.966,.311,2.643],[s*1.071,.321,2.15]],.042,trim);
   face([s*.277,.895,2.178],[s*.96,.875,2.193],[s*.88,.738,2.513],[s*.273,.759,2.524],trim,3);
   face([0,1.047,1.157],[s*.434,1.115,1.146],[s*.262,.889,2.218],[0,.867,2.282],paint,3);
   wire([[s*.525,1.057,1.154],[s*.346,.927,2.083],[s*.181,.738,2.578]],.016,trim);
   if(!fits('lamps'))for(let j=0;j<2;j++)box(s*(.479+.211*j),.42,2.707-j*.034,.167,.078,.041,lamp,8);
   box(s*1.088,.654,2.078,.041,.057,.235,dead?ink:'#ffb22d',8);
   box(s*1.102,.587,-.05,.053,.044,4.017,trim,4);
   wire([[s*.041,1.476,-.826],[s*.041,1.476,.087]],.02,rubber);
   if(full)for(let j=0;j<5;j++)wire([[s*.951,1.159,-1.39+j*.09],[s*.992,1.061,-1.481+j*.09]],.017,trim)
  }
  if(!fits('grille')){   // Scanner bar: a build grille takes its place.
  box(0,.744,2.543,.827,.119,.087,ink,6);
  for(let j=-5;j<=5;j++)box(j*.068,.744,2.591,.06,.068,.024,dead?ink:'#790d09',dead?6:9);
  }
  box(0,.775,-2.533,1.954,.258,.082,rubber,6);
  for(let s of sides)for(let j=0;j<7;j++)box(s*(.238+j*.108),.786,-2.578,.089,.107,.017,dead?ink:'#951012',8);
  if(!fits('wing'))panel(4,()=>{
   for(let s of sides)box(s*.845,1.084,-2.28,.087,.201,.221,paint,3);
   box(0,1.179,-2.309,2.185,.068,.264,paint,3)
  })
 }else{
  // Small panel van with twin round lamps, inset cargo panels and roof load.
  box(0,1.099,2.078,1.562,.095,.082,paint,3);
  box(0,.946,-2.23,1.282,.728,.053,trim,3);
  box(0,.948,-2.265,1.24,.697,.049,paint,3);
  box(0,1.019,-2.3,.252,.046,.05,bright,4);
  box(0,.721,-2.305,.568,.169,.053,'#e9c785',4);
  for(let s of sides){
   let x=s*.715;
   pipe([x,1.021,1.68],[x,1.021,2.139],.197,paint,3,18);
   if(!fits('lamps')){
   pipe([x,1.021,2.138],[x,1.021,2.171],.169,bright,4,20);
   pipe([x,1.021,2.17],[x,1.021,2.209],.133,lamp,8,20,.115);
   pipe([x,.748,2.078],[x,.748,2.142],.06,dead?ink:'#ff6f24',8);
   }else pipe([x,1.021,2.138],[x,1.021,2.15],.17,'#151718',6,20);   // Blanked lamp pods.
   if(!fits('grille')){
   box(s*.352,.731,2.102,.531,.123,.054,rubber,6);
   for(let j=0;j<3;j++)box(s*.352,.696+.033*j,2.134,.503,.009,.017,steel,4);
   }
   box(s*.783,.848,-2.236,.121,.324,.075,rubber,6);
   box(s*.783,.841,-2.283,.093,.229,.023,red,8);
   wire([[s*.932,.891,-2.03],[s*.932,.89,.839],[s*.909,.899,1.92]],.014,trim);
   // Hand-painted diagonal cargo stripe and stencil reading "SCRAP".
   let P=(z,y)=>[s*(.91-(y-base)*.108),y,z];
   let corners=[P(-2.028,1.347),P(-1.955,1.982),P(-.431,1.982),P(-.452,1.347)];
   wire([...corners,corners[0]],.022,trim);
   if(full&&!o.build?.text?.trim()){
    const letters=['111100111001111','111100100100111','110101110101101','010101111101101','110101110100100'];
    for(let l=0;l<5;l++)for(let j=0;j<15;j++)if(letters[l][j]==='1'){
     let u=(l*4+j%3-9)*.071,z=-1.27+s*u,y=1.732+u*.164-Math.floor(j/3)*.048;
     face(P(z,y),P(z+.074,y),P(z+.074,y+.053),P(z,y+.053),'#382d22',6)
    }
    const rand=rng(764+s);
    for(let j=0;j<43;j++){
     const z=rand()*3.661-1.898,y=.905+rand()*.22,x=s*.938;
     face([x,y,z],[x,y+.034*rand(),z+.068],[x,y-.062*rand(),z+.167*rand()],null,j%3?trim:'#62412d',6)
    }
   }
  }
  if(!fits('roof'))panel(4,()=>{
   for(let s of sides){
    for(let y of [2.148,2.338])wire([[s*.677,y,-1.984],[s*.677,y,-.904]],.025,rubber);
    for(let z of [-1.984,-.904]){
     wire([[s*.677,2.085,z],[s*.677,2.338,z]],.025,steel);
     wire(across(z,2.148,.677),.031,rubber)
    }
   }
   box(0,2.294,-1.463,1.097,.261,.742,'#774332',6);
   box(0,2.407,-1.463,1.109,.042,.756,'#512f1f',6);
   for(let s of sides)box(s*.348,2.302,-1.463,.057,.296,.766,rubber,6)
  })
 }
 panel(5,()=>box(0,van?.553:.473,van?-2.254:black?-2.547:-2.46,van?1.95:2.16,van?.099:.178,.165,van?steel:rubber,van?4:6));
 if(van)box(0,.562,2.156,1.994,.104,.136,steel,4);
 if(look){
  // Build parts sit on this body's own measurements (BUILD_BASES in builder.js).
  const d=buildDims(o.id,{});
  regularLook(look,{box,pipe,face,panel,d,dead,paint,full,far:false,id:o.id});
  buildExtras(look,{box,pipe,face,panel,d,dead,paint,full,far:false,id:o.id});
  if(o.build.text?.trim())for(const s of sides)panel(s<0?1:2,()=>buildSideText(o.build.text,(x,y,z,w,h,l,c,m)=>{if(Math.sign(x)===s)box(x,y,z,w,h,l,c,m)},d.doorX+buildTextLift(o.build),d.doorY,d.doorZ,1.5,buildTextColour(o.build.trim==='armour'?'#77756c':paint)))
 }
 if(o.kit&&!fits('wing'))panel(4,()=>{
  let h=van?2.59:black?1.405:1.963,z=van?-2.104:-2.303;
  for(let s of sides)box(s*.806,h-.266,z,.056,.521,.083,steel,4);
  box(0,h,z,2.257,.077,.218,paint,3)
 })
}

// Canvas uses projected discs for tyres and flat ribbons for the loom.
// This keeps the Low path independent of GPU features and triangle counts.
function canvasSpecial(o,p,B,ox,oz,show){
 function panel(k,draw){if((o.loss||0)<k)draw()}
 const {face,block,tube}=canvasParts(p,B,ox,oz);
 specialBody(o,face,block,tube,panel,show)
}
function canvasParts(p,B,ox,oz){
 function face(a,b,c,d,col,m){
  // Split long panels for the painter's algorithm so a door won't
  // cover a closer wheel or a strip of signwriting at oblique angles.
  if(d&&m===3&&Math.abs(b[2]-c[2])>.55&&Math.abs(a[2]-d[2])>.55){
   const mid=(u,v)=>u.map((n,i)=>(n+v[i])*.5),u=mid(b,c),v=mid(a,d);
   face(a,b,u,v,col,m);face(v,u,c,d,col,m);return
  }
  if(d&&m===3&&Math.abs(a[2]-b[2])>.55&&Math.abs(d[2]-c[2])>.55){
   const mid=(u,v)=>u.map((n,i)=>(n+v[i])*.5),u=mid(a,b),v=mid(d,c);
   face(a,u,v,d,col,m);face(u,b,c,v,col,m);return
  }
  const points=(d?[a,b,c,d]:[a,b,c]).map(q=>p(...q));
  poly(points,m===5?'#304350':col,m===6?-.39:m===5?-.04:0)
 }
 function block(x,y,z,w,h,l,col,m){
  // Short segments keep the far end of the undertray behind the rear tyre.
  if(l>1.25){
   const n=Math.ceil(l/.47);
   for(let j=0;j<n;j++)B(x,y,z+l*((j+.5)/n-.5),w,h,l/n,col,.06);
   return
  }
  if(m===9)col=Math.abs(x-.329*sin(time*4.4))<.082?'#ff502c':'#850d09';
  B(x,y,z,w,h,l,col,m>=8?-.18:-.045)
 }
 function tube(a,b,r,c,m,n,r2=r){
  const wheel=m>9;
  if(wheel&&Math.abs(a[0])>.2&&a[0]*ox<0)return;
  if(wheel||r>.06){
   const axis=a[0]!==b[0]?0:a[1]!==b[1]?1:2;
   const rim=(q,r)=>Array.from({length:12},(_,j)=>{
    let v=q.slice();v[(axis+1)%3]+=r*cos(j*TAU/12);v[(axis+2)%3]+=r*sin(j*TAU/12);return p(...v)
   });
   let A=rim(a,r),D=rim(b,r2);
   if(Math.abs(a[axis]-b[axis])>.055)for(let j=0;j<12;j++){
    let k=(j+1)%12;poly([A[j],A[k],D[k],D[j]],tint(c,.7))
   }
   const near=(axis===0?ox:axis===2?oz:cam.y)>a[axis];
   poly(near===(b[axis]>a[axis])?D:A,c,wheel?-.35:-.13);return
  }
  let axis=Math.abs(a[1]-b[1])<.05?1:0;
  const edge=(q,v)=>{let u=q.slice();u[axis]+=v;return p(...u)};
  poly([edge(a,r),edge(a,-r),edge(b,-r2),edge(b,r2)],c,-.14)
 }
 return {face,block,tube}
}
