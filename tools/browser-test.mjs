// Optional integration test. Run against a prepared local preview in an isolated browser.
import {createRequire} from 'node:module';
import {readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
const url=process.argv[2]||'http://127.0.0.1:4173/';
assert.equal(new URL(url).hostname,'127.0.0.1');
const names=JSON.parse(readFileSync('tools/directory-names.json'));
const errors=[];
const watch=p=>p.on('pageerror',e=>errors.push(e.message));
const caption=p=>p.locator('#caption').getAttribute('class');
const rest=p=>p.waitForSelector('#caption.result',{timeout:21000});
// A final wish alone can pass even if the browser skips the whole spin.
async function checkSpin(page, preference) {
  const sample=await page.evaluate(async()=>{
    const canvas=document.querySelector('#top');
    const g=canvas.getContext('2d');
    const frames=new Set();
    for(let i=0;i<10;i++) {
      await new Promise(requestAnimationFrame);
      const patch=g.getImageData(canvas.width/2-20,canvas.height*.46,40,40);
      frames.add(patch.data.reduce((sum,v)=>sum+v,0));
    }
    return {
      reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
      visibleFrames:frames.size,mode:rotor.mode,
      wish:document.querySelector('#wish').textContent
    };
  });
  assert.equal(sample.reduced,preference==='reduce');
  assert.equal(sample.mode,'spin');
  assert.equal(sample.wish,'');
  assert.ok(sample.visibleFrames>=3,'The spinning top must change on screen before landing');
  console.log(preference, sample.visibleFrames, 'distinct frames out of 10');
}
const open=async(p,addr)=>{
  await p.goto(addr,{waitUntil:'commit'});
  await p.waitForSelector('#caption.ready');
};
async function checkFailures() {
  for(const failure of ['unsupported','registration','cache']) {
    const page=await browser.newPage({locale:'zh-TW',viewport:{width:320,height:568}});
    watch(page);
    await page.addInitScript(mode=>{
      if(mode==='unsupported') delete Navigator.prototype.serviceWorker;
      else {
        const active={postMessage:(message,[port])=>port.postMessage(message==='check-and-update'?1:null)};
        Object.defineProperty(navigator,'standalone',{value:true});
        Object.defineProperty(navigator,'serviceWorker',{value:{
          register:async()=>{if(mode==='registration') throw Error('blocked');},
          ready:Promise.resolve({active,scope:location.href})
        }});
      }
      const Original=window.AudioContext;
      window.AudioContext=class extends Original {
        constructor(){
          if(mode!=='cache') throw Error('audio unavailable');
          super();
        }
        get state(){return 'suspended';}
        resume(){return Promise.reject(Error('blocked'));}
      };
    },failure);
    await open(page,url+'?lang=zh-TW&private=ignored#ignored');
    assert.equal(await page.getAttribute('link[rel=canonical]','href'),'https://peterkuo.github.io/lucky-top/?lang=zh-TW');
    const warning=failure==='unsupported'?'[data-text="cacheUnavailable"]':'#cacheStatus[data-text="cacheUnavailable"]';
    await page.waitForSelector(warning,{state:'attached'});
    await page.click('#play');
    await page.waitForSelector('#notice[data-text="soundFailed"]');
    assert.equal(await page.evaluate(()=>rotor.mode),'spin');
    await page.click('#help');
    assert.ok(await page.isVisible(warning));
    assert.ok(await page.isVisible('#audioStatus'));
    assert.ok(await page.isVisible('#offline'));
    assert.equal(await page.isVisible('#update'),failure==='cache');
    if(failure==='cache') {
      await page.click('#update');
      await page.waitForSelector('#updateStatus[data-text="latest"]');
      assert.ok(await page.isHidden('#cacheStatus'));
    }
    await page.selectOption('#language','en');
    assert.equal(await page.innerText('#audioStatus'),await page.evaluate(()=>messages.en.soundFailed));
    assert.equal(await page.getAttribute('link[rel=canonical]','href'),'https://peterkuo.github.io/lucky-top/');
    await page.click('#close');
    await page.click('#sound');
    assert.ok(await page.isHidden('#notice'));
    await page.close();
  }
  console.log('unsupported storage, failed registration, failed cache and retry, audio failure, canonical URL OK');
}
try {
  await checkFailures();
  const fallback=await browser.newPage({viewport:{width:390,height:844}});
  watch(fallback);
  await fallback.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl'?null:original.call(this,type,...args);
    };
  });
  await open(fallback,url);
  await fallback.click('#play');
  await checkSpin(fallback,'no-preference');
  await fallback.click('#play');await rest(fallback);
  assert.ok(await fallback.innerText('#wish'));
  await fallback.close();
  console.log('software 3D fallback with WebGL disabled OK');
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'zh-TW',reducedMotion:'no-preference'});
  const p=await ctx.newPage();
  watch(p);
  await open(p,url);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});
  assert.ok(await p.isHidden('#notice'));
  await p.tap('#play');
  await checkSpin(p,'no-preference');
  await p.tap('#play');await rest(p);
  await p.emulateMedia({reducedMotion:'reduce'});
  await open(p,url);
  await p.tap('#play');
  await checkSpin(p,'reduce');
  const fall=await p.evaluate(async()=>{
    const frames=new Set();
    const c=document.querySelector('#top'),ctx=c.getContext('2d');
    while(rotor.moving) {
      await new Promise(requestAnimationFrame);
      if(rotor.mode!=='fall'||rotor.hit===2) continue;
      const patch=ctx.getImageData(c.width/2-30,c.height*.44,60,42);
      frames.add(patch.data.reduce((sum,n)=>sum+n,0));
    }
    return frames.size;
  });
  assert.ok(fall>=4,'must see the top pivot before it lands');
  console.log(fall,'distinct frames during the fall');
  await rest(p);
  assert.ok(await p.innerText('#wish'));
  console.log('reduced motion full spin, fall and wish OK');
  const viewports=[[390,844],[320,568],[844,390],[568,320],[820,1180],[1180,820],[375,1024],
    [360,800],[800,360],[800,1280],[1280,800],[600,960]];
  for(const [width,height] of viewports) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(()=>Math.abs(document.querySelector('#top').width/document.querySelector('#top').height-innerWidth/innerHeight)<.01);
    const ok=await p.evaluate(()=>{
      const box=id=>document.getElementById(id).getBoundingClientRect();
      return box('help').top>=28 && box('sound').width>=44 && box('invitation').bottom<=innerHeight &&
        document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight;
    });
    assert.ok(ok,width+'x'+height);
    await p.touchscreen.tap(width*.46,height*.48);
    assert.equal(await caption(p),'');
    await p.touchscreen.tap(width*.5,height*.61);
    if(width===390) {
      await p.tap('#help');
      await p.waitForTimeout(600);
      assert.equal(await caption(p),'');
      await p.tap('#close');
    }
    await rest(p);
    assert.ok(await p.innerText('#wish'));
    assert.equal(await p.evaluate(()=>rotor.face===messages['zh-TW'].faces.split('|').indexOf(document.getElementById('face').textContent)),true);
    console.log('touch, stop and read',width,height);
  }
  await p.setViewportSize({width:320,height:568});
  await p.tap('#help');
  const index=await p.evaluate(()=>rotor.face);
  for(const [code,title] of Object.entries(names)) {
    await p.selectOption('#language',code);
    const data=await p.evaluate(async()=>{
      const dialog=document.querySelector('dialog');
      const manifest=await (await fetch(document.querySelector('link[rel=manifest]').href)).json();
      return [document.documentElement.lang,document.documentElement.dir,document.title,
        document.querySelector('meta[name=apple-mobile-web-app-title]').content,
        manifest.name,manifest.lang,rotor.face,dialog.scrollWidth<=dialog.clientWidth];
    });
    assert.deepEqual(data,[code,code==='ar'?'rtl':'ltr','LuckyTop · '+title,title,title,code,index,true]);
    assert.equal(await caption(p),'result');
  }
  await p.selectOption('#language','ja');
  await p.click('#close');await p.click('#sound');
  await open(p,url);
  assert.equal(await p.getAttribute('html','lang'),'ja');
  assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
  await open(p,url+'?lang=ar');
  assert.equal(await p.getAttribute('html','lang'),'ar');
  await open(p,url);
  assert.equal(await p.getAttribute('html','lang'),'ja');
  await p.tap('#help');await p.selectOption('#language','auto');
  assert.equal(await p.getAttribute('html','lang'),'zh-TW');
  await p.click('#versions summary');await p.waitForSelector('#versionNotice:not([hidden])');
  assert.equal(await p.innerText('#versionNotice'),await p.evaluate(()=>messages['zh-TW'].pastEmpty));
  const copy=join(mkdtempSync(join(tmpdir(),'LuckyTop-test-')),'standalone.html');
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#offline')]);
  await file.saveAs(copy);
  await p.click('#close');
  const [shortcut]=await Promise.all([p.waitForEvent('download'),p.keyboard.press('Control+s')]);
  for(const path of [copy,await shortcut.path()]) assert.deepEqual(readFileSync(path),readFileSync('offline.html'));
  console.log('18 translations, manifest, URL, preference, history and two downloads OK');
  await ctx.setOffline(true);
  await open(p,url);
  await p.tap('#play');await p.tap('#play');await rest(p);
  console.log('offline page via service worker OK');
  const offline=await browser.newContext({offline:true,locale:'pl-PL',reducedMotion:'reduce'});
  const q=await offline.newPage();
  watch(q);
  const net=[];
  q.on('request',r=>{if(r.url().startsWith('http'))net.push(r.url());});
  await open(q,pathToFileURL(copy).href);
  assert.equal(await q.getAttribute('html','lang'),'en');
  await q.keyboard.press('Space');
  await checkSpin(q,'reduce');
  await rest(q);
  await q.click('#help');await q.selectOption('#language','zh-TW');await q.click('#close');
  assert.equal(await caption(q),'result');
  await open(q,pathToFileURL(copy).href);
  assert.equal(await q.getAttribute('html','lang'),'zh-TW');
  await q.emulateMedia({reducedMotion:'no-preference'});
  await q.click('#play');
  await checkSpin(q,'no-preference');
  await q.click('#play');await rest(q);
  assert.deepEqual(net,[]);
  console.log('fresh offline file, language, reload, reduced motion OK');
  const desk=await browser.newPage({viewport:{width:1440,height:900}});
  watch(desk);
  await open(desk,url);
  await desk.mouse.move(810,460);await desk.mouse.down();
  await desk.mouse.move(660,460,{steps:5});await desk.mouse.up();
  assert.ok(await desk.evaluate(()=>rotor.speed<0));
  await desk.keyboard.press('ArrowLeft');
  const a=await desk.evaluate(()=>rotor.speed);
  assert.ok(a < -36);
  await desk.keyboard.press('ArrowRight');
  assert.ok(await desk.evaluate(()=>rotor.speed)>a);
  await desk.keyboard.press('ArrowRight');
  assert.ok(await desk.evaluate(()=>rotor.speed>0));
  await desk.setViewportSize({width:710,height:900});
  await desk.keyboard.press('Space');await rest(desk);
  await desk.setViewportSize({width:340,height:680});
  assert.equal(await caption(desk),'result');
  await desk.keyboard.press('Enter');await desk.keyboard.press('Enter');await rest(desk);
  assert.deepEqual(errors,[]);
  console.log('desktop drag, acceleration, reversal, keyboard, resize OK');
} finally {await browser.close();}
