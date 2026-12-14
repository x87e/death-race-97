// Small shared geometry vocabulary for the GPU and canvas renderers.
function warningPlate(kind,deck,spire){
 const ink=hazardInk[kind];
 function patch(x,z,w,d,color,y=.105){
  deck([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]],color,y)
 }
 if(kind==='oil'){
  for(let k=0;k<4;k++){
   let edge=[];
   for(let j=0;j<23;j++){
    let a=TAU*j/23,r=1+.07*sin(7*a)+.09*cos(4*a);
    edge.push([(2.7-.43*k)*sin(a)*r+.15*k,(3.46-.51*k)*cos(a)*r])
   }
   deck(edge,['#120e1e','#37304c','#204248','#161520'][k],.081+k*.009)
  }
  for(let i=-1;i<=1;i++)for(let j=0;j<6;j++)
   patch(i*1.3+.32*sin(j*1.41),j*.47-1.33,.151,.25,ink,.14)
 }else{
  patch(0,0,2.68,3.72,'#101215',.08);
  if(kind==='pit'){
   patch(0,0,2.38,3.38,'#565049',.09);
   patch(0,.17,2.21,3.12,'#030405',.103);
   for(let j=-3;j<=3;j++)for(let i=-2;i<=2;i++)spire(i*.89,j*.96);
  }else{
   for(let z of [-2.5,-.4,1.7])for(let s of [-1,1])
    deck([[0,z+.68],[s*2,z-.35],[s*2,z+.34],[0,z+1.38]],ink,.13)
  }
 }
 for(let s of [-1,1]){
  for(let i=-3;i<=3;i++)patch(s*2.55,i*1.04,.14,.32,ink,.14);
  for(let i=-2;i<=2;i++)patch(i*1.06,s*3.54,.32,.12,ink,.14)
 }
}
function spaceSite(o,box,disc){
 const moon=save.map===3,steel='#555967',dark='#222535',sun='#ffc65a',ice='#87d9ff',mint='#67ffd3';
 let r=o.w*.444;
 if(moon&&o.t<3){
  // Airlocked habitats with a pressure dome, observation belt and mast.
  disc(0,r*.52,r,r,'#999da6');
  disc(r*.52,r*.68,r,r*.99,dark);
  disc(r*.68,r*.73,r,r,ice,true);
  for(let j=0;j<5;j++)disc(r*(.73+.145*j),r*(.875+.145*j),r*cos(j*.29),r*cos((j+1)*.29),j===2?steel:'#bdc1ba');
  box(0,r*1.74,0,.14,.79*r,.14,steel);box(0,r*2.15,0,.25,.24,.25,sun,8);
  box(0,1,-r,2.26,2,.52,dark);box(0,2.12,-r,2.4,.2,.62,sun,8)
 }else if(moon){
  box(0,3,0,1,6,1,steel);
  for(let k=-1;k<=1;k++){
   let y=4.2+k*.85,z=k*r*.41;
   box(0,y,z,r*1.92,.32,r*.41,'#283f71',5);
   for(let i=-3;i<=3;i++)box(i*r*.31,y+.17,z,.068,.04,r*.41,'#97a4ad')
  }
  box(0,1,0,r*1.56,2,r*1.23,'#6b675b')
 }else if(o.t%2===0){
  // Grounded scouts, dark cockpits and missing panels.
  disc(-.1,r*.37,r*.38,r,steel);disc(r*.37,r*.46,r,r,dark);
  disc(r*.46,r*.64,r,r*.49,'#878477');disc(r*.64,r*.87,r*.43,r*.22,'#254e4d');
  for(let i=0;i<11;i+=1)if(i%4)box(r*.98*sin(i*.571),r*.417,r*.98*cos(i*.571),r*.14,.16,r*.14,mint,8)
 }else{
  box(0,r*.38,0,1.72*r,.76*r,1.47*r,'#625c51');
  box(0,r*.78,0,1.78*r,.14*r,1.54*r,dark);
  disc(r*.82,r*1.36,r*.26,r*.16,steel);disc(r*1.36,r*1.62,r*.1,r*.64,'#b5afa1');
  box(0,r*1.6,0,.13,r*.6,.13,dark);box(0,r*1.92,0,.23,.19,.23,sun,8);
  box(0,r*.31,-.75*r,r*.87,r*.62,.22,dark)
 }
}
function mothership(box,disc){
 const hull='#3a3f48',trim='#736975',cyan='#6df8cc',dark='#0d1924';
 disc(8.3,11.6,29,39,hull);disc(11.6,12.3,39,39,dark);
 disc(12.3,12.6,39,39,cyan,true);disc(12.6,18,39,16,trim);
 disc(18,21,14,10,'#19424a');disc(21,22,10,4,hull);
 for(let s of [-1,1]){
  box(s*13,4.26,0,4,8.52,54,hull);
  for(let j=-4;j<=4;j++){
   box(s*10.98,4,j*6,.39,8,1.26,dark);
   box(s*10.73,3.8,j*6,.12,6.9,.23,cyan,8);
   box(s*8.18,7.84,j*6,5.6,1.1,1.63,trim);
   box(s*8.18,7.26,j*6,4.3,.12,.45,cyan,8);
   box(s*12,4,j*6,4.25,7.85,.68,hull);
  }
  box(s*10.68,.34,0,.46,.19,54,cyan,8);
  box(s*4,8.22,0,.45,.2,56,cyan,8);
  for(let j of [-1,1]){
   box(s*13,4,j*27.08,3.8,7.97,.22,dark);
   for(let k=0;k<6;k++)box(s*13,1.4+k,j*27.28,1.85,.24,.21,cyan,8)
  }
 }
 for(let k=0;k<32;k++){
  let a=k*TAU/32;
  box(38.45*sin(a),11.93,38.45*cos(a),1.85,.42,1.85,k%5?cyan:dark,8)
 }
}
