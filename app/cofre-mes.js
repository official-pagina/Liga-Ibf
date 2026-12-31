import { S, D, render } from './estado.js';
import { esc, toast, av } from './utiles.js';
import { cofresOn, usaHoja, parDelMes, premiosDe, claveCofre, ganado, vMarco, nombreMarco, urlFondo, nombreFondo } from './cofre-cartas.js';
import { liga, diaMx, semanaMx, mesMx, mesAntes, nomMes } from './reglas.js';
import { leerMem, guardarMem, estadoCom, K_COM } from '../juegos/comun.js';
import { sonar } from './sonidos.js';
import { irMisiones } from './temporadas.js';
// ---------- Cofre del mes (Obed 2026-12-25) ----------
// Con 8 misiones en el mes se gana el cofre de la liga en la que TERMINA el mes; se abre desde el día 1 y, si no lo abre, se queda guardado.
// Las misiones se cuentan solas con los envíos de la persona. Un evento especial o traer a un invitado repone una que falte.
// El interruptor (COFRES) está en app/cofre-cartas.js
export const TOTAL = 8;
const DESDE = 202701; // primer mes que cuenta: enero (no se entregan cofres de meses anteriores)
// Meses con cofre: cada misión trae cuántas pide, cómo se llama corta (ya hecha) y larga (la que falta)
export const MISIONES = [
  { id: 'leer', pide: 15, n: 'Leer la Biblia 15 días', c: 'Leer la Biblia 15 días' },
  { id: 'seguidos', pide: 7, n: 'Leer la Biblia 7 días seguidos', c: 'Leer 7 días seguidos' },
  { id: 'cultos', pide: 6, n: 'Asistir a 6 cultos', c: 'Asistir a 6 cultos' },
  { id: 'miercoles', pide: 2, n: 'Ir 2 miércoles al culto', c: 'Ir 2 miércoles' },
  { id: 'sabados', pide: 2, n: 'Salir 2 sábados a Ganancia de almas', c: '2 sábados de Ganancia' },
  { id: 'testificar', pide: 3, n: 'Testificar a 3 personas', c: 'Testificar a 3 personas' },
  { id: 'mensaje', pide: 3, n: 'Invitar a 3 amigos por mensaje', c: 'Invitar a 3 amigos' },
  { id: 'versiculo', pide: 4, n: 'Compartir 4 veces el versículo del día', c: 'Compartir 4 versículos' },
];
// Días en que compartió su versículo: { m202701: [20820, 20823] }. Va con el avance de la cuenta (MEM en comun.js)
const K_VER = 'versiculos_v1', leerVer = () => { try { return JSON.parse(leerMem(K_VER) || '{}') || {}; } catch { return {}; } };
export function compartioVersiculo(ms = Date.now()) {
  if (!cofresOn()) return; const k = `m${mesMx(ms)}`, v = leerVer(), l = Array.isArray(v[k]) ? v[k] : [], d = diaMx(ms); if (l.includes(d)) return;
  guardarMem(K_VER, JSON.stringify(Object.fromEntries(Object.entries({ ...v, [k]: [...l, d] }).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, 12)))); // un cofre sin abrir se queda guardado
}
export function masSeguidos(dias) {
  const l = [...new Set(dias)].sort((a, b) => a - b); let n = 0, max = 0;
  l.forEach((d, i) => { n = i && d === l[i - 1] + 1 ? n + 1 : 1; max = Math.max(max, n); }); return max;
}
// Lo que lleva en un mes. Lo quitado por un administrador no cuenta, así que se corrige solo
export function cuentaMes(envios, mes, versiculos = []) {
  const l = envios.filter((e) => e.estado !== 'rechazado' && mesMx(e.fecha || 0) === mes), de = (t) => l.filter((e) => e.tarea === t), distintos = (x) => new Set(x).size;
  const biblia = de('biblia').map((e) => diaMx(e.fecha)), cultos = de('iglesia').map((e) => String(e.culto || '')).filter(Boolean);
  const lleva = { leer: distintos(biblia), seguidos: masSeguidos(biblia), cultos: distintos(cultos), miercoles: distintos(cultos.filter((c) => c.endsWith('-mie'))),
    sabados: distintos(de('evangelizar').map((e) => semanaMx(e.fecha))), testificar: de('alma').length, mensaje: de('mensaje').length, versiculo: distintos(versiculos) };
  const mis = MISIONES.map((m) => ({ ...m, lleva: Math.min(m.pide, lleva[m.id]), ya: lleva[m.id] >= m.pide })), falta = mis.find((m) => !m.ya);
  // Repone una sola: la que va más atrasada
  if (falta && (de('evento').length || de('amigo').length)) { const x = mis.filter((m) => !m.ya).sort((a, b) => a.lleva / a.pide - b.lleva / b.pide)[0]; x.ya = x.repuesta = true; }
  return { mis, n: mis.filter((m) => m.ya).length };
}
// Invitar por mensaje: hasta 3 al mes
export const MAX_MENSAJES = 3;
export const mensajesMes = () => S.envios.filter((e) => e.tarea === 'mensaje' && e.estado !== 'rechazado' && mesMx(e.fecha || 0) === mesMx()).length;
export const cuantasVer = (mes) => { const l = leerVer()[`m${mes}`]; return Array.isArray(l) ? l : []; };
// Días que faltan para el día 1 del mes que entra (hora de México)
export function faltanDias(ahora = Date.now()) {
  const d = new Date(ahora - 6 * 36e5), fin = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); return Math.max(1, Math.round((fin - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())) / 864e5));
}
export const seAbre = (n = faltanDias()) => `Se abre en ${n} ${n === 1 ? 'día' : 'días'}`;
// Liga en la que terminó ese mes: sus puntos de ahora sin lo que ha ganado en los meses de después
export const ligaAlTerminar = (u, mes) => liga((u.puntos || 0) - Object.entries(u.meses || {}).reduce((a, [k, n]) => a + (+k.slice(1) > mes ? Math.max(0, Number(n) || 0) : 0), 0)).i;

// Estado que se dibuja: { e: 'va' | 'listo' | 'abre', liga, n, mis, mes }
const demo = { e: '', liga: null, n: 0 };
export function estadoCofre(ahora = Date.now()) {
  const mes = mesMx(ahora), antes = mesAntes(mes);
  if (D.demo) {
    const e = demo.e || 'va', faltan = { va: ['cultos', 'sabados', 'mensaje'] }[e] || [], parte = { cultos: 4, sabados: 1, mensaje: 1 };
    const mis = MISIONES.map((m) => ({ ...m, ya: !faltan.includes(m.id), lleva: faltan.includes(m.id) ? parte[m.id] : m.pide }));
    return { e, liga: demo.liga ?? liga(S.yo.puntos).i, mis, n: TOTAL - faltan.length, mes: e === 'abre' ? Math.max(DESDE, antes) + demo.n % 12 : mes };
  }
  // Primero el más viejo que se quedó sin abrir (S.cofres: los ya abiertos; undefined mientras cargan)
  if (S.cofres) for (const m of [...new Set(S.envios.map((x) => mesMx(x.fecha || 0)))].filter((m) => m >= DESDE && m <= antes).sort()) {
    if (S.cofres.some((c) => c.mes === m)) continue; const c = cuentaMes(S.envios, m, cuantasVer(m)); if (c.n >= TOTAL) return { e: 'abre', liga: ligaAlTerminar(S.yo, m), ...c, mes: m };
  }
  const c = cuentaMes(S.envios, mes, cuantasVer(mes)); return { e: c.n >= TOTAL ? 'listo' : 'va', liga: liga(S.yo.puntos).i, ...c, mes };
}

// ---------- Dibujo ----------
const LIGA = ['bronce', 'plata', 'oro', 'cristal', 'maestro', 'campeon', 'titan', 'leyenda'], NOMBRE = ['Bronce', 'Plata', 'Oro', 'Cristal', 'Maestro', 'Campeón', 'Titán', 'Leyenda'];
const COLOR = [['#ffd9bd', '#e08a4c', '#a9501f'], ['#fff', '#cdd6e6', '#8a94aa'], ['#fff6cf', '#ffc93c', '#c98a0c'], ['#e6fbff', '#9fc4ff', '#a25bff'], ['#fff', '#c9a0ff', '#7a2cff'], ['#ffe0b0', '#ff7a30', '#e01f18'], ['#fffbe0', '#ffc93c', '#d98a00'], ['#fff', '#ff9df0', '#9a4bff']];
const foto = (i) => `<i class="cfm-cofre" style="background-position:${(i % 4) * 100 / 3}% ${i < 4 ? 0 : 100}%" role="img" aria-label="Cofre de ${NOMBRE[i]}"></i>`;
const lineas = (n) => `<div class="cfm-l">${Array.from({ length: TOTAL }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>`;
function rueda(i, n) {
  const p = (g) => { const a = (g - 90) * Math.PI / 180; return `${(50 + 45 * Math.cos(a)).toFixed(2)} ${(50 + 45 * Math.sin(a)).toFixed(2)}`; }, [a, b, c] = COLOR[i];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="cfmg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="cfmf" cx=".4" cy=".3"><stop stop-color="#4a2a9a"/><stop offset="1" stop-color="#150838"/></radialGradient></defs><circle cx="50" cy="50" r="42" fill="url(#cfmf)"/>${Array.from({ length: TOTAL }, (_, k) => `<path d="M${p(k * 45 + 5)}A45 45 0 0 1 ${p(k * 45 + 40)}" fill="none" stroke-linecap="round" stroke-width="6" stroke="${k < n ? 'url(#cfmg)' : '#ffffff38'}"/>`).join('')}</svg>`;
}
export function vBolita() {
  if (!cofresOn()) return ''; const c = estadoCofre();
  const [chip, txt] = { va: [`${c.n}/${TOTAL}`, 'Cofre del mes'], listo: ['¡Listo!', seAbre()], abre: ['¡Ábrelo!', '¡Abre tu cofre!'] }[c.e];
  return `<button type="button" class="cfm-bol ${c.e} cfm-${LIGA[c.liga]}" data-cofre="bola" aria-label="${txt}, ${c.n} de ${TOTAL} misiones"><span class="cfm-ru">${rueda(c.liga, c.n)}${foto(c.liga)}<b>${chip}</b></span><small>${txt}</small></button>`;
}
export function vBarra() {
  if (!cofresOn()) return ''; const c = estadoCofre(), abre = c.e === 'abre';
  return `<button type="button" class="cfm-bar ${c.e} cfm-${LIGA[c.liga]}" id="cofremes" data-cofre="barra">${foto(c.liga)}<span class="cfm-tx"><b>${abre ? '¡Abre tu cofre!' : 'Cofre del mes'}<em>${c.e === 'listo' ? '¡Listo!' : abre ? '' : `${c.n} de ${TOTAL}`}</em></b>${lineas(c.n)}${c.e === 'listo' ? `<small>${seAbre()}</small>` : ''}</span>${abre ? '<span class="cfm-ab">Abrir</span>' : '<i class="cfm-fl">›</i>'}</button>`;
}
// Recompensas en pura sombra: no se dice qué son hasta abrirlo
const SOMBRA = { est: 0, dia: 1, fon: 2, mar: 3, ley: 4 };
export const sombrasDe = (i) => ['est', ...(i >= 4 ? ['dia'] : []), ...(i === 7 ? ['fon', 'fon'] : ['fon']), ...(i === 7 ? ['mar', 'mar', 'ley'] : i >= 3 ? ['mar'] : [])];
const sombras = (i) => { const l = sombrasDe(i); return `<h4>Descubre la recompensa</h4><div class="cfm-rs${l.length > 5 ? ' dos' : ''}">${l.map((k) => `<div><i style="background-position:${SOMBRA[k] * 25}% 0"></i>???</div>`).join('')}</div>`; };
const IR = { mensaje: 'mensaje', leer: 'biblia', seguidos: 'biblia', versiculo: 'biblia', cultos: 'iglesia', miercoles: 'iglesia', sabados: 'evangelizar', testificar: 'alma' };
export function ventanaCofre() {
  if (!cofresOn() || document.querySelector('.cfm-pop')) return; const c = estadoCofre(), faltan = c.mis.filter((m) => !m.ya), ya = c.mis.filter((m) => m.ya), nom = NOMBRE[c.liga];
  const hechas = `<div class="cfm-hs">${ya.map((m) => `<span>${m.c}</span>`).join('')}${c.e === 'va' ? '<span class="nt">Un evento o un invitado te repone una misión.</span>' : ''}</div>`;
  const cab = `<div class="cfm-h">${foto(c.liga)}<div><small>Cofre del mes</small><h2>Cofre de ${nom}</h2>${c.n >= TOTAL ? `¡${TOTAL} de ${TOTAL} misiones!` : `${c.n} de ${TOTAL} misiones`}${lineas(c.n)}</div></div>`;
  const cuerpo = c.e === 'abre' ? `<div class="cfm-gr">${foto(c.liga)}<h2>Cofre de ${nom}</h2><p>Completaste las ${TOTAL} misiones de ${nomMes(c.mes)}</p></div>${sombras(c.liga)}<button type="button" class="cfm-ok oro" data-cofre="abrir">Abrir mi cofre</button>`
    : `${cab}${sombras(c.liga)}${faltan.length ? `<h4>Te ${faltan.length === 1 ? 'falta 1 misión' : `faltan ${faltan.length} misiones`}</h4>${faltan.map((m) => `<div class="cfm-f"><div>${m.n}<div class="cfm-br"><i style="width:${Math.round(m.lleva / m.pide * 100)}%"></i></div></div><em>${m.lleva} de ${m.pide}</em><button type="button" data-cofre="ir" data-mis="${IR[m.id]}">Ir</button></div>`).join('')}` : '<h4>¡Completaste todo!</h4>'}${hechas}${c.e === 'listo' ? `<div class="cfm-dia">Tu cofre se abre en ${faltanDias()} ${faltanDias() === 1 ? 'día' : 'días'}</div>` : ''}<button type="button" class="cfm-ok" data-cofre="cerrar">Entendido</button>`;
  const v = document.createElement('div'); v.className = 'nivel-pop cfm-pop';
  v.innerHTML = `<div class="cfm-v cfm-${LIGA[c.liga]}" role="dialog" aria-modal="true" aria-label="Cofre del mes"><button type="button" class="cfm-x" data-cofre="cerrar" aria-label="Cerrar">✕</button>${cuerpo}</div>`;
  const calla = sonar('cofre-bolita'); v.callar = () => { if (typeof calla === 'function') calla(); };
  document.body.append(v);
}
const cerrar = () => { const v = document.querySelector('.cfm-pop'); v?.callar?.(); v?.remove(); };
// La bolita baja sola hasta la barra y abre la ventana
let bajando = 0;
function bajar() {
  const b = document.querySelector('#cofremes'); if (!b || bajando) return;
  const de = scrollY, a = Math.max(0, Math.min(de + b.getBoundingClientRect().top - innerHeight / 2, document.documentElement.scrollHeight - innerHeight)), dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1100, t0 = performance.now();
  const paso = (t) => { const x = dur ? Math.min(1, (t - t0) / dur) : 1; scrollTo(0, de + (a - de) * (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)); if (x < 1) bajando = requestAnimationFrame(paso); else { bajando = 0; setTimeout(ventanaCofre, dur ? 220 : 0); } };
  bajando = requestAnimationFrame(paso);
}
document.addEventListener('click', (e) => {
  const v = e.target.classList?.contains('cfm-pop'), b = e.target.closest('[data-cofre]'); if (v) return cerrar(); if (!b) return;
  const k = b.dataset.cofre; if (k === 'bola') bajar(); else if (k === 'barra') ventanaCofre(); else if (k === 'cerrar') cerrar();
  else if (k === 'ir') { cerrar(); irMisiones(); const x = document.querySelector(`#misiones [data-info="${b.dataset.mis}"]`); setTimeout(() => x?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); }
  else if (k === 'abrir') { cerrar(); abrirDelMes(); }
});

// ---------- Abrir ----------
let abriendo = false;
// Guarda el cofre abierto (una sola vez: las reglas no dejan repetirlo) y regresa si se pudo
async function guardar(c) {
  try { await D.guardarCofre(c); return true; } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); return false; }
}
export async function abrirDelMes() {
  const c = estadoCofre(); if (abriendo || c.e !== 'abre' || !S.cofres) return; abriendo = true;
  try {
    const cartas = parDelMes(c.mes, S.yo.uid, S.cofres), { dias, estrellas } = premiosDe(c.liga, S.extras?.n || 0), ley = c.liga === 7, marco = ley ? `l${c.mes % 100}` : null, escoge = !ley && cartas.length === 2;
    const base = { mes: c.mes, liga: c.liga, dias, est: estrellas };
    if (!escoge && !(await guardar({ ...base, cartas: [...cartas, ...(marco ? [marco] : [])] }))) return;
    const { abrirCofre } = await import('./cofre-cine.js');
    const v = await abrirCofre({ liga: c.liga, delMes: true, mesTxt: nomMes(c.mes), estrellas, dias, cartas, marco, escoge, alEscoger: (id) => guardar({ ...base, cartas: [id] }), alCerrar: () => { if (D.demo) { demo.e = 'va'; demo.n++; } render(); } });
    if (!v) toast(escoge ? 'No se pudo abrir. Revisa tu internet.' : '¡Listo! Tus recompensas ya están en tu cuenta'); // sin internet para la animación
  } finally { abriendo = false; }
}
// Cofre al llegar a una liga (una sola vez por liga). Regresa false si ya lo abrió o no se pudo; así sigue la ventana de siempre
export async function abrirDeLiga(i, insignia, alCerrar) {
  if (!cofresOn() || abriendo || !S.cofres || (!D.demo && S.cofres.some((c) => !c.mes && c.liga === i))) return false; abriendo = true;
  try {
    const { dias, estrellas } = premiosDe(i, S.extras?.n || 0), marco = i === 7 ? 'l0' : null;
    if (!(await guardar({ mes: 0, liga: i, dias, est: estrellas, cartas: [`g${i}`, ...(marco ? [marco] : [])] }))) return false;
    const { abrirCofre } = await import('./cofre-cine.js');
    return !!(await abrirCofre({ liga: i, delMes: false, estrellas, dias, cartas: [`g${i}`], marco, insignia, alCerrar }));
  } catch (x) { console.error(x); return false; } finally { abriendo = false; }
}
// Las estrellas se pagan una sola vez por cofre, aunque se cierre la app a la mitad. Espera a que baje el avance de la cuenta (S.memLista)
export function pagarCofres() {
  if (!cofresOn() || !S.memLista || !S.cofres) return; const st = estadoCom(), ya = Array.isArray(st.cof) ? st.cof : [], l = S.cofres.filter((c) => !ya.includes(claveCofre(c))); if (!l.length) return;
  guardarMem(K_COM, JSON.stringify({ ...st, n: st.n + l.reduce((a, c) => a + (Number(c.est) || 0), 0), cof: [...ya, ...l.map(claveCofre)] }));
}

// ---------- Marco de la foto de perfil (en Mi perfil) ----------
export function vEligeMarco(u) {
  if (!cofresOn()) return ''; const { marcos } = ganado(S.cofres), m = u.marco; if (!marcos.length) return '';
  return `<div class="pf-sec pc cfm-ma"><h4>Marco de mi foto <span>${marcos.length}</span></h4><div class="pf-estilo"><button type="button" data-marcofig="0"${m?.s ? '' : ' class="sel"'}>Con figura</button><button type="button" data-marcofig="1"${m?.s ? ' class="sel"' : ''}>Sin figura</button></div>
    <div class="cfm-mg"><button type="button" data-marco=""${m ? '' : ' class="cfm-si"'}><span class="cfm-mf">${av({ ...u, marco: null })}</span><small>Sin marco</small></button>${marcos.map(({ id }) => `<button type="button" data-marco="${id}"${m?.id === id ? ' class="cfm-si"' : ''}><span class="cfm-mf">${av({ ...u, marco: null })}<span class="av-m">${vMarco(id, !!m?.s)}</span></span><small>${nombreMarco(id)}</small></button>`).join('')}</div></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-marco],[data-marcofig]'); if (!b || !S.yo) return; const m = S.yo.marco; let n;
  if (b.dataset.marcofig !== undefined) { if (!m) return toast('Primero escoge un marco'); n = { ...m, s: b.dataset.marcofig === '1' }; } else { const x = ganado(S.cofres).marcos.find((q) => q.id === b.dataset.marco); n = x ? { id: x.id, c: x.c, s: !!m?.s } : null; }
  D.perfil(S.yo.uid, { marco: n }).then(render).catch((x) => { console.error(x); toast('No se pudo guardar'); });
});
// Fondos ganados, para la ventana de "Selecciona tu fondo" de publicaciones
export const vFondosGanados = (cual) => { if (!cofresOn()) return ''; const { fondos } = ganado(S.cofres); return fondos.length ? `<h3>De tus cofres</h3><div class="fs-g">${fondos.map(({ id }) => `<button class="fs-t cfm-fo${cual?.id === id ? ' on' : ''}" data-fc="${id}" aria-pressed="${cual?.id === id}" style="--lx:url(${urlFondo(id)})"><span class="fs-in"><b>${esc(nombreFondo(id))}</b></span></button>`).join('')}</div>` : ''; };
export const fondoGanado = (id) => ganado(S.cofres).fondos.find((x) => x.id === id) || null;

// Vista previa: cambia entre "va", "listo" y "abre", y de liga
document.addEventListener('click', (e) => {
  if (!D?.demo) return; if (e.target.id === 'probcofre') { const o = ['va', 'listo', 'abre']; demo.e = o[(o.indexOf(demo.e || 'va') + 1) % 3]; render(); } else if (e.target.id === 'probcofrel') { demo.liga = ((demo.liga ?? liga(S.yo.puntos).i) + 1) % 8; render(); }
});
