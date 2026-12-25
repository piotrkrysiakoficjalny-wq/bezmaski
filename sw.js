// Bez Maski: tryb offline. Zawsze najpierw sieć, kopia w pamięci tylko gdy brak internetu.
// Powiadomienia push (OneSignal). Aktywne dopiero po wpisaniu appId w data.js.
try{importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');}catch(e){}
const C='bezmaski-v44';
const SHELL=['/','/index.html','/style.css','/logo.js','/data.js','/videos.js','/content.js','/site.js','/sonda.js','/icon.svg','/icons/icon-192.png','/data/teczki.json','/data/okladki.json','/data/opisy-akt.json','/data/radar.json','/data/news.json','/2027/','/2027/index.html','/2027/koperta.css','/2027/koperta.js','/2027/papier.jpg','/2027/pieczec.png','/2027/og.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('range')||u.origin!==location.origin||u.pathname.startsWith('/panel')||u.pathname.endsWith('.mp4')||u.pathname.endsWith('.mp3'))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));}return res;})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match(u.pathname.indexOf('/2027')===0?'/2027/index.html':'/index.html'):Response.error()))));
});
