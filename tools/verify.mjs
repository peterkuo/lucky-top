import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const moreAppsLink = /<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g;
const stripMoreApps = html => {
  const matches = html.match(moreAppsLink) || [];
  assert.ok(matches.length <= 1, 'Expected at most one #moreApps directory link');
  return html.replace(moreAppsLink, '').replace(/<a\b[^>]*id="feedback"[^>]*href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/[^"]*"[^>]*>[^<]*<\/a>/g, '');
};

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('18 languages, complete labels and primary language fallback', () => {
  assert.equal(Object.keys(messages).length,18);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]),lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(),lang+' '+field);
    for (const [,field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field],field);
  }
  assert.equal(detectLanguage(['pl-PL','pt-BR']),'en');
  assert.equal(detectLanguage(['zh-Hant-CN']),'zh-TW');
  assert.equal(detectLanguage(['zh-Hans-HK']),'zh-CN');
  assert.equal(detectLanguage([], 'fr-CA'),'fr');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  assert.doesNotMatch(stripMoreApps(html), /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('R042 plain-text author mark and localized footer directory link', () => {
  const page = read('index.html');
  const offline = read('offline.html');
  assert.match(page, /<div class="version-line" dir="ltr"><small id="version"><\/small> <small class="author-mark">by TaiOne<\/small><\/div>/);
  assert.match(offline, /<div class="version-line" dir="ltr"><small id="version"><\/small> <small class="author-mark">by TaiOne<\/small><\/div>/);
  assert.equal((page.match(moreAppsLink) || []).length, 1);
  assert.equal((offline.match(moreAppsLink) || []).length, 1);
  const css = read('style.css');
  assert.match(css, /\.version-line\s*\{[^}]*pointer-events:\s*auto[^}]*user-select:\s*text/);
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.moreApps?.includes('TaiOne'), lang + ' moreApps');
    assert.ok(t.moreAppsLabel?.includes('TaiOne'), lang + ' moreAppsLabel');
  }
});

test('R053 share in Help, R034 bold emphasis, and language select min-width', () => {
  const page = read('index.html');
  const offline = read('offline.html');
  const css = read('style.css');
  assert.match(page, /<dialog\b[\s\S]*?id="share"[\s\S]*?<label>/);
  assert.match(offline, /<dialog\b[\s\S]*?id="share"[\s\S]*?<label>/);
  assert.doesNotMatch(read('app.js'), /\binnerHTML\b/);
  assert.match(css, /#language\s*\{[^}]*min-width:\s*112px[^}]*white-space:\s*nowrap/);
  for (const [lang, t] of Object.entries(messages)) {
    for (const k of ['share', 'shareCopied', 'shareFailed']) assert.ok(t[k]?.trim(), lang + ' ' + k);
    for (const k of ['instructions', 'audioNote']) {
      const marks = (t[k].match(/\*\*/g) || []).length;
      assert.ok(marks >= 2 && marks % 2 === 0, lang + ' ' + k + ' balanced bold markers');
    }
  }
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate','applying','audioNote','soundFailed','cacheUnavailable']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages['zh-TW'].checkUpdate,'檢查更新並安裝');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages['zh-TW'].fixedVersion, /即使連網也不會自動更新/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const [mode,open,visibilityState,version,expected] of [
    ['ready',true,'visible',10,'applying'],
    ['spin',true,'visible',10,'updated'],
    ['fall',true,'visible',10,'updated'],
    ['rest',true,'visible',10,'updated'],
    ['ready',false,'visible',10,'updated'],
    ['ready',true,'hidden',10,'updated'],
    ['ready',true,'visible',9,'latest'],
    ['ready',true,'visible',null,'updateFailed']
  ]) {
    const calls=[], issues=[];
    let reloads=0;
    const hint = {dataset:{text:'browserUpdates'}};
    const elements = {update:{hidden:true}, updateStatus:{dataset:{}}};
    const document = {documentElement:{lang:'en'}, visibilityState,
      getElementById:id => elements[id], querySelector:q => q==='[data-text="browserUpdates"]' ? hint : q==='dialog' ? {open} : null};
    const active = {postMessage(message,[port]) {
      calls.push(message);
      port.postMessage(message==='prime-installed' ? 9 : version);
    }};
    const navigator = {standalone:true,serviceWorker:{controller:active,register:async () => ({}), ready:Promise.resolve({active})}};
    const init=read('site.js').split('// Count public page visits only.')[0];
    await runInNewContext(init, {document, navigator, messages, RELEASE:'v009', rotor:{mode},
      showIssue:(id,key)=>issues.push(key), MessageChannel, setTimeout, clearTimeout,
      location:{reload:() => reloads++}});
    assert.equal(hint.textContent,messages.en.updates);
    assert.deepEqual(calls,['prime-installed']);
    assert.equal(elements.update.hidden,false);
    assert.equal(elements.update.disabled,false);
    const first=elements.update.onclick();
    await elements.update.onclick();
    await first;
    assert.deepEqual(calls,['prime-installed','check-and-update']);
    assert.deepEqual(issues.filter(Boolean),[]);
    assert.equal(reloads,expected==='applying' ? 1 : 0);
    assert.equal(elements.updateStatus.textContent,messages.en[expected]);
    assert.equal(elements.update.disabled,false);
  }
});

test('canonical, alternate links and sitemap cover the same public language pages', () => {
  const html=read('index.html'),base='https://peterkuo.github.io/lucky-top/';
  assert.ok(html.includes('<link rel="canonical" href="'+base+'">'));
  const links=[...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  const expected=[['x-default',base],...Object.keys(messages).map(code=>[code,base+'?lang='+code])];
  assert.deepEqual(links.map(([,lang,url])=>[lang,url]).sort(),expected.sort());
  const locations=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.deepEqual(locations.sort(),expected.map(([,url])=>url).sort());
  assert.doesNotMatch(stripMoreApps(read('offline.html')),/hreflang|rel="canonical"|peterkuo\.github\.io/);
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names', t => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(), Object.keys(messages).sort());
  if (Object.values(names).every(name => name === '')) {
    return t.skip('Starter only. Fill all 18 names in tools/directory-names.json before publishing.');
  }
  validateDirectoryNames(names);
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/lucky-top/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/lucky-top/');
    assert.equal(u.searchParams.get('t'),'lucky-top');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///lucky-top/index.html','http://localhost/lucky-top/',
    'https://example.org/lucky-top/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page,/src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker,/\.\/history\//);
  assert.doesNotMatch(read('offline.html'),/id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle','pastCurrent','pastHint','openPast','savePast','pastAll',
        'pastLoading','pastEmpty','pastUnavailable']) assert.ok(t[key]?.trim(),key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version,/^v\d{3,}$/);
  for (const {version,date,commit} of rows) {
    assert.match(version,/^v\d{3,}$/);
    assert.ok(!blocked.includes(version),version+' is blocked');
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit,/^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number>0 && number<previous);
    previous = number;
    const file = version+'.html';
    files.push(file);
    const html = read('history/'+file);
    assert.ok(html.includes("const RELEASE = '"+version+"';"));
    assert.match(html,/Content-Security-Policy.*default-src 'none'/);
    assert.match(html,/MIT License/);
    assert.doesNotMatch(html,/serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:LuckyTop:"+version+":' + "),file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(),files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html,version,license),/Content-Security-Policy/);
  assert.throws(()=>fixedHTML(html+'fetch(url)',version,license));
  assert.throws(()=>fixedHTML(html,version,''));
  assert.throws(()=>fixedHTML(html+'localStorage.clear()',version,license));
  assert.throws(()=>fixedHTML(html+'<a href="https://example.org/">x</a>',version,license));
  assert.throws(()=>fixedHTML(html+'<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer" data-text="moreApps">dup</a>',version,license));
});

test('R2 tokens, Open Graph, defensive error/prefs handling, shortcuts and CI', () => {
  const html = read('index.html');
  const css = read('style.css');
  const js = read('app.js');
  for (const tag of ['property="og:type" content="website"', 'property="og:title"', 'property="og:description"']) {
    assert.ok(html.includes(tag), tag);
  }
  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min: 44px']) {
    assert.ok(css.includes(token), token);
  }
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(js, /PREFS_SCHEMA\s*=\s*1/);
  assert.match(js, /schemaVersion/);
  assert.match(js, /addEventListener\('error'/);
  assert.match(js, /addEventListener\('unhandledrejection'/);
  assert.match(js, /e\.key\s*===\s*'\?'/);
  assert.match(js, /1800/);
  assert.ok(existsSync('.github/workflows/verify.yml'));
  const ci = read('.github/workflows/verify.yml');
  assert.ok(ci.includes('tools/verify.mjs') && ci.includes('tools/top.test.mjs'));
});

test('v007 review fixes: conditional shareResult, omni-flick, resize debounce and folded offlineTools', () => {
  const html = read('index.html');
  const offline = read('offline.html');
  const css = read('style.css');
  const js = read('app.js');
  assert.match(html, /id="caption"[\s\S]*?id="shareResult"[^>]*hidden/);
  assert.match(offline, /id="caption"[\s\S]*?id="shareResult"[^>]*hidden/);
  assert.match(html, /id="toast"/);
  assert.match(html, /<details id="offlineTools">[\s\S]*?id="offline"[\s\S]*?<\/details>/);
  assert.doesNotMatch(offline, /id="offlineTools"/);
  assert.match(css, /#shareResult\s*\{[^}]*pointer-events:\s*auto/);
  assert.match(css, /--top-gap:\s*clamp\(16px,\s*3svh,\s*36px\)/);
  assert.match(js, /function renderShareCard\(/);
  assert.match(js, /setTimeout\(\(\)=>\{studio\.resize\(\);studio\.draw\(rotor\);\},120\)/);
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.shareResult?.trim(), lang + ' shareResult');
    assert.ok(t.offlineTools?.trim(), lang + ' offlineTools');
  }
});

import '../tests/constitution.test.mjs';
