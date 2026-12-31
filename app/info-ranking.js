import { S, D, puesto } from './estado.js';
import { liga, mesMx, nomMes, PRUEBA } from './reglas.js';
import { esc, img } from './utiles.js';
import { cajaPremio } from './premios.js';
import { botonIr } from './ir-a.js';
// ---------- Botón de información de cada sección del Ranking (Obed 2026-12-24) ----------
const num = (n) => Number(n || 0).toLocaleString('es-MX');
export const botonInfo = () => `<button type="button" class="ir-b" data-inforank="${S.rkMes ? 'mes' : 'general'}"><i aria-hidden="true">i</i>${S.rkMes ? '¿Qué es Este mes y cómo se gana?' : '¿Qué es General?'}</button>`;
const pasos = (l) => `<ol class="ir-p">${l.map(([t, d]) => `<li><span><b>${t}</b>${d}</span></li>`).join('')}</ol>`;
function infoMes() {
  const m = mesMx();
  return `<h3>Este mes</h3><p>Es una competencia nueva cada mes. Gana quien junte más puntos en ese mes.</p>${pasos([
    ['Todos empiezan en 0', 'El día 1 de cada mes se reinicia la cuenta para todos.'],
    ['Junta puntos', 'Suman las misiones y los minijuegos que hagas en el mes.'],
    ['Termina entre los tres primeros', 'El último día se cierra la cuenta y salen los ganadores.']])}${PRUEBA ? '' : `
  <h4>Lo que ganan en ${nomMes(m)}</h4><div class="ir-g">${[2, 1, 3].map((l) => `<div class="g${l}">${cajaPremio(m, l)}<b>${l}.º lugar</b><small>+${[0, 5, 3, 1][l]} ${l === 3 ? 'estrella' : 'estrellas'}</small></div>`).join('')}</div>
  <p class="ir-n">La insignia se queda para siempre en tu perfil. El primer lugar también gana un fondo especial para sus publicaciones durante el mes siguiente.</p>`}`;
}
function infoGeneral() {
  const u = S.yo, L = liga(u.puntos);
  return `<h3>General</h3><p>Aquí cuentan todos tus puntos, desde el día que entraste hasta hoy. Arriba salen los que más han juntado en toda su historia.</p>${pasos([
    ['No se reinicia cada mes', 'Tus puntos se van sumando. Solo Leyenda regresa a 22,000 el día 1.'],
    ['Con estos puntos subes de liga', 'Mientras más juntes, más alta es tu liga.'],
    ['Haz al menos una misión por semana', 'Si pasas una semana sin ninguna, pierdes 100 puntos.']])}
  ${D.admin ? '' : `<div class="ir-yo lg-${L.img}"><span>${img(L)}</span><div><small>Tú vas en el lugar ${puesto(u.uid)}</small><b>${esc(L.nombre)}</b><small>${num(u.puntos)} puntos</small></div></div>`}`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-inforank]'); if (!b) return;
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="tp ir" role="dialog" aria-modal="true" style="--c:#ffc83d">${b.dataset.inforank === 'mes' ? infoMes() : infoGeneral()}${D.admin ? '' : botonIr('mis', 'Ver mis misiones')}<button class="tp-des" data-ir="x">Entendido</button></div>`;
  v.addEventListener('click', (x) => { const a = x.target === v ? 'x' : x.target.closest('[data-ir]')?.dataset.ir; if (!a) return; v.remove(); });
  document.body.append(v);
});
