import { COLORES, LIGAS } from './reglas.js';
// ---------- Utilidades ----------
export const $ = (s) => document.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ini = (n) => String(n || '?').trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase() || '?'; // las iniciales ignoran los emojis del nombre
export const av = (u, big) => `<div class="av${big ? ' big' : ''}${u.emoji ? ' emo' : ''}" style="background:${esc(u.color || COLORES[0])}">${esc(u.emoji || ini(u.nombre))}</div>`;
export const img = (L, cls = '') => L.img === 'leyenda'
  ? `<span class="ley-wrap ${cls}"><img class="${cls} ley" src="escudos/leyenda.png" decoding="sync" alt="${esc(L.n)}"><i class="ley-brillo"></i></span>`
  : `<img class="${cls}" src="escudos/${L.img}.png" decoding="sync" alt="${esc(L.n)}">`;
// Los escudos se cargan una vez y se quedan en memoria, para que no parpadeen al cambiar de sección
export const ESCUDOS_LISTOS = LIGAS.map((L) => { const i = new Image(); i.src = `escudos/${L.img}.png`; i.decode?.().catch(() => {}); return i; });
export const signo = (p) => (p > 0 ? `+${p}` : `${p}`);
export const fecha = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
// Aviso flotante con estilo del juego: rojo si algo salió mal, verde si salió bien, dorado para avisos
export function toast(t) {
  const mal = /^(No se pudo|No puedes|Ya no|Ya usaste|Cerraste|Ese |Esa |La palabra|Marca|Elige|Escribe)|ocupado|muy (largo|pesado)/i.test(t);
  const ok = !mal && /^(¡|Listo|Solicitud enviada|Perfil guardado|Pregunta agregada|Versículo agregado|Personaje agregado|Nombre aprobado|Link copiado|Movimiento deshecho|Te mandamos|[+−-]\d)/.test(t);
  const d = document.createElement('div'); d.className = 'toast' + (mal ? ' mal' : ok ? ' ok' : '');
  const i = document.createElement('span'); i.className = 'ti'; i.textContent = mal ? '!' : ok ? '✓' : '★';
  const x = document.createElement('span'); x.textContent = t;
  d.append(i, x); document.querySelectorAll('.toast').forEach((o) => o.remove()); document.body.append(d); setTimeout(() => d.remove(), 2600);
}
