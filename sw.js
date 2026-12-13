// Guarda la página para que abra rápido; los datos siempre vienen de Firebase.
const C = 'liga-v1';
const ARCHIVOS = ['./', 'index.html', 'app.js', 'config.js', 'manifest.json', 'iconos/icon-192.png',
  ...['bronce','plata','oro','cristal','maestro','campeon','titan','leyenda'].map(n => `escudos/${n}.png`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); caches.open(C).then(c => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});
