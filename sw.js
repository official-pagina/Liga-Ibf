// Siempre pide la versión más nueva (sin usar la caché del navegador); la copia guardada solo se usa sin internet.
const C = 'liga-v11';
const ARCHIVOS = ['./', 'index.html', 'app.js', 'juegos.js', 'filtro.js', 'capitulos.js', 'arte.js', 'config.js',
  'app/anuncios.js', 'app/bienvenida.js', 'app/comunidad.js', 'app/correos.js', 'app/recuperar.js', 'app/datos-recuperar.js', 'app/datos-correos.js', 'app/datos-demo.js', 'app/datos-firebase.js', 'app/estado.js', 'app/eventos.js', 'app/instalar.js', 'app/lider.js', 'app/login.js', 'app/seguridad.js', 'app/minijuegos.js', 'app/misiones.js', 'app/perfil.js', 'app/ranking.js', 'app/reglas.js', 'app/retos.js', 'app/utiles.js', 'app/vivo.js', 'juegos/comun.js', 'juegos/libros.js', 'juegos/memorama.js', 'juegos/quien.js', 'juegos/trivia.js', 'juegos/versiculo.js', 'manifest.json', 'iconos/icon-192.png',
  ...['bronce','plata','oro','cristal','maestro','campeon','titan','leyenda'].map(n => `escudos/${n}.png`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { const copia = r.clone(); caches.open(C).then(c => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});
