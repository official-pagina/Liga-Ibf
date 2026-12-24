// Deja guardada en el teléfono la rifa «En un solo teléfono» (un-telefono.html) para abrirla sin internet.
// Con internet siempre se usa la versión más nueva; la copia guardada solo sirve cuando no hay señal o está muy lenta.
// Lo demás (la rifa de varios teléfonos y la página de la Liga) pasa directo, sin guardarse.
// Si un-telefono.html usa un archivo nuevo, hay que agregarlo aquí. La página va al final: si está, están todos.
const C = 'rifa-un-telefono', PAGINA = 'un-telefono.html';
const ARCHIVOS = ['efectos.js', 'icono.png', 'fuentes/chango.woff2', 'fuentes/nunito.woff2', PAGINA];
const llave = (f) => new URL(f, self.registration.scope).href;
const pedir = (url) => fetch(url, { cache: 'no-cache' });

// Se guardan todos juntos o ninguno, para no mezclar versiones.
async function guardar() {
  const r = await Promise.all(ARCHIVOS.map((f) => pedir(llave(f))));
  if (r.some((x) => !x.ok)) throw new Error('faltó un archivo');
  const c = await caches.open(C);
  for (const [i, f] of ARCHIVOS.entries()) await c.put(llave(f), r[i]);
}

async function conCopia(url, k) {
  const copia = await caches.open(C).then((c) => c.match(k)), red = pedir(url);
  if (!copia) return red;
  red.catch(() => {});
  return Promise.race([red.then((r) => (r.ok ? r : copia)), new Promise((ok) => setTimeout(ok, 4000, copia))]).catch(() => copia);
}

const sinInternet = () => new Response(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin internet</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#02040c;font:600 18px/1.4 system-ui,sans-serif}main{box-sizing:border-box;width:min(100% - 32px,420px);padding:24px;border-radius:10px;background:#fffdf5;color:#3a0a12;text-align:center}h1{font-size:26px;margin:0 0 12px}a{display:block;margin-top:12px;padding:14px;border-radius:12px;background:#ffd04a;color:#3a0a12;font-weight:800;text-decoration:none}a+a{background:#0b6470;color:#fff}</style></head>
<body><main><h1>No hay internet</h1><p>Para entrar con código o ver tus rifas en curso necesitas internet.</p><a href="" onclick="location.reload();return false">Intentar otra vez</a><a href="${PAGINA}">Rifa en un solo teléfono, sin internet</a></main></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

self.addEventListener('install', (e) => { e.waitUntil(guardar()); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), k = u.origin + u.pathname, abre = e.request.mode === 'navigate';
  if (e.request.method !== 'GET') return;
  if (abre) e.waitUntil(guardar().catch(() => {})); // cada vez que se abre con internet, se renueva la copia
  if (ARCHIVOS.some((f) => llave(f) === k)) e.respondWith(conCopia(u.href.split('#')[0], k));
  else if (abre) e.respondWith(fetch(e.request).catch(sinInternet));
});
