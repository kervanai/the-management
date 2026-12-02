const CACHE = 'the-management-__VERSION__';
const CORE = ['./', './index.html', './public/manifest.webmanifest', './public/icons/icon-192.png', './public/icons/icon-512.png', './public/icons/icon-180.png'];
const MUS = ['nostalgic', 'soft', 'safe', 'strategy', 'rule', 'conquer', 'trail-to-war'].map(m => './public/music/' + m + '.mp3');
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {}).then(() => c.addAll(MUS).catch(() => {}))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const req = e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-store' }) : fetch(e.request);
  e.respondWith(req.then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
