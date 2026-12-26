'use strict';

const el = id => document.getElementById(id);
const storageKey = 'LuckyTop.language';
const soundKey = 'LuckyTop.sound';
const prefsKey = 'LuckyTop.prefs';
const PREFS_SCHEMA = 1;
const readStore = key => { try { return localStorage.getItem(key); } catch { return null; } };
const writeStore = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
const removeStore = key => { try { localStorage.removeItem(key); } catch {} };
function readPrefs() {
  const raw = readStore(prefsKey);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data && typeof data === 'object' && data.schemaVersion === PREFS_SCHEMA &&
        (data.language === null || typeof data.language === 'string') &&
        (data.sound === 'on' || data.sound === 'off')) return data;
  } catch {}
  return null;
}
function savePrefs() {
  writeStore(prefsKey, JSON.stringify({
    schemaVersion: PREFS_SCHEMA,
    language: choice || null,
    sound: enabled ? 'on' : 'off'
  }));
}

let fatalShown = false;
function showFatal(reason) {
  if (fatalShown) return;
  const text = String(reason?.message || reason || '');
  if (/ResizeObserver loop|AbortError/i.test(text)) return;
  const panel = el('fatal');
  if (!panel) return;
  fatalShown = true;
  panel.hidden = false;
}
window.addEventListener('error', event => showFatal(event.error || event.message));
window.addEventListener('unhandledrejection', event => showFatal(event.reason));
el('fatalReload')?.addEventListener('click', () => history.go(0));
el('fatalReset')?.addEventListener('click', () => {
  removeStore(prefsKey);
  removeStore(storageKey);
  removeStore(soundKey);
  history.go(0);
});

const language = el('language');
const dialog = document.querySelector('dialog');
const savedPrefs = readPrefs();
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'))
  || matchLanguage(savedPrefs?.language)
  || matchLanguage(readStore(storageKey));
el('build').textContent=el('version').textContent=RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name,code));

function renderText(node, text) {
  if (!text.includes('**')) { node.textContent = text; return; }
  node.replaceChildren();
  const parts = text.split('**');
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    if (i % 2 === 1) {
      const strong = document.createElement('strong');
      strong.textContent = parts[i];
      node.append(strong);
    } else node.append(document.createTextNode(parts[i]));
  }
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title='LuckyTop · '+t.title;
  document.querySelector('meta[name="apple-mobile-web-app-title"]').content=t.title;
  const manifest=document.querySelector('link[rel="manifest"]');
  if(manifest) manifest.setAttribute('href','./manifest'+(code==='en'?'':'-'+code)+'.webmanifest'+new URL(manifest.href).search);
  studio.engrave(t.faces.split('|'),code);
  present();
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language','help','close','sound']) el(id).setAttribute('aria-label',t[id]);
  el('moreApps')?.setAttribute('aria-label',t.moreAppsLabel);
  for (const node of document.querySelectorAll('[data-text]')) renderText(node, t[node.dataset.text]);
}
language.onchange = () => {
  choice = matchLanguage(language.value);
  if (choice) writeStore(storageKey, choice);
  else removeStore(storageKey);
  savePrefs();
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null,'',url);
  }
  translate();
};
window.addEventListener('languagechange',()=>{ if (!choice) translate(); });

const rotor=new TopMotion();
const play=el('play'), studio=makeStudio(el('top'),el('walnut'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let enabled = (savedPrefs?.sound ?? readStore(soundKey)) !== 'off';
const sound=el('sound');
sound.setAttribute('aria-pressed',String(enabled));

let noticeTimer;
function showIssue(id,key,announce=true) {
  const detail=el(id), notice=el('notice');
  if(!key) {
    detail.hidden=true;
    delete detail.dataset.text;
    detail.textContent='';
    if(notice.dataset.issue===id) clearNotice();
    return;
  }
  const changed=detail.dataset.text!==key;
  detail.dataset.text=key;
  detail.textContent=messages[document.documentElement.lang][key];
  detail.hidden=false;
  if(!changed||!announce||dialog.open||document.hidden) return;
  clearNotice();
  notice.dataset.issue=id;
  notice.dataset.text=key;
  notice.textContent=detail.textContent;
  noticeTimer=setTimeout(clearNotice,5000);
  function clearNotice() {
    clearTimeout(noticeTimer);
    delete notice.dataset.issue;
    delete notice.dataset.text;
    notice.textContent='';
  }
}

// Quiet, generated mechanical sound. Disconnect every source when idle.
let audio, friction, resuming;
function audioFailure() {
  if(enabled) showIssue('audioStatus','soundFailed');
  stopSound();
}
function audioReady() {
  if(!enabled||document.hidden) return false;
  try {
    audio ||= new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='closed') throw Error('Closed');
    if(audio.state==='running') showIssue('audioStatus',null);
    else if(!resuming) {
      const current=audio;
      resuming=current.resume().then(()=>{
        if(current.state==='running') showIssue('audioStatus',null);
        else audioFailure();
      },audioFailure).finally(()=>{resuming=null;});
    }
    return true;
  } catch {audio=null;audioFailure();return false;}
}
function tapSound(strength) {
  if(!audio || !enabled || document.hidden) return;
  try {
    const now=audio.currentTime;
    for(const hz of [643,1173,2510]) {
      const v=audio.createOscillator(),gain=audio.createGain();
      v.frequency.value=hz;
      gain.gain.setValueAtTime(.036*strength,now);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.135);
      v.connect(gain).connect(audio.destination);
      v.start();v.stop(now+.14);
    }
  } catch {audioFailure();}
}
function startSound() {
  if(!audioReady()||friction) return;
  try {
    const b=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const samples=b.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),volume=audio.createGain();
    filter.type='bandpass';filter.Q.value=1.8;volume.gain.value=0;
    source.buffer=b;source.loop=true;
    source.connect(filter).connect(volume).connect(audio.destination);
    source.start();friction={source,filter,volume};
  } catch {audioFailure();}
}
function stopSound() {
  if(!friction) return;
  const {volume,source}=friction;
  friction=null;
  try {
    volume.gain.setTargetAtTime(0,audio.currentTime,.015);
    source.stop(audio.currentTime+.09);
  } catch { source.disconnect(); }
}
sound.onclick=()=>{
  enabled=!enabled;sound.setAttribute('aria-pressed',String(enabled));
  writeStore(soundKey,enabled?'on':'off');
  savePrefs();
  if(enabled) {
    if(audioReady()) tapSound(.55);
    if(rotor.moving) startSound();
  } else {
    stopSound();
    showIssue('audioStatus',null);
  }
};
function present() {
  const t=messages[document.documentElement.lang],rest=rotor.mode==='rest',braking=rotor.moving&&rotor.brake;
  play.setAttribute('aria-label',rotor.moving?t.stop:t.flick);
  el('caption').className=rest?'result':rotor.mode==='ready'?'ready':braking?'braking':'';
  el('face').textContent=rest?t.faces.split('|')[rotor.face]:'';
  el('wish').textContent=rest?t.wishes.split('|')[rotor.face]:'';
  const hint=el('brakeHint');
  if(hint) hint.textContent=braking?t.stop:'';
  const shareResult=el('shareResult');
  if(shareResult) shareResult.hidden=!rest;
  el('share')?.classList.toggle('has-result',rest);
  studio.draw(rotor);
}
let last,frame,accumulator=0;
const step=1/180;
function animate(now) {
  frame=0;
  if(document.hidden||dialog.open) return;
  accumulator+=Math.max(0,Math.min(.05,(now-last)/1000));
  last=now;
  let impact=0;
  while(accumulator>=step && rotor.moving) {
    const before=rotor.bump;
    rotor.step(step);
    if(rotor.bump>before) impact=Math.max(impact,rotor.bump);
    accumulator-=step;
  }
  if(impact) {
    tapSound(impact);
    if(impact>.95&&!reduced.matches) navigator.vibrate?.(9);
  }
  if(!rotor.moving) {stopSound();present();return;}
  if(friction) {
    try {
      const speed=Math.abs(rotor.speed);
      const pulse=1+Math.min(.7,rotor.lean*1.8)*Math.sin(rotor.phase*2);
      friction.filter.frequency.setTargetAtTime(320+speed*19,audio.currentTime,.03);
      friction.volume.gain.setTargetAtTime(.038*pulse*Math.min(1,speed/6),audio.currentTime,.025);
    } catch {audioFailure();}
  }
  studio.draw(rotor);
  frame=requestAnimationFrame(animate);
}
function resume() {
  if(document.hidden||dialog.open) {
    cancelAnimationFrame(frame);frame=0;stopSound();gesture=null;
  } else if(rotor.moving&&!frame) {
    last=performance.now();accumulator=0;startSound();frame=requestAnimationFrame(animate);
  }
}
function spin(force) {
  if(dialog.open || document.hidden) return;
  rotor.push(force);
  // The user controls the spin throughout. Always advance it on animation frames.
  present();
  resume();
  if(rotor.moving) tapSound(.25);
}
let gesture=null;
play.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || gesture) return;
  play.setPointerCapture(e.pointerId);
  gesture={x:e.clientX,y:e.clientY,time:e.timeStamp,id:e.pointerId};
  audioReady();
});
play.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId) return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,dt=e.timeStamp-gesture.time;
  gesture=null;
  const dist=Math.hypot(dx,dy);
  if(dist<10) {
    if(dt<600) spin(0);
  } else {
    const dir=Math.abs(dx)>=4?Math.sign(dx):(dy<0?1:-1);
    spin(dir*Math.min(64,10+34*dist/Math.max(55,dt)));
  }
});
play.addEventListener('lostpointercapture',()=>{gesture=null;});
play.addEventListener('pointercancel',()=>{gesture=null;});
play.addEventListener('click',e=>{if(e.detail===0 && !e.pointerType) spin(0);});
document.addEventListener('keydown',e=>{
  if(dialog.open||e.metaKey||e.ctrlKey||e.altKey||e.repeat) return;
  if(e.key==='?') {
    e.preventDefault();
    setShareStatus(null);dialog.showModal();dialog.scrollTop=0;resume();
    return;
  }
  if(e.target===sound||e.target===el('help')) return;
  if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)) {
    e.preventDefault();
    spin(e.key==='ArrowLeft'?-36:e.key==='ArrowRight'?36:0);
  }
});
let shareTimer, shareClearTimer;
function clearToastNode(node) {
  if (!node) return;
  node.classList.remove('visible');
  if (node.matches?.(':popover-open')) { try { node.hidePopover(); } catch {} }
  delete node.dataset.text;
  node.textContent = '';
}
function setShareStatus(key) {
  const targets = [el('shareStatus'), el('toast')];
  clearTimeout(shareTimer);
  clearTimeout(shareClearTimer);
  if (!key) {
    for (const node of targets) clearToastNode(node);
    return;
  }
  const active = dialog.open ? el('shareStatus') : (el('toast') || el('shareStatus'));
  for (const node of targets) if (node && node !== active) clearToastNode(node);
  if (!active) return;
  active.dataset.text = key;
  active.textContent = messages[document.documentElement.lang][key];
  if (active.showPopover && !active.matches?.(':popover-open')) { try { active.showPopover(); } catch {} }
  active.classList.add('visible');
  shareTimer = setTimeout(() => {
    active.classList.remove('visible');
    shareClearTimer = setTimeout(() => {
      if (!active.classList.contains('visible')) clearToastNode(active);
    }, 240);
  }, 1800);
}
function renderShareCard(face, wish, title) {
  try {
    const table = el('walnut'), topCanvas = el('top');
    if (!table || !topCanvas || !table.width || !topCanvas.width) return Promise.resolve(null);
    const W = 1080, H = 1350;
    const card = document.createElement('canvas');
    card.width = W; card.height = H;
    const ctx = card.getContext('2d');
    if (!ctx) return Promise.resolve(null);
    const tRatio = Math.max(W / table.width, H / table.height);
    const tw = table.width * tRatio, th = table.height * tRatio;
    ctx.drawImage(table, (W - tw) / 2, (H - th) / 2, tw, th);
    const vig = ctx.createRadialGradient(W / 2, H * 0.44, W * 0.12, W / 2, H * 0.5, H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(12,5,2,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    const topScale = Math.min((W * 0.96) / topCanvas.width, (H * 0.68) / topCanvas.height);
    const dw = topCanvas.width * topScale, dh = topCanvas.height * topScale;
    ctx.drawImage(topCanvas, (W - dw) / 2, H * 0.36 - dh / 2, dw, dh);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(20,8,2,0.75)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#ffd990';
    ctx.font = '600 76px Georgia, "Songti TC", "Noto Serif TC", "Yu Mincho", serif';
    ctx.fillText(face, W / 2, H * 0.75);
    ctx.fillStyle = '#ffebcd';
    ctx.font = '400 42px Georgia, "Songti TC", "Noto Serif TC", "Yu Mincho", serif';
    const maxW = W * 0.82;
    const chars = wish.includes(' ') ? wish.split(' ') : [...wish];
    const sep = wish.includes(' ') ? ' ' : '';
    const lines = [];
    let line = '';
    for (const part of chars) {
      const test = line ? line + sep + part : part;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = part; }
      else line = test;
    }
    if (line) lines.push(line);
    lines.slice(0, 3).forEach((ln, idx) => ctx.fillText(ln, W / 2, H * 0.835 + idx * 58));
    ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(240,215,174,0.68)';
    ctx.font = '500 24px system-ui, sans-serif';
    ctx.fillText(title + ' · LuckyTop', W / 2, H - 56);
    return new Promise(resolve => {
      card.toBlob(blob => {
        if (!blob || typeof File === 'undefined') { resolve(null); return; }
        try { resolve(new File([blob], 'lucky-top-wish.png', { type: 'image/png' })); }
        catch { resolve(null); }
      }, 'image/png');
    });
  } catch {
    return Promise.resolve(null);
  }
}
async function shareCurrent() {
  const code = document.documentElement.lang;
  const t = messages[code];
  const base = el('moreApps')?.href ? new URL('../lucky-top/', el('moreApps').href) : null;
  if (base && code && code !== 'en') base.searchParams.set('lang', code);
  const url = base ? base.href : '';
  const isResult = rotor.mode === 'rest';
  const face = isResult ? t.faces.split('|')[rotor.face] : '';
  const wish = isResult ? t.wishes.split('|')[rotor.face] : '';
  const text = isResult ? t.title + ' · ' + face + ' — ' + wish : t.title;
  const payload = url ? text + '\n' + url : text;
  if (navigator.share) {
    try {
      const cardFile = isResult ? await renderShareCard(face, wish, t.title) : null;
      if (cardFile && navigator.canShare?.({ files: [cardFile] })) {
        await navigator.share({ title: t.title, text, url, files: [cardFile] });
      } else {
        await navigator.share({ title: t.title, text, url });
      }
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(payload);
    else {
      const box = document.createElement('textarea');
      box.value = payload;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      (dialog.open ? dialog : document.body).append(box);
      box.select();
      const ok = document.execCommand('copy');
      box.remove();
      if (!ok) throw Error('copy failed');
    }
    setShareStatus('shareCopied');
  } catch {
    setShareStatus('shareFailed');
  }
}
if (el('share')) el('share').onclick = shareCurrent;
if (el('shareResult')) el('shareResult').onclick = shareCurrent;
document.addEventListener('visibilitychange',resume);
el('help').onclick=()=>{setShareStatus(null);dialog.showModal();dialog.scrollTop=0;resume();};
dialog.addEventListener('close',()=>{setShareStatus(null);play.focus({preventScroll:true});resume();});
studio.resize();
translate();
let dimensions=play.clientWidth+':'+play.clientHeight, resizeTimer;
new ResizeObserver(()=>{
  const next=play.clientWidth+':'+play.clientHeight;
  if(next===dimensions) return;
  dimensions=next;
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{studio.resize();studio.draw(rotor);},120);
}).observe(play);
