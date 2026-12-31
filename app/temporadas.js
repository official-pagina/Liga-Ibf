import { S, D, render, ordenados } from './estado.js';
import { liga, LIGAS, TOPE, CASTIGO, T_SEM, ajuste, semanaMx, diaMx, mesMx, puntosMes, nomMes, mesAntes } from './reglas.js';
import { esc, img, av, toast, fecha } from './utiles.js';
import { escenaLiga } from './escudo-roto.js';
import { revisarDobles } from './dobles.js';
import { ajeno } from './acceso.js';
import { botonIr } from './ir-a.js';
import { botonHistorial } from './salon.js';
import { podioGala, metal, cuadro } from './podio.js';
import { vPremiacion, revisarPremio, ventanaGanador, ganadores } from './premios.js';
// ---------- Temporadas (Obed 2026-12-23) ----------
// Semana sin ninguna misión: -100. El día 1, Leyenda regresa a 22,000. Ranking del mes. La cuenta está en reglas.js (ajuste) y las reglas de Firestore piden lo mismo.
const num = (n) => Number(n || 0).toLocaleString('es-MX');
const OCUPADO = '.tm-pag,.sheet,.nivel-pop,.cofre-anim,.cj-fondo,.db-lk,.eq-pop,.lectura';
const leer = (k) => { try { return localStorage.getItem(`${k}_${S.yo.uid}`); } catch { return null; } };
const poner = (k, v) => { try { localStorage.setItem(`${k}_${S.yo.uid}`, v); } catch { /* sin almacenamiento */ } };

// ---------- Ventanas ----------
function ventana(color, html) {
  const v = document.createElement('div'); v.className = 'nivel-pop tp-pop';
  v.innerHTML = `<div class="tp" role="dialog" aria-modal="true" style="--c:${color}">${html}<button class="tp-des" data-tp="x">Entendido</button></div>`;
  v.addEventListener('click', (e) => {
    const a = e.target === v ? 'x' : e.target.closest('[data-tp]')?.dataset.tp; if (!a) return;
    v.remove();
  });
  document.body.append(v); return v;
}
export function irMisiones() { S.tab = 'liga'; S.misiones = true; render(); document.querySelector('#misiones')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
const BOTON = () => botonIr('mis', 'Ver mis misiones');
// Escudo de antes → escudo de ahora. Antes de la ventana, escudo-roto.js rompe el escudo que tenía y deja el nuevo en su lugar
const lado = (L, p) => `<span>${img(L)}<b>${esc(L.nombre)}</b><small>${num(p)} puntos</small></span>`;
const cambio = (A, B, p, antes) => `<div class="tp-cae">${lado(A, antes)}<i>→</i>${lado(B, p)}</div><p>Con <b>${num(LIGAS[B.i + 1].min - p)}</b> puntos regresas a ${esc(LIGAS[B.i + 1].n)}.</p>`;
const conEscena = (A, B, abrir) => escenaLiga(A.i, B.i, () => abrir().querySelector('.tp-cae span:last-child img'));
export function ventanaBaja(antes, p) { conEscena(liga(antes), liga(p), () => ventana('#ff5d6c', `<h3>Bajaste de liga</h3>${cambio(liga(antes), liga(p), p, antes)}${BOTON()}`)); }
export function ventanaCastigo(antes, perdio, falto = 1) {
  const p = antes - perdio, A = liga(antes), B = liga(p), baja = B.i < A.i;
  const abrir = () => ventana('#ff5d6c', `<h3>No hiciste misiones</h3><div class="tp-menos">-${num(perdio)}</div><p>${falto > 1 ? `Llevas ${falto} semanas sin hacer ninguna misión` : 'La semana pasada no hiciste ninguna misión'}${baja ? ' y bajaste de liga' : ''}.</p>${baja ? cambio(A, B, p, antes) : `<p>Ahora tienes <b>${num(p)}</b> puntos.</p>`}${BOTON()}`);
  if (baja) conEscena(A, B, abrir); else abrir();
}
export function ventanaLeyenda(antes, p = TOPE) {
  ventana('#c04bff', `<h3>Empieza un mes nuevo</h3><div class="tp-ley">${img(LIGAS[7])}</div><div class="tp-paso"><span><b>${num(antes)}</b><small>Terminaste ${nomMes(mesAntes())}</small></span><i>→</i><span><b>${num(p)}</b><small>Empiezas ${nomMes(mesMx())}</small></span></div><p>Sigues en Leyenda. Todas las Leyendas empiezan el mes con ${num(TOPE)} puntos.</p>${botonIr('ranking')}`);
}
export function ventanaAviso() {
  const hoy = (diaMx() + 3) % 7, test = ((S.yo?.diaTest?.d ?? 6) + 6) % 7; // 0 = lunes, 6 = domingo
  const op = [['Leer la Biblia 3 minutos', 3], ['Asistir a la iglesia', 10], ...(test >= hoy ? [['Testificar a alguien', 20]] : [])];
  ventana('#fb923c', `<h3>Te falta una misión</h3><p>Esta semana no has hecho ninguna. Si no haces al menos una antes de que termine el domingo, pierdes <b>${CASTIGO} puntos</b>.</p>${op.map(([n, p]) => `<div class="tp-op">${n}<b>+${p}</b></div>`).join('')}${BOTON()}`);
}

// ---------- Poner al día y avisar ----------
let ocupado = false, intento = 0, reloj = 0;
const cola = []; // ventanas que esperan a que se cierre lo que haya abierto
function mostrar() {
  clearTimeout(reloj); if (!cola.length) return;
  if (!S.yo || cola[0].uid !== S.yo.uid) { cola.shift(); return mostrar(); }
  if (document.querySelector(OCUPADO)) { reloj = setTimeout(mostrar, 1200); return; }
  cola.shift().f(); if (cola.length) reloj = setTimeout(mostrar, 1200);
}
const avisar = (f) => { cola.push({ uid: S.yo.uid, f }); clearTimeout(reloj); reloj = setTimeout(mostrar, 900); };
export function revisarTemporada() {
  const u = S.yo; if (!u?.usuario || !D?.dentro || D.admin) return;
  if (D.avisoTemp) { // lo que se acaba de descontar
    const a = D.avisoTemp; D.avisoTemp = null;
    if (a.uid === u.uid) {
      if (a.perdio) avisar(() => ventanaCastigo(a.antes, a.perdio, a.falto));
      if (a.ley) avisar(() => ventanaLeyenda(a.antes - a.perdio, a.puntos));
      poner('ligaAct', liga(a.puntos).i);
    }
  }
  if (ajuste(u).cambia) {
    if (ocupado || Date.now() - intento < 3e4) return; // sin internet: vuelve a intentar después
    ocupado = true; intento = Date.now();
    D.ponerAlDia().then((a) => { if (!a) return; intento = 0; }).catch((x) => console.error(x)).finally(() => { ocupado = false; if (D.avisoTemp) revisarTemporada(); });
    return;
  }
  // Bajó de liga por otra razón (le quitaron puntos)
  const i = liga(u.puntos).i, act = leer('ligaAct');
  if (act !== null && i < +act) { const de = +leer('ptsAct') || LIGAS[+act].min; avisar(() => ventanaBaja(de, S.yo.puntos)); }
  if (act === null || i !== +act) poner('ligaAct', i);
  if (leer('ptsAct') !== String(u.puntos)) poner('ptsAct', u.puntos);
  revisarPremio(avisar); revisarDobles(avisar);
  // Viernes, sábado y domingo: una vez al día a quien no lleva ninguna misión
  const dia = diaMx();
  if ((dia + 3) % 7 >= 4 && u.semMis < semanaMx() && u.puntos > 0 && leer('avisoSem') !== String(dia)) { poner('avisoSem', dia); avisar(() => { if (S.yo.semMis < semanaMx()) ventanaAviso(); }); }
}
setInterval(() => { if (S.yo && !document.hidden) revisarTemporada(); }, 6e4); // si se queda abierta el domingo en la noche

// ---------- Ranking del mes ----------
const lugares = (mes) => ordenados().map((u) => ({ ...u, pm: puntosMes(u, mes) })).filter((u) => u.pm > 0).sort((a, b) => b.pm - a.pm);
export const segmento = () => `<div class="tp-seg" role="group" aria-label="Tipo de ranking"><button data-rk="mes" class="${S.rkMes ? 'on' : ''}" aria-pressed="${!!S.rkMes}">Este mes</button><button data-rk="total" class="${S.rkMes ? '' : 'on'}" aria-pressed="${!S.rkMes}">General</button></div>`;
export function vMes(filtro) {
  const mes = mesMx(), hoy = new Date(Date.now() - 6 * 36e5), quedan = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + 1, 0)).getUTCDate() - hoy.getUTCDate();
  const N = nomMes(mes), l = lugares(mes).map((u, k) => ({ ...u, k: k + 1 })).filter(filtro), top = l.slice(0, 3), prem = vPremiacion();
  return `${prem}${botonHistorial()}<p class="tp-fal">${quedan ? `${N[0].toUpperCase() + N.slice(1)} termina en ${quedan} ${quedan === 1 ? 'día' : 'días'}.` : `Hoy termina ${N}.`} Luego empieza en 0 para todos y se premia a los tres primeros.</p>
  ${top.length === 3 && !prem ? podioGala(top, (u) => `+${num(u.pm)}`) : ''}
  ${l.map((u) => { const L = liga(u.puntos); return `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}${metal(u.k, u)}" data-ver="${esc(u.uid)}"><span class="num">${u.k}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(L.nombre)}</small></span>${cuadro(L)}<span class="p tp-mas">+${num(u.pm)}</span></button>`; }).join('') || '<p class="empty">Nadie ha ganado puntos este mes. ¡Haz una misión y sé el primero!</p>'}`;
}

// ---------- Panel del líder: quién va sin misiones ----------
export function vSinMisiones() {
  const sem = semanaMx(), l = S.users.filter((u) => ajeno(u.uid) && Number.isInteger(u.semMis) && u.semMis < sem && !u.oculta).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const per = S.movs.filter((m) => m.tarea === T_SEM && Date.now() - m.fecha < 14 * 864e5 && ajeno(m.uid));
  return `<details class="misiones" id="sinmis"${S.sinMisAb ? ' open' : ''} style="margin-top:22px"><summary><span>Semana sin misiones</span><small>${l.length ? `${l.length} sin misiones` : 'Todos cumplieron'}</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Quien no haga ninguna misión en la semana (de lunes a domingo) pierde ${CASTIGO} puntos. Si alguien estuvo enfermo o de viaje, toca "Perdonar".</p>
  ${l.map((u) => `<div class="tp-fila">${av(u)}<span><b>${esc(u.nombre)}</b><small>${u.semMis < sem - 1 ? `Ya perdió ${num(u.deuda || 0)} puntos` : 'Esta semana no lleva ninguna'}</small></span><button class="btn sec" data-perdonar="${esc(u.uid)}">Perdonar</button></div>`).join('') || '<p class="empty">Todos llevan al menos una misión esta semana.</p>'}
  ${per.length ? `<b class="tp-sub">Ya perdieron puntos</b>${per.map((m) => `<div class="tp-fila"><span><b>${esc(m.nombre)}</b><small>${num(m.puntos)} puntos · ${fecha(m.fecha)}</small></span><button class="btn sec" data-undo="${esc(m.id)}">Regresar ${num(-m.puntos)}</button></div>`).join('')}` : ''}</div></details>`;
}

// ---------- Vista previa: probar cada ventana ----------
function menuPrueba() {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>Probar temporadas</b><small>Solo es un ejemplo: no te quita puntos.</small>${[['aviso', 'Aviso: te falta una misión'], ['baja', 'Pierde 100 y baja de liga'], ['menos', 'Pierde 100 y sigue en su liga'], ['ley', 'Reinicio de Leyenda'], ['quitan', 'Baja de liga porque le quitaron puntos'], ['mes', 'Ir al ranking del mes'], ['prem', 'Premiación con las insignias de diciembre'], ['gana', 'Ventana de quien gana el mes']].map(([k, t]) => `<button class="btn sec" data-pt="${k}">${t}</button>`).join('')}<button class="tp-des" data-pt="x">Cerrar</button></div>`;
  v.addEventListener('click', (e) => {
    const a = e.target === v ? 'x' : e.target.closest('[data-pt]')?.dataset.pt; if (!a) return; v.remove();
    ({ aviso: ventanaAviso, baja: () => ventanaCastigo(640, 100), menos: () => ventanaCastigo(980, 100), ley: () => ventanaLeyenda(12300), quitan: () => ventanaBaja(1410, 1390), gana: () => ventanaGanador(202612, 1, 5), prem: () => { S.verPremio = S.verPremio ? 0 : 202612; if (!ganadores(202612).length) S.verPremio = 0; S.tab = 'ranking'; S.rkMes = true; S.filtro = 'todos'; render(); scrollTo(0, 0); }, mes: () => { S.verPremio = 0; S.tab = 'ranking'; S.rkMes = true; S.filtro = 'todos'; render(); scrollTo(0, 0); } })[a]?.();
  });
  document.body.append(v);
}
export const sinAvisoBaja = () => poner('ligaAct', liga(S.yo.puntos).i); // al cambiar de liga con los botones de prueba
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'probtemp' && D.demo) menuPrueba();
  else if (b.dataset.rk) { S.rkMes = b.dataset.rk === 'mes'; if (S.rkMes && S.filtro === 'guerreros') S.filtro = 'todos'; render(); }
  else if (b.dataset.perdonar) {
    const u = S.users.find((x) => x.uid === b.dataset.perdonar); if (!u) return; b.disabled = true;
    try { await D.perdonar(u); toast(`Semana perdonada a ${u.nombre}`); } catch (x) { console.error(x); b.disabled = false; toast('No se pudo guardar'); }
  }
});
document.addEventListener('toggle', (e) => { if (e.target.id === 'sinmis') S.sinMisAb = e.target.open; }, true);
