import { JUEGOS } from '../juegos.js';
import { estadoCom, guardarMem, K_COM, MAX_COMODINES, comodines, tope } from '../juegos/comun.js';
import { S, D } from './estado.js';
import { esc, toast } from './utiles.js';
import { botonIr } from './ir-a.js';
import { dibujo } from '../arte.js';
import { difDeHoy, jugarJuego, pintarMJ } from './minijuegos.js';
import { COSTOS, esDoble, inicioDe, faltanDias, msFin, periodo, hasta, ponerPrueba, diaD } from './dias-dobles.js';
// ---------- Días dobles: avisos, letrero y repetir con estrellas (Obed 2026-12-24) ----------
export const medalla = (w) => `<img class="dd-m" src="dobles/x2.webp" width="${w}" height="${w}" alt="x2">`;
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], fechaD = (d) => new Date(d * 864e5);
const usadas = () => S.repes?.[periodo()] || 0;
export const repesQuedan = () => Math.max(0, COSTOS.length - usadas());
const costo = () => COSTOS[usadas()];
const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// ---------- Cuenta regresiva ----------
const partes = () => { const m = Math.max(0, Math.ceil(msFin() / 6e4)); return [Math.floor(m / 1440), Math.floor(m / 60) % 24, m % 60]; };
const falta = () => { const [d, h, m] = partes(); return d ? `${pl(d, 'día', 'días')} ${h} h` : h ? `${h} h ${m} min` : `${m} min`; };
const reloj = () => partes().map((n, k) => `<span><b>${n}</b><small>${[['día', 'días'], ['hora', 'horas'], ['minuto', 'minutos']][k][n === 1 ? 0 : 1]}</small></span>`).join('');
let antes = null;
setInterval(() => {
  const e = esDoble(); if (antes !== null && e !== antes) { document.querySelectorAll('.dd-fin-ev').forEach((x) => x.remove()); pintarMJ(); } antes = e;
  if (!e) return;
  document.querySelectorAll('[data-ddfalta]').forEach((x) => { x.textContent = falta(); });
  document.querySelectorAll('[data-ddreloj]').forEach((x) => { x.innerHTML = reloj(); });
}, 2e4);

// ---------- Ventanas ----------
function ventana(html, clase, clics) {
  const v = document.createElement('div'); v.className = `nivel-pop tp-pop ${clase}`;
  v.innerHTML = `<div class="tp" role="dialog" aria-modal="true">${html}</div>`;
  v.addEventListener('click', (e) => { const a = e.target === v ? 'x' : e.target.closest('[data-dd]')?.dataset.dd; if (!a) return; v.remove(); clics?.[a]?.(); });
  document.body.append(v); return v;
}
const precios = (n) => `<div class="dd-ps">${COSTOS.map((c, k) => `<span class="${n === undefined || k === n ? '' : 'no'}">${k < (n || 0) ? '✓' : `${c} 🌟`}<small>${k < (n || 0) ? 'Usada' : k === n ? 'Esta' : ['Primera', 'Segunda', 'Tercera'][k]}</small></span>`).join('')}</div>`;
export function ventanaAntes() {
  const n = faltanDias(), i = inicioDe();
  ventana(`${medalla(132)}<span class="dd-pre">¡Prepárate!</span><h3 class="dd-h chico">Ya vienen los<br>Días dobles</h3><p>Los últimos 3 días del mes, todos los minijuegos dan el <b>doble de puntos</b>.</p>
    <div class="dd-rel">${[0, 1, 2].map((k) => `<span><b>${fechaD(i + k).getUTCDate()}</b><small>${DIAS[fechaD(i + k).getUTCDay()]}</small></span>`).join('')}</div><div class="dd-fin">${n === 1 ? 'Empiezan mañana' : `Empiezan en ${n} días`}</div>
    <div class="dd-rp"><b>Guarda tus estrellas</b><small>Podrás repetir 3 juegos con 🌟 y ganar el doble. Tienes ${comodines()} 🌟 y puedes juntar hasta ${MAX_COMODINES}.</small></div>
    ${botonIr('mj')}<button class="tp-des" data-dd="x">Entendido</button>`, 'dd-pop');
}
export function ventanaInicio() {
  const u = fechaD(inicioDe() + 2);
  ventana(`${medalla(144)}<h3 class="dd-h">¡Días dobles!</h3><p>Todos los minijuegos dan el <b>doble de puntos</b>.</p>
    <div class="dd-rel" data-ddreloj>${reloj()}</div><div class="dd-fin">Terminan el ${DIAS[u.getUTCDay()]} ${u.getUTCDate()} a las 12 de la noche</div>
    <div class="dd-rp"><b>Tienes 3 repeticiones nuevas</b>${precios()}<small>Repite el juego que quieras. Las que no uses se pierden al terminar.</small></div>
    ${botonIr('mj')}<button class="tp-des" data-dd="x">Entendido</button>`, 'dd-pop dd-fin-ev');
}
// Una semana antes, un día antes y al empezar: cada aviso sale una sola vez
export function revisarDobles(avisar) {
  const uid = S.yo?.uid, i = inicioDe(), n = faltanDias(); if (!uid || n > 7) return;
  const cual = n <= 0 ? 'ini' : n === 1 ? 'uno' : 'sem', k = `dd_${uid}`, marca = `${i}${cual}`;
  try { if (localStorage.getItem(k) === marca) return; localStorage.setItem(k, marca); } catch { if (revisarDobles.ya === marca) return; } revisarDobles.ya = marca;
  avisar(() => { if (esDoble()) ventanaInicio(); else if (faltanDias() > 0) ventanaAntes(); });
}

// ---------- En Minijuegos ----------
export function vLetrero() {
  if (!esDoble()) return '';
  const q = repesQuedan();
  return `<div class="dd-ban">${medalla(88)}<div><h4>Días dobles</h4><p>Terminan en <b data-ddfalta>${falta()}</b></p><small>${COSTOS.map((_, k) => `<i class="${k < q ? '' : 'no'}"></i>`).join('')}<span>${q ? `${pl(q, 'repetición', 'repeticiones')} con 🌟` : 'Ya usaste tus repeticiones'}</span></small></div></div>`;
}
export const botonRepetir = (id) => (repesQuedan() ? `<button class="ar-jugar dd-star" data-estrella="${id}">Repetir <span class="dd-c">${costo()} 🌟</span></button>` : '');

// ---------- Repetir con estrellas: 3 por semana y otras 3 en los Días dobles; los puntos se suman ----------
export function repetirConEstrellas(J, cerrar) {
  if (!S.juegos[J.id]) return toast('Espera un momento, se están guardando tus puntos.');
  const n = usadas(), c = COSTOS[n], hay = comodines(), e = esDoble(), per = periodo(); if (n >= COSTOS.length) return toast('Ya usaste tus 3 repeticiones.');
  const lleva = c <= hay;
  ventana(`${e ? medalla(104) : `<div class="dd-art">${dibujo(J.id)}</div>`}<h3 class="${e ? 'dd-h chico' : ''}">Repetir ${esc(J.n)}</h3><p>Los puntos que ganes <b>se suman</b> a los que ya tienes.</p>
    <div class="dd-cu"><div>Puedes ganar<b>${hasta(tope(J, difDeHoy())).replace(/<s>.*?<\/s> /, '')}</b></div><div>Cuesta<b>${c} 🌟</b></div><div>Tienes<b>${hay} 🌟</b></div>${lleva ? `<div>Te quedarán<b>${hay - c} 🌟</b></div>` : `<div class="mal">Te faltan<b>${c - hay} 🌟</b></div>`}</div>
    <div class="dd-rp"><b>${COSTOS.length - n === 1 ? 'Te queda 1 repetición' : `Te quedan ${COSTOS.length - n} repeticiones`}${e ? '' : ' esta semana'}</b>${precios(n)}<small>${e ? 'Las que no uses se pierden al terminar.' : 'Cada lunes tienes 3 nuevas. Las que no uses se pierden.'} Al repetir no se ganan 🌟.</small></div>
    <button class="btn${e ? ' dd-cta' : ''}" data-dd="si"${lleva ? '' : ' disabled'}>Repetir por <span class="dd-c">${c} 🌟</span></button><button class="tp-des" data-dd="x">Cancelar</button>`, e ? 'dd-pop' : 'dd-nor', {
    si: () => {
      if (periodo() !== per || usadas() !== n || comodines() < c) return toast('Algo cambió. Vuelve a intentarlo.');
      mover(-c); cerrar?.(); jugarJuego(J, 'estrella', () => mover(c));
    },
  });
}
const mover = (n) => { const st = estadoCom(); st.n = Math.max(0, Math.min(MAX_COMODINES, st.n + n)); guardarMem(K_COM, JSON.stringify(st)); };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-estrella]'); if (b) { e.stopPropagation(); return repetirConEstrellas(JUEGOS.find((x) => x.id === b.dataset.estrella)); }
  if (e.target.closest('#probdobles') && D.demo) menuPrueba();
}, true);

// ---------- Vista previa: probar cada momento del mes ----------
function menuPrueba() {
  const ir = (aDia, luego) => () => { ponerPrueba(0); ponerPrueba(aDia(inicioDe()) - diaD()); D.limpiarHoy(); antes = esDoble(); luego?.(); pintarMJ(); };
  ventana(`<h3>Probar Días dobles</h3><p>Solo es un ejemplo: cambia la fecha en esta vista previa y borra lo que jugaste hoy.</p>${[['sem', 'Una semana antes'], ['uno', 'Un día antes'], ['ini', 'Empiezan los Días dobles'], ['nor', 'Semana normal'], ['est', 'Darme 20 estrellas']].map(([k, t]) => `<button class="btn sec" data-dd="${k}" style="margin-bottom:8px">${t}</button>`).join('')}<button class="tp-des" data-dd="x">Cerrar</button>`, 'dd-nor', {
    sem: ir((i) => i - 7, ventanaAntes), uno: ir((i) => i - 1, ventanaAntes), ini: ir((i) => i, ventanaInicio),
    nor: ir((i) => i - 14, () => toast('Semana normal: los minijuegos valen lo de siempre')), est: () => { mover(MAX_COMODINES); pintarMJ(); toast('Tienes 20 estrellas'); },
  });
}
