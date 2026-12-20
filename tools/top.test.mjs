import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import TopMotion from '../motion.js';
import createTopMesh from '../studio.js';
const {messages}=createRequire(import.meta.url)('../locales.js');
const names=JSON.parse(readFileSync('tools/directory-names.json'));
const hz=180;
function finish(m) {
  let t=0;
  while(m.moving && t<hz*18) {m.step(1/hz); t++;}
  assert.equal(m.mode,'rest');
  assert.equal(m.lean,Math.PI/2);
  assert.ok(Math.abs(m.error)<1e-8);
  const upward=Array.from({length:8},(_,i)=>-Math.sin(m.roll+i*Math.PI/4));
  assert.equal(upward.indexOf(Math.max(...upward)),m.face);
  return t/hz;
}
test('tap and gestures spin for different lengths, then stay on the upper face',()=>{
  const m=new TopMotion();
  assert.equal(m.mode,'ready');
  const duration=force=>{
    m.push(force);
    if(force) assert.equal(Math.sign(m.speed),Math.sign(force));
    const t=finish(m),still={...m};
    for(let i=0;i<hz;i++) m.step(1/hz);
    assert.deepEqual({...m},still);
    return t;
  };
  const tap=duration(0),light=duration(-13),strong=duration(64);
  assert.ok(tap>=6&&tap<=11);
  assert.ok(light<tap&&strong>tap&&strong<16);
});
test('accelerate, brake, reverse, lift and resume from a fall',()=>{
  const m=new TopMotion();m.push(17);
  const speed=m.speed;m.push(18);assert.ok(m.speed>speed);
  m.push(-15);assert.ok(m.speed<speed+18);
  m.push(-39);assert.ok(m.speed<0);
  m.push(0);
  for(let i=0;i<5*hz && m.mode!=='fall';i++) m.step(1/hz);
  assert.equal(m.mode,'fall');
  m.push(-38);assert.equal(m.mode,'lift');
  for(let i=0;i<hz;i++) m.step(1/hz);
  assert.equal(m.mode,'spin');m.push(0);
  assert.ok(finish(m)<3);
  m.push(0);assert.equal(m.mode,'lift');finish(m);
});
test('eight outcomes in a reproducible sample of 8000 taps',()=>{
  const original=Math.random;
  let seed=573;
  const counts=Array(8).fill(0);
  try {
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<8000;i++) {
      const m=new TopMotion();m.push(0);finish(m);counts[m.face]++;
    }
  } finally {Math.random=original;}
  console.log('Face counts',counts.join(', '));
  assert.ok(counts.every(n=>n>830&&n<1170));
});
test('all faces, wishes, manifest names and writing directions',()=>{
  const worker=readFileSync('sw.js','utf8');
  for(const [lang,t] of Object.entries(messages)) {
    for(const labels of [t.faces,t.wishes]) {
      const words=labels.split('|');
      assert.equal(words.length,8);assert.equal(new Set(words).size,8);
      assert.ok(words.every(w=>w.trim()));
    }
    const path='manifest'+(lang==='en'?'':'-'+lang)+'.webmanifest';
    const manifest=JSON.parse(readFileSync(path));
    assert.ok(worker.includes("'./"+path+"'"));
    assert.equal(manifest.lang,lang);
    assert.equal(manifest.dir,lang==='ar'?'rtl':'ltr');
    assert.equal(manifest.name,names[lang]);assert.equal(t.title,names[lang]);
    assert.equal(manifest.id,'./');assert.equal(manifest.start_url,'./');
  }
});

const mesh=createTopMesh(TopMotion.shape);
const xyz=new Map();
for(let i=0;i<mesh.vertices.length;i+=10) {
  const p=mesh.vertices.slice(i,i+3);
  xyz.set(p.join(','),p);
}

test('one connected, closed, consistently wound triangle surface, including the grip and tip',()=>{
  // Weld UV/normal seams for the topology check, without changing the draw mesh.
  const keys=Array.from({length:mesh.vertices.length/10},(_,i)=>mesh.vertices.slice(i*10,i*10+3).join(','));
  const edges=new Map(),neighbors=new Map();
  for(let i=0;i<mesh.indices.length;i+=3) {
    const triangle=Array.from(mesh.indices.slice(i,i+3),id=>keys[id]);
    assert.equal(new Set(triangle).size,3);
    for(let j=0;j<3;j++) {
      const a=triangle[j],b=triangle[(j+1)%3];
      assert.ok(a&&b&&!edges.has(a+'|'+b));
      edges.set(a+'|'+b,true);
      if(!neighbors.has(a)) neighbors.set(a,new Set());
      neighbors.get(a).add(b);
    }
  }
  const seen=new Set([keys[0]]);
  for(const a of seen) for(const b of neighbors.get(a)) {
    assert.ok(edges.has(b+'|'+a));
    seen.add(b);
  }
  assert.equal(seen.size,xyz.size);
  assert.equal(seen.size-edges.size/2+mesh.indices.length/3,2);
});

test('the same rigid transform keeps the entire mesh on the table through the fall',()=>{
  const top=new TopMotion();
  let samples=0;
  for(const force of [36,-21,60,-49]) {
    top.push(force);
    for(let frame=0;top.moving&&frame<hz*18;frame++) {
      if(frame===90) top.push(0);
      top.step(1/hz);
      if(top.mode!=='fall'&&top.mode!=='rest'&&frame%12) continue;
      const m=top.basis(),support=top.support();
      for(const i of [0,3,6]) for(const j of [0,3,6]) {
        const dot=m[i]*m[j]+m[i+1]*m[j+1]+m[i+2]*m[j+2];
        assert.ok(Math.abs(dot-Number(i===j))<1e-10);
      }
      let bottom=Infinity,extent=0;
      for(const p of xyz.values()) {
        bottom=Math.min(bottom,m[1]*p[0]+m[4]*p[1]+m[7]*p[2]);
        extent=Math.max(extent,Math.abs(top.x+m[0]*p[0]+m[3]*p[1]+m[6]*p[2]));
      }
      assert.ok(Math.abs(bottom+support.height)<.00002,'mesh floats or penetrates the desk');
      assert.ok(extent<.5/.00342,'model would be clipped in portrait');
      samples++;
    }
    assert.equal(top.mode,'rest');
    const m=top.basis(),a=top.face*Math.PI/4;
    assert.ok(Math.abs(m[1]*Math.sin(a)+m[7]*Math.cos(a)-1)<1e-10);
  }
  assert.ok(samples>hz);
});
