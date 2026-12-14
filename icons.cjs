// Offline icon generator. A slanted race number on a black hazard stripe.
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
function number(n){const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(type,data){
 const b=Buffer.concat([Buffer.from(type),data]);let crc=0xffffffff;
 for(const v of b){crc^=v;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 return Buffer.concat([number(data.length),b,number(~crc)])
}
function colour(x,y){
 x+=(y-50)*.16;
 const black=[17,18,16],orange=[255,104,39],cream=[255,236,192];
 if(y<7||y>93)return orange;
 if(y<14||y>86)return (x+y*.34+100)%13<6?orange:black;
 if(y>24&&y<76){
  if(x>=19&&x<=47&&(y<=34||y>=44&&y<=53||y>=66||x>=37||x<29&&y<=48))return cream;
  if(x>=51&&x<82&&(y<=34||Math.abs(x-(78-(y-34)*.41))<=5.5))return orange
 }
 return black
}
for(let size of [192,512]){
 const raw=Buffer.alloc(size*(size*3+1));let p=0;
 for(let y=0;y<size;y++){p++;
  for(let x=0;x<size;x++){
   let c=[0,0,0];
   for(let i of [.25,.75])for(let j of [.25,.75]){
    let s=colour((x+i)*100/size,(y+j)*100/size);
    for(let k=0;k<3;k++)c[k]+=s[k]
   }
   for(let k of c)raw[p++]=Math.round(k/4)
  }
 }
 fs.writeFileSync(path.join(__dirname,'icon-'+size+'.png'),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([number(size),number(size),Buffer.from([8,2,0,0,0])])),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
}
