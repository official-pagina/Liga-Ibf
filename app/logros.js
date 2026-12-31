import { S, D } from './estado.js';
import { LIGAS, CULTOS, diaMx } from './reglas.js';
import { toast, esc } from './utiles.js';
// ---------- Misiones de los colores de Beater (Obed 2026-12-24) ----------
// La base es libre; se gana el SEGUNDO color (el que da la luz), y ya ganado sirve sobre cualquier base. Son dos pasos, uno después del otro:
// 1. la mitad de la misión abre los dos colores en normal (miembros.colDos); 2. la misión completa, contada desde cero, abre el tornasol (miembros.colBea).
// Con los 8 tornasoles se abre "todos los colores". Se cuentan con los envíos de la persona, así que quitar una prueba o marcar un culto cancelado se corrige
// solo; al completar un paso se guarda y ya no se pierde.
export const MIS = [
  { m: [4, 7], x: ['Lee la Biblia 4 días seguidos', 'Lee la Biblia otros 7 días seguidos'], ya: ['Leyó la Biblia 4 días seguidos', 'Leyó la Biblia 4 días seguidos y luego otros 7'], u: ['día', 'días'] },
  { m: [3, 6], x: ['Asiste a 3 cultos seguidos', 'Asiste a otros 6 cultos seguidos'], ya: ['Asistió a 3 cultos seguidos', 'Asistió a 3 cultos seguidos y luego a otros 6'], u: ['culto', 'cultos'] },
  { m: [2, 4], x: ['Trae a 2 invitados nuevos a la iglesia', 'Trae a otros 4 invitados nuevos a la iglesia'], ya: ['Trajo a 2 invitados nuevos a la iglesia', 'Trajo a 6 invitados nuevos a la iglesia'], u: ['invitado', 'invitados'] },
  { m: [2, 4], x: ['Ve 2 sábados seguidos a Ganancia de almas', 'Ve otros 4 sábados seguidos a Ganancia de almas'], ya: ['Fue 2 sábados seguidos a Ganancia de almas', 'Fue a Ganancia de almas 2 sábados seguidos y luego otros 4'], u: ['sábado', 'sábados'] },
  { m: [15, 30], x: ['Lee la Biblia 15 días seguidos', 'Lee la Biblia otros 30 días seguidos'], ya: ['Leyó la Biblia 15 días seguidos', 'Leyó la Biblia 15 días seguidos y luego otros 30'], u: ['día', 'días'] },
  { m: [15, 30], x: ['Testifícale a 15 personas', 'Testifícale a otras 30 personas'], ya: ['Le testificó a 15 personas', 'Le testificó a 45 personas'], u: ['persona', 'personas'] },
  { m: [1, 3], x: ['Ve a 1 evento especial, todos sus días', 'Ve a otros 3 eventos especiales, todos sus días'], ya: ['Fue a 1 evento especial completo', 'Fue a 4 eventos especiales completos'], u: ['evento', 'eventos'] },
  { m: [30, 60], x: ['Lee la Biblia 30 días seguidos', 'Lee la Biblia otros 60 días seguidos'], ya: ['Leyó la Biblia 30 días seguidos', 'Leyó la Biblia 30 días seguidos y luego otros 60'], u: ['día', 'días'] },
];
const BIBLIA = [0, 4, 7], lista = (x) => (Array.isArray(x) ? x : []);
// Pasos ganados del color a: 0, 1 (dos colores) o 2 (también tornasol)
export const pasos = (u, a) => (lista(u.colBea).includes(a) ? 2 : lista(u.colDos).includes(a) ? 1 : 0);
export const ganados = (u) => MIS.filter((_, a) => pasos(u, a) === 2).length;
export const llevaDias = (u) => (u.bib && u.bib.dia >= diaMx() - 1 ? u.bib.n : 0); // si ayer no leyó, ya se cortó

const diaDe = (f) => Date.parse(`${f}T00:00:00Z`) / 864e5, semDe = (d) => Math.floor((d + 3) / 7), fechaDe = (d) => new Date(d * 864e5).toISOString().slice(0, 10);
const fechaMx = (ms) => fechaDe(diaMx(ms));
const ORDEN = ['mie', 'dom-am', 'dom-pm']; // la semana empieza el lunes
const DIA = { mie: 2, 'dom-am': 6, 'dom-pm': 6 }; // días después del lunes
const lunesDe = (w) => w * 7 - 3;
const culto = (i) => { const w = Math.floor(i / 3), id = ORDEN[i - w * 3], d = lunesDe(w) + DIA[id], C = CULTOS.find((x) => x.id === id); return { clave: `${fechaDe(d)}-${id}`, n: C.n, d, cierra: d * 864e5 + 6 * 36e5 + (C.fin + 60) * 6e4 }; };
const sabado = (w) => { const d = lunesDe(w) + 5; return { clave: `${fechaDe(d)}-sab`, n: 'Sábado, Ganancia de almas', d, cierra: d * 864e5 + 30 * 36e5 }; };
const indice = (clave) => { const f = clave.slice(0, 10), id = clave.slice(11); return ORDEN.includes(id) ? semDe(diaDe(f)) * 3 + ORDEN.indexOf(id) : NaN; };
const diaBib = (d) => ({ clave: '', cierra: (d + 1) * 864e5 + 6 * 36e5 });
// Paso en el que va y cuántos lleva seguidos en ese paso. Al completar el primero, el segundo empieza de cero desde el siguiente.
// Uno cancelado no suma ni corta; el que todavía se puede subir no corta
export function seguidos(hechos, dato, cancel, m, ahora = Date.now()) {
  const h = new Set(hechos.filter(Number.isInteger)); let n = 0, p = 0; if (!h.size) return { p, n };
  for (let i = Math.min(...h); (i <= Math.max(...h) || dato(i).cierra <= ahora) && p < 2; i++) { if (h.has(i)) { n += 1; if (n >= m[p]) { p += 1; n = 0; } } else if (!cancel.has(dato(i).clave)) n = 0; }
  return { p, n };
}
export const juntos = (t, m) => (t < m[0] ? { p: 0, n: t } : t < m[0] + m[1] ? { p: 1, n: t - m[0] } : { p: 2, n: 0 });
let memo = {};
function cuentas() {
  const E = S.envios || [], X = S.cancelados || [], V = S.especiales || [], B = S.yo.bib, min = Math.floor(Date.now() / 6e4);
  if (memo.E === E && memo.X === X && memo.V === V && memo.min === min && memo.B === JSON.stringify(B)) return memo.r;
  const l = E.filter((e) => e.estado !== 'rechazado'), de = (t) => l.filter((e) => e.tarea === t), cancel = new Set(X), ev = {}, nada = new Set();
  de('evento').forEach((e) => { if (e.evento) (ev[e.evento] ||= new Set()).add(fechaMx(e.fecha)); });
  const leyo = [...de('biblia').map((e) => diaMx(e.fecha)), ...(B ? Array.from({ length: B.n }, (_, i) => B.dia - i) : [])];
  const r = MIS.map(({ m }, a) => (BIBLIA.includes(a) ? seguidos(leyo, diaBib, nada, m) : a === 1 ? seguidos(de('iglesia').map((e) => indice(String(e.culto || ''))), culto, cancel, m)
    : a === 3 ? seguidos(de('evangelizar').map((e) => semDe(diaMx(e.fecha))), sabado, cancel, m)
      : juntos(a === 2 ? de('amigo').length : a === 5 ? de('alma').length : V.filter((x) => ev[x.id] && x.dias?.length && x.dias.every((d) => ev[x.id].has(d))).length, m)));
  memo = { E, X, V, B: JSON.stringify(B), min, r }; return r;
}
// Lo que lleva en el paso que le toca (0 = dos colores, 1 = tornasol)
export const avance = (a) => { const p = pasos(S.yo, a), c = cuentas()[a]; return c.p === p ? c.n : 0; };
// Pasos que ya completó y todavía no están guardados. En los de la Biblia las reglas también revisan su mejor racha
export function porGuardar() {
  const max = S.yo.bib?.max || 0, r = [];
  MIS.forEach(({ m }, a) => { const p = pasos(S.yo, a), c = cuentas()[a].p, si = (k) => !BIBLIA.includes(a) || max >= m[k]; if (p < 1 && c >= 1 && si(0)) r.push([a, 0]); if (p < 2 && c >= 2 && si(1)) r.push([a, 1]); });
  return r;
}

// ---------- Administrador: cultos y salidas cancelados ----------
export function vCancelados() {
  const w = semDe(diaMx()), h = diaMx(), X = new Set(S.cancelados || []), lista = [];
  for (let k = w - 1; k <= w + 1; k++) lista.push(culto(k * 3), sabado(k), culto(k * 3 + 1), culto(k * 3 + 2));
  const l = lista.filter((c) => c.d >= h - 8 && c.d <= h + 8), n = l.filter((c) => X.has(c.clave)).length;
  const cuando = (d) => new Date(d * 864e5).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return `<details class="misiones" id="canrev"${S.canAb ? ' open' : ''} style="margin-top:22px"><summary><span>Cultos cancelados</span><small>${n ? `${n} ${n === 1 ? 'marcado' : 'marcados'}` : 'ninguno'}</small></summary><div class="tareas">
  <p class="aviso">Si un culto o una salida no se hizo, márcalo aquí. Así a nadie se le corta la cuenta de sus misiones seguidas.</p>
  ${l.map((c) => { const si = X.has(c.clave); return `<div class="tarea"><span><b>${esc(c.n)}</b><small style="display:block;color:var(--mute)">${cuando(c.d)}${si ? ' · Cancelado' : ''}</small></span><button class="link" data-cancul="${c.clave}" data-si="${si ? 0 : 1}">${si ? 'Quitar marca' : 'Se canceló'}</button></div>`; }).join('')}</div></details>`;
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'canrev') S.canAb = e.target.open; }, true);
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-cancul]'); if (!b) return; b.disabled = true;
  try { await D.cancelarCulto(b.dataset.cancul, b.dataset.si === '1'); toast(b.dataset.si === '1' ? 'Marcado como cancelado' : 'Listo, ya cuenta otra vez'); } catch (x) { console.error(x); b.disabled = false; toast('No se pudo guardar'); }
});
export const nombreColor = (a) => LIGAS[a].n;
