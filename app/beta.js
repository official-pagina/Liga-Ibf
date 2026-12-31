import { S, D } from './estado.js';
import { LIGAS, liga, diaMx, PRUEBA } from './reglas.js';
import { esc, toast } from './utiles.js';
import { botonIr } from './ir-a.js';
import { MIS, pasos, ganados as misionesHechas, llevaDias, avance, porGuardar, nombreColor } from './logros.js';
import { completa, cuantas, TOTAL, TODAS, revisarProbadas, listaProbar, barraProbar } from './probar.js';
import { escenaInsignia, cargarEscena } from './beta-escena.js';
// ---------- Versión beta: insignias y aviso del reinicio (Obed 2026-12-24) ----------
// Al abrir la app a más iglesias todos empiezan de cero. Quien jugó la beta conserva sus insignias según la liga más alta que alcanzó:
// letra beta (probar cada cosa del juego: app/probar.js, miembros.prob), brújula (Oro), las dos juntas (Maestro) y Beater (Leyenda), que es SECRETA: no se anuncia y solo la ve quien ya llegó.
// miembros.betaLiga = liga más alta en la beta (solo sube; la revisan las reglas). miembros.insBeta = la que escogió:
// 'b', 'o'; Maestro 'm' (la de fábrica, morada y dorada), 'mm' morada, 'md' dorada; Beater 'l3' (un color), 'l31' (por fuera Cristal, por dentro Plata),
// 't31' (tornasol: base Cristal, luz Plata) y 't' (todos los colores). Los números son las ligas, de 0 Bronce a 7 Leyenda.
// En Beater se gana el segundo color con las misiones de app/logros.js, y 't' con las 8. Los colores de Maestro, leyendo la Biblia días seguidos (miembros.bib.max, lo cuidan las reglas). Se pueden completar cuando sea, también después de global.
// EL DÍA DEL REINICIO A GLOBAL: poner BETA = false aquí y quitar la subida de betaLiga y de prob en firestore.rules. No borrar betaLiga, insBeta ni prob de las cuentas.
export const BETA = !PRUEBA; // con PRUEBA (app/reglas.js) no hay insignias
// Fecha del reinicio a global, 'AAAA-MM-DD' (de preferencia un día 1). Vacía: todavía no hay fecha y no salen los avisos de 30, 7 y 1 días
export const GLOBAL = '';
const NIVELES = [{ id: 'b', liga: 0, ya: 'Probó todo el juego', como: 'Probar todo el juego' }, { id: 'o', liga: 2, ya: 'Llegó a Oro', como: 'Llegar a Oro' }, { id: 'm', liga: 4, ya: 'Llegó a Maestro', como: 'Llegar a Maestro' }];
const LEY = 7, esBeater = (k) => /^[lt]/.test(k), esMaestro = (k) => k[0] === 'm';
const MORADA = 15, DORADA = 30; // días seguidos leyendo la Biblia
const nivelDe = (k) => (esBeater(k) ? LEY : NIVELES.find((x) => x.id === k[0]).liga);
const pide = (k) => (k === 'mm' ? MORADA : k === 'md' ? DORADA : 0);
const valida = (k) => /^(b|o|m[md]?|l[0-7][0-7]?|t|t[0-7][0-7])$/.test(k) && !(k.length === 3 && k[1] === k[2]);
const mejorRacha = (u) => u.bib?.max || 0;
// Marco de la tarjeta: con los colores de la insignia
const CL = ['#d87438', '#c4cede', '#ffb52e', '#7a50ff', '#b9bfcc', '#f02c18', '#ffc62c', '#e23cff'];
const SOLO = [['#ffd9bd', '#5a260c'], ['#fff', '#5b6275'], ['#fff0c4', '#8a4d06'], ['#e0d6ff', '#2a1a80'], ['#fff', '#3a3e4a'], ['#ffd0c8', '#6a0a04'], ['#fff2c8', '#9a6000'], ['#fbe0ff', '#5a0a7a']];
function marco(k) {
  const [, a, b] = k;
  if (k === 't') return '160deg,#7a45ff,#7a45ff 35%,#e23cff 52%,#ff3a4a 68%,#ffb52e 84%,#a8c4ff';
  if (k[0] === 't') return `160deg,${CL[a]},${CL[a]} 32%,${CL[b]} 56%,${CL[a]} 84%`;
  if (k[0] === 'l') return `160deg,${SOLO[a][0]},${CL[a]} 25%,${SOLO[a][1]} 62%,${CL[a]}`;
  return k === 'md' ? '160deg,#fff0c4,#ffb52e 25%,#8a4d06 62%,#ffb52e' : '';
}
const foto = (k) => `<span class="bt-f${k === 'm' ? ' bt-m' : ''}"${marco(k) ? ` style="--mc:linear-gradient(${marco(k)})"` : ''}><img src="beta/${k}.webp" width="390" height="480" alt=""></span>`;
const leer = (k) => { try { return localStorage.getItem(`${k}_${S.yo.uid}`); } catch { return null; } };
const poner = (k, v) => { try { localStorage.setItem(`${k}_${S.yo.uid}`, v); } catch { /* sin almacenamiento */ } };

// Liga más alta que alcanzó en la beta; -1 si no la jugó. Mientras dure la beta también cuenta la liga de ahora
export const betaDe = (u) => Math.max(Number.isInteger(u.betaLiga) && u.betaLiga <= LEY ? u.betaLiga : -1, BETA ? liga(u.puntos).i : -1);
const gano = (u, x) => betaDe(u) >= x.liga && (x.id !== 'b' || completa(u));
const ganadas = (u) => NIVELES.filter((x) => gano(u, x));
const tiene = (u, k) => valida(k) && betaDe(u) >= nivelDe(k) && (k !== 'b' || completa(u)) && mejorRacha(u) >= pide(k) && (k === 't' ? misionesHechas(u) === MIS.length : k.length < 3 || pasos(u, +k[2]) >= (k[0] === 't' ? 2 : 1));
// La que escogió, si de verdad la ganó; si no, la más alta. '' si todavía no gana ninguna
export function insigniaDe(u) {
  const n = betaDe(u), k = String(u.insBeta || ''); if (n < 0) return '';
  return tiene(u, k) ? k : n >= LEY ? 'l7' : ganadas(u).at(-1)?.id || '';
}
const falta = (mio) => mio && BETA && listo() && !completa(S.yo);
export function vBeta(u, mio) {
  if (PRUEBA) return ''; const k = insigniaDe(u); if (u.oculta) return '';
  if (!k) return falta(mio) ? `<div class="pf-sec bt bt-falta">${foto('b')}<div><h4>Beta Tester</h4><p>Prueba cada cosa del juego para ganarla.</p>${barraProbar()}<button type="button" class="bt-c" data-beta="probar">Ver qué me falta<i aria-hidden="true">›</i></button></div></div>` : '';
  const b = esBeater(k), cambia = mio && (ganadas(u).length > 1 || falta(mio));
  return `<div class="pf-sec bt">${cambia ? `<button type="button" class="bt-mia" data-beta="cambiar" aria-label="Cambiar insignia">${foto(k)}<i aria-hidden="true">✎</i></button>` : foto(k)}<div><h4>${b ? 'Beater' : 'Beta Tester'}</h4><p>${b ? '¿Es hacker?' : esMaestro(k) ? 'Forjado en la beta' : 'Pionero de LIBF'}</p>${volteable(u, k, mio)}</div></div>`;
}
// Un solo botón que se voltea (Obed 2026-12-24). Adelante, hasta qué liga llegó en la beta; atrás, a quiénes se les dio esa insignia:
// no es lo mismo, porque la brújula se da por cruzar Oro aunque haya llegado más lejos. Cada lado lleva el fondo de su liga
const ELLOS = { Leyó: 'leyeron', Asistió: 'asistieron', Trajo: 'trajeron', Fue: 'fueron', Completó: 'completaron', 'Le testificó': 'les testificaron' };
const TU = { Leyó: 'Leíste', Asistió: 'Asististe', Trajo: 'Trajiste', Fue: 'Fuiste', Completó: 'Completaste', 'Le testificó': 'Le testificaste' };
const conVerbo = (x, V) => x.replace(/^(Le testificó|\S+)/, (p) => V[p] || p);
const escudo = (L) => (L ? `<img src="escudos/${L.img}.png" alt="">` : ''), lado = (c, L, x, no) => `<span class="bt-l ${c}${L ? ` lg-${L.img}` : ''}" aria-hidden="${no}">${escudo(L)}<span>${x}</span></span>`;
function volteable(u, k, mio) {
  const H = LIGAS[betaDe(u)], L = k === 'b' ? null : LIGAS[nivelDe(k)];
  const mas = pide(k) ? `leyeron la Biblia ${pide(k)} días seguidos` : k === 't' ? 'completaron las 8 misiones de los tornasoles' : esBeater(k) && k.length === 3 ? conVerbo(MIS[k[2]].ya[k[0] === 't' ? 1 : 0], ELLOS) : '';
  return `<button type="button" class="bt-vol" data-beta="voltear" aria-pressed="false">${lado('bt-ad', H, `<b>${mio ? 'Llegué' : 'Llegó'} hasta ${esc(H.n)}</b><small>en la versión beta</small>`, false)}${lado('bt-at', L, `<small>Esta insignia fue dada a todos aquellos que <b>${L ? `cruzaron ${esc(L.n)}` : 'probaron todo el juego'}</b>${mas ? ` y ${mas}` : ''}</small>`, true)}</button>`;
}
function voltear(b) {
  const si = b.classList.toggle('vuelta'); b.setAttribute('aria-pressed', si);
  b.querySelector('.bt-ad').setAttribute('aria-hidden', si); b.querySelector('.bt-at').setAttribute('aria-hidden', !si);
}

// ---------- Ventanas ----------
function ventana(html, alTocar) {
  const v = document.createElement('div'); v.className = 'nivel-pop bt-pop';
  v.innerHTML = `<div class="bt-v" role="dialog" aria-modal="true">${html}</div>`;
  v.addEventListener('click', (e) => { const b = e.target.closest('button'); if (e.target === v || b?.dataset.bt === 'x') return v.remove(); if (b) alTocar?.(b, v); });
  document.body.append(v); return v;
}
const mosaico = (l, sel, clase) => `<div class="bt-g ${clase}">${l.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === sel}" class="${k === sel ? 'sel' : ''}">${foto(k)}<small>${esc(t)}</small></button>`).join('')}</div>`;
async function guardar(k, v) {
  const todos = v.querySelectorAll('button'); todos.forEach((b) => { b.disabled = true; });
  try { await D.perfil(S.yo.uid, { insBeta: k }); v.remove(); toast('Listo, cambiaste tu insignia'); } catch (x) { console.error(x); todos.forEach((b) => { b.disabled = false; }); toast('No se pudo guardar'); }
}
function escoger(sel = insigniaDe(S.yo)) {
  const n = betaDe(S.yo), hoy = insigniaDe(S.yo), l = [...ganadas(S.yo).map((x) => [x.id === 'm' && esMaestro(hoy) ? hoy : x.id, x.ya]), ...(n >= LEY ? [[esBeater(hoy) ? hoy : 'l7', 'Llegó a Leyenda']] : [])];
  if (!l.some(([k]) => k === sel)) sel = hoy;
  const cuerpo = () => `<h3>Escoge tu insignia</h3><p>La que elijas es la que todos verán en tu perfil.</p>${mosaico(l, sel, l.length === 4 ? 'dos' : `n${l.length}`)}<button class="btn" data-bt="ok">${esBeater(sel) ? 'Armar mi Beater' : esMaestro(sel) ? 'Escoger su color' : 'Ponerla en mi perfil'}</button>${falta(true) ? `<button class="btn sec-ok" data-bt="probar">Ganar la primera insignia: ${cuantas()} de ${TOTAL}</button>` : ''}<button class="tp-des" data-bt="x">Cancelar</button>`;
  ventana(cuerpo(), (b, v) => {
    if (b.dataset.k) { sel = b.dataset.k; v.firstElementChild.innerHTML = cuerpo(); return; }
    if (b.dataset.bt === 'probar') { v.remove(); ventanaProbar(); return; }
    if (b.dataset.bt !== 'ok') return;
    if (esBeater(sel)) { v.remove(); armar(sel); } else if (esMaestro(sel)) { v.remove(); colores(sel); } else guardar(sel, v);
  });
}
// Avance de una misión. Si falta, la cuenta empieza otra vez; lo ya ganado no se pierde
const barra = (meta, lleva = llevaDias(S.yo), u = 'días') => { const n = Math.min(meta, lleva); return `<span class="bt-av"><i style="width:${n / meta * 100}%"></i></span><b class="bt-ll">Llevas ${n} de ${meta} ${u}</b>`; };
const barraDe = (a, p) => barra(MIS[a].m[p], avance(a), MIS[a].u[MIS[a].m[p] === 1 ? 0 : 1]);
const LEER = () => botonIr('mis', 'Leer la Biblia hoy');
function colores(sel) {
  const hoy = insigniaDe(S.yo), F = [['m', 'Morada y dorada', 'Llegaste a Maestro en la beta'], ['mm', 'Morada', `Lee la Biblia ${MORADA} días seguidos sin faltar`], ['md', 'Dorada', `Lee la Biblia ${DORADA} días seguidos sin faltar`]];
  const falta = F.some(([k]) => !tiene(S.yo, k));
  const cuerpo = () => `<h3>Colores de tu insignia</h3><p>${falta ? 'Los otros colores se ganan leyendo la Biblia. Sin fecha límite.' : 'Ya ganaste los tres colores.'}</p>${F.map(([k, t, x]) => { const si = tiene(S.yo, k); return `<button type="button" class="bt-r${k === sel ? ' sel' : ''}${si ? '' : ' no'}" ${si ? `data-k="${k}" aria-pressed="${k === sel}"` : 'disabled'}>${foto(k)}<span><b>${t}</b><small>${x}</small>${si ? (k === hoy ? '<em>La tienes puesta</em>' : '<em>Ya es tuya</em>') : barra(pide(k))}</span></button>`; }).join('')}${sel === hoy ? '' : '<button class="btn" data-bt="ok">Ponerla en mi perfil</button>'}${falta ? LEER() : ''}<button class="tp-des" data-bt="x">Cerrar</button>`;
  ventana(cuerpo(), (b, v) => { if (b.dataset.k) { sel = b.dataset.k; v.firstElementChild.innerHTML = cuerpo(); } else if (b.dataset.bt === 'ok') guardar(sel, v); });
}
// Arma tu Beater: un color, dos colores (normal o tornasol) o todos. Se puede ver cualquiera; para ponérsela hay que haberla ganado
const PAR = [4, 4, 4, 4, 7, 4, 4, 4]; // sobre qué base se enseña cada color
const CHIPS = (p) => `<span class="bt-ps"><i class="${p > 0 ? 'ya' : 'va'}">${p > 0 ? '✓' : '1'} Dos colores</i><i class="${p > 1 ? 'ya' : p ? 'va' : ''}">${p > 1 ? '✓' : '2'} Tornasol</i></span>`;
function misiones(alEscoger) {
  const n = misionesHechas(S.yo), fila = (k, t, x, si, b, chips = '') => `<button type="button" class="bt-r mi${si ? ' ya' : ' no'}" data-k="${k}">${foto(k)}<span><b>${t}</b>${chips}<small>${x}</small>${si ? '<em>¡Completada!</em>' : b}</span></button>`;
  const color = (m, a) => { const p = pasos(S.yo, a), q = Math.min(p, 1); return fila(`${p ? 't' : 'l'}${PAR[a]}${a}`, esc(nombreColor(a)), p > 1 ? 'Úsalo sobre cualquier base' : m.x[q], p > 1, barraDe(a, q), CHIPS(p)); };
  ventana(`<h3>Misiones de Beater</h3><p>Gana colores para ponerlos sobre cualquier base. Primero en dos colores y luego en tornasol. Sin fecha límite.</p>${MIS.map(color).join('')}${fila('t', 'Todos los colores', 'Completa los 8 tornasoles', n === MIS.length, barra(MIS.length, n, 'tornasoles'))}${botonIr('mis')}<button class="btn sec-ok" data-bt="x">Entendido</button>`,
    (b, v) => { if (b.dataset.k) { v.remove(); alEscoger(b.dataset.k); } });
}
function armar(k0) {
  let torna = k0[0] === 't', todos = k0 === 't', a = +(k0[1] ?? 7), b = +(k0[2] ?? k0[1] ?? 0);
  const clave = () => (todos ? 't' : torna ? `t${a}${b}` : a === b ? `l${a}` : `l${a}${b}`);
  const fila = (q, x) => `<div class="bt-g cuatro bt-es" role="group" aria-label="${q === 'a' ? 'Color 1' : 'Color 2'}">${LIGAS.map((L, i) => `<button type="button" data-${q}="${i}" aria-pressed="${!todos && x === i}" class="${!todos && x === i ? 'sel' : ''}"><img src="escudos/${L.img}.png" alt=""><small>${esc(L.n)}</small></button>`).join('')}</div>`;
  const candado = (t, x) => `<div class="bt-q bt-can"><b>🔒 ${t}</b>${x}</div>`, minus = (x) => x[0].toLowerCase() + x.slice(1);
  const pie = () => { const k = clave(); return tiene(S.yo, k) ? '<button class="btn" data-bt="ok">Ponerla en mi perfil</button>'
    : k === 't' ? candado('Todos los colores', `Completa los 8 tornasoles.${barra(MIS.length, misionesHechas(S.yo), 'tornasoles')}`)
      : !pasos(S.yo, b) ? candado(`${torna ? 'Tornasol' : 'Dos colores'} con ${esc(nombreColor(b))}`, `${torna ? 'Primero gánalo en dos colores: ' : ''}${torna ? minus(MIS[b].x[0]) : MIS[b].x[0]}.${barraDe(b, 0)}`) : candado(`Tornasol con ${esc(nombreColor(b))}`, `${MIS[b].x[1]}.${barraDe(b, 1)}`); };
  const ver = () => '<button type="button" class="btn sec-ok bt-ver" data-m="mis">Ver las misiones</button>';
  const cuerpo = () => `<h3>Arma tu Beater</h3><div class="bt-1">${foto(clave())}</div><div class="bt-sw"><button type="button" data-m="n" aria-pressed="${!torna}" class="${torna ? '' : 'sel'}">Normal</button><button type="button" data-m="t" aria-pressed="${torna}" class="${torna ? 'sel' : ''}">Tornasol</button></div>
    <h5>Color 1 <small>${torna ? 'la base' : 'por fuera'}</small></h5>${fila('a', a)}<h5>Color 2 <small>${torna ? 'la luz y los detalles' : 'por dentro'}</small></h5>${fila('b', b)}<button type="button" class="bt-todos${todos ? ' sel' : ''}" data-m="todos" aria-pressed="${todos}">Usar todos los colores</button>${pie()}${ver()}<button class="tp-des" data-bt="x">Cerrar</button>`;
  let turno = 0;
  ventana(cuerpo(), async (q, v) => {
    const d = q.dataset; if (d.bt === 'ok') return guardar(clave(), v); if (d.ira) return; if (d.m === 'mis') { v.remove(); misiones(armar); return; }
    const antes = [a, b];
    if (d.m === 'todos') { todos = !todos; torna = todos || torna; } else if (d.m) { torna = d.m === 't'; todos = false; } else { todos = false; if (d.a) a = +d.a; if (d.b) b = +d.b; }
    // El tornasol siempre lleva dos colores distintos: si escoge el mismo, se intercambian
    if (torna && a === b) { if (d.a) b = antes[0]; else if (d.b) a = antes[1]; if (a === b) b = a === 2 ? 7 : 2; }
    const n = ++turno, i = new Image(); i.src = `beta/${clave()}.webp`; await Promise.race([i.decode().catch(() => {}), new Promise((si) => { setTimeout(si, 900); })]); // que no parpadee al cambiar
    if (n === turno && v.isConnected) v.firstElementChild.innerHTML = cuerpo();
  });
}
const tres = (si, texto) => `<div class="bt-g n3">${NIVELES.map((x) => `<div class="${si(x) ? '' : 'no'}">${foto(x.id)}<small>${texto(x, si(x))}</small></div>`).join('')}</div>`;
const caja = (t, x) => `<div class="bt-q"><b>${t}</b>${x}</div>`, OK = '<button class="btn sec-ok" data-bt="x">Entendido</button>';
const VER = '<button class="btn" data-bt="probar">Ver qué hay que probar</button>', alVer = (b, v) => { if (b.dataset.bt === 'probar') { v.remove(); ventanaProbar(); } };
function ventanaProbar() { ventana(listaProbar(foto('b').replace('bt-f', 'bt-f bp-no'))); }
export function avisoInicio() {
  if (PRUEBA) return ventana(`<h3>Beta de la beta</h3><p>Esta es una beta de la versión beta de LIBF. Es solo para probar el juego.</p>${caja('Se va a reiniciar', 'Ese día se borran todas las cuentas, con sus puntos, ligas y publicaciones. Te registras otra vez y todos empiezan de cero.')}${caja('Aquí no hay recompensas', 'Llegan cuando LIBF se abra. Son sorpresa.')}${caja('¡Gracias por jugar!', 'Y gracias por contarme cualquier falla, error o algo raro que encuentres, y también qué te gusta y qué no. Me ayudas a mejorar LIBF.<br><b>Obed</b>')}<button class="btn" data-bt="x">Entendido</button>`);
  ventana(`<h3>Conviértete en Beta Tester</h3><p>Estás jugando la versión beta de LIBF. Estas insignias solo se ganan ahora:</p>${tres(() => true, (x) => x.como)}${caja('Tu avance se reiniciará', 'Cuando la app se abra a más iglesias, puntos, ligas y estrellas volverán a cero para todos.')}${caja('Tu cuenta se queda', 'También tus amigos, tus publicaciones y tus insignias.')}${VER}${OK}`, alVer);
}
export function avisoReinicio(dias, n = betaDe(S.yo)) {
  const si = (x) => n >= x.liga && (x.id !== 'b' || completa(S.yo)), falta = NIVELES.find((x) => !si(x));
  ventana(`<div class="bt-d">${dias < 1 ? 'Hoy' : `${dias} ${dias === 1 ? 'día' : 'días'}`}</div><h3>${dias < 1 ? 'es el gran reinicio' : 'para el gran reinicio'}</h3><p>LIBF se abre a más iglesias y todos empezarán desde cero.</p>${tres(si, (x, ya) => (ya ? 'Ganada' : x.como.replace('Llegar', 'Llega').replace('Probar', 'Prueba')))}${falta ? caja('Todavía puedes ganar más', 'Después del reinicio, nadie más podrá conseguir estas insignias.') : caja('Ya son tuyas', 'Después del reinicio, nadie más podrá conseguir estas insignias.')}${falta?.id === 'b' ? VER : falta ? botonIr('ganar') : botonIr('perfil', 'Ver mi insignia')}${OK}`, alVer);
}

// ---------- Guardar la liga más alta y avisar ----------
const OCUPADO = '.tm-pag,.sheet,.nivel-pop,.cofre-anim,.cj-fondo,.db-lk,.eq-pop,.lectura';
const listo = () => BETA && S.yo?.usuario && D?.dentro && !D.admin && !S.yo.oculta;
const quedan = () => { if (!GLOBAL) return null; const d = Math.round((Date.parse(`${GLOBAL}T00:00:00Z`) - Date.parse(`${new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10)}T00:00:00Z`)) / 864e5); return d >= 0 && d <= 30 ? d : null; };
// Qué aviso toca: el de bienvenida una vez, y los del reinicio una vez en cada tramo (30, 7 y 1 días)
// Al llegar a Oro, Maestro o Leyenda: su animación, después de la ventana de la liga nueva. Una sola vez cada una
const ANIMA = { 2: 'o', 4: 'm', 7: 'l' };
export const insigniaAlLlegar = (de, i) => { const n = BETA ? [7, 4, 2].find((x) => x > de && x <= i) : 0; return n && (D.demo || !(+leer('betaAnimV') >= n)) ? ANIMA[n] : null; };
// quieta: la animación ya salió dentro del cofre; la ventana sale terminada, con sus botones
export function ganaInsignia(de, i, quieta = false) {
  const n = BETA ? [7, 4, 2].find((x) => x > de && x <= i) : 0; if (!n || (+leer('betaAnimV') >= n && !(quieta && D.demo))) return;
  poner('betaQuieta', quieta ? 1 : ''); poner('betaAnim', n); poner('betaAnimV', n); revisarBeta();
}
async function animar(tipo, quieta = false) {
  await cargarEscena(tipo); if (!S.yo) return;
  const v = escenaInsignia(tipo, () => { if (tipo === 'l') armar(esBeater(insigniaDe(S.yo)) ? insigniaDe(S.yo) : 'l7'); else D.perfil(S.yo.uid, { insBeta: tipo }).then(() => toast('Listo, ya está en tu perfil')).catch((x) => { console.error(x); toast('No se pudo guardar'); }); }, quieta);
  if (quieta) { v.getAnimations({ subtree: true }).forEach((x) => { try { x.finish(); } catch { /* la que no termina */ } }); v.querySelector('.ei-sal')?.remove(); }
}
// Al completar los días seguidos leyendo la Biblia: qué se le abrió (solo si ya tiene la insignia de esa liga)
const METAS = [MORADA, DORADA];
const abiertas = (d) => (betaDe(S.yo) < 4 ? [] : d === MORADA ? [['mm', 'Beta Tester morada']] : [['md', 'Beta Tester dorada']]);
function ventanaRacha(d) {
  const l = abiertas(d);
  ventanaGano(`<div class="bt-d">${d} días</div><h3>seguidos leyendo la Biblia</h3>`, l);
}
function ventanaGano(titulo, l, sigue = '') {
  ventana(`${titulo}<p>${l.length > 1 ? 'Ganaste colores nuevos para tus insignias:' : 'Ganaste un color nuevo para tu insignia:'}</p><div class="bt-g ${l.length > 1 ? 'n2' : 'n1'}">${l.map(([k, t]) => `<div>${foto(k)}<small>${t}</small></div>`).join('')}</div>${sigue}<button class="btn" data-bt="ok">Escoger mi color</button><button class="btn sec-ok" data-bt="x">Entendido</button>`,
    (b, v) => { if (b.dataset.bt === 'ok') { v.remove(); escoger(); } });
}
function tocaRacha() {
  if (!S.yo?.usuario || !D?.dentro || D.admin || S.yo.oculta) return null;
  const m = mejorRacha(S.yo), vista = leer('betaBib'); if (vista === null) { poner('betaBib', m); return null; }
  const d = METAS.filter((x) => x > +vista && x <= m && abiertas(x).length).at(-1);
  return d ? () => { poner('betaBib', d); ventanaRacha(d); } : null;
}
// Misiones de los colores de Beater: se guardan al completarlas y sale su ventana. Cada una es 'color' + 'paso': '20' = dos colores con Oro, '21' = tornasol
let guardando = 0;
function revisarColores() {
  if (!S.yo?.usuario || !D?.dentro || D.admin || S.yo.oculta || S.yo.betaLiga !== LEY || Date.now() - guardando < 3e4) return;
  const l = porGuardar(); if (!l.length) return; guardando = Date.now();
  D.perfil(S.yo.uid, conPasos(l)).then(() => { guardando = 0; poner('betaCol', l.map((x) => x.join('')).join()); revisarBeta(); }).catch((x) => console.error(x));
}
const conPasos = (l) => { const mas = (x, p) => [...new Set([...(x || []), ...l.filter((y) => y[1] >= p).map((y) => y[0])])]; return { colDos: mas(S.yo.colDos, 0), colBea: mas(S.yo.colBea, 1) }; };
const tocaColor = () => { const l = S.yo && (leer('betaCol') || ''); return l ? () => { poner('betaCol', ''); ventanaColor(l.split(',').map((x) => [+x[0], +x[1]])); } : null; };
function ventanaColor(l) {
  const fotos = l.map(([a, p]) => [`${p ? 't' : 'l'}${PAR[a]}${a}`, `${p ? 'Tornasol' : 'Dos colores'} con ${nombreColor(a)}`]); if (l.some((x) => x[1]) && misionesHechas(S.yo) === MIS.length) fotos.push(['t', 'Todos los colores']);
  const sigue = l.length === 1 && !l[0][1] ? `<p>Sigue el tornasol: ${MIS[l[0][0]].x[1].replace(/^./, (x) => x.toLowerCase())}.</p>` : '';
  ventanaGano(`<h3>¡Misión completada!</h3>${l.map(([a, p]) => `<p class="bt-x ley">${conVerbo(MIS[a].ya[p], TU)}</p>`).join('')}`, fotos, sigue);
}
function toca() {
  if (PRUEBA) return S.yo?.usuario && D?.dentro && !D.admin && !S.yo.oculta && !leer('pruebaAviso') ? () => { poner('pruebaAviso', 1); avisoInicio(); } : null;
  if (S.yo && leer('betaAnimB')) return () => { poner('betaAnimB', ''); animar('b'); };
  const an = S.yo && ANIMA[leer('betaAnim')]; if (an) return () => { const q = !!leer('betaQuieta'); poner('betaAnim', ''); poner('betaQuieta', ''); animar(an, q); };
  const ra = tocaRacha() || tocaColor(); if (ra) return ra;
  if (!listo()) return null;
  const d = quedan();
  if (d !== null) { const t = d <= 1 ? 1 : d <= 7 ? 7 : 30; if (leer('betaRein') !== `${GLOBAL}-${t}`) return () => { poner('betaRein', `${GLOBAL}-${t}`); poner('betaAviso', 1); avisoReinicio(d); }; }
  return leer('betaAviso') ? null : () => { poner('betaAviso', 1); avisoInicio(); };
}
export const faltaAviso = () => !!toca(); // hoy no sale también el aviso diario de versión beta
let reloj = 0, intento = 0;
export function revisarBeta() {
  if (!PRUEBA) revisarColores();
  if (!reloj && toca()) reloj = setTimeout(mostrar, 1600);
  if (!listo()) return;
  revisarProbadas(() => { poner('betaAnimB', 1); revisarBeta(); });
  const n = liga(S.yo.puntos).i;
  if (n > (Number.isInteger(S.yo.betaLiga) ? S.yo.betaLiga : -1) && Date.now() - intento > 3e4) { intento = Date.now(); D.perfil(S.yo.uid, { betaLiga: n }).then(() => { intento = 0; }).catch((x) => console.error(x)); }
}
function mostrar() {
  reloj = 0; const f = toca(); if (!f) return;
  if (document.querySelector(OCUPADO)) { reloj = setTimeout(mostrar, 500); return; }
  f();
}

// ---------- Vista previa ----------
function menuPrueba() {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>Probar insignias beta</b><small>Solo es un ejemplo: no reinicia nada.</small>${[['ini', 'Aviso al crear la cuenta'], ['30', 'Aviso 30 días antes'], ['7', 'Aviso 7 días antes'], ['1', 'Aviso 1 día antes'], ['pr-lista', 'Lista de lo que hay que probar'], ['pr-0', 'Todavía no pruebo nada'], ['pr-14', 'Ya probé casi todo'], ['an-b', 'Animación al probar todo'], ['an-o', 'Animación al llegar a Oro'], ['an-m', 'Animación al llegar a Maestro'], ['an-l', 'Animación al llegar a Leyenda'], ['bib-9', 'Llevo 9 días leyendo la Biblia'], ['bib-15', 'Ya leí 15 días seguidos'], ['bib-30', 'Ya leí 30 días seguidos'], ...MIS.map((_, a) => [`col-${a}`, `Completar el siguiente paso de ${nombreColor(a)}`]), ['ins', 'Ver mi insignia en el perfil']].map(([k, t]) => `<button class="btn sec" data-pt="${k}">${t}</button>`).join('')}<button class="tp-des" data-pt="x">Cerrar</button></div>`;
  v.addEventListener('click', (e) => {
    const a = e.target === v ? 'x' : e.target.closest('[data-pt]')?.dataset.pt; if (!a) return; v.remove();
    if (a === 'an-b') D.perfil(S.yo.uid, { prob: TODAS }).then(() => animar('b')); else if (a.startsWith('an-')) animar(a.slice(3)); else if (a === 'pr-lista') ventanaProbar(); else if (a.startsWith('pr-')) D.perfil(S.yo.uid, { prob: TODAS.slice(0, +a.slice(3)) }).then(ventanaProbar); else if (a.startsWith('bib-')) { const n = +a.slice(4); D.perfil(S.yo.uid, { bib: { dia: diaMx() - 1, n, max: n } }); if (n > 9 && abiertas(n).length) ventanaRacha(n); else toast(`Listo: llevas ${n} días`); } else if (a.startsWith('col-')) { const c = +a.slice(4), p = pasos(S.yo, c); if (p > 1) toast('Ya completaste los dos pasos'); else D.perfil(S.yo.uid, conPasos([[c, p]])).then(() => ventanaColor([[c, p]])); } else if (a === 'ini') avisoInicio(); else if (+a) avisoReinicio(+a, 2); else if (a === 'ins') { document.querySelector('[data-tab="perfil"]')?.click(); document.querySelector('.bt')?.scrollIntoView({ block: 'center' }); }
  });
  document.body.append(v);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.beta === 'cambiar') escoger(); else if (b.dataset.beta === 'probar') ventanaProbar(); else if (b.dataset.beta === 'voltear') voltear(b); else if (b.id === 'probbeta' && D.demo) menuPrueba();
});
