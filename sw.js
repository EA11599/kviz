/* Predigra kviz: service worker.
   Mreža ima prednost (da uvijek dobiješ najnoviju verziju nakon uploada na GitHub);
   spremljena kopija služi samo kad nema veze. Firebase i vanjske skripte se ne diraju. */
const CACHE = 'predigra-v2';
const SHELL = ['./', 'index.html', 'config.js', 'i18n.js', 'qrcode.js', 'manifest.webmanifest',
  'favicon-32.png', 'favicon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(()=>{})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;   // Firebase, fontovi, CDN: ne diramo
  e.respondWith(
    fetch(req).then(res => {
      if(res && res.ok){
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
