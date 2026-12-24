// Network first, so updates show up; the saved copy is used when offline.
const NAME = 'training-v20', FILES = ['./', 'index.html', 'style.css', 'js/app.js', 'js/planner.js', 'js/exercises.js', 'js/figure.js', 'js/body.js', 'js/moves.js', 'js/gym.js', 'js/gymmoves.js', 'js/gymscreens.js', 'js/sculpt.js', 'js/look.js', 'vendor/three.module.js', 'vendor/three.core.js', 'body/body.json', 'body/body.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('training-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(x => x.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
