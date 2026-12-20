// Brass teetotum with jade crown and engraved star on dark walnut.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const u=(x+.5)/n-.5, v=(y+.5)/n-.5;
    const a=Math.abs(u*.98+v*.2),b=v*.98-u*.2;
    let color=0x301b12;
    const gold=a<.12?0xffdc88:a<.24?0xe5a44e:0xb87929;
    if((a<.062&&b>-.34&&b<-.18)||(a<.32&&b>-.23+.29*a&&b<.12-.16*a)||
        (b>.06&&b<.36-1.03*a))color=gold;
    if(Math.hypot(a,b+.34)<.054)color=0x56bea1;
    if(Math.abs(b+.115-.32*a)<.011&&a<.32||Math.abs(b-.12+.16*a)<.01&&a<.32)color=0x301b12;
    if(Math.sqrt(a)+Math.sqrt(Math.abs(b-.002))<.29) color=0x5e3116;
    data.writeUIntBE(color,y*(n*3+1)+1+x*3,3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}
