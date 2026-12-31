import { marcoDe } from './cofre-cartas.js';
import { COLORES, LIGAS } from './reglas.js';
// ---------- Utilidades ----------
export const $ = (s) => document.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ini = (n) => String(n || '?').trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase() || '?'; // las iniciales ignoran los emojis del nombre
export const av = (u, big) => /^data:image\/jpeg;base64,/.test(u.foto || '')
  ? `<div class="av av-foto${big ? ' big' : ''}" style="background:#222 url('${esc(u.foto)}') center/cover">${big ? marcoDe(u) : ''}</div>` // foto ya aprobada por un líder
  : `<div class="av${big ? ' big' : ''}${u.emoji ? ' emo' : ''}" style="background:${esc(u.color || COLORES[0])}">${esc(u.emoji || ini(u.nombre))}${big ? marcoDe(u) : ''}</div>`;
export const img = (L, cls = '') => L.img === 'leyenda'
  ? `<span class="ley-wrap ${cls}"><img class="${cls} ley" src="escudos/leyenda.png" decoding="sync" alt="${esc(L.n)}"><i class="ley-brillo"></i></span>`
  : `<img class="${cls}" src="escudos/${L.img}.png" decoding="sync" alt="${esc(L.n)}">`;
// Los escudos se cargan una vez y se quedan en memoria, para que no parpadeen al cambiar de sección
export const ESCUDOS_LISTOS = LIGAS.map((L) => { const i = new Image(); i.src = `escudos/${L.img}.png`; i.decode?.().catch(() => {}); return i; });
export const signo = (p) => (p > 0 ? `+${p}` : `${p}`);
export const fecha = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
// Aviso flotante con estilo del juego: rojo si algo salió mal, verde si salió bien, dorado para avisos
export function toast(t) {
  const mal = /^(No se pudo|No puedes|Ya no|Ya usaste|Cerraste|Ese |Esa |La palabra|Marca|Elige|Escribe|Falta|La hora|Pega el|Ahora no hay)|ocupado|muy (largo|pesado)/i.test(t);
  const ok = !mal && /^(¡|Listo|Solicitud enviada|Perfil guardado|Pregunta agregada|Versículo agregado|Personaje agregado|Nombre aprobado|Foto aprobada|Foto quitada|Link copiado|Movimiento deshecho|Te mandamos|[+−-]\d)/.test(t);
  const d = document.createElement('div'); d.className = 'toast' + (mal ? ' mal' : ok ? ' ok' : '');
  const i = document.createElement('span'); i.className = 'ti'; i.textContent = mal ? '!' : ok ? '✓' : '★';
  const x = document.createElement('span'); x.textContent = t;
  d.append(i, x);
  // Todos tienen × para quitarlos (Obed 2026-12-24); las advertencias rojas duran el doble
  if (mal) d.classList.add('lento');
  { const c = document.createElement('button'); c.className = 'tx'; c.type = 'button'; c.setAttribute('aria-label', 'Cerrar'); c.textContent = '×'; c.onclick = () => d.remove(); d.append(c); }
  document.querySelectorAll('.toast').forEach((o) => o.remove()); document.body.append(d); setTimeout(() => d.remove(), mal ? 5200 : 2600);
}
// Las animaciones se saltan con DOS toques (Obed 2026-12-23): con uno se quitaban sin querer. El primero solo avisa
export function dosToques(v, saltar) {
  let toco = false;
  v.addEventListener('click', () => { if (toco) return saltar(); toco = true; v.insertAdjacentHTML('beforeend', '<div class="dos-t" role="status">Toca otra vez para saltar</div>'); });
}
