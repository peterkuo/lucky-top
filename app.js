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
  const t=messages[document.documentElement.lang],rest=rotor.mode==='rest';
  play.setAttribute('aria-label',rotor.moving?t.stop:t.flick);
  el('caption').className=rest?'result':rotor.mode==='ready'?'ready':'';
  el('face').textContent=rest?t.faces.split('|')[rotor.face]:'';
  el('wish').textContent=rest?t.wishes.split('|')[rotor.face]:'';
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
  if(Math.hypot(dx,dy)<10) {
    if(dt<600) spin(0);
  } else if(Math.abs(dx)>=10 && Math.abs(dx)>.65*Math.abs(dy)) {
    spin(Math.sign(dx)*Math.min(64,10+34*Math.abs(dx)/Math.max(55,dt)));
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
function setShareStatus(key) {
  const status = el('shareStatus');
  if (!status) return;
  clearTimeout(shareTimer);
  clearTimeout(shareClearTimer);
  if (!key) {
    status.classList.remove('visible');
    delete status.dataset.text;
    status.textContent = '';
    return;
  }
  status.dataset.text = key;
  status.textContent = messages[document.documentElement.lang][key];
  status.classList.add('visible');
  shareTimer = setTimeout(() => {
    status.classList.remove('visible');
    shareClearTimer = setTimeout(() => {
      if (!status.classList.contains('visible')) {
        delete status.dataset.text;
        status.textContent = '';
      }
    }, 240);
  }, 1800);
}
if (el('share')) {
  el('share').onclick = async () => {
    const t = messages[document.documentElement.lang];
    const url = el('moreApps')?.href ? new URL('../lucky-top/', el('moreApps').href).href : '';
    const text = rotor.mode === 'rest'
      ? t.title + ' · ' + t.faces.split('|')[rotor.face] + ' — ' + t.wishes.split('|')[rotor.face]
      : t.title;
    const payload = url ? text + '\n' + url : text;
    if (navigator.share) {
      try {
        await navigator.share({ title: t.title, text, url });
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
        dialog.append(box);
        box.select();
        const ok = document.execCommand('copy');
        box.remove();
        if (!ok) throw Error('copy failed');
      }
      setShareStatus('shareCopied');
    } catch {
      setShareStatus('shareFailed');
    }
  };
}
document.addEventListener('visibilitychange',resume);
el('help').onclick=()=>{setShareStatus(null);dialog.showModal();dialog.scrollTop=0;resume();};
dialog.addEventListener('close',()=>{setShareStatus(null);play.focus({preventScroll:true});resume();});
studio.resize();
translate();
let dimensions=play.clientWidth+':'+play.clientHeight;
new ResizeObserver(()=>{
  const next=play.clientWidth+':'+play.clientHeight;
  if(next===dimensions) return;
  dimensions=next;studio.resize();studio.draw(rotor);
}).observe(play);
