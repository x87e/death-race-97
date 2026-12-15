function build(){
 course=maps[save.map];driver=drivers[chosen];sky=null;track=[];props=[];
 const points=course[5].map(([x,z])=>[2*MAP_SCALE*x,2*MAP_SCALE*z]) /* Circuit outline in metres, MAP_SCALE larger. */,n=points.length,r=rng(44+save.map);
 for(let i=0;i<n;i++){
 let p=[-1,0,1,2].map(k=>points[(i+k+n)%n]),count=Math.ceil(Math.hypot(p[1][0]-p[2][0],p[1][1]-p[2][1])/7);
 for(let j=0;j<count;j++){let t=j/count;function evalAxis(k){let [a,b,c,d]=p.map(v=>v[k]);return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-a-3*c+d)))}
 track.push({x:evalAxis(0),z:evalAxis(1)})}}
 track.forEach((p,i)=>{let a=at(i-1),b=at(i+1);p.a=Math.atan2(b.x-a.x,b.z-a.z);p.i=i});
 track.forEach((p,i)=>{if(i%3===0){let q=offset(p,(r()<.5?-1:1)*(28+ROAD_WIDENING+r()*40));if(dist(q,nearest(q))>25+ROAD_WIDENING)props.push({...q,w:5+r()*13,h:8+r()*34,t:i%5})}});routes();solids();setHazards()
}
function at(i){return track[(i%track.length+track.length)%track.length]}
function offset(p,d,f=0){return {x:p.x+cos(p.a)*d+sin(p.a)*f,z:p.z-sin(p.a)*d+cos(p.a)*f,a:p.a}}
function nearest(o){let best=Infinity,q;for(let p of track){let d=(p.x-o.x)**2+(p.z-o.z)**2;if(d<best){best=d;q=p}}return q}
