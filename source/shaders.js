const vertexShader=`
 precision highp float;
 attribute vec3 pos,nor,col;
 attribute float mat;
 uniform vec4 pose,eye,lens,light,focus,wheels,body,dent,travel;
 uniform float tilt;   // Camera pitch, radians down (0 for the level views).
 uniform float pass,loss,flip;
 varying vec3 v,n,k,local;
 varying float type;
 varying vec3 sh;
 void main(){
 local=pos;
 mat3 rot=mat3(pose.z,0.,-pose.w,0.,1.,0.,pose.w,0.,pose.z);
 vec3 P=pos,N=nor;
 // Assemblies carry a small integer tag in the material channel. Hide the
 // same triangles in the colour, reflection and shadow passes after a break.
 float section=floor(mat/32.);
 type=mat-32.*section;
 if(section>0.&&loss>=section){gl_Position=vec4(2.,2.,2.,1.);return;}

 float leftRight=smoothstep(-.95,.95,pos.x),end=smoothstep(-1.74,1.74,pos.z);
 float crush=mix(mix(dent.x,dent.y,leftRight),mix(dent.z,dent.w,leftRight),end);
 if(type>9.){
 // A negative wheel radius marks a single centred steering hub.
 bool single=wheels.z<0.&&pos.z>0.;
 float R=abs(wheels.z);
 vec2 hub=vec2(R,sign(pos.z)*1.55);
 mat2 roll=mat2(wheels.x,wheels.y,-wheels.y,wheels.x);
 P.yz=hub+roll*(P.yz-hub);
 N.yz=roll*N.yz;
 float a=pos.z>0.?wheels.w:0.;
 mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
 vec2 center=sign(pos.xz)*vec2(1.03,1.55);
 if(single)center.x=0.;
 P.xz=center+turn*(P.xz-center);
 N.xz=turn*N.xz;
 float side=single?.5:step(0.,pos.x);
 P.y+=mix(mix(travel.x,travel.y,side),mix(travel.z,travel.w,side),step(0.,pos.z));
 if(!single)P.x-=sign(pos.x)*crush*.065;
 type-=10.;
 }else if(body.w>0.){
 float fold=sin(pos.z*12.+pos.y*9.)*cos(pos.x*16.-pos.y*7.);
 float f=crush*smoothstep(.14,1.,length(pos.xz));
 P.z-=sign(pos.z)*f*(.68*pow(abs(pos.z)*.407,2.)+.055*fold);
 P.y+=f*(.11*fold+.144*sin(4.*pos.z)+.073*pos.x);
 P.x-=f*(.18*pos.x+.08*fold);
 P.y+=body.x+body.y*P.z+body.z*P.x;
 P.x-=body.z*(P.y-.63);P.z-=body.y*(P.y-.63);
 N=normalize(N+vec3(-body.z,0.,-body.y)*N.y+vec3(0.,body.y*N.z+body.z*N.x,0.)+fold*f*.26);
 }else if(body.w< -1.5){
 mat2 tumbling=mat2(cos(body.y),sin(body.y),-sin(body.y),cos(body.y));
 P.yz=tumbling*P.yz;N.yz=tumbling*N.yz;
 }else if(body.w<0.){
 mat2 fall=mat2(cos(body.x),sin(body.x),-sin(body.x),cos(body.x));
 P.yz=fall*(pos.yz-vec2(.9,0.));
 N.yz=fall*N.yz;
 }
 if(flip>0.){
 mat2 pitchRoll=mat2(cos(flip),sin(flip),-sin(flip),cos(flip));
 P.yz=vec2(1.,0.)+pitchRoll*(P.yz-vec2(1.,0.));N.yz=pitchRoll*N.yz;
 }
 v=rot*P+vec3(pose.x,focus.w,pose.y);n=rot*N;k=col;
 vec3 a=v-focus.xyz;
 vec3 side=normalize(vec3(light.z,0.,-light.x));
 sh=vec3(dot(a,side)/light.w,dot(a,cross(light.xyz,side))/light.w,-dot(a,light.xyz)/160.);
 if(pass==1.)gl_Position=vec4(sh,1.);
 else if(pass==2.||pass==4.)gl_Position=vec4(pos.xy,1.,1.);
 else{
 vec3 q=v-eye.xyz;
 float z=dot(q.xz,vec2(sin(eye.w),cos(eye.w)));
 float x=dot(q.xz,vec2(cos(eye.w),-sin(eye.w)));
 float y=q.y*cos(tilt)+z*sin(tilt);z=z*cos(tilt)-q.y*sin(tilt);   // Pitch the view down by tilt.
 gl_Position=vec4(vec2(x,y)*lens.xy+lens.zw*z,1.0002*z-.24,z);
 }
 }`;
const fragmentShader=`
 precision highp float;
 varying vec3 v,n,k,local,sh;
 varying float type;
 uniform vec4 eye,lens,light,climate,screen,player,body,dent,redInk;
 uniform float pass,tilt;
 uniform float aliveCar,region,dust;
 uniform sampler2D grain,depthMap,scene,mirror;
 float noise2(vec2 p){return texture2D(grain,p/256.).r;}
 float fBm(vec2 p){return noise2(p)*.53+noise2(p*2.07)*.26+noise2(p*4.21)*.14+noise2(p*8.33)*.07;}
 float sat(float x){return clamp(x,0.,1.);}

 vec3 sampleScene(vec2 uv){return texture2D(scene,uv).rgb;}
 float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
 vec3 bloom(vec2 uv){
 vec3 c=sampleScene(uv);float peak=max(max(c.r,c.g),c.b);
 return c*smoothstep(.76,.99,peak);
 }
 vec3 finishImage(vec2 uv){
 vec2 px=1./screen.xy;
 vec3 c=sampleScene(uv);
 vec3 nw=sampleScene(uv-px),ne=sampleScene(uv+vec2(px.x,-px.y));
 vec3 sw=sampleScene(uv+vec2(-px.x,px.y)),se=sampleScene(uv+px);
 float a=luma(nw),b=luma(ne),d=luma(sw),e=luma(se);
 float mn=min(min(a,b),min(d,e)),mx=max(max(a,b),max(d,e));
 vec2 slope=vec2(d+e-a-b,a+d-b-e);
 vec2 dir=clamp(slope/(min(abs(slope.x),abs(slope.y))+.06),vec2(-5.),vec2(5.))*px;
 vec3 edge=(sampleScene(uv+dir*.17)+sampleScene(uv-dir*.17))*.5;
 vec3 smoothEdge=edge*.5+.25*(sampleScene(uv+dir*.5)+sampleScene(uv-dir*.5));
 c=mix(c,luma(smoothEdge)<mn||luma(smoothEdge)>mx?edge:smoothEdge,smoothstep(.032,.22,mx-mn)*.86);
 vec3 glow=vec3(0.);
 for(int j=0;j<8;j++){
 float f=float(j)*.785398;vec2 delta=vec2(cos(f),sin(f))*px;
 glow+=.056*bloom(uv+delta*3.)+.031*bloom(uv+delta*8.);
 }
 vec3 streak=vec3(0.);
 for(int j=1;j<=4;j++){
 vec2 dx=vec2(px.x*float(j*j)*1.46,0.);
 streak+=bloom(uv+dx)+bloom(uv-dx);
 }
 c+=glow*.5+streak*.018;
 // Brief radial streaks under boost, strongest at the sides.
 if(screen.w>.02){
 vec2 V=(uv-vec2(.5,.606))*screen.w*.047;
 c=mix(c,(sampleScene(uv-V)+sampleScene(uv-V*.41))*.5,smoothstep(.16,.57,distance(uv,vec2(.5,.6)))*.55);
 }
 c=1.-exp(-max(c,vec3(0.))*1.58);
 c=c*(.83+.39*c);
 return c;
 }
 float testDepth(vec2 uv,float z){
 vec2 d=texture2D(depthMap,uv).rg;
 return step(z,d.r+d.g/255.);
 }
 float shade(){
 if(climate.z<1.5||max(abs(sh.x),abs(sh.y))>.995)return 1.;
 vec2 uv=sh.xy*.5+.5,dx=vec2(screen.z,0.);
 float z=sh.z*.5+.49949-(type<2.5?.00063:0.);
 float a=testDepth(uv-dx.xy,z)+testDepth(uv+dx.xy,z)+testDepth(uv-dx.yx,z)+testDepth(uv+dx.yx,z);
 return mix(1.,a*.25,sat((1.-max(abs(sh.x),abs(sh.y)))*8.));
 }
 void main(){
 if(pass==4.){gl_FragColor=vec4(finishImage(gl_FragCoord.xy/screen.xy),1.);return;}
 if(pass==1.){
 float d=gl_FragCoord.z;
 gl_FragColor=vec4(floor(d*255.)/255.,fract(d*255.),0.,1.);return;
 }
 if(pass==3.){
 if(type>3.5){
 float edge=1.-smoothstep(.46,1.,length(n.xy));
 gl_FragColor=vec4(k,edge*(type>4.5?.42:.55));return;
 }
 if(type>2.5){
 vec2 p=n.xy;float age=climate.w;
 vec2 f=vec2(p.x*2.65,p.y*1.55-age*3.06)+v.xz*1.65;
 float warp=fBm(f*1.14+fBm(f*2.22));
 float vein=fBm(f*vec2(3.3,1.8)+vec2(5.*warp,-age*2.7));
 float height=(p.y+1.)*.5;
 p.x+=.57*(warp-.48)*height+.077*sin(age*6.+p.y*3.);
 float density=1.-length(vec2(p.x*(1.63+1.04*height),p.y+.23))+.94*(warp-.5)+.7*(vein-.54);
 float glow=smoothstep(.08,.88,density);
 vec3 flame=mix(vec3(.8,.038,.002),vec3(1.,.4,.021),glow);
 flame=mix(flame,vec3(1.,.99,.76),smoothstep(.53,.91,density-.11*height));
 float mask=1.-smoothstep(.79,1.,max(abs(n.x),abs(n.y)));
 gl_FragColor=vec4(flame,mask*smoothstep(.11,.31,density)*.87);return;
 }
 float r=length(n.xy);
 float alpha=pow(max(0.,1.-r),2.);
 if(type<.5)alpha*=.84*(.12+smoothstep(.29,.72,fBm(v.xz*.23+v.y*.18-climate.w*.065)));
 else if(type<1.5)alpha*=.81;
 else alpha*=.29;
 gl_FragColor=vec4(k,alpha);return;}
 vec2 uv=gl_FragCoord.xy/screen.xy;
 vec2 proj=(uv*2.-1.-lens.zw)/lens.xy;
 // View ray: undo the camera pitch, then the heading.
 float ahead=cos(tilt)+proj.y*sin(tilt),rise=proj.y*cos(tilt)-sin(tilt);
 vec3 ray=normalize(vec3(proj.x*cos(eye.w)+ahead*sin(eye.w),rise,ahead*cos(eye.w)-proj.x*sin(eye.w)));
 vec3 sun=light.xyz;
 float wet=climate.x,red=climate.y;
 vec3 haze=mix(mix(vec3(.94,.664,.43),vec3(.58,.73,.76),wet),vec3(.92,.36,.24),red);
 vec3 zenith=mix(mix(vec3(.135,.185,.225),vec3(.036,.105,.146),wet),vec3(.145,.065,.18),red);
 float glare=max(0.,dot(ray,sun));
 vec3 solar=mix(vec3(1.,.67,.31),vec3(.54,.84,1.),wet);
 if(region==3.){zenith=vec3(.016,.021,.049);haze=vec3(.27,.31,.39);solar=vec3(.86,.93,1.);}
 if(region==4.){zenith=vec3(.048,.158,.185);haze=vec3(.955,.65,.41);solar=vec3(.85,1.,.75);}
 haze+=.31*solar*pow(glare,8.);
 vec3 outc;
 if(pass==2.){
 float h=max(.0,ray.y);
 vec2 q=ray.xz/(h+.09)*3.2+vec2(climate.w*.02,0.);
 float cloud=fBm(q)+.15*fBm(q*5.);
 vec3 air=mix(haze,zenith,1.-exp(-4.1*h));
 air=mix(air,mix(haze*.74,zenith*.6,sat(h*2.5)),smoothstep(.42,.76,cloud)*smoothstep(.02,.21,h));
 float filament=fBm(q*vec2(3.,7.)+cloud*2.);
 air+=vec3(.8,.67,.57)*(filament-.47)*smoothstep(.015,.24,h)*.38;
 air+=solar*(pow(glare,24.)*.32+pow(glare,230.)*.58+smoothstep(.9987,.99893,glare)*1.4)*(1.1-.65*cloud);
 float ridge=fBm(ray.xz*10.)*.28+noise2(ray.xz*97.)*.032-.05;
 air=mix(air,haze*.61,1.-smoothstep(ridge-.003,ridge,ray.y));
 if(region==3.){
  // The Earth hangs almost on the horizon above the first straight.
  vec2 coord=ray.xy-vec2(-.24,.248);
  float r=length(coord)/.144;
  vec2 st=ray.xy*vec2(455.,343.);
  float stars=step(.992,noise2(floor(st)))*(1.-smoothstep(.05,.36,length(fract(st)-.5)));
  air=zenith+vec3(.59,.73,1.)*stars+vec3(.48,.69,.98)*pow(glare,456.);
  if(ray.z>0.){
   air+=vec3(.1,.27,.51)*exp(-abs(r-1.)*14.);
   if(r<1.){
    vec3 normal=vec3(coord/.144,sqrt(max(0.,1.-r*r)));
    vec2 land=normal.xy*3.+normal.z*2.;
    vec3 globe=mix(vec3(.045,.22,.5),vec3(.45,.47,.33),smoothstep(.48,.54,fBm(land)));
    globe=mix(globe,vec3(.93,.98,1.),smoothstep(.43,.7,fBm(land*3.4+5.7)));
    air=globe*(.06+max(0.,dot(normal,normalize(vec3(.76,.42,.35)))))+vec3(.33,.66,1.)*pow(r,8.);
   }
  }
  air=mix(air,haze*.48,1.-smoothstep(ridge*.49-.002,ridge*.49,ray.y));
 }
 if(region==4.)air+=vec3(.12,.43,.25)*exp(-abs(h-.19-.045*sin(14.*ray.x+q.y)) *38.)*cloud;
 outc=air;
 }else{
 vec3 N=normalize(n);if(dot(N,ray)>.0)N=-N;
 vec3 R=reflect(ray,N);
 vec2 t=abs(N.y)>.65?local.xz:(abs(N.z)>.65?local.xy:local.zy);
 float scale=type<2.5?1.:5.;
 float p=fBm(t*scale),fine=noise2(t*scale*34.),rust=noise2(t*scale*3.);
 vec3 base=k;
 float metal=.08,shine=24.,spec=.08;
 float ao=.65+.35*smoothstep(.0,2.2,v.y);
 if(type<2.5){
 vec2 rel=v.xz-player.xy;
 float lateral=dot(rel,player.zw),longi=dot(rel,vec2(-player.w,player.z));
 ao=mix(1.,.4+.6*smoothstep(.66,1.49,length(vec2(lateral/1.44,longi/2.73))),aliveCar);
 
 float puddle=smoothstep(.48,.68,fBm(t*.23)+.06*rust);
 base*=.53+p*.78+(fine-.5)*.38+.11*rust;
 if(type<.5){
 base*=.78+.42*fBm(t*.15);
 if(wet<.5){
 float grit=noise2(floor(t*18.));
 float ripple=noise2(t*vec2(.48,7.)+p*.52);
 base*=.72+.42*ripple+.16*grit;
 }
 base=mix(base,vec3(.16,.22,.24),wet*puddle);
 }else if(type<1.5){
 base*=.77+.35*noise2(t*.48);
 float cracks=abs(fBm(t*1.6)-.47);
 base*=.53+.47*smoothstep(.0,.023,cracks);
 float binder=noise2(t*vec2(61.,66.));
 base+=(binder-.46)*.087;
 float edgeChip=noise2(t*4.)*.47+fine*.25+.28*rust;
 base=mix(base,base*.46+.094,smoothstep(.69,.74,edgeChip));
 }else{base*=mix(.42,1.,smoothstep(.2,.48,rust));}

 // Aggregate, broken asphalt and a grazing-angle skylight reflection.
 vec2 ff=t*8.;
 vec2 gi=floor(ff),fr=fract(ff);
 float chip=noise2(gi*3.41);
 float aggregate=smoothstep(.34,.49,length(fr-.5))*chip;
 base*=.83+.27*fine+.14*aggregate;
 vec2 slab=t*vec2(.136,.188)+.08*vec2(p,rust);
 float seam=min(abs(fract(slab.x)-.5),abs(fract(slab.y)-.5));
 base*=.75+.25*smoothstep(.0,.018,seam);
 vec2 u=t*6.;
 vec2 slopes=vec2(noise2(u+vec2(.52,0.))-noise2(u),noise2(u+vec2(0.,.52))-noise2(u));
 N=normalize(N+vec3(slopes.x,0.,slopes.y)*(.165-.131*wet*puddle));
 R=reflect(ray,N);
 if(wet>.1){
 float streak=noise2(t*vec2(5.6,.119));
 base+=vec3(.084,.175,.201)*streak*puddle;
 }
 metal=.05+puddle*(.12+wet*.6);spec=.14+wet*.52;
 }else if(type<3.5){
 float scratch=noise2(t*vec2(2.,150.));
 float chips=smoothstep(.57,.72,p*.69+fine*.17+.12*rust+.075*scratch);
 base*=.91+.12*scratch;
 base=mix(base*(.74+.36*p+.14*fine),vec3(.22,.14,.09),chips);
 metal=.43;spec=.82;shine=89.;
 }else if(type<4.5){
 base*=.63+.42*p+.22*fine;metal=.66;spec=.94;shine=86.;
 }else if(type<5.5){
 base*=.62;metal=.99;spec=1.;shine=128.;
 }else if(type<6.5){
 base*=.58+.57*p+.24*fine;metal=.015;spec=.06;
 }else if(type<7.5){
 base*=.54+p*.66+fine*.24;
 base*=.78+.22*noise2(t*vec2(6.,.22));metal=.11;
 }

 if(body.w>0.){
 if(type<3.5){
 float dirt=1.-smoothstep(.22,1.21,local.y+.51*(p-.5));
 base=mix(base,vec3(.21,.154,.111)*(.5+rust),dirt*.55);
 base+=vec3(.22,.185,.15)*step(.851,noise2(t*vec2(4.,234.)))*step(.49,p);
 }
 vec2 a=smoothstep(vec2(-1.,-1.3),vec2(1.,1.3),local.xz);
 float dmg=mix(mix(dent.x,dent.y,a.x),mix(dent.z,dent.w,a.x),a.y);
 float blood=mix(mix(redInk.x,redInk.y,a.x),mix(redInk.z,redInk.w,a.x),a.y);
 float spatter=fBm(t*11.)*.52+noise2(t*24.)*.25+noise2(t*67.)*.15+noise2(t*vec2(72.,6.))*.08;
 float stain=smoothstep(.665,.772,spatter+blood*.389-.094*noise2(t*2.))*smoothstep(.04,.2,blood);
 if(type<7.5){
 float scar=smoothstep(.51,.72,p*.65+fine*.18+rust*.17+dmg*.235);
 base=mix(base,vec3(.245,.194,.153)*(.63+fine),scar*.72);
 if(type>4.5&&type<5.5){
 vec2 w=local.xy+local.z*.31;
 float fissure=abs(sin(atan(w.y-1.23,w.x-.23)*11.+noise2(w*62.)*.58));
 base+=vec3(.65,.7,.69)*step(fissure,.084)*smoothstep(.17,.73,dmg);
 }
 base=mix(base,vec3(.37,.016,.019)*(.64+fine*.65),stain);
 metal=mix(metal,.15,stain);shine=mix(shine,110.,stain);
 }
 }
 float direct=max(0.,dot(N,sun)),shadow=shade();
 vec3 env=mix(zenith*.56,haze,smoothstep(-.1,.12,R.y));
 env=mix(env,zenith,smoothstep(.08,.85,R.y));
 env*=.65+.34*noise2(R.xz*13.);
 if(body.w>0.){
 float bands=noise2(vec2(atan(R.x,R.z)*32.,.36));
 float silhouette=smoothstep(bands*.46-.13,bands*.46-.11,R.y);
 env*=.29+.74*silhouette;
 env+=vec3(1.,.85,.53)*pow(max(dot(R,sun),0.),16.)*.62;
 env+=.09*step(.87,noise2(R.xz*113.))*vec3(.71,.78,.87);
 }
 float fres=pow(1.-sat(dot(-ray,N)),3.);
 vec3 amb=mix(vec3(.32,.34,.39),vec3(.75,.79,.86),N.y*.5+.5);
 outc=base*(amb*ao+direct*shadow*solar*.87);
 outc+=metal*(.29+.91*fres)*env*(.55+.45*shadow);
 outc+=spec*pow(max(0.,dot(R,sun)),shine)*solar*shadow;
 if(type>7.5){
 outc=k*1.42;
 if(type>8.5){
 float beam=1.-smoothstep(.026,.152,abs(local.x-.329*sin(climate.w*4.4)));
 outc=vec3(.37,.006,.003)+beam*vec3(2.1,.19,.06);
 }
 if(body.w>0.){
 vec2 ab=smoothstep(vec2(-.81,-1.4),vec2(.81,1.4),local.xz);
 float hit=mix(mix(dent.x,dent.y,ab.x),mix(dent.z,dent.w,ab.x),ab.y);
 outc=mix(outc,vec3(.1,.068,.046),smoothstep(.34,.55,hit));
 }
 }
 if(type>6.5&&type<7.5&&abs(N.y)<.48){
 if(wet>.5&&v.y>3.){
 vec2 w=t*vec2(.77,.49);float win=step(.27,fract(w.x))*step(.34,fract(w.y));
 outc=mix(outc,outc*.49+vec3(.28,.64,.73)*step(.82,noise2(floor(w)*3.)),win*.86);
 }else if(red>.5){float sediment=t.y+.23*fBm(t*.42)+.265*sin(t.x*.48);
 float bed=noise2(vec2(4.,sediment*4.8));
 float fault=abs(fBm(t*vec2(2.,.64))-.51);
 outc*=.57+.49*bed+.15*noise2(t*vec2(.52,19.));
 outc*=.69+.31*smoothstep(.0,.027,fault);}
 else{outc*=.75+.19*noise2(t*vec2(6.,.03))+.19*step(.05,fract(v.y*.58));}
 }
 float range=length(v-eye.xyz);
 // Denser air on the road than at roof level. Keep the skyline in silhouette.
 float altitude=smoothstep(8.,115.,v.y);
 float fog=1.-exp(-range*(.0036+.002*wet)*(1.-.31*altitude));
 vec3 airTint=haze*(1.-.31*altitude-.23*smoothstep(170.,530.,range));
 outc=mix(outc,airTint,fog);
 if(type<2.5){
 if(climate.z>1.5&&v.y<.068&&pass!=5.){
 float water=smoothstep(.4,.66,fBm(t*.21)+.07*rust);
 vec2 reflectionUV=vec2(uv.x,2.*(.5+.5*lens.w)-uv.y);
 reflectionUV+=vec2(p-.5,rust-.5)*(.047-.038*water);
 vec3 reflected=texture2D(mirror,clamp(reflectionUV,vec2(.002),vec2(.998))).rgb;
 float coverage=smoothstep(.0,.14,reflectionUV.y)*(1.-smoothstep(.94,1.,reflectionUV.y));
 outc=mix(outc,reflected,coverage*(.059+.28*wet)*(.25+water)*(.34+.66*fres));
 }
 outc*=ao;
 vec2 relative=v.xz-player.xy;
 float across=dot(relative,player.zw),ahead=dot(relative,vec2(-player.w,player.z));
 float beam=max(0.,1.-abs(abs(across)-.78)/(.27+max(0.,ahead)*.29));
 float rear=max(0.,1.-abs(abs(across)-.73)/(.35+.12*abs(ahead)));
 outc+=aliveCar*vec3(1.,.78,.48)*beam*step(2.3,ahead)*exp(-max(ahead,0.)*.145)*(.19+.34*wet);
 outc+=aliveCar*vec3(1.,.071,.019)*rear*step(ahead,-2.33)*exp(min(0.,ahead+2.32)*.95)*(.23+.69*wet);
 }
 if(type>4.5&&type<5.5)outc+=vec3(.19,.22,.24)*smoothstep(.15,.25,R.y)*(.4+.6*noise2(R.xz*6.));
 }
 if(wet>.5){
 vec2 w=uv*vec2(1.,.065);w.x+=uv.y*.061;
 float rain=noise2(vec2(floor(w.x*960.),floor((w.y+climate.w*.094)*157.)));
 outc+=.115*step(.95,rain);
 }
 outc+=solar*pow(glare,37.)*.091;
 float luminance=dot(outc,vec3(.2126,.7152,.0722));
 outc=mix(vec3(luminance),outc,1.08);
 outc+=vec3(-.012,.008,.027)*pow(1.-sat(luminance),3.);
 outc=(outc-.42)*1.13+.409;
 outc=outc/(1.+max(vec3(0.),outc-.79)*.57);
 if(dust>0.){
  float d=pass==2.?100.:length(v-eye.xyz);
  float fog=dust*smoothstep(6.,19.,d);
  vec3 grit=region==0.||region==4.?vec3(.65,.44,.28):vec3(.44,.399,.37);
  outc=mix(outc,grit*(.77+.34*fBm(uv*vec2(3.,5.)+vec2(climate.w*.7,0.))),fog);
 }
 outc*=1.-.51*dot(uv-.5,uv-.5);
 outc+=(noise2(gl_FragCoord.xy)-.5)*.028;
 gl_FragColor=vec4(outc,1.);
 }`;
