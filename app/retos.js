import { DIFS, tope } from '../juegos/comun.js';
import { hoy, JUEGOS, abrirJuego } from '../juegos.js';
import { esc, toast, av } from './utiles.js';
import { D, S } from './estado.js';
import { difDeHoy, ESTILO_J } from './minijuegos.js';
import { amigosDe } from './comunidad.js';
import { abrirVivo } from './vivo.js';
import { dibujo } from '../arte.js';
import { pantallaFinal, revisarResultados } from './resultados.js';
export { verReto } from './resultados.js';
import { fondoArena } from './arena.js';
import { retosAbiertos, ventanaRetos, puedeRetos, difAbierta, topeAbierta, LIGA_RETOS } from './desbloqueo.js';
// ---------- Retos con amigos (Obed 2026-12-16): duelo 1 vs 1, guerra 3 vs 3 y en vivo ----------
// Todos juegan las mismas preguntas (semilla del reto). El reto tiene una ENTRADA en puntos de la liga según la dificultad y el PREMIO es el doble (Obed 2026-12-22); además dan medallas 🎖️.
// Encendidos para todos. La cuenta de administrador oculta no juega
export const RETOS_ON = () => D.demo || !D.admin;
export const EQUIPO_ON = RETOS_ON;
export const ACEPTAR_MS = 24 * 36e5; // sin aceptar en 24 h se quita solo y se devuelve la entrada (Obed 2026-12-22); el plazo para jugar empieza al aceptar
// Límites (Obed 2026-12-22): sin límite de retos al día, pero máximo 3 con el mismo amigo (para que nadie le pase sus puntos a otro)
// y hasta 60 puntos perdidos al día. Lo que tienes en retos sin terminar cuenta como si ya lo hubieras perdido; lo ganado hoy compensa.
export const MAX_AMIGO = 3, MAX_PERDER = 60;
export const MEDALLAS = { '1v1': [3, 1], '3v3': [5, 2], vivo: [3, 1] }; // [por ganar, por empatar]
// r.pts = entrada de cada quien, r.puesto.{uid} = entrada que ya pagó (se descuenta de su liga), r.cobrado.{uid} = ya recibió su premio o se le devolvió.
export const ENTRADA = { facil: 5, medio: 10, dificil: 15, experto: 20 };
export const botePts = (r) => Object.values(r.puesto || {}).reduce((a, n) => a + n, 0);
const ptsDe = (uid) => S.users.find((u) => u.uid === uid)?.puntos || 0;
// Lo que le toca a cada quien: { n: puntos que recibe, que: gano | perdio | empate | regreso }. null = todavía no se sabe
// En vivo: gana quien tenga más puntos; si empatan, quien contestó más rápido en total (Obed 2026-12-22)
export const ordenVivo = (r) => Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p || (a[1].ms || 0) - (b[1].ms || 0));
export const primerosVivo = (r) => { const l = ordenVivo(r), t = l[0]?.[1]; return t?.p ? l.filter(([, x]) => x.p === t.p && (x.ms || 0) === (t.ms || 0)).map(([u]) => u) : []; };
export function premioReto(r, uid) {
  const puso = r.puesto?.[uid]; if (!puso) return null;
  const regresa = (que) => ({ n: puso, que }), reparte = (gan) => (gan.includes(uid) ? { n: Math.floor(botePts(r) / gan.length), que: 'gano' } : { n: 0, que: 'perdio' });
  if (r.tipo === 'vivo') {
    if (r.fase === 'rechazado') return regresa('regreso');
    if (r.fase !== 'fin') return Date.now() - r.creado > 2 * 36e5 ? regresa('regreso') : null; // la sala se quedó a medias
    const gan = primerosVivo(r);
    return gan.length === 1 ? reparte(gan) : !gan.length || gan.includes(uid) ? regresa('empate') : { n: 0, que: 'perdio' };
  }
  const e = estadoReto(r);
  if (['rechazado', 'vencido'].includes(e.fase) || e.gana === 'nadie') return regresa('regreso');
  if (e.fase !== 'terminado') return null;
  if (e.gana === 'empate') return regresa('empate');
  return e[e.gana].includes(uid) ? { n: puso * 2, que: 'gano' } : { n: 0, que: 'perdio' }; // premio = el doble de la entrada
}
// Cada quien cobra lo suyo cuando el reto termina (o se le regresa si nadie aceptó, hubo empate, etc.)
const cobrando = new Set();
export function cobrarRetos() {
  if (!S.yo || !D || !RETOS_ON()) return;
  if (!D.demo) ordenarRetos();
  misRetos().filter((r) => r.puesto).forEach((r) => (D.demo ? Object.keys(r.puesto) : [S.yo.uid]).forEach((uid) => {
    const k = `${r.id}|${uid}`; if (r.cobrado?.[uid] || cobrando.has(k)) return;
    const x = premioReto(r, uid); if (!x) return;
    cobrando.add(k);
    const puso = r.puesto[uid], txt = x.que === 'gano' ? 'Premio del reto' : 'Entrada del reto devuelta';
    Promise.resolve(D.cobrarReto(r.id, x.n, txt, uid, x.que)).then(() => {
      if (uid !== S.yo.uid || x.que !== 'regreso') return; // ganar, perder y empatar se avisan en resultados.js
      toast(estadoReto(r).fase === 'vencido' ? `Nadie aceptó tu reto en 24 horas: te devolvemos tu entrada (${puso} puntos).` : `El reto no se jugó: te devolvemos tu entrada (${puso} puntos).`);
    }).catch((e) => { console.error(e); cobrando.delete(k); });
  }));
  revisarResultados();
}
// Solo en la app real: deja anotado que ya abrió la Arena, manda resultados que no se pudieron guardar por falta de internet y borra lo que ya no sirve
const yaBorre = new Set(), K_PEND = 'retoPend'; let arenaDe = '';
const pendientes = () => { try { return JSON.parse(localStorage.getItem(K_PEND) || '{}'); } catch { return {}; } };
const ponPend = (id, x) => { const p = pendientes(); if (x) p[id] = x; else delete p[id]; try { localStorage.setItem(K_PEND, JSON.stringify(p)); } catch { /* sin espacio */ } };
export async function guardarResultado(id, x) {
  if (!D.demo) ponPend(id, { ...x, u: S.yo.uid });
  await D.retoSet(id, { [`res.${S.yo.uid}`]: x }); if (!D.demo) ponPend(id);
}
function ordenarRetos() {
  const me = S.yo.uid, dia = 864e5, ahora = Date.now();
  if (arenaDe !== me && !S.yo.arena && (S.yo.puntos || 0) >= LIGA_RETOS.min) { arenaDe = me; D.perfil(me, { arena: true }).catch((x) => { console.error(x); arenaDe = ''; }); }
  Object.entries(pendientes()).forEach(([id, { u, ...x }]) => {
    if (u !== me) return; const r = misRetos().find((y) => y.id === id); if (!r) return;
    if (r.res?.[me] || ahora > r.vence) return ponPend(id);
    guardarResultado(id, { ...x, fecha: ahora }).catch((e) => console.error(e));
  });
  if (!D.aprobado) return;
  (S.retos || []).forEach((r) => {
    if (yaBorre.has(r.id)) return;
    const viejo = r.tipo === 'equipo' ? ahora - r.creado > (['sala', 'rechazado'].includes(r.fase) ? 1.1 : 90.1) * dia
      : r.tipo === '1v1' && Object.keys(r.puesto || {}).every((u) => r.cobrado?.[u]) && (['rechazado', 'vencido'].includes(estadoReto(r).fase) || ahora - r.creado > 30.1 * dia);
    if (viejo) { yaBorre.add(r.id); D.borrarReto(r.id).catch(() => {}); } // si el otro ya lo borró, no pasa nada
  });
}
setInterval(cobrarRetos, 30000); // por si se acaba el plazo con la app abierta
// Pagar mi entrada (una sola vez) junto con el cambio del reto
export const ponerMisPuntos = (r, patch) => (r.pts && !r.puesto?.[S.yo.uid] ? D.ponerReto(r.id, r.pts, patch) : D.retoSet(r.id, patch));
const terminoEn = (r) => (r.tipo === 'vivo' || estadoReto(r).faltan.length === 0 ? Math.max(0, ...Object.values(r.res || {}).map((x) => x.fecha || 0)) : 0) || r.vence || r.creado;
// Cuántos puntos más puede arriesgar hoy
export function puedePerder() {
  const me = S.yo.uid; let n = MAX_PERDER;
  misRetos().forEach((r) => { const puso = r.puesto?.[me]; if (!puso) return; const x = premioReto(r, me); if (!x) n -= puso; else if (diaDe(terminoEn(r)) === hoy()) n += x.n - puso; });
  return n;
}
const enJuego = () => misRetos().reduce((a, r) => a + (r.puesto?.[S.yo.uid] && !premioReto(r, S.yo.uid) ? r.puesto[S.yo.uid] : 0), 0);
export const txtTope = () => (enJuego() ? `Hoy puedes perder hasta ${MAX_PERDER} puntos y tienes ${enJuego()} en retos sin terminar. Espera a que terminen o vuelve mañana.` : `Por hoy ya fue suficiente: llegaste a ${MAX_PERDER} puntos perdidos. ¡Mañana hay revancha!`);
// Por qué no puede entrar a este reto ('' = sí puede)
export const noEntra = (r) => (!r.pts || r.puesto?.[S.yo.uid] ? '' : (S.yo.puntos || 0) < r.pts ? `No puedes entrar todavía: la entrada cuesta ${r.pts} puntos.` : puedePerder() < r.pts ? txtTope() : '');
// Duelos y en vivo de hoy con el mismo amigo (los que no se jugaron no cuentan)
export const hoyCon = (u) => misRetos().filter((r) => r.tipo !== '3v3' && diaDe(r.creado) === hoy() && (r.tipo === 'vivo' ? r.fase !== 'rechazado' && [u, S.yo.uid].every((x) => (r.listos || []).includes(x)) : r.uids.includes(u) && !['rechazado', 'vencido'].includes(estadoReto(r).fase))).length;
const txtAmigo = (u) => `Ya van ${MAX_AMIGO} retos hoy con ${nom1(u)}. Mañana pueden jugar más.`;
// Guerra 3 vs 3 (Obed 2026-12-22): empieza hasta que los 6 entraron y pagaron. pendiente = falta el capitán rival; juntando = faltan compañeros; jugando = ya están todos
export const faltanEntrar = (r) => Math.max(0, 6 - Object.keys(r.puesto || {}).length);
export function entrarGuerra(r, patch = {}) {
  const pagados = new Set([...Object.keys(r.puesto || {}), S.yo.uid]);
  if ((patch.estado || r.estado) === 'juntando' && (patch['equipos.B'] || r.equipos.B).length === 3 && pagados.size >= 6) Object.assign(patch, { estado: 'jugando', vence: Date.now() + (r.plazo || 24) * 36e5 });
  return ponerMisPuntos(r, patch).then(() => patch.estado === 'jugando');
}
export const RETO_TXT = { '1v1': ['⚔️', 'Duelo 1 vs 1'], '3v3': ['🛡️', 'Guerra 3 vs 3'], vivo: ['🎯', 'En vivo'] };
// Plazos (Obed): se acuerdan entre los jugadores. Normal = 24 h, Relámpago = 1 h
export const PLAZO_TXT = { 24: '⏳ <b>Normal</b> · 24 horas para jugar', 1: '⚡ <b>Relámpago</b> · 1 hora para jugar' }, PLAZO_CORTO = { 24: '⏳ Normal (24 h)', 1: '⚡ Relámpago (1 h)' };
export const responde = (r) => (r.propone && r.propone !== r.creador ? r.creador : r.para); // a quién le toca aceptar
export const SEG_VIVO = { facil: 12, medio: 10, dificil: 8, experto: 6 }, NIVEL_VIVO = { facil: 1, medio: 2, dificil: 3, experto: 3 };
export const nom1 = (uid) => (uid === S.yo.uid ? 'Tú' : esc((S.users.find((u) => u.uid === uid)?.nombre || 'Alguien').split(' ')[0]));
export const diaDe = (t) => Math.floor((t - 6 * 36e5) / 864e5);
// Obed 2026-12-22: por ahora la Arena es solo de duelos 1 vs 1. Guerra 3 vs 3 y En vivo quedan escondidos para otra actualización (cambiar a true para verlos).
export const GUERRA_ON = false, VIVO_ON = false;
export const tipoOn = (t) => (t === '3v3' ? GUERRA_ON : t === 'vivo' ? VIVO_ON : true);
export const misRetos = () => (S.retos || []).filter((r) => r.tipo !== 'equipo' && tipoOn(r.tipo) && r.uids?.includes(S.yo.uid));
export const retosHoy = () => (S.retos || []).filter((r) => r.res?.[S.yo.uid] && diaDe(r.res[S.yo.uid].fecha) === hoy()).length;
export const faltaH = (t) => { const ms = Math.max(0, t - Date.now()), h = Math.floor(ms / 36e5); return h ? `${h} h` : `${Math.ceil(ms / 6e4)} min`; };
export function estadoReto(r) {
  const A = r.equipos?.A || [], B = r.equipos?.B || [], todos = [...A, ...B], ahora = Date.now();
  const suma = (eq) => eq.reduce((a, u) => a + (r.res?.[u]?.p || 0), 0), ms = (eq) => eq.reduce((a, u) => a + (r.res?.[u]?.ms || 0), 0), jug = (eq) => eq.filter((u) => r.res?.[u]).length;
  let fase = r.estado;
  if (['pendiente', 'juntando'].includes(fase) && ahora > r.vence) fase = 'vencido';
  if (fase === 'jugando' && (todos.every((u) => r.res?.[u]) || ahora > r.vence)) fase = 'terminado';
  let gana = null, porTiempo = false;
  if (fase === 'terminado') {
    const a = suma(A), b = suma(B);
    if (!jug(A) && !jug(B)) gana = 'nadie';
    else if (a !== b) gana = a > b ? 'A' : 'B';
    // Desempate (Obed 2026-12-22): mismo resultado = gana el tiempo más corto (en equipo se suman los tiempos). Si a un equipo le faltó alguien, gana el que jugó completo.
    // Si nadie contestó bien (0 a 0) es empate: así no gana quien se salió más rápido.
    else if (a > 0 && jug(A) !== jug(B)) gana = jug(A) > jug(B) ? 'A' : 'B';
    else if (a > 0 && ms(A) !== ms(B)) { gana = ms(A) < ms(B) ? 'A' : 'B'; porTiempo = true; }
    else gana = 'empate';
  }
  return { fase, A, B, todos, a: suma(A), b: suma(B), gana, porTiempo, faltan: todos.filter((u) => !r.res?.[u]) };
}
export function medallasEn(r, uid) {
  if (r.tipo === 'vivo') {
    if (r.fase !== 'fin' || !r.res?.[uid]) return 0;
    const gan = primerosVivo(r);
    return !gan.includes(uid) ? 0 : gan.length > 1 ? MEDALLAS.vivo[1] : MEDALLAS.vivo[0];
  }
  const e = estadoReto(r); if (e.fase !== 'terminado') return 0;
  const lado = e.A.includes(uid) ? 'A' : e.B.includes(uid) ? 'B' : null; if (!lado) return 0;
  return e.gana === lado ? MEDALLAS[r.tipo][0] : e.gana === 'empate' ? MEDALLAS[r.tipo][1] : 0;
}
export const medallasDe = (uid) => (!D.demo ? S.users.find((u) => u.uid === uid)?.med || 0 : (S.retos || []).reduce((a, r) => a + medallasEn(r, uid), 0)); // en la app real las cuenta la base de datos (miembros.med)
// ¿Qué necesita de mí este reto? (para avisar en Mi liga)
export function accionReto(r) {
  const me = S.yo.uid;
  if (r.tipo === 'vivo') return Date.now() - r.creado > 2 * 36e5 ? '' : r.fase === 'sala' && !(r.listos || []).includes(me) ? 'entrar' : r.fase === 'jugando' && (r.listos || []).includes(me) ? 'vivo' : '';
  const e = estadoReto(r);
  if (e.fase === 'pendiente' && responde(r) === me) return 'aceptar';
  if (r.tipo === '3v3' && ['pendiente', 'juntando'].includes(e.fase)) return r.puesto?.[me] ? '' : 'pagar';
  if ((e.fase === 'pendiente' || e.fase === 'jugando') && !r.res?.[me]) return 'jugar';
  return '';
}
export const retosPorHacer = () => (S.yo && RETOS_ON() && retosAbiertos() ? misRetos().filter((r) => accionReto(r)).length : 0);

export function vRetos() {
  const me = S.yo.uid, reciente = (t) => Date.now() - t < 2 * 864e5;
  const l = misRetos().filter((r) => {
    if (r.fase === 'rechazado') return false;
    if (r.tipo === 'vivo') return r.fase !== 'fin' ? reciente(r.creado) : reciente(r.creado);
    const e = estadoReto(r); return e.fase === 'rechazado' ? false : ['terminado', 'vencido'].includes(e.fase) ? reciente(r.vence) : true;
  }).sort((a, b) => (!!accionReto(b) - !!accionReto(a)) || b.creado - a.creado).slice(0, 8);
  const fila = (r) => {
    const [ico, tipoN] = RETO_TXT[r.tipo], J = JUEGOS.find((x) => x.id === r.juego), Dn = DIFS.find((d) => d.id === r.dif)?.n || '';
    let tit, est = '', btn = '';
    if (r.tipo === 'vivo') {
      tit = `${ico} En vivo · sala de ${nom1(r.creador)}`;
      const dentro = (r.listos || []).includes(me);
      if (r.fase === 'fin') { const m = medallasEn(r, me), lug = Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p || a[1].ms - b[1].ms).findIndex(([u]) => u === me) + 1; est = m ? `🏆 ¡${m === MEDALLAS.vivo[0] ? 'Ganaste' : 'Empataste'}! +${m} 🎖️` : lug ? `Quedaste en el lugar ${lug}` : 'Terminó'; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
      else { est = r.fase === 'sala' ? `${(r.listos || []).length} de ${r.uids.length} en la sala` : '¡Están jugando!'; btn = `<button class="rt-b vivo" data-rvivo="${r.id}">${dentro ? 'Volver a la sala' : '⚡ Entrar'}</button>`; }
      return `<div class="rt-fila${accionReto(r) ? ' te-toca' : ''}"><div><b>${tit}</b><small>Trivia en vivo · ${esc(Dn)} · ${est}</small></div>${btn}</div>`;
    }
    const e = estadoReto(r), lado = e.A.includes(me) ? 'A' : 'B';
    tit = r.tipo === '1v1' ? `${ico} ${nom1(e.A[0])} vs ${nom1(e.B[0] || r.para)}` : `${ico} Equipo de ${nom1(e.A[0])} vs Equipo de ${nom1(r.para)}`;
    const yo1 = r.tipo === '1v1';
    if (e.fase === 'pendiente' && responde(r) === me) { est = r.propone !== r.creador ? `${nom1(r.propone)} propone ${PLAZO_CORTO[r.plazo]}` : `${nom1(r.creador)} te ${yo1 ? 'retó a un duelo' : 'retó a una guerra 3 vs 3'}`; btn = `<span class="rt-dos"><button class="rt-b" data-racept="${r.id}">Aceptar</button><button class="rt-b sec" data-rno="${r.id}">No</button></span>`; }
    else if (e.fase === 'pendiente') { est = `Esperando que ${nom1(responde(r))} acepte`; if (!r.res?.[me]) btn = `<button class="rt-b" data-rjugar="${r.id}">Jugar mi parte</button>`; }
    else if (e.fase === 'jugando' && !r.res?.[me]) { est = `👉 ¡Te toca! Quedan ${faltaH(r.vence)}`; btn = `<button class="rt-b" data-rjugar="${r.id}">Jugar</button>`; }
    else if (e.fase === 'jugando') { est = `✓ Ya jugaste · faltan ${e.faltan.length} por jugar`; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
    else if (e.fase === 'vencido') est = 'Nadie aceptó a tiempo';
    else if (e.fase === 'terminado') { const m = medallasEn(r, me); est = e.gana === lado ? `🏆 ¡${yo1 ? 'Ganaste' : 'Ganaron'}! +${m} 🎖️` : e.gana === 'empate' ? `🤝 Empate · +${m} 🎖️` : e.gana === 'nadie' ? 'Nadie jugó' : `${yo1 ? 'Perdiste' : 'Perdieron'} esta vez`; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
    return `<div class="rt-fila${accionReto(r) ? ' te-toca' : ''}"><div><b>${tit}</b><small>${r.plazo === 1 ? '⚡ Relámpago' : '⏳ Normal'} · ${esc(J?.n || '')} · ${esc(Dn)} · ${est}</small></div>${btn}</div>`;
  };
  return `<div class="rt-box"><div class="rt-head"><b>⚔️ Arena</b><small>🎖️ ${medallasDe(me)}</small></div>
    <div class="rt-nuevos"><button data-rnuevo="1v1"><span>⚔️</span>Duelo<br>1 vs 1</button><button data-rnuevo="3v3"><span>🛡️</span>Guerra<br>3 vs 3</button><button data-rnuevo="vivo"><span>🎯</span>En vivo<br>con amigos</button></div>
    ${l.map(fila).join('') || '<p class="rt-vacio">Reta a un amigo: el premio es el doble de tu entrada.</p>'}</div>`;
}

// Ventana para armar un reto nuevo
export function nuevoReto(tipo, pre, juego) {
  if (!retosAbiertos()) return ventanaRetos(); // Retos se abre en liga Cristal (Obed 2026-12-22)
  const me = S.yo.uid, amigos = amigosDe(me).map((uid) => S.users.find((u) => u.uid === uid)).filter(Boolean);
  const necesita = tipo === '3v3' ? 3 : 1, listos = amigos.filter(puedeRetos);
  if (pre && !puedeRetos(S.users.find((u) => u.uid === pre))) return toast(`Tu amigo todavía no llega a liga ${LIGA_RETOS.n}: ahí se abren los retos.`);
  if (amigos.length < necesita) return toast(tipo === '3v3' ? 'Para una guerra 3 vs 3 necesitas al menos 3 amigos.' : 'Primero agrega amigos en Comunidad para retarlos.');
  if (listos.length < necesita) return toast(`${necesita > 1 ? `Necesitas ${necesita} amigos` : 'Necesitas un amigo'} en liga ${LIGA_RETOS.n} o más: ahí se abren los retos.`);
  const tope60 = puedePerder(); if (tope60 < ENTRADA.facil) return toast(txtTope());
  if (pre && tipo !== '3v3' && hoyCon(pre) >= MAX_AMIGO) return toast(txtAmigo(pre));
  const st = { plazo: 24, A: new Set(pre ? [pre] : []), C: null, juego: tipo === 'vivo' ? 'trivia' : juego || null, dif: topeAbierta(difDeHoy() || 'medio') };
  const v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  const chip = (u, g) => !puedeRetos(u) ? `<span class="rt-am cerrada">${av(u)}<span>🔒 ${esc(u.nombre.split(' ')[0])}</span></span>` : `<button type="button" class="rt-am" data-g="${g}" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`;
  const exp = { '1v1': 'Los dos juegan el mismo juego con las mismas preguntas, cada quien cuando pueda dentro del plazo. Gana quien conteste mejor; si empatan, el más rápido.', '3v3': 'Tú y 2 amigos contra el equipo de un capitán rival. Todos juegan el mismo juego con las mismas preguntas y se suman los resultados de cada equipo. Empieza cuando los 6 hayan entrado y pagado su entrada. Si empatan, gana el equipo que sume menos tiempo.', vivo: 'Todos entran a la sala al mismo tiempo y les sale la misma pregunta. Gana quien junte más puntos; si empatan, el más rápido.' }[tipo];
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[tipo][0]} ${RETO_TXT[tipo][1]}</b><small>${exp}</small>
    <p class="rt-lab">${tipo === '3v3' ? '1. Elige a 2 amigos para tu equipo' : tipo === 'vivo' ? '1. ¿A quién invitas? (hasta 5)' : '1. ¿A quién retas?'}</p>
    <div class="rt-amigos">${amigos.map((u) => chip(u, 'A')).join('')}</div>${listos.length < amigos.length ? `<small class="rt-nota">🔒 = todavía no llega a liga ${LIGA_RETOS.n}.</small>` : ''}
    ${tipo === '3v3' ? `<p class="rt-lab">2. ¿Quién es el capitán rival?</p><div class="rt-amigos">${amigos.map((u) => chip(u, 'C')).join('')}</div><small class="rt-nota">El capitán rival elige a sus 2 compañeros cuando acepte.</small>` : ''}
    ${tipo !== 'vivo' ? `<p class="rt-lab">${tipo === '3v3' ? '3' : '2'}. Juego</p><div class="rt-opc">${JUEGOS.map((J) => `<button type="button" data-j="${J.id}">${ESTILO_J[J.id][0]} ${esc(J.n)}</button>`).join('')}</div>` : '<p class="rt-lab">2. Se juega Trivia</p>'}
    <p class="rt-lab">Dificultad</p><div class="rt-opc">${DIFS.map((d) => `<button type="button" data-d="${d.id}">${difAbierta(d.id) ? '' : '🔒 '}${esc(d.n)}<i>🎟️ ${ENTRADA[d.id]}</i></button>`).join('')}</div>
    <div class="rt-bote" id="rtbote"></div>
    ${tipo !== 'vivo' ? `<p class="rt-lab">Plazo para jugar</p><div class="rt-plazos">${[24, 1].map((h) => `<button type="button" class="rt-plazo" data-pl="${h}">${PLAZO_TXT[h]}</button>`).join('')}</div><small class="rt-nota">Quien acepte puede quedarse con este plazo o proponer el otro. Si no aceptan en 24 horas, el reto se quita solo y se te devuelve la entrada.</small>` : ''}
    <div class="err" id="rterr"></div>
    <button class="btn" id="rtok">${tipo === 'vivo' ? '⚡ Abrir la sala' : '⚔️ Enviar reto'}</button><button class="np-x">Cancelar</button></div>`;
  // Si viene de la tarjeta de un juego, ese juego ya va elegido: solo se muestra él (Obed 2026-12-22)
  if (juego && st.juego === juego) v.querySelectorAll('[data-j]').forEach((b) => { if (b.dataset.j !== juego) b.remove(); else b.classList.add('rt-solo'); });
  const pintar = () => {
    // Solo se pueden elegir dificultades con una entrada que todos alcancen a pagar
    const elegidos = [...st.A, ...(st.C ? [st.C] : [])], corto = [me, ...elegidos].sort((a, b) => (a === me ? S.yo.puntos || 0 : ptsDe(a)) - (b === me ? S.yo.puntos || 0 : ptsDe(b)))[0], max = corto === me ? S.yo.puntos || 0 : ptsDe(corto);
    if (ENTRADA[st.dif] > Math.min(max, tope60)) st.dif = null;
    v.querySelector('#rterr').textContent = '';
    const pts = ENTRADA[st.dif], n = 1 + st.A.size;
    v.querySelectorAll('[data-d]').forEach((b) => { b.disabled = ENTRADA[b.dataset.d] > Math.min(max, tope60) || !difAbierta(b.dataset.d); });
    v.querySelector('#rtbote').innerHTML = (pts ? `🎟️ Entrada: <b>${pts}</b> · 🏆 Premio: <b>${tipo === 'vivo' ? (n > 1 ? `hasta ${pts * n}` : 'todas las entradas') : pts * 2}${tipo === 'vivo' && n < 2 ? '' : ' puntos'}</b><small>${tipo === '3v3' ? 'La entrada y el premio son por persona. ' : tipo === 'vivo' ? 'El primer lugar se lleva las entradas de todos. ' : ''}Si pierdes, no se devuelve la entrada. Si no aceptan o hay empate total, sí.</small>` : 'Elige la dificultad para ver la entrada y el premio')
      + (max < 20 ? `<small>${corto === me ? 'Tú tienes' : `${nom1(corto)} tiene`} ${max} puntos${max < 5 ? ': no alcanza para entrar a un reto' : ''}.</small>` : '') + (tope60 < 20 ? `<small>Hoy puedes arriesgar hasta ${tope60} puntos más.</small>` : '');
    v.querySelectorAll('[data-g="A"]').forEach((b) => b.classList.toggle('on', st.A.has(b.dataset.u)));
    v.querySelectorAll('[data-g="C"]').forEach((b) => { b.classList.toggle('on', st.C === b.dataset.u); b.disabled = st.A.has(b.dataset.u); });
    v.querySelectorAll('[data-g="A"]').forEach((b) => { if (tipo === '3v3') b.disabled = st.C === b.dataset.u; });
    v.querySelectorAll('[data-j]').forEach((b) => b.classList.toggle('on', b.dataset.j === st.juego));
    v.querySelectorAll('[data-d]').forEach((b) => b.classList.toggle('on', b.dataset.d === st.dif));
    v.querySelectorAll('[data-pl]').forEach((b) => b.classList.toggle('on', +b.dataset.pl === st.plazo));
  };
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    const a = e.target.closest('[data-g]');
    if (a) {
      const u = a.dataset.u;
      if (tipo !== '3v3' && !st.A.has(u) && hoyCon(u) >= MAX_AMIGO) return toast(txtAmigo(u));
      if (a.dataset.g === 'C') st.C = st.C === u ? null : u;
      else if (tipo === '1v1') st.A = new Set([u]);
      else { const max = tipo === '3v3' ? 2 : 5; if (st.A.has(u)) st.A.delete(u); else if (st.A.size < max) st.A.add(u); else toast(tipo === '3v3' ? 'Tu equipo es de 3: tú y 2 amigos.' : 'Máximo 5 invitados.'); }
      return pintar();
    }
    const j = e.target.closest('[data-j]'); if (j) { st.juego = j.dataset.j; return pintar(); }
    const d = e.target.closest('[data-d]'); if (d) { st.dif = d.dataset.d; return pintar(); }
    const pl = e.target.closest('[data-pl]'); if (pl) { st.plazo = +pl.dataset.pl; return pintar(); }
    if (!e.target.closest('#rtok')) return;
    const err = v.querySelector('#rterr'), A = [...st.A];
    if (tipo === '1v1' && A.length !== 1) return (err.textContent = 'Elige a quién retas.');
    if (tipo === '3v3' && (A.length !== 2 || !st.C)) return (err.textContent = 'Elige a tus 2 compañeros y al capitán rival.');
    if (tipo === 'vivo' && !A.length) return (err.textContent = 'Invita al menos a un amigo.');
    if (!st.juego) return (err.textContent = 'Tienes que seleccionar un juego.');
    if (!st.dif) return (err.textContent = 'Elige la dificultad.');
    const pts = ENTRADA[st.dif]; if ((S.yo.puntos || 0) < pts) return (err.textContent = 'No te alcanzan los puntos para la entrada.');
    const ahora = Date.now(), semilla = Math.floor(Math.random() * 2 ** 31);
    const r = tipo === 'vivo'
      ? { tipo, juego: 'trivia', dif: st.dif, semilla, creador: me, uids: [me, ...A], listos: [me], fase: 'sala', idx: 0, rev: -1, resp: {}, creado: ahora }
      : { tipo, juego: st.juego, dif: st.dif, semilla, creador: me, para: tipo === '1v1' ? A[0] : st.C, equipos: { A: tipo === '1v1' ? [me] : [me, ...A], B: tipo === '1v1' ? [A[0]] : [st.C] }, uids: tipo === '1v1' ? [me, A[0]] : [me, ...A, st.C], estado: 'pendiente', plazo: st.plazo, propone: me, res: {}, creado: ahora, vence: ahora + ACEPTAR_MS };
    Object.assign(r, { pts, puesto: { [me]: pts }, cobrado: {} });
    try {
      const id = await D.crearReto(r); v.remove();
      if (tipo === 'vivo') return abrirVivo(id);
      toast(tipo === '1v1' ? `¡Reto enviado a ${nom1(A[0])}! Ya puedes jugar tu parte.` : '¡Guerra enviada! Empieza cuando entren los 6.');
      if (tipo === '3v3' && D.demo) simularEntrada(id);
    } catch (x) { console.error(x); err.textContent = 'No se pudo crear el reto. Revisa tu internet.'; }
  });
  document.body.append(v); pintar();
}

// Aceptar un reto: se acuerda el plazo entre los dos (Obed). Quien responde puede aceptar el plazo propuesto
// o proponer el otro; entonces le toca responder al que creó el reto. En 3 vs 3 el capitán rival elige a sus 2 compañeros.
export async function aceptarReto(r) {
  const me = S.yo.uid, otro = r.plazo === 1 ? 24 : 1, armar = r.tipo === '3v3' && (r.equipos?.B || []).length < 3;
  const libres = armar ? amigosDe(me).filter((u) => !r.uids.includes(u)).map((u) => S.users.find((x) => x.uid === u)).filter((u) => u && puedeRetos(u) && (u.puntos || 0) >= (r.pts || 0)) : [];
  { const no = noEntra(r); if (no) return toast(no); }
  if (r.tipo !== '3v3' && r.res && hoyCon(r.creador) > MAX_AMIGO) return toast(txtAmigo(r.creador));
  if (armar && libres.length < 2) return toast(`Necesitas 2 amigos más (en liga ${LIGA_RETOS.n} o más, que no estén en el otro equipo${r.pts ? ` y que tengan ${r.pts} puntos` : ''}) para aceptar.`);
  const sel = new Set(), v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[r.tipo][0]} ${r.propone === r.creador ? `${nom1(r.creador)} te retó` : `${nom1(r.propone)} propone otro plazo`}</b>
    <small>${esc(JUEGOS.find((x) => x.id === r.juego)?.n || '')} · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')}</small>
    ${r.pts ? `<div class="rt-bote">🎟️ Entrada: <b>${r.pts}</b> · 🏆 Premio: <b>${r.pts * 2} puntos</b><small>${r.puesto?.[me] ? 'Ya pagaste tu entrada. ' : ''}${r.tipo === '3v3' ? 'La entrada y el premio son por persona; empieza cuando los 6 hayan pagado. Si no se completa en 24 horas, se devuelve. ' : ''}Si pierdes o no juegas a tiempo, no se devuelve la entrada.</small></div>` : ''}
    <div class="rt-plazo on">${PLAZO_TXT[r.plazo]}</div>
    ${armar ? `<p class="rt-lab">Eres el capitán: elige a 2 amigos para tu equipo</p><div class="rt-amigos">${libres.map((u) => `<button type="button" class="rt-am" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`).join('')}</div>` : ''}
    <div class="err" id="rterr"></div>
    <button class="btn" id="rtok">${r.pts && !r.puesto?.[me] ? `Entrar al reto (${r.pts} puntos)` : '✓ Aceptar'}</button>
    ${r.propone === r.creador ? `<button class="btn sec" id="rtotro">Mejor propongo ${PLAZO_CORTO[otro]}</button>` : ''}
    <button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    const a = e.target.closest('[data-u]');
    if (a) { const u = a.dataset.u; sel.has(u) ? sel.delete(u) : sel.size < 2 && sel.add(u); v.querySelectorAll('[data-u]').forEach((b) => b.classList.toggle('on', sel.has(b.dataset.u))); return; }
    const ok = e.target.closest('#rtok'), cambia = e.target.closest('#rtotro'); if (!ok && !cambia) return;
    if (armar && sel.size !== 2) return (v.querySelector('#rterr').textContent = 'Elige a 2 compañeros.');
    const equipo = armar ? { 'equipos.B': [me, ...sel], uids: [...new Set([...r.uids, ...sel])] } : {}, ahora = Date.now();
    try {
      if (ok && r.tipo === '3v3') { const ya = await entrarGuerra(r, { estado: 'juntando', ...equipo }); toast(ya ? '¡Ya están los 6! La guerra empezó.' : '¡Aceptado! La guerra empieza cuando entren los 6.'); if (D.demo && !ya) simularEntrada(r.id); }
      else if (ok) { await ponerMisPuntos(r, { estado: 'jugando', vence: ahora + r.plazo * 36e5, ...equipo }); toast(`¡Aceptado! Tienen ${r.plazo === 1 ? '1 hora' : '24 horas'} para jugar.`); }
      else { await ponerMisPuntos(r, { plazo: otro, propone: me, vence: ahora + ACEPTAR_MS, ...equipo }); toast(`Propusiste ${PLAZO_CORTO[otro]}. Ahora ${nom1(r.creador)} debe aceptar.`); if (D.demo) setTimeout(() => r.tipo === '3v3' ? D.retoSet(r.id, { estado: 'juntando' }).then(() => simularEntrada(r.id)) : D.retoSet(r.id, { estado: 'jugando', vence: Date.now() + otro * 36e5 }).then(() => toast(`Vista previa: ${nom1(r.creador)} aceptó tu plazo`)), 2000); }
      v.remove();
    } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
  });
  document.body.append(v);
}

// En la guerra 3 vs 3 tus compañeros no te preguntaron: tú decides si entras y pagas
function confirmarPuntos(r) {
  { const no = noEntra(r); if (no) return toast(no); }
  const v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[r.tipo][0]} ${RETO_TXT[r.tipo][1]}</b>
    <div class="rt-bote">🎟️ Entrada: <b>${r.pts}</b> · 🏆 Premio: <b>${r.pts * 2} puntos</b><small>La guerra empieza cuando los 6 hayan pagado (ya van ${Object.keys(r.puesto || {}).length}). Si no se completa, se te devuelve. Si tu equipo pierde, no.</small></div>
    <button class="btn" id="rtok">Entrar al reto (${r.pts} puntos)</button><button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    const b = e.target.closest('#rtok'); if (!b || b.disabled) return; b.disabled = true;
    try { const ya = await entrarGuerra((S.retos || []).find((x) => x.id === r.id) || r); v.remove(); if (ya) return jugarReto((S.retos || []).find((x) => x.id === r.id) || r); toast('¡Entraste! La guerra empieza cuando estén los 6.'); if (D.demo) simularEntrada(r.id); }
    catch (x) { console.error(x); b.disabled = false; toast('No se pudo guardar. Revisa tu internet.'); }
  });
  document.body.append(v);
}
export function jugarReto(r) {
  if (r.res?.[S.yo.uid]) return toast('Ya jugaste este reto.');
  if (r.pts && !r.puesto?.[S.yo.uid]) return confirmarPuntos(r);
  if (r.tipo === '3v3' && estadoReto(r).fase !== 'jugando') return toast(`La guerra empieza cuando entren los 6. Faltan ${faltanEntrar(r)}.`);
  const J = JUEGOS.find((x) => x.id === r.juego), contra = r.tipo === '1v1' ? nom1(r.equipos.A[0] === S.yo.uid ? r.para : r.equipos.A[0]) : '';
  abrirJuego(J.id, (p, txt, d, ms) => guardarResultado(r.id, { p, ms: ms || 0, fecha: Date.now() }).then(() => { revisarResultados(); if (D.demo) simularReto(r.id); }).catch((x) => { toast('No se pudo guardar tu resultado. Se manda solo cuando vuelva tu internet, antes de que acabe el plazo.'); throw x; }), {
    alFinal: (fin, { cerrar }) => pantallaFinal(r.id, fin, cerrar),
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: r.dif, full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id), sinEstrellas: true, semilla: r.semilla,
    aviso: `${RETO_TXT[r.tipo][0]} <b>${r.tipo === '1v1' ? `Duelo contra ${contra}` : 'Guerra 3 vs 3'}</b>: todos juegan las mismas preguntas. Gana quien saque más puntos${r.tipo === '1v1' ? ' (si empatan, el más rápido)' : ' sumando a todo el equipo (si empatan, el equipo que sume menos tiempo)'}. ${r.pts ? `Premio: <b>${r.pts * 2} puntos</b> para tu liga. ` : ''}Lo que saques aquí solo decide quién gana. Si sales a la mitad, cuenta con 0.`,
  });
  fondoArena([...document.querySelectorAll('.sheet.full')].at(-1));
}

// Vista previa: los demás jugadores de la guerra entran y pagan solos
function simularEntrada(id) {
  setTimeout(async () => {
    let r = (S.retos || []).find((x) => x.id === id); if (!r || !['pendiente', 'juntando'].includes(r.estado) || (r.estado === 'pendiente' && responde(r) === S.yo.uid)) return;
    if (r.equipos.B.length < 3) { const l = S.users.map((u) => u.uid).filter((u) => !r.uids.includes(u)).slice(0, 2); await D.retoSet(id, { estado: 'juntando', 'equipos.B': [r.para, ...l], uids: [...r.uids, ...l] }); r = (S.retos || []).find((x) => x.id === id); }
    for (const u of [...r.equipos.A, ...r.equipos.B]) if (u !== S.yo.uid && !r.puesto?.[u]) await D.ponerReto(id, r.pts, {}, u);
    D.retoSet(id, r.puesto?.[S.yo.uid] ? { estado: 'jugando', vence: Date.now() + (r.plazo || 24) * 36e5 } : { estado: 'juntando' });
  }, 5000);
}
// Vista previa: los demás "juegan solos" para que se vea cómo termina un reto
export function simularReto(id) {
  setTimeout(async () => {
    const r = (S.retos || []).find((x) => x.id === id); if (!r || r.tipo === 'vivo') return;
    const patch = {};
    if (r.estado === 'pendiente') { if (responde(r) === S.yo.uid) return; patch.estado = 'jugando'; patch.vence = Date.now() + (r.plazo || 24) * 36e5; }
    const todos = [...r.equipos.A, ...(patch['equipos.B'] || r.equipos.B)], J = JUEGOS.find((x) => x.id === r.juego);
    todos.filter((u) => u !== S.yo.uid && !r.res?.[u]).forEach((u) => { patch[`res.${u}`] = { p: Math.floor(Math.random() * (tope(J, r.dif) + 1)), ms: 40000 + Math.floor(Math.random() * 60000), fecha: Date.now() }; });
    if (r.pts) for (const u of todos) if (!r.puesto?.[u]) await D.ponerReto(id, r.pts, {}, u);
    D.retoSet(id, patch); if (!r.pts) toast('Vista previa: los demás ya jugaron para que veas el resultado');
  }, 5000);
}


document.head.insertAdjacentHTML('beforeend', `<style>
.rt-pop [data-d]{padding-left:2px!important;padding-right:2px!important;text-align:center!important}.rt-pop [data-d] i{display:block;font-style:normal;font-size:12px;font-weight:900;margin-top:2px}.rt-pop [data-d]:disabled{animation:none!important;box-shadow:none!important}
.rt-pop .rt-bote{background:linear-gradient(135deg,#854d0e,#422006);border:2px solid #facc15;border-radius:16px;padding:11px 13px;color:#fff;font-weight:800;font-size:15px;text-align:center}
.rt-pop .rt-bote b{display:inline;white-space:nowrap;color:#fde047;font-size:inherit}.rt-pop .rt-bote small{display:block;margin-top:3px;color:#fde9c8;font-size:12.5px;font-weight:700}
</style>`);
