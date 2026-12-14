// Shared world-space geometry keeps Canvas and WebGL effects in sync.
function sceneEquipment(rod,quad){
 const pointAt=(o,x,y,z)=>{
  if(o.flip){let a=o.flip;[y,z]=[1+(y-1)*cos(a)-z*sin(a),(y-1)*sin(a)+z*cos(a)]}
  const p=offset(o,x,z);return [p.x,(o.y||0)+y,p.z]
 };
 const metal='#726960',dark='#24272b',stripe='#ffb442';
 const t=clock;
 for(let o of cars){
  if(!o.hp||dist(o,cam)>86)continue;
  const P=(x,y,z)=>pointAt(o,x,y,z);
  if(o.boosting){
   const tail=drivers[o.id][2]==='sport'?-2.78:-2.62;
   for(let s of [-1,1]){
    const len=2.05+.34*sin(38*t+s)+.22*cos(t*57);
    let x=s*.85,y=drivers[o.id][2]==='truck'?.53:.34;
    rod(P(x,y,tail+.08),P(x,y,tail-.47),.124,'#d6fbff',.205,true);
    rod(P(x,y,tail-.38),P(x+.05*s,y+.18,tail-len),.221,'#ff5b12',.012,true);
    rod(P(x,y+.113,tail-.42),P(x+.04*s,y+.21,tail-len*.83),.146,'#ffdf62',.018,true);
    for(let j=0;j<3;j++){
     let u=(t*4+j*.33)%1;
     rod(P(x+sin(31*t+j)*.19,y+.14+u*.16,tail-u*len),P(x,y+.16+u*.25,tail-u*len-.34),.041,'#ff8e29',.004,true)
    }
   }
  }
  if(o.jet){
   let y=mountHeight(o)+.47;
   for(let k=-2;k<=2;k++){
    let a=P(0,y,.7);
    for(let j=1;j<=5;j++){
     let u=j*.2,b=P(k*u*.9+u*sin(k+t*37)*.32,y-.76*u*u+.17*u*sin(t*41+j),u*o.jetLength);
     rod(a,b,.065+u*.06,k%2?'#66c6fb':'#c0edff',.099+u*.06,true);a=b
    }
   }
  }
  if(o.emp){
   for(let j=0;j<7;j++)rod(P(sin(j*4+t*36),1+j*.12,cos(j*4)),P(cos(t*51+j),1.4+j*.12,sin(j*3)),.024,'#73faff',.009,true)
  }
  if(o.tether){
   const from=o.tether.from,a=pointAt(from,0,mountHeight(from)+.32,1),b=P(0,1,-1.75);
   const link=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u)-.36*sin(u*PI),mix(a[2],b[2],u)];
   let count=clamp(Math.ceil(dist(o,from)*2.8),5,82);
   for(let j=0;j<count;j++)rod(link(j/count),link((j+1)/count),j%2?.082:.053,j%2?'#bdac91':'#393939')
  }
  for(let [i,j] of o.junk.entries()){
   const u=Math.min(1,j.age/.34),s=i%2?1:-1;
   let p=P(s*1.12,.85+.44*(i%3),-1.82+.52*i);
   let a=[mix(j.x,p[0],u),p[1]+sin(PI*u),mix(j.z,p[2],u)];
   let b=[a[0]+s*.25,a[1]+.34,a[2]+(j.kind==='barricade'?1.47:.34)];
   rod(a,b,j.kind==='scrap'?.16:.29,j.kind==='cone'?stripe:i%2?'#93492c':metal,j.kind==='cone'?.018:.151)
  }
  if(o.flat)rod(P(o.flat*1.1,.075,-1.63),P(o.flat*1.12,.075,-2.68),.06,'#ffa244',.008,true);
  if(o.drone){
   let y=3.42+.14*sin(t*7),p=P(0,y,-1.38);
   rod(P(0,y,-1.8),P(0,y,-1),.266,metal);
   for(let s of [-1,1]){
    const x=s*.78,a=cos(48*t+s)*.39,b=sin(48*t+s)*.39;
    rod(p,P(x,y+.1,-1.38),.064,dark);
    rod(P(x-a,y+.16,-1.38-b),P(x+a,y+.16,-1.38+b),.049,'#8bf9da',.049,true)
   }
   if(o.beam)rod(p,[o.beam.x,.82,o.beam.z],.039,'#61ffca',.156,true)
  }
  if(o.hop&&o.air)for(let s of [-1,1])for(let z of [-1.48,1.48])
   rod(P(s*.9,.53,z),P(s*.9,-.53*Math.min(1,o.y),z),.118,stripe,.071)
 }
 if(wagon?.fire>0&&wagon.target){
  let w=wagon,t=w.target;
  rod([w.x,w.y-.5,w.z],[t.x,1+t.y,t.z],.077,w.color,.035,true)
 }
 if(sites.length)for(let s of sites){
  if(dist(s,cam)>55)continue;
  if(s.kind==='acid')for(let j=0;j<14;j++){
   let x=sin(j*7)*5,z=cos(j*11)*4,h=(Math.max(0,clock)*2.3+j*.39)%1;
   rod(pointAt(s,x,.19+h*.4,z),pointAt(s,x,.23+h*.4,z),.09*(1-h),'#bbff26',.06,true)
   let height=8*(1-h);
   rod(pointAt(s,x+.19*height,height+.47,z),pointAt(s,x+.19*height-.081,height+.08,z),.014,'#aeeb48',.011,true)
  }
  if(s===wagon)for(let j of [-1,1])rod(pointAt(s,j*2.6,-.51,0),pointAt(s,j*2.6,-1.34+.16*sin(clock*20),0),.47,'#61bade',.05,true)
 }
 for(let q of roadDrops){
  if(dist(q,cam)>99)continue;
  let P=(x,y,z)=>pointAt(q,x,y,z);
  rod(P(-3.82,.11,0),P(3.82,.11,0),.12,dark);
  for(let i=-9;i<=9;i++){
   let x=i*.41;
   if(q.fire){
    rod(P(x,.18,0),P(x+.23*sin(t*12+i),1.31+.54*cos(i+t*15),.21),.34,'#ff5615',.01,true);
    rod(P(x,.2,-.19),P(x,.88+.24*sin(t*17+i),-.16),.196,'#ffd65b',.02,true)
   }else rod(P(x,.17,0),P(x+.06,.55,-.14),.117,i%2?stripe:'#d3d6d5',.008)
  }
 }
 for(let q of pulses){
  let r=(.62-q.life)*56;
  const P=j=>[q.x+sin(j*TAU/32)*r,.79,q.z+cos(j*TAU/32)*r];
  for(let j=0;j<32;j++)rod(P(j),P(j+1),.089,'#59fff6',.089,true)
 }
}
function mountHeight(o){
 if(isSpecial(o.id))return o.id===WRECKER?2.08:o.id===BLACK_DEATH?1.46:1.525;
 return o.id===4?1.62:({truck:1.94,van:2.12,sport:1.28,coupe:1.53})[drivers[o.id][2]]
}
function canvasEquipment(){
 function quad(a,b,c,d,col){poly([a,b,c,d].map(v=>point(...v)),col,-.12)}
 sceneEquipment((a,b,w,col,W=w)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const l=Math.hypot(dx,dz)||1;
  let edge=(p,n)=>[p[0]-dz/l*n,p[1],p[2]+dx/l*n];
  if(l<.01||Math.abs(dy)>.2)edge=(p,n)=>[p[0]+C*n,p[1],p[2]-S*n];
  quad(edge(a,w),edge(b,W),edge(b,-W),edge(a,-w),col)
 },quad)
}
