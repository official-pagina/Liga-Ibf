import { S } from './estado.js';
import { mesMx, nomMes, PRUEBA } from './reglas.js';
import { esc, av } from './utiles.js';
import { ganadores, escena } from './premios.js';
// ---------- Historial de ganadores: los tres primeros de cada mes que ya terminó. Lo ven todos (Obed 2026-12-23) ----------
const num = (n) => Number(n || 0).toLocaleString('es-MX'), anioDe = (m) => Math.floor(m / 100);
const mesesConGanador = () => [...new Set(S.users.flatMap((u) => Object.keys(u.meses || {})))].map((k) => +k.slice(1)).filter((m) => m > 202600 && m < mesMx() && ganadores(m).length).sort((a, b) => b - a);
export const botonHistorial = () => (!PRUEBA && mesesConGanador().length ? '<button type="button" class="hg-b" data-historial><span aria-hidden="true">🏆</span><b>Historial de ganadores</b><i aria-hidden="true">›</i></button>' : '');
const quien = ({ u, pm, l }) => `<button type="button" data-ver="${esc(u.uid)}" aria-label="${l}.º lugar: ${esc(u.nombre)}, ${num(pm)} puntos">${av(u)}<b>${esc(u.nombre.split(' ')[0])}</b><i>+${num(pm)}</i></button>`;
const tarjeta = (m) => { const g = ganadores(m), n = nomMes(m); return `<section class="hg"><div class="hg-es"><img src="${escena(m)}" width="860" height="705" loading="lazy" alt="Insignias de ${n}"><h3>${n[0].toUpperCase()}${n.slice(1)}</h3></div><div class="hg-g">${[2, 1, 3].map((l) => `<div class="g${l}"><em>${l}.º</em>${g.filter((x) => x.l === l).slice(0, 3).map(quien).join('')}</div>`).join('')}</div></section>`; };
export function abrirHistorial() {
  const l = mesesConGanador(), anios = [...new Set(l.map(anioDe))]; if (!l.length) return;
  const s = document.createElement('div'); s.className = 'sheet full hg-s'; let a = anios[0];
  const pinta = () => { s.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Historial de ganadores" class="gala"><button class="x" data-hg="x" aria-label="Cerrar">×</button><h2>Historial de ganadores</h2><p>Los tres primeros lugares de cada mes.</p><div class="chips">${anios.map((x) => `<button type="button" data-hg="${x}" class="${x === a ? 'on' : ''}" aria-pressed="${x === a}">${x}</button>`).join('')}</div>${l.filter((m) => anioDe(m) === a).map(tarjeta).join('')}</div>`; };
  s.addEventListener('click', (e) => { const b = e.target.closest('[data-hg]')?.dataset.hg; if (b === 'x') s.remove(); else if (b) { a = +b; pinta(); } });
  pinta(); document.body.append(s);
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-historial]')) abrirHistorial(); });
