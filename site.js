'use strict';

function canApplyUpdate() {
  return rotor.mode === 'ready';
}

// Only a supported language from the URL belongs in the canonical URL.
// Browser preferences and unrelated query strings stay private.
const canonical=document.querySelector('link[rel="canonical"]');
function syncCanonical() {
  const lang=matchLanguage(new URLSearchParams(location.search).get('lang')) || 'x-default';
  canonical.href=document.querySelector('link[hreflang="'+lang+'"]').href;
}
if(canonical) {
  syncCanonical();
  document.getElementById('language').addEventListener('change',syncCanonical);
}

const installedMode = navigator.standalone === true ||
  matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches;
const button=document.getElementById('update');
const hint=document.querySelector('[data-text="browserUpdates"]');
function localized(element,key) {
  element.dataset.text=key;
  element.textContent=messages[document.documentElement.lang][key];
}

async function workerRequest(worker,message) {
  const channel=new MessageChannel();
  let timer;
  try {
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error('Cache timed out')),30000);
      channel.port1.onmessage=event=>{
        if(Number.isInteger(event.data)) resolve(event.data);
        else reject(Error('Cache unavailable'));
      };
      worker.postMessage(message,[channel.port2]);
    });
  } finally {
    clearTimeout(timer);
    channel.port1.close();
  }
}

async function connectCache() {
  if(!('serviceWorker' in navigator)) {
    localized(hint,'cacheUnavailable');
    return;
  }
  const workers=navigator.serviceWorker;
  let timer;
  try {
    const register=workers.register('./sw.js',{updateViaCache:'none'});
    // An already active worker can still serve a complete copy while offline.
    if(workers.controller) register.catch(()=>{});
    const ready=workers.controller ? workers.ready : register.then(()=>workers.ready);
    const reg=await Promise.race([ready,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('No active worker')),15000);
    })]);
    clearTimeout(timer);
    if(!reg.active) throw Error('No active worker');
    if(installedMode) {
      localized(hint,'updates');
      const tools=document.getElementById('offlineTools');
      if(tools) tools.open=true;
      button.disabled=true;
      button.hidden=false;
      button.onclick=async()=>{
        if(button.disabled) return;
        button.disabled=true;
        const status=document.getElementById('updateStatus');
        localized(status,'checking');
        try {
          const version=await workerRequest(reg.active,'check-and-update');
          showIssue('cacheStatus',null);
          if(version<=Number(RELEASE.slice(1))) localized(status,'latest');
          else if(document.visibilityState==='visible' && document.querySelector('dialog').open &&
                  canApplyUpdate()) {
            localized(status,'applying');
            location.reload();
          } else localized(status,'updated');
        } catch {localized(status,'updateFailed');}
        finally {button.disabled=false;}
      };
    }
    // This only fills an empty cache. Never trigger an installed update on open.
    await workerRequest(reg.active,installedMode?'prime-installed':'prime-browser');
  } catch {
    if(button.hidden) hint.hidden=true;
    showIssue('cacheStatus','cacheUnavailable');
  } finally {
    clearTimeout(timer);
    button.disabled=false;
  }
}
connectCache();

// Count public page visits only. Keep URL parameters and application data private.
(() => {
  const path = '/lucky-top/';
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      window.top !== window.self || !navigator.onLine) return;

  function countVisit() {
    if (document.visibilityState !== 'visible' || document.prerendering) return;
    document.removeEventListener('visibilitychange', countVisit);
    if (!navigator.onLine) return;
    const endpoint = 'https://taione.goatcounter.com/count?p=' + path +
      '&t=lucky-top&rnd=' + Math.random().toString(36).slice(2);
    fetch(endpoint, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
      cache: 'no-store'
    }).catch(() => {}); // A blocked counter must not affect the tool.
  }
  document.addEventListener('visibilitychange', countVisit);
  countVisit();
})();
// End page count.

(() => {
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      !['/lucky-top/', '/lucky-top/index.html'].includes(location.pathname)) return;
  const labels = {
    en: 'Online page views only', 'zh-TW': '只統計線上頁面瀏覽', 'zh-CN': '仅统计在线页面浏览',
    ja: 'オンラインのページ閲覧のみ', ko: '온라인 페이지 조회만 집계',
    es: 'Solo visitas en línea', pt: 'Apenas visitas online', fr: 'Consultations en ligne uniquement',
    de: 'Nur Online-Seitenaufrufe', it: 'Solo visualizzazioni online', ru: 'Только просмотры онлайн',
    tr: 'Yalnızca çevrimiçi sayfa görüntülemeleri', ar: 'مشاهدات الصفحة عبر الإنترنت فقط',
    hi: 'केवल ऑनलाइन पेज व्यू', bn: 'শুধু অনলাইন পৃষ্ঠা দর্শন',
    id: 'Hanya kunjungan halaman daring', vi: 'Chỉ đếm lượt xem trực tuyến', th: 'นับเฉพาะการเข้าชมหน้าออนไลน์'
  };
  function notice() {
    const status = document.querySelector('dialog footer');
    if (!status) return;
    const note = document.createElement('small');
    note.dir = 'auto';
    note.style.display = 'block';
    note.style.overflowWrap = 'anywhere';
    function translate() {
      const lang = document.documentElement.lang.replace(/^zh-Hant.*$/, 'zh-TW').replace(/^zh-Hans.*$/, 'zh-CN');
      note.textContent = (labels[lang] || labels.en) + ' · GoatCounter';
    }
    translate();
    status.prepend(note);
    new MutationObserver(translate).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notice, {once:true});
  else notice();
})();
