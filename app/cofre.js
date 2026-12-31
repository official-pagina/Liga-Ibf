import { tope, comodines, estadoCom, guardarMem, K_COM, MAX_COMODINES } from '../juegos/comun.js';
import { JUEGOS, hoy } from '../juegos.js';
import { toast } from './utiles.js';
import { S, D } from './estado.js';
import { quedan, duplicarCofre } from './anuncios.js';
import { abrirRegalo } from './abrir-regalo.js';
import { guardados, MAX_DX, usarDiaExtra } from './dia-extra.js';
import { esDoble, mas, oro, sinDoble } from './dias-dobles.js';
import { racha, difDeHoy, faltaReinicio, pintarMJ, vueltaHoy } from './minijuegos.js';
// ---------- Premio del día: al jugar los 5 minijuegos se abre y da puntos extra ----------
// La dificultad decide qué tan bueno es; qué tan bien jugó y su racha, la probabilidad del premio mayor (Obed 2026-12-24)
// Cómo se ve: 'regalo' (Navidad) o 'cofre' (para después). Cada uno trae un dibujo por dificultad en la carpeta cofre/
export const FORMA = 'regalo';
export const NOMBRE = { regalo: 'Regalo', cofre: 'Cofre' }[FORMA];
export const COFRE = { id: 'cofre', n: `${NOMBRE} del día`, max: 12 };
const DIF_N = { facil: 'Fácil', medio: 'Intermedio', dificil: 'Difícil', experto: 'Extremo' };
// Premios de cada dificultad, del mayor al menor
export const PREMIOS = { facil: [5, 4, 3, 2, 1], medio: [7, 5, 4, 3, 2], dificil: [10, 7, 5, 3, 2], experto: [12, 9, 7, 5, 3] };
// Probabilidad de cada premio (%) según qué tan bien jugó (puntos de los 5 juegos / máximo posible)
export const NIVELES = [
  { min: 1, n: 'Perfecto', p: [80, 12, 5, 2, 1] },
  { min: 0.9, n: 'Excelente', p: [40, 25, 18, 10, 7] },
  { min: 0.6, n: 'Bien', p: [20, 20, 25, 20, 15] },
  { min: 0, n: 'Normal', p: [10, 10, 20, 28, 32] },
];
// La racha suma al premio mayor; lo que sube se quita empezando por el premio más bajo
export const extraRacha = (n) => (n >= 30 ? 20 : n >= 14 ? 10 : n >= 7 ? 5 : 0);
export function conRacha(p, extra) {
  const q = [...p]; let r = extra;
  for (let i = q.length - 1; i > 0 && r > 0; i--) { const x = Math.min(q[i], r); q[i] -= x; q[0] += x; r -= x; }
  return q;
}
// Los bonos de un juego no tapan lo que faltó en otro: cada juego cuenta hasta su tope
export const nivelCofre = () => {
  const t = (x) => tope(x, S.juegos[x.id]?.dif || 'facil');
  const pts = JUEGOS.reduce((a, x) => a + Math.min(t(x), sinDoble(S.juegos[x.id]?.puntos || 0)), 0), max = JUEGOS.reduce((a, x) => a + t(x), 0);
  const L = NIVELES.find((l) => pts / max >= l.min), extra = extraRacha(racha().n);
  return { n: L.n, p: conRacha(L.p, extra), extra };
};
export function sortearPremio(L, dif) {
  const P = PREMIOS[dif]; let r = Math.random() * 100;
  for (let i = 0; i < P.length; i++) { r -= L.p[i]; if (r < 0) return P[i]; }
  return P[P.length - 1];
}
const dibujo = (dif, abierto = '') => `<img class="pd-img" src="cofre/${FORMA}-${dif}${abierto && '-abierto'}.webp" alt="">`;
export function vCofre(hechos) {
  const c = S.juegos.cofre, listo = hechos === JUEGOS.length, dob = esDoble(), dif = difDeHoy(), P = PREMIOS[dif], M = P[0];
  const cab = (t) => `<b class="pd-t">${t}</b>`;
  if (c) {
    const n = c.puntos + (c.extra || 0);
    return `<div class="ar-cofre pd d-${dif} abierto">${dibujo(dif, true)}<div class="pd-d">${cab(`¡Ganaste ${dob ? oro(`+${n}`) : `+${n}`}!`)}<small>${c.doble ? `${dob ? 'Valió x3' : 'Duplicado'} con 🎬. Mañana hay otro ${NOMBRE.toLowerCase()}.` : quedan('doble') ? `Te quedan ${faltaReinicio()}` : `Mañana hay otro ${NOMBRE.toLowerCase()}.`}</small></div>${!c.doble && quedan('doble') ? `<button class="pd-go" id="cofredoble">${dob ? `🎬 x3: +${sinDoble(c.puntos)}` : `🎬 Duplicar`}</button>` : ''}</div>`;
  }
  const pips = `<span class="cf-pips">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span>`;
  if (!listo) return `<div class="ar-cofre pd d-${dif}">${dibujo(dif)}<div class="pd-d">${cab(`${NOMBRE} ${DIF_N[dif]}`)}<small>Juega los ${JUEGOS.length} y gana hasta <strong>${mas(M)}</strong> pts${dob ? `, o ${oro(`+${M * 3}`)} con video` : ''}</small>${pips}</div></div>`;
  const L = nivelCofre();
  return `<button id="abrircofre" class="ar-cofre pd d-${dif} listo">${dibujo(dif)}<div class="pd-d">${cab(`¡${NOMBRE} listo!`)}<small>${L.extra ? `${L.n} · 🔥 +${L.extra}%` : `Jugaste ${L.n.toLowerCase()}`}<br><strong>${L.p[0]}%</strong> de sacar <strong>${mas(M)}</strong></small></div><span class="pd-go">Abrir</span></button>`;
}
// Sorpresa del regalo (Obed 2026-12-24): 1% Día extra y 5% una estrella; nunca las dos. Solo en la primera vuelta del día.
async function sortearSorpresa() {
  if (vueltaHoy() > 1) return null;
  if (await D.tocaExtra(hoy())) return guardados() < MAX_DX ? { t: 'dia' } : { t: 'estrella', nota: `Te salió otro Día extra, pero ya tienes ${MAX_DX} y no caben más: se cambió por 1 🌟` };
  return comodines() < MAX_COMODINES && (D.demo && localStorage.getItem('dxProx') === 'estrella' || Math.random() < 5 / 99) ? { t: 'estrella' } : null;
}
let abriendo = false;
export async function abrirCofre() {
  if (abriendo) return; abriendo = true;
  const dif = difDeHoy(), P = PREMIOS[dif], L = nivelCofre(), puntos = sortearPremio(L, dif), nom = NOMBRE.toLowerCase();
  let sorpresa;
  try { sorpresa = await sortearSorpresa(); await D.jugar(COFRE, puntos, `${NOMBRE} ${DIF_N[dif]} (${L.n})`, undefined, undefined, undefined, sorpresa?.t === 'dia'); }
  catch (x) { console.error(x); return toast(`No se pudo abrir el ${nom}. Revisa tu internet.`); } finally { abriendo = false; }
  if (D.demo) localStorage.removeItem('dxProx');
  if (sorpresa?.t === 'estrella') { const st = estadoCom(); guardarMem(K_COM, JSON.stringify({ ...st, n: Math.max(st.n, Math.min(MAX_COMODINES, st.n + 1)) })); }
  pintarMJ();
  abrirRegalo({ dif, forma: FORMA, puntos, mayor: puntos === P[0], sorpresa, nota: `Jugaste ${L.n.toLowerCase()} · ${L.p[0]}% de sacar ${mas(P[0])}`, botones: [
    ...(quedan('doble') ? [{ txt: esDoble() ? `🎬 Hacer x3 los puntos` : '🎬 Duplicar los puntos', cls: 'ab-ad', nota: 'También puedes hacerlo hasta la medianoche', clic: duplicarCofre }] : []),
    ...(sorpresa?.t === 'dia' ? [{ txt: 'Usar mi Día extra', cls: 'ab-dx', clic: usarDiaExtra }] : []),
  ] });
}
