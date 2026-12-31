import { DIFS, tope, porAciertos, estadoCom, guardarMem, K_COM, MAX_COMODINES, ponerRegalo, llegoRegalo, EST_REG } from '../juegos/comun.js';
import { topeAbierta, equipoAbierto, ventanaEquipo, ventanaSinAmigos } from './desbloqueo.js';
import { hoy, JUEGOS, abrirJuego } from '../juegos.js';
import { $, esc, toast, av } from './utiles.js';
import { D, S } from './estado.js';
import { mas, esDoble } from './dias-dobles.js';
import { difDeHoy, difConfirmada, elegirNivel, ESTILO_J, pintarMJ, claveDia, vueltaHoy } from './minijuegos.js';
import { amigosDe } from './comunidad.js';
import { quedan, confirmarAd, verAnuncio } from './anuncios.js';
import { EQUIPO_ON, nom1 } from './retos.js';
import { dibujo } from '../arte.js';
import { prohibido } from '../filtro.js';
import { advertenciaRoja } from './perfil.js';
// ---------- Minijuegos en equipo (cooperativo, Obed 2026-12-17) ----------
// Dos amigos juegan el MISMO minijuego, con las mismas preguntas y al mismo tiempo, cada quien en su celular.
// En cada ronda cuenta lo mejor de los dos: si uno acierta, es buena para el equipo; solo es mala si fallan los dos.
// Se guarda en la colección retos (tipo 'equipo'): rondas.{uid}.{k} = [puntos, de], fin.{uid} = {ms, salio}, final = resultado del equipo.
export { EQUIPO_ON };
export const BONO_EQUIPO = 2, META_EQUIPO = 0.8, PERFECTO_EXTREMO = 4;
const RONDAS_EQ = { trivia: 5, versiculo: 5, libros: 5, memorama: 5, quien: 5 };
const ORDEN_DIF = ['facil', 'medio', 'dificil', 'experto'];
const mayor = (a, b) => (ORDEN_DIF.indexOf(a) >= ORDEN_DIF.indexOf(b) ? a : b);
const difN = (id) => DIFS.find((d) => d.id === id)?.n || '';
const juegoDe = (id) => JUEGOS.find((x) => x.id === id);
const otroDe = (r) => r.uids.find((u) => u !== S.yo.uid);
const nomDe = (uid) => esc((S.users.find((u) => u.uid === uid)?.nombre || 'Alguien').split(' ')[0]);
const mmss = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const RECIENTE = 3 * 36e5; // una invitación dura 3 horas
const ANIMO = ['👏', '💪', '🔥', '🙏', '😄', '🎉']; // emojis de ánimo (fijos, para que no se cuele nada feo)
const ESPERA_MAX = 3 * 6e4; // si el compañero no avanza en 3 min, ya se puede salir
export const equipos = () => (S.retos || []).filter((r) => r.tipo === 'equipo');
const misEquipos = () => equipos().filter((r) => r.uids?.includes(S.yo.uid));

// Estrella regalada (Obed 2026-12-23): al usar una estrella propia, el compañero recibe una para esa partida, y la usa en la pregunta que quiera.
// regalos.{uid} = cuántas regaló; regUsadas.{uid} = cuántas regaladas ya usó.
const JUEGOS_REGALO = ['trivia', 'memorama', 'libros', 'versiculo', 'quien']; // cada minijuego se agrega aquí cuando ya se probó
const MAX_REGALO = 2, hayRegalo = (r) => JUEGOS_REGALO.includes(r.juego) && (r.dif === 'medio' || r.dif === 'dificil');
const regalos = (r, uid) => Math.min(MAX_REGALO, r.regalos?.[uid] || 0);
const regaladasDe = (r, uid) => Math.max(0, regalos(r, r.uids.find((u) => u !== uid)) - (r.regUsadas?.[uid] || 0));
// Resultado del equipo: en cada ronda, lo mejor de los dos
export function cuentaEquipo(r) {
  const [a, b] = r.uids, ra = r.rondas?.[a] || {}, rb = r.rondas?.[b] || {}, n = RONDAS_EQ[r.juego] || 5;
  let num = 0, den = 0, todos = true; const salvo = { [a]: 0, [b]: 0 }, rondas = [];
  const dens = [...Object.values(ra), ...Object.values(rb)].map((x) => x[1]), denProm = dens.length ? dens.reduce((s, x) => s + x, 0) / dens.length : 1;
  for (let k = 0; k < n; k++) {
    const x = ra[k]?.[0] ?? 0, y = rb[k]?.[0] ?? 0, d = ra[k]?.[1] ?? rb[k]?.[1] ?? denProm;
    num += Math.max(x, y); den += d;
    if (!ra[k] || !rb[k] || x < d - 1e-9 || y < d - 1e-9) todos = false; // perfecta = ninguno de los dos falló (Obed)
    if (y > x) salvo[b]++; else if (x > y) salvo[a]++; // salvo[u]: veces que u cubrió al otro
    rondas.push({ [a]: ra[k] ? x / d : null, [b]: rb[k] ? y / d : null, eq: Math.max(x, y) / d });
  }
  return { r: den ? Math.min(1, num / den) : 0, salvo, rondas, todos };
}
// Puntos que recibe CADA uno
// Bonos (Obed 2026-12-17): 80% o más entre los dos (aunque uno tapó al otro) → +2.
// Partida perfecta = NINGUNO de los dos falló → +2 y una 🌟 a cada uno; en Extremo (sin estrellas) el bono es +4.
export function premioEquipo(J, dif, r, todos) {
  const perfecto = !!todos && r >= 1 - 1e-9, base = porAciertos(J, dif, r), bono = perfecto && dif === 'experto' ? PERFECTO_EXTREMO : r >= META_EQUIPO - 1e-9 ? BONO_EQUIPO : 0;
  const extra = 0, estrella = perfecto && dif !== 'experto';
  return { base, bono, extra, estrella, perfecto, total: base + bono + extra };
}
// Mejor pareja de cada minijuego y dificultad: más aciertos y, si empatan, la más rápida
export function recordDe(juego, dif, sin) {
  if (!D.demo) { const x = S.records?.[`${juego}_${dif}`]; return x && x.id !== sin ? { uids: x.uids, final: { r: x.r, ms: x.ms } } : null; }
  return equipos().filter((r) => r.final && r.juego === juego && r.dif === dif && r.id !== sin).sort((x, y) => y.final.r - x.final.r || x.final.ms - y.final.ms)[0] || null;
}
export function vRecord(juego, dif) {
  if (!EQUIPO_ON()) return '';
  const r = recordDe(juego, dif);
  return r ? `<small class="eq-rec">🏆 ${nomDe(r.uids[0])} y ${nomDe(r.uids[1])} · ${Math.round(r.final.r * 100)}% · ${mmss(r.final.ms)}</small>` : '<small class="eq-rec">🏆 Récord en equipo: ¡sé el primero!</small>';
}
// Días seguidos que esta pareja ha jugado junta (racha de equipo)
export function rachaEquipo(a, b) {
  const dias = new Set(equipos().filter((r) => r.final && r.uids.includes(a) && r.uids.includes(b)).map((r) => r.final.dia));
  let d = hoy(); if (!dias.has(d)) d--;
  let n = 0; while (dias.has(d)) { n++; d--; }
  return n;
}
export const perfectosDe = (uid) => equipos().filter((r) => r.final?.todos && r.uids.includes(uid)).length;

// ---------- Caja en Minijuegos ----------
// Cuántas cosas de equipo esperan algo de mí (para el contador del botón)
export function equipoPorHacer() {
  const me = S.yo.uid, ahora = Date.now();
  return misEquipos().filter((r) => (r.fase === 'sala' && ahora - r.creado < RECIENTE && (r.creador === me ? (r.listos || []).length === 2 : !(r.listos || []).includes(me))) || (r.fase === 'jugando' && !r.fin?.[me]) || (r.fase === 'fin' && r.fin?.[me] && !localStorage.getItem('eqVisto_' + r.id))).length;
}
export function vEquipo() {
  const me = S.yo.uid, ahora = Date.now();
  const abiertas = misEquipos().filter((r) => (r.fase === 'sala' && ahora - r.creado < RECIENTE) || (r.fase === 'jugando' && !r.fin?.[me]) || (r.fase !== 'rechazado' && r.fin?.[me] && !localStorage.getItem('eqVisto_' + r.id)));
  const fila = (r) => {
    const o = otroDe(r), J = juegoDe(r.juego), info = `${ESTILO_J[r.juego][0]} ${esc(J.n)} · ${esc(difN(r.dif))}`;
    if (r.fase === 'sala' && r.creador !== me && !(r.listos || []).includes(me)) return `<div class="rt-fila te-toca"><div><b>🤝 ${nomDe(o)} te invitó a jugar en equipo</b><small>${info}</small></div><span class="rt-dos"><button class="rt-b" data-eqok="${r.id}">Aceptar</button><button class="rt-b sec" data-eqno="${r.id}">No</button></span></div>`;
    const est = r.fase === 'sala' ? ((r.listos || []).length < 2 ? `Esperando a que ${nomDe(o)} acepte` : '¡Los dos están listos!') : r.fase === 'jugando' && !r.fin?.[me] ? '¡Están jugando!' : 'Ver resultado';
    return `<div class="rt-fila${r.fase !== 'sala' || (r.listos || []).length === 2 ? ' te-toca' : ''}"><div><b>🤝 Con ${nomDe(o)}</b><small>${info} · ${est}</small></div><button class="rt-b" data-eqabrir="${r.id}">Abrir</button></div>`;
  };
  const rachas = amigosDe(me).map((u) => [u, rachaEquipo(me, u)]).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]).slice(0, 3);
  const perf = perfectosDe(me);
  return `<div class="rt-box eq-box"><div class="rt-head"><b>🤝 Jugar en equipo</b><small>${perf ? `🤝 ${perf} perfect${perf > 1 ? 'os' : 'o'}` : ''}</small></div>
    <p class="eq-exp">Invita a un amigo: los dos juegan las mismas preguntas al mismo tiempo y <b>si uno acierta, cuenta para los dos</b>.</p>
    ${abiertas.sort((x, y) => y.creado - x.creado).slice(0, 6).map(fila).join('')}
    ${rachas.length ? `<div class="eq-rachas">${rachas.map(([u, n]) => `<span>🔥 ${n} ${n === 1 ? 'día' : 'días'} con ${nomDe(u)}</span>`).join('')}</div>` : ''}
    <button class="eq-btn" data-eqnuevo="1">🤝 Invitar a un amigo</button></div>`;
}
export function clicEquipo(d) {
  if (d.eqnuevo) return invitar();
  const r = equipos().find((x) => x.id === (d.eqok || d.eqno || d.eqabrir)); if (!r) return;
  if (d.eqok) return aceptar(r);
  if (d.eqno) return D.retoSet(r.id, { fase: 'rechazado' }).then(() => toast('Invitación rechazada'));
  if (d.eqabrir) return abrirSala(r.id);
}

// ¿Puede jugar este juego hoy? Si ya lo jugó, solo repitiéndolo con un anuncio (Obed)
const estadoJuego = (id) => { const h = S.juegos[id]; if (!h) return 'libre'; return !h.rep && quedan('repetir') ? 'anuncio' : 'no'; };
async function pasarAnuncio(J) {
  if (!(await confirmarAd('🎬 Repetir en equipo', `Ya jugaste <b>${esc(J.n)}</b> hoy. Puedes jugarlo otra vez <b>en equipo</b> viendo un anuncio: cuenta tu <b>mejor resultado</b> de hoy (no se suman). Te ${quedan('repetir') === 1 ? 'queda 1' : `quedan ${quedan('repetir')}`} hoy.`, 'Ver anuncio'))) return false;
  return verAnuncio(`jugar ${J.n} en equipo`, '🤝 Jugar en equipo');
}

// ---------- Invitar ----------
export function invitar(pre, juego) {
  if (!difConfirmada()) return elegirNivel(() => invitar(pre, juego)); // primero su dificultad del día
  const me = S.yo.uid, amigos = amigosDe(me).map((uid) => S.users.find((u) => u.uid === uid)).filter(Boolean);
  if (!amigos.length) return ventanaSinAmigos(); // "Añade a un amigo para jugar con él" (Obed 2026-12-22)
  if (juego && !equipoAbierto(juego)) return ventanaEquipo(juegoDe(juego));
  const st = { u: pre || null, juego: juego && estadoJuego(juego) !== 'no' ? juego : null }; // sin juego elegido de entrada (Obed 2026-12-22)
  const v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  const etiqueta = { libre: '', anuncio: '<i class="eq-ad">🎬 con anuncio</i>', no: '<i>✓ ya jugado</i>' };
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>🤝 Jugar en equipo</b><small>Los dos juegan al mismo tiempo las mismas preguntas. Si uno acierta, cuenta buena para el equipo.</small>
    <p class="rt-lab">1. ¿Con quién?</p><div class="rt-amigos">${amigos.map((u) => `<button type="button" class="rt-am" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`).join('')}</div>
    <p class="rt-lab">2. ¿Qué minijuego?</p><div class="rt-opc eq-juegos">${JUEGOS.map((J) => `<button type="button" data-j="${J.id}"${estadoJuego(J.id) === 'no' ? ' disabled' : ''}${equipoAbierto(J.id) ? '' : ' class="bloq"'}>${ESTILO_J[J.id][0]} ${esc(J.n)} ${equipoAbierto(J.id) ? etiqueta[estadoJuego(J.id)] : '<i>🔒 juégalo solo 1 vez</i>'}</button>`).join('')}</div>
    <small class="rt-nota">Cuenta como tu juego del día. Si ya lo jugaste, puedes repetirlo en equipo viendo un anuncio.</small>
    <p class="rt-lab">Dificultad</p><small class="rt-nota">Tu dificultad de hoy es <b>${esc(difN(difDeHoy()))}</b>. Se juega en la <b>más alta de los dos</b>.</small>
    <div class="err" id="eqerr"></div>
    <button class="btn" id="eqok">🤝 Enviar invitación</button><button class="np-x">Cancelar</button></div>`;
  // Si viene de la tarjeta de un juego, ese juego ya va elegido: solo se muestra él (Obed 2026-12-22)
  if (juego && st.juego === juego) v.querySelectorAll('[data-j]').forEach((b) => { if (b.dataset.j !== juego) b.remove(); else b.classList.add('rt-solo'); });
  const pintar = () => {
    v.querySelectorAll('[data-u]').forEach((b) => b.classList.toggle('on', b.dataset.u === st.u));
    v.querySelectorAll('[data-j]').forEach((b) => b.classList.toggle('on', b.dataset.j === st.juego));
  };
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    const a = e.target.closest('[data-u]'); if (a) { st.u = a.dataset.u; return pintar(); }
    const j = e.target.closest('[data-j]'); if (j) { st.juego = j.dataset.j; return pintar(); }
    if (!e.target.closest('#eqok')) return;
    const err = v.querySelector('#eqerr'), J = juegoDe(st.juego);
    if (!st.u) return (err.textContent = 'Elige a un amigo.');
    if (!J) return (err.textContent = 'Tienes que seleccionar un juego.');
    if (estadoJuego(J.id) === 'no') return (err.textContent = 'Ya jugaste ese juego hoy. Elige otro.');
    if (!equipoAbierto(J.id)) return (err.textContent = `🔒 Primero juega ${J.n} una vez solo.`);
    const conAd = estadoJuego(J.id) === 'anuncio';
    if (conAd && !(await pasarAnuncio(J))) return;
    const r = { tipo: 'equipo', juego: J.id, dif: difDeHoy(), semilla: Math.floor(Math.random() * 2 ** 31), creador: me, para: st.u, uids: [me, st.u], listos: [me], modo: { [me]: conAd ? 'repetir' : '' }, fase: 'sala', creado: Date.now() };
    try {
      const id = await D.crearReto(r); v.remove(); toast(`¡Invitación enviada a ${nomDe(st.u)}!`); abrirSala(id);
      if (D.demo) setTimeout(() => { D.retoSet(id, { listos: [me, st.u] }); toast(`Vista previa: ${nomDe(st.u)} aceptó`); }, 1800);
    } catch (x) { console.error(x); err.textContent = 'No se pudo enviar. Revisa tu internet.'; }
  });
  document.body.append(v); pintar();
}

// ---------- Aceptar ----------
export async function aceptar(r) {
  const me = S.yo.uid, J = juegoDe(r.juego), ej = estadoJuego(J.id);
  if (!equipoAbierto(J.id)) return ventanaEquipo(J); // primero jugarlo solo una vez (Obed 2026-12-22)
  if (ej === 'no') return toast(`Ya jugaste ${J.n} hoy y ya no tienes repeticiones con anuncio.`);
  const fija = difConfirmada(), dif = fija ? mayor(r.dif, difDeHoy()) : r.dif, miDia = topeAbierta(dif); // su día nunca queda en una dificultad que no ha desbloqueado
  const v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>🤝 ${nomDe(r.creador)} te invitó a jugar en equipo</b>
    <small>${ESTILO_J[J.id][0]} <b>${esc(J.n)}</b> · se juega en <b>${esc(difN(dif))}</b> (la más alta de los dos)</small>
    ${fija ? '' : `<small class="rt-nota">Todavía no eliges tu dificultad de hoy: al aceptar, tu día queda en <b>${esc(difN(miDia))}</b>.</small>`}
    ${ej === 'anuncio' ? `<small class="rt-nota">🎬 Ya jugaste ${esc(J.n)} hoy: para jugarlo en equipo ves un anuncio y cuenta tu mejor resultado.</small>` : '<small class="rt-nota">Cuenta como tu juego del día.</small>'}
    <button class="btn" id="eqsi">${ej === 'anuncio' ? '🎬 Ver anuncio y aceptar' : '✓ Aceptar'}</button><button class="np-x">Ahora no</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    if (!e.target.closest('#eqsi')) return;
    if (ej === 'anuncio') { v.remove(); if (!(await pasarAnuncio(J))) return; } else v.remove();
    if (!fija) { localStorage.setItem('dif_' + claveDia(), miDia); localStorage.setItem('difOk_' + claveDia(), '1'); }
    try {
      await D.retoSet(r.id, { listos: [...new Set([...(r.listos || []), me])], dif, [`modo.${me}`]: ej === 'anuncio' ? 'repetir' : '' });
      abrirSala(r.id); pintarMJ();
      if (D.demo) setTimeout(() => { D.retoSet(r.id, { fase: 'jugando', empezo: Date.now() }); toast(`Vista previa: ${nomDe(r.creador)} empezó la partida`); }, 2000);
    } catch (x) { console.error(x); toast('No se pudo aceptar. Revisa tu internet.'); }
  });
  document.body.append(v);
}

// ---------- Sala, partida y resultado ----------
let loc = { id: '', abierto: false, estudio: '', tira: false }, timer = 0;
export function abrirSala(id) {
  $('#eq')?.remove();
  const s = document.createElement('div'); s.className = `sheet full arcade eq${esDoble() ? ' dd-todo' : ''}`; s.id = 'eq'; s.dataset.id = id;
  s.innerHTML = '<div role="dialog" aria-modal="true"><div class="ar-top"><button class="mj-back" id="eqcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Minijuegos</b> › En equipo</span></div><div class="eq-caja"></div></div>';
  if (loc.id !== id) loc = { id, abierto: false, estudio: '', tira: false };
  s.addEventListener('click', async (e) => {
    if (e.target.closest('#eqcerrar')) { clearInterval(timer); s.remove(); $('#eq-aviso')?.remove(); return pintarMJ(); }
    const r = equipos().find((x) => x.id === id); if (!r) return;
    if (e.target.closest('#eqempezar')) { if ((r.listos || []).length < 2) return toast('Espera a que tu amigo acepte.'); return D.retoSet(id, { fase: 'jugando', empezo: Date.now() }); }
    if (e.target.closest('#eqcancelar')) { await D.retoSet(id, { fase: 'rechazado' }); clearInterval(timer); s.remove(); return pintarMJ(); }
    if (e.target.closest('#eqjugar')) return jugar(r);
    const an = e.target.closest('[data-animo]'); if (an) return mandarAnimo(r, an.dataset.animo);
    if (e.target.closest('#eqenviar')) return mandarChat(r);
    if (e.target.closest('#eqchatbtn')) return abrirChat(r);
    if (e.target.closest('#eqchatx') || e.target.id === 'eqchatpop') { $('#eqchatpop')?.remove(); loc.leido = Date.now(); return pintarChat(r); }
    const ce = e.target.closest('[data-chatemo]'); if (ce) return mandarChat(r, ce.dataset.chatemo);
    if (e.target.closest('#eqsalir')) { clearInterval(timer); s.remove(); quitarTira(); return pintarMJ(); }
  });
  document.body.append(s);
  s.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'eqmsg') { const r = equipos().find((x) => x.id === id); if (r) mandarChat(r); } });
  clearInterval(timer); timer = setInterval(() => { if (!$('#eq')) { clearInterval(timer); return quitarTira(); } pintarSala(true); }, 400);
  pintarSala();
}
function puntitos(r, uid) {
  const c = cuentaEquipo(r);
  return `<span class="eq-dots">${c.rondas.map((x) => { const v = x[uid]; return `<i class="${v == null ? '' : v >= 1 - 1e-9 ? 'eb' : v > 0 ? 'em' : 'ex'}"></i>`; }).join('')}</span>`;
}
function pintarSala(tic) {
  const s = $('#eq'); if (!s) return;
  const r = equipos().find((x) => x.id === s.dataset.id); if (!r) return;
  const caja = s.querySelector('.eq-caja'), me = S.yo.uid, o = otroDe(r), J = juegoDe(r.juego), listos = r.listos || [];
  pintarTira(r); verAnimo(r);
  s.classList.toggle('eq-bloq', r.fase === 'jugando' && !!r.fin?.[me] && !r.fin?.[o]);
  const jug = (u, txt) => `<div class="vv-jug${listos.includes(u) ? ' dentro' : ''}${u === me ? ' yo' : ''}">${av(S.users.find((x) => x.uid === u) || { nombre: '?' })}<b>${nom1(u)}</b><i>${txt}</i></div>`;
  const cab = `<div class="eq-juego">${dibujo(J.id)}<div><b>${ESTILO_J[J.id][0]} ${esc(J.n)}</b><small>En equipo · ${esc(difN(r.dif))}</small></div></div>`;
  if (r.fase === 'rechazado') { if (caja.dataset.k !== 'no') { caja.dataset.k = 'no'; caja.innerHTML = `${cab}<p class="rt-res">La invitación se canceló.</p><button class="btn" id="eqcerrar">Volver</button>`; } return; }
  if (r.fase === 'sala') {
    const k = `sala${listos.join()}`; if (tic && caja.dataset.k === k) return; caja.dataset.k = k;
    const rec = recordDe(r.juego, r.dif), p = premioEquipo(J, r.dif, 1, true);
    caja.innerHTML = `${cab}<div class="vv-jugs">${r.uids.map((u) => jug(u, listos.includes(u) ? '✓ listo' : '… esperando')).join('')}</div>
      <ul class="jreglas"><li>Los dos juegan <b>las mismas preguntas al mismo tiempo</b>, cada quien en su celular.</li>
      <li>Si <b>uno de los dos acierta</b>, cuenta buena para el equipo. Solo es mala si fallan los dos.</li>
      <li>Los dos reciben <b>los puntos del equipo</b> (hasta ${mas(tope(J, r.dif))}). Cuenta como su juego del día.</li>
      <li>Si entre los dos tienen bien el <b>80% o más</b> (aunque uno haya tapado al otro): <b>${mas(BONO_EQUIPO)} de bono</b> para cada uno.</li>
      <li>¡Partida perfecta! Si <b>ninguno de los dos falla</b>: ${r.dif === 'experto' ? `el bono sube a <b>${mas(PERFECTO_EXTREMO)}</b> (Extremo)` : 'además del bono, <b>+1 🌟 estrella</b> para cada uno'} y la medalla <b>🤝 Equipo perfecto</b>. Máximo: <b>${mas(p.total)}</b>.</li>
      ${r.juego === 'memorama' && hayRegalo(r) ? `<li>👀 <b>Ver las cartas</b>: las ves todas 3 s con el reloj detenido, una vez por bloque. ${r.dif === 'medio' ? 'La primera de la partida es gratis; después, ese bloque' : 'Ese bloque'} <b>vale la mitad</b>, salvo que uses una <b>🌟 estrella</b>.</li>` : ''}
      ${hayRegalo(r) ? `<li>${EST_REG} Si usas una <b>estrella</b>, a tu compañero se le <b>regala otra</b> para que la use en ${{ memorama: 'el bloque', libros: 'el grupo', versiculo: 'el versículo', quien: 'el personaje' }[r.juego] || 'la pregunta'} que quiera. Solo sirve en esta partida (cada uno puede regalar hasta ${MAX_REGALO}).</li>` : ''}
      <li>Se juega en la dificultad <b>más alta de los dos</b>.</li></ul>
      ${rec ? `<p class="eq-meta">🏆 Récord a vencer: <b>${nomDe(rec.uids[0])} y ${nomDe(rec.uids[1])}</b> · ${Math.round(rec.final.r * 100)}% en ${mmss(rec.final.ms)}</p>` : '<p class="eq-meta">🏆 Todavía no hay récord en equipo aquí. ¡Pueden ser los primeros!</p>'}
      ${r.creador === me ? `<button class="btn" id="eqempezar"${listos.length < 2 ? ' disabled' : ''}>${listos.length < 2 ? `Esperando a ${nomDe(o)}…` : '▶ Empezar los dos'}</button><button class="btn sec" id="eqcancelar">Cancelar invitación</button>` : `<p class="vv-espera">Esperando a que ${nomDe(r.creador)} empiece…</p>`}`;
    return;
  }
  // Jugando: al empezar, a los dos se les abre el juego solo
  if (r.fase === 'jugando' && !r.fin?.[me]) {
    if (!loc.abierto) return jugar(r);
    const k = 'jug'; if (caja.dataset.k === k) return; caja.dataset.k = k;
    caja.innerHTML = `${cab}<p class="rt-res">¡Están jugando!</p><button class="btn" id="eqjugar">▶ Volver al juego</button>`;
    return;
  }
  // Ya terminé: espero a mi compañero
  if (!r.fin?.[o]) {
    // Nadie sale hasta que terminen los dos (Obed). Solo si el compañero deja de avanzar 3 min, aparece "Salir".
    const prog = JSON.stringify(r.rondas?.[o] || {}); if (loc.prog !== prog) { loc.prog = prog; loc.progT = Date.now(); }
    const atorado = Date.now() - (loc.progT || Date.now()) > ESPERA_MAX;
    const k = `esp${prog}${atorado}${Object.keys(r.chat || {}).length}`; if (caja.dataset.k === k) return; caja.dataset.k = k;
    const escrito = $('#eqmsg')?.value || '', foco = document.activeElement?.id === 'eqmsg';
    caja.innerHTML = `${cab}
      <section class="eq-c1 eq-hero"><h2>✓ ¡Terminaste!</h2><p class="eq-esp">Esperando a que ${nomDe(o)} termine <span class="eq-pts3"><i></i><i></i><i></i></span></p></section>
      <section class="eq-c1 eq-rondas"><p class="eq-st">📊 Cómo van</p><div class="eq-filas"><div><b>Tú</b>${puntitos(r, me)}</div><div><b>${nomDe(o)}</b>${puntitos(r, o)}</div></div></section>
      <section class="eq-c1 eq-logros eq-ani"><p class="eq-st">💪 Échale ánimo a ${nomDe(o)}</p><div class="eq-animo">${ANIMO.map((x) => `<button data-animo="${x}">${x}</button>`).join('')}</div>
      <small>${nomDe(o)} ve tus emojis mientras juega.</small></section>
      <section class="eq-c1 eq-msgc"><p class="eq-st">💬 Mándale un mensaje a ${nomDe(o)}</p><div class="eq-msgs" id="eqmsgsE">${Object.values(r.chat || {}).sort((a, b) => a.t - b.t).slice(-3).map((m) => m.u === me
        ? `<div class="eq-prev"><small>Así le salió a ${nomDe(o)} 👀</small><div class="eq-prevbar"><div class="eq-tmsg">💬 <b>${nomDe(me)}:</b> ${esc(m.x)}</div><div class="eq-prevrow">🤝 Tú ●●●●● · ${nomDe(o)} ●●●●●</div></div></div>`
        : `<div class="eq-msg"><b>${nom1(m.u)}</b><span>${esc(m.x)}</span></div>`).join('')}</div>
      <div class="eq-escribe"><input id="eqmsg" maxlength="120" placeholder="Escribe algo para animarlo…" autocomplete="off"><button class="rt-b" id="eqenviar">Enviar</button></div>
      <small class="rt-nota">Le sale abajo, en su barrita, sin taparle el juego. Si es largo, solo ve lo de arriba (con …); al final lo lee completo en el chat. Sé amable 🙂</small></section>
      <p class="rt-nota eq-c">🔒 No puedes salir hasta que los dos terminen.</p>
      ${atorado ? `<button class="btn sec" id="eqsalir">${nomDe(o)} no avanza: salir y ver el resultado después</button>` : ''}`;
    const inp = $('#eqmsg'); if (inp) { inp.value = escrito; if (foco) inp.focus(); }
    return;
  }
  // Terminaron los dos: resultado del equipo
  if (!r.final) {
    if (loc.pidio) return; loc.pidio = true;
    const c = cuentaEquipo(r);
    D.retoSet(r.id, { fase: 'fin', final: { r: c.r, ms: Math.max(r.fin[me].ms || 0, r.fin[o].ms || 0), dia: hoy(), salvo: c.salvo, todos: c.todos } }).finally(() => { loc.pidio = false; });
    return;
  }
  if (caja.dataset.k === 'fin') return pintarChat(r); caja.dataset.k = 'fin';
  quitarTira(); localStorage.setItem('eqVisto_' + r.id, '1');
  const c = cuentaEquipo(r), p = premioEquipo(J, r.dif, r.final.r, r.final.todos), pct = Math.round(r.final.r * 100);
  const rec = recordDe(r.juego, r.dif, r.id), nuevoRec = !rec || r.final.r > rec.final.r || (r.final.r === rec.final.r && r.final.ms < rec.final.ms);
  const racha = rachaEquipo(me, o), mios = c.salvo[me], suyos = c.salvo[o];
  guardar(r, J, p, pct);
  if (nuevoRec && !D.demo && S.records?.[`${r.juego}_${r.dif}`]?.id !== r.id && r.final.r > 0) D.ponerRecord(r).catch((x) => console.warn(x.code || x)); // si mi compañero ya lo guardó, no pasa nada
  caja.innerHTML = `${cab}
    <section class="eq-c1 eq-hero${p.perfecto ? ' oro' : ''}"><h2>${p.perfecto ? '🏆 ¡Partida perfecta!' : r.final.r >= 1 - 1e-9 ? '⭐ ¡Excelente entre los dos!' : p.bono ? '🤝 ¡Lo lograron juntos!' : '💪 ¡Buen intento, equipo!'}</h2>
      <div class="eq-pct"><b>${pct}%</b><small>bien entre los dos · ⏱ ${mmss(r.final.ms)}</small></div></section>
    <section class="eq-c1 eq-rondas"><p class="eq-st">📊 Ronda por ronda</p>
      <div class="eq-filas"><div><b>Tú</b>${puntitos(r, me)}</div><div><b>${nomDe(o)}</b>${puntitos(r, o)}</div><div class="eq-tot"><b>Equipo</b><span class="eq-dots">${c.rondas.map((x) => `<i class="${x.eq >= 1 - 1e-9 ? 'eb' : x.eq > 0 ? 'em' : 'ex'}"></i>`).join('')}</span></div></div>
      <small class="eq-ley"><i class="eb"></i> bien <i class="em"></i> a medias <i class="ex"></i> mal</small></section>
    <section class="eq-c1 eq-premio"><p class="eq-st">🎁 Su premio</p><strong>${mas(p.total, esDoble(r.final.dia))} puntos</strong>${esDoble(r.final.dia) && p.total ? `<span class="dd-x2"><img src="dobles/x2.webp" width="34" height="34" alt="">${p.total} puntos x2 por Días dobles</span>` : ''}<small>${p.base} del juego${p.perfecto && r.dif === 'experto' ? ` + ${p.bono} de bono porque ninguno falló en Extremo 🔥` : p.bono ? ` + ${p.bono} de bono por pasar del 80%` : ' · sin bono (necesitaban 80%)'}${p.extra ? ` + ${p.extra} por perfecto en Extremo 🔥` : ''}</small>${p.estrella && vueltaHoy() === 1 ? '<span class="eq-tag">🌟 +1 estrella por la partida perfecta</span>' : ''}${p.perfecto ? '<span class="eq-tag">🏅 Medalla 🤝 Equipo perfecto</span>' : ''}</section>
    ${suyos || mios || racha || regalos(r, me) || regalos(r, o) ? `<section class="eq-c1 eq-logros"><p class="eq-st">🤝 Así se ayudaron</p><div>${suyos ? `<span>🛟 ${nomDe(o)} te salvó ${suyos} ${suyos === 1 ? 'vez' : 'veces'}</span>` : ''}${mios ? `<span>🛟 Tú salvaste a ${nomDe(o)} ${mios} ${mios === 1 ? 'vez' : 'veces'}</span>` : ''}${regalos(r, o) ? `<span>${EST_REG} ${nomDe(o)} te regaló ${regalos(r, o) === 1 ? 'una estrella' : `${regalos(r, o)} estrellas`}</span>` : ''}${regalos(r, me) ? `<span>${EST_REG} Le regalaste ${regalos(r, me) === 1 ? 'una estrella' : `${regalos(r, me)} estrellas`} a ${nomDe(o)}</span>` : ''}${racha ? `<span>🔥 ${racha} ${racha === 1 ? 'día' : 'días seguidos'} jugando juntos</span>` : ''}</div></section>` : ''}
    ${nuevoRec ? `<section class="eq-c1 eq-rec-c nuevo"><span>🏆</span><p><b>¡Nuevo récord en equipo!</b>${esc(J.n)} (${esc(difN(r.dif))}). Sus nombres salen en el juego.</p></section>` : `<section class="eq-c1 eq-rec-c"><span>🏆</span><p><b>Récord a vencer</b>${nomDe(rec.uids[0])} y ${nomDe(rec.uids[1])} · ${Math.round(rec.final.r * 100)}% en ${mmss(rec.final.ms)}</p></section>`}
    <button class="eq-chatbtn" id="eqchatbtn">💬 Abrir chat</button>
    ${loc.estudio || ''}<button class="btn" id="eqcerrar">Cerrar</button>`;
  if (D.demo && !Object.values(r.chat || {}).some((m) => m.u === o)) setTimeout(() => D.retoSet(r.id, { [`chat.${Date.now()}_${o}`]: { u: o, x: '¡Lo logramos! 🙌 ¿Mañana otra?', t: Date.now() } }), 4000);
  pintarChat(r);
}
function avisoChat(r, m) {
  $('#eq-aviso')?.remove();
  const a = document.createElement('div'); a.id = 'eq-aviso';
  a.innerHTML = `<span>💬</span><b>${nomDe(m.u)}:</b> <i>${esc(m.x.length > 34 ? m.x.slice(0, 33) + '…' : m.x)}</i><small>· abrir</small>`;
  a.addEventListener('click', () => { a.remove(); const x = equipos().find((y) => y.id === r.id); if (x) abrirChat(x); });
  document.body.append(a);
  setTimeout(() => a.classList.add('on'), 50);
  // A los 5 s se encoge a una pestañita con 💬 y el número de mensajes sin leer, que brilla (Obed)
  setTimeout(() => { if (!a.isConnected) return; a.classList.add('mini'); a.innerHTML = `<span>💬</span><em>${loc.sinLeer || 1}</em>`; }, 5400);
}
// Chat al final: botón "Abrir chat" (notorio si tu compañero te escribió) y ventana con su ✕ (Obed)
function abrirChat(r) {
  const s = $('#eq'); if (!s || $('#eqchatpop')) return;
  const v = document.createElement('div'); v.id = 'eqchatpop'; v.className = 'eq-pop';
  v.innerHTML = `<div class="eq-popc"><div class="eq-pophead"><b>💬 Chat con ${nomDe(otroDe(r))}</b><button id="eqchatx" aria-label="Cerrar chat">✕</button></div>
    <div class="eq-msgs" id="eqmsgs"></div>
    <div class="eq-animo chico">${ANIMO.map((x) => `<button data-chatemo="${x}">${x}</button>`).join('')}</div>
    <div class="eq-escribe"><input id="eqmsg" maxlength="120" placeholder="Escribe un mensaje…" autocomplete="off"><button class="rt-b" id="eqenviar">Enviar</button></div>
    <small class="rt-nota">Sé amable 🙂. Los administradores pueden revisar este chat.</small></div>`;
  s.append(v); pintarChat(r, true);
}
function pintarChat(r, forzar) {
  const me = S.yo.uid, l = Object.values(r.chat || {}).sort((a, b) => a.t - b.t), box = $('#eqmsgs');
  if (box) loc.leido = Math.max(loc.leido || 0, ...l.map((m) => m.t));
  const nuevos = l.filter((m) => m.u !== me && m.t > (loc.leido || 0)).length, btn = $('#eqchatbtn');
  // Aviso deslizable arriba (como el de los salvos): al llegar un mensaje nuevo; al tocarlo abre el chat (Obed)
  const ult = l.filter((m) => m.u !== me).at(-1);
  if (btn && !box && ult && ult.t > (loc.leido || 0) && ult.t > (loc.avisado || 0)) { loc.avisado = ult.t; avisoChat(r, ult); }
  loc.sinLeer = nuevos;
  const av0 = $('#eq-aviso'); if (av0) { if (!nuevos || !btn) av0.remove(); else if (av0.classList.contains('mini')) { const em = av0.querySelector('em'); if (em && em.textContent !== String(nuevos)) em.textContent = nuevos; } }
  if (btn) { const k = String(nuevos); if (btn.dataset.k !== k) { btn.dataset.k = k; btn.classList.toggle('nuevo', nuevos > 0); btn.innerHTML = nuevos ? `💬 ¡${nomDe(otroDe(r))} te mandó ${nuevos > 1 ? `${nuevos} mensajes` : 'un mensaje'}! <em>${nuevos}</em>` : '💬 Abrir chat'; } }
  if (!box) return;
  const k = String(l.length); if (!forzar && box.dataset.k === k) return; box.dataset.k = k;
  box.innerHTML = l.length ? l.map((m) => `<div class="eq-msg${m.u === me ? ' yo' : ''}"><b>${nom1(m.u)}</b><span>${esc(m.x)}</span></div>`).join('') : '<p class="rt-vacio">Aún no hay mensajes. ¡Salúdalo!</p>';
  box.scrollTop = box.scrollHeight;
}
async function mandarChat(r, emo) {
  const inp = $('#eqmsg'), x = (emo || inp?.value || '').trim().slice(0, 120); if (!x) return;
  const p = prohibido(x); if (p) return advertenciaRoja(p);
  const me = S.yo.uid, t = Date.now(); if (!emo && inp) inp.value = '';
  try { await D.retoSet(r.id, { [`chat.${t}_${me}`]: { u: me, x, t } }); } catch (e) { console.error(e); toast('No se pudo mandar. Revisa tu internet.'); }
  if (D.demo && !Object.values(r.chat || {}).some((m) => m.u !== me)) { const o = otroDe(r); setTimeout(() => D.retoSet(r.id, { [`chat.${Date.now()}_${o}`]: { u: o, x: '¡Buena partida! Mañana otra vez 🙌', t: Date.now() } }), 1500); }
}
// Emojis de ánimo: el último que mandó cada uno; al compañero le sale como burbuja
function mandarAnimo(r, e) {
  const ult = loc.animoT || 0; if (Date.now() - ult < 1200) return; loc.animoT = Date.now();
  D.retoSet(r.id, { [`animo.${S.yo.uid}`]: { e, t: Date.now() } });
  burbuja(e, 'Tú');
  if (D.demo && r.fin?.[otroDe(r)] === undefined) setTimeout(() => D.retoSet(r.id, { [`animo.${otroDe(r)}`]: { e: '💪', t: Date.now() } }), 1800);
}
function verAnimo(r) {
  const o = otroDe(r), a = r.animo?.[o]; if (!a || a.t <= (loc.visto || 0)) return;
  const nuevo = !!loc.visto; loc.visto = a.t; if (!(nuevo || Date.now() - a.t < 8000)) return pintarChat(r);
  burbuja(a.e, nomDe(o));
  pintarChat(r);
}
function burbuja(e, quien) {
  const b = document.createElement('div'); b.className = 'eq-burbuja' + ($('#eqtira') ? ' jugando' : ''); b.innerHTML = `<span>${esc(e)}</span><small>${quien}</small>`;
  b.style.left = `${20 + Math.random() * 60}%`; document.body.append(b); setTimeout(() => b.remove(), 2600);
}
// Guarda MIS puntos una sola vez (cada quien guarda los suyos)
async function guardar(r, J, p, pct) {
  const k = 'eqG_' + r.id; if (localStorage.getItem(k)) return; localStorage.setItem(k, '1');
  const modo = r.modo?.[S.yo.uid] === 'repetir' && S.juegos[J.id] ? 'repetir' : undefined;
  // Se guarda con TU dificultad del día (si no, tu día cambiaría de dificultad)
  try { await D.jugar(J, p.total, `En equipo con ${nomDe(otroDe(r))} · ${difN(r.dif)} · ${pct}%`, difDeHoy(), modo); } catch (x) { console.error(x); localStorage.removeItem(k); toast('No se pudieron guardar los puntos. Revisa tu internet.'); }
  if (p.estrella && vueltaHoy() === 1) { // en un Día extra no hay más estrellas
    const st = estadoCom(); if (st.n < MAX_COMODINES) { st.n++; guardarMem(K_COM, JSON.stringify(st)); } }
}
function jugar(r) {
  loc.abierto = true; const J = juegoDe(r.juego), me = S.yo.uid, o = otroDe(r);
  const ahora = () => equipos().find((x) => x.id === r.id) || r;
  ponerRegalo(hayRegalo(r) ? {
    de: nomDe(o), quedan: () => regaladasDe(ahora(), me),
    usar: () => D.retoSet(r.id, { [`regUsadas.${me}`]: (ahora().regUsadas?.[me] || 0) + 1 }),
    alUsar: () => {
      const x = ahora(), n = regalos(x, me); if (n >= MAX_REGALO || x.fin?.[o]) return;
      D.retoSet(r.id, { [`regalos.${me}`]: n + 1 });
      loc.tmsg = { html: `${EST_REG} Le regalaste una estrella a <b>${nomDe(o)}</b>`, hasta: Date.now() + 5000 };
    },
  } : null);
  abrirJuego(J.id, () => {}, {
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: r.dif, full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id), sinEstrellas: true, semilla: r.semilla, directo: true,
    aviso: `🤝 <b>En equipo con ${nomDe(o)}</b>: los dos tienen las mismas preguntas. Si uno acierta, cuenta para los dos. Abajo ves cómo va tu compañero. Si sales a la mitad, tus rondas que faltan cuentan como malas.`,
    equipo: {
      alRonda: (k, num, den) => { D.retoSet(r.id, { [`rondas.${me}.${k}`]: [num, den] }); if (D.demo) simularRonda(r.id, o, k, den); },
      alFin: (caja, x) => {
        loc.estudio = x.estudio; ponerRegalo(null);
        D.retoSet(r.id, { [`fin.${me}`]: { ms: x.ms, salio: !!x.salio } }).then(() => { if (D.demo) setTimeout(() => simularFin(r.id, o, x.ms), 12000); });
        x.cerrar(); pintarSala();
      },
    },
  });
  pintarTira(r);
}
// Tira de abajo mientras juegan: cómo va cada uno
function pintarTira(r) {
  const me = S.yo.uid, o = otroDe(r), jugando = r.fase === 'jugando' && loc.abierto && !r.fin?.[me];
  let t = $('#eqtira');
  // No sale mientras están las reglas y el botón Empezar (lo tapaba, Obed)
  if (!jugando || $('#jempezar')) return quitarTira();
  document.body.classList.add('eq-con-tira');
  if (!t) { t = document.createElement('div'); t.id = 'eqtira'; t.className = 'eq-tira'; document.body.append(t); }
  // Mensajes y emojis del compañero: salen DENTRO de la barrita (espacio reservado abajo), nunca encima del juego (Obed)
  if (loc.vistoJ == null) loc.vistoJ = Date.now();
  const ultM = Object.values(r.chat || {}).filter((m) => m.u === o && m.t > loc.vistoJ).sort((a, b) => a.t - b.t).at(-1);
  if (ultM) { loc.vistoJ = ultM.t; loc.tmsg = { html: `💬 <b>${nomDe(o)}:</b> ${esc(ultM.x)}`, hasta: Date.now() + 5000 }; }
  const reg = regalos(r, o);
  if (hayRegalo(r) && reg > (loc.regVisto || 0)) { loc.regVisto = reg; loc.tmsg = { html: `${EST_REG} <b>${nomDe(o)}</b> te regaló una estrella. Úsala donde la necesites.`, hasta: Date.now() + 6000 }; llegoRegalo(); }
  const tengo = hayRegalo(r) ? regaladasDe(r, me) : 0;
  const msg = loc.tmsg && Date.now() < loc.tmsg.hasta ? loc.tmsg.html : '';
  const c = cuentaEquipo(r), k = JSON.stringify(r.rondas || {}) + !!r.fin?.[o] + msg + tengo;
  if (t.dataset.k === k) return; t.dataset.k = k;
  t.classList.toggle('con-msg', !!msg);
  t.innerHTML = `${msg ? `<div class="eq-tmsg">${msg}</div>` : ''}<div class="eq-trow"><span>🤝</span><div><b>Tú</b>${puntitos(r, me)}</div><div><b>${nomDe(o)}${r.fin?.[o] ? ' ✓' : ''}</b>${puntitos(r, o)}</div>${tengo ? `<em>${EST_REG} ${tengo}</em>` : ''}${c.salvo[o] ? `<em>🛟 ${c.salvo[o]}</em>` : ''}</div>`;
}
function quitarTira() { $('#eqtira')?.remove(); document.body.classList.remove('eq-con-tira'); }

// ---------- Vista previa: el amigo juega solo ----------
function simularRonda(id, u, k, den) {
  setTimeout(() => {
    const x = Math.random(), num = x < 0.6 ? den : x < 0.8 ? Math.round(den / 2) : 0;
    D.retoSet(id, { [`rondas.${u}.${k}`]: [num, den], ...(k === 0 && hayRegalo(equipos().find((x) => x.id === id) || {}) ? { [`regalos.${u}`]: 1 } : {}), ...(k === 0 ? { [`animo.${u}`]: { e: '🔥', t: Date.now() } } : {}), ...(k === 1 ? { [`chat.${Date.now()}_${u}`]: { u, x: '¡Vamos, tú puedes! Ya casi terminamos, échale ganas que esta ronda está bien difícil 💪🔥', t: Date.now() } } : {}) });
  }, 700 + Math.random() * 1500);
}
function simularFin(id, u, ms) {
  const r = equipos().find((x) => x.id === id); if (!r || r.fin?.[u]) return;
  const n = RONDAS_EQ[r.juego] || 5, patch = { [`fin.${u}`]: { ms: ms + Math.floor(Math.random() * 20000) - 8000, salio: false } };
  for (let k = 0; k < n; k++) if (!r.rondas?.[u]?.[k]) patch[`rondas.${u}.${k}`] = [Math.random() < 0.6 ? 1 : 0, 1];
  D.retoSet(id, patch);
}

// Estilos propios de este modo
document.head.insertAdjacentHTML('beforeend', `<style>
.plg{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin:0 0 10px;padding:8px 14px;border-radius:16px;color:#fff;text-align:left;box-shadow:0 6px 16px #0006}
.plg b{flex:1;font:400 19px "Lilita One",sans-serif}.plg-i{font-size:24px}.plg>i{font-style:normal;font-size:18px;opacity:.8}
.plg-eq{background:linear-gradient(90deg,#0f766e,#134e4a);border:1px solid #14b8a6}.plg-rt{background:linear-gradient(90deg,#6d28d9,#3b0764);border:1px solid #a78bfa}
.plg-n{font-style:normal;min-width:26px;height:26px;padding:0 8px;border-radius:99px;display:grid;place-items:center;font-weight:900;font-size:14px}
.plg-rt .plg-n{background:#ef4444;color:#fff;box-shadow:0 0 10px #ef4444aa}.plg-eq .plg-n{background:#5eead4;color:#04201c;box-shadow:0 0 10px #5eead4aa}
.mj-dock{position:sticky;bottom:calc(-24px - env(safe-area-inset-bottom));z-index:6;margin:14px -16px calc(-24px - env(safe-area-inset-bottom));padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:#16161df2;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-top:1px solid #ffffff1f}
.mj-dbar{display:flex;gap:8px;max-width:560px;margin:0 auto}
.mj-dbar .plg{flex:1;gap:6px;justify-content:center;margin:0;min-height:40px;padding:4px 10px;border-radius:12px;box-shadow:none}
.mj-dbar .plg b{flex:none;font-size:15px}.mj-dbar .plg-i{font-size:17px}.mj-dbar .plg-n{min-width:20px;height:20px;padding:0 6px;font-size:11.5px}
.eq-box .rt-head{display:none}
.eq-box{background:linear-gradient(160deg,#0c3b3a,#121a24);border-color:#14b8a688}
.eq-exp{margin:0;color:#cfe;font-size:13px}
.eq-btn{min-height:42px;border-radius:12px;background:linear-gradient(90deg,#14b8a6,#22c55e);color:#04201c;font-weight:900;font-size:15px}
.eq-rachas{display:flex;flex-wrap:wrap;gap:6px}.eq-rachas span{background:#00000040;border:1px solid #f9731666;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:800;color:#fdba74}
.eq-rec{display:block;color:#5eead4!important;font-weight:800;font-size:11px!important;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eq-ad{font-style:normal;color:#fbbf24;font-size:11px;margin-left:4px}
.eq-juegos button:disabled{opacity:.45}
.eq-caja{display:grid;gap:10px;max-width:560px;margin:0 auto}
.eq-juego{display:flex;gap:12px;align-items:center;background:#00000040;border-radius:16px;padding:8px;overflow:hidden}.eq-juego .art{width:64px;height:64px;border-radius:12px;flex:none}.eq-juego b{display:block;font:400 20px "Lilita One",sans-serif}.eq-juego small{color:#5eead4;font-weight:800}
.eq-meta{margin:0;text-align:center;background:#00000040;border:1px solid #facc1544;border-radius:12px;padding:8px;color:#fde68a;font-size:13px}.eq-meta.nuevo{border-color:var(--gold);box-shadow:0 0 16px #facc1555;font-weight:800}
.eq-dots{display:inline-flex;gap:4px;margin-left:8px;vertical-align:middle}.eq-dots i{width:12px;height:12px;border-radius:50%;background:#ffffff26}.eq-dots i.eb{background:#22c55e}.eq-dots i.em{background:#f59e0b}.eq-dots i.ex{background:#ef4444}
.eq-filas{display:grid;gap:6px;background:#00000040;border-radius:12px;padding:10px}.eq-filas>div{display:flex;justify-content:space-between;align-items:center}.eq-tot{border-top:1px solid #ffffff22;padding-top:6px}.eq-tot b{color:#5eead4}
.eq-pct{text-align:center}.eq-pct b{display:block;font:400 48px "Lilita One",sans-serif;color:#5eead4;line-height:1}.eq-pct small{color:#aab;font-weight:700}
.eq-pts{display:grid;gap:4px;text-align:center}.eq-pts strong{font:400 30px "Lilita One",sans-serif;color:var(--gold)}.eq-pts small{color:#cbd5e1}.eq-med{color:#fde68a!important;font-weight:800}
.eq-logros{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.eq-logros span{background:#0f766e55;border:1px solid #14b8a6;border-radius:99px;padding:4px 10px;font-weight:800;font-size:13px}
.eq.eq-bloq .mj-back{visibility:hidden}.eq-c{text-align:center;margin:0}
.eq-animo{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}.eq-animo button{width:52px;height:52px;border-radius:50%;background:#ffffff14;border:1px solid #14b8a688;font-size:26px}.eq-animo button:active{transform:scale(.88)}.eq-animo.chico button{width:40px;height:40px;font-size:20px}
.eq-pts3 i{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:#5eead4;animation:eqp 1s infinite}.eq-pts3 i:nth-child(2){animation-delay:.2s}.eq-pts3 i:nth-child(3){animation-delay:.4s}@keyframes eqp{50%{opacity:.2}}
.eq-burbuja{position:fixed;bottom:90px;z-index:80;display:grid;justify-items:center;pointer-events:none;animation:eqsube 2.6s ease-out forwards}.eq-burbuja span{font-size:44px}
/* Mientras juega: la burbuja sube desde la barrita y se vuelve transparente al pasar por el juego (Obed) */
.eq-burbuja.jugando{bottom:calc(74px + env(safe-area-inset-bottom));animation-name:eqsubeT}.eq-burbuja.jugando small{background:#0b1f1e99}
@keyframes eqsubeT{0%{transform:translateY(20px) scale(.6);opacity:0}15%{transform:translateY(0) scale(1.1);opacity:.9}35%{opacity:.4}100%{transform:translateY(-220px) scale(1);opacity:0}}.eq-burbuja small{background:#0b1f1ee6;border:1px solid #14b8a6;border-radius:99px;padding:1px 8px;font-weight:800;font-size:11px;color:#fff}
@keyframes eqsube{0%{transform:translateY(20px) scale(.6);opacity:0}15%{transform:translateY(0) scale(1.1);opacity:1}100%{transform:translateY(-220px) scale(1);opacity:0}}
.eq-c1{border-radius:18px;padding:14px;display:grid;gap:6px;box-shadow:0 8px 20px #0007}
.eq-st{margin:0;font-weight:900;font-size:13px;letter-spacing:.3px;opacity:.9}
.eq-hero{background:radial-gradient(circle at 50% 0,#14b8a6 0,#0f766e 45%,#062a28 100%);text-align:center;border:1px solid #5eead4}.eq-hero h2{margin:0;font:400 26px "Lilita One",sans-serif}.eq-hero.oro{background:radial-gradient(circle at 50% 0,#fde047 0,#b45309 50%,#2a1602 100%);border-color:#fde047}
.eq-hero .eq-pct b{color:#fff;font-size:60px;text-shadow:0 4px 0 #0005}.eq-hero .eq-pct small{color:#e6fffb}
.eq-rondas{background:linear-gradient(160deg,#1e3a8a,#111827);border:1px solid #3b82f6}.eq-rondas .eq-filas{background:#0006}.eq-rondas .eq-st{color:#93c5fd}
.eq-ley{display:flex;gap:6px;align-items:center;justify-content:center;color:#cbd5e1;font-size:12px}.eq-ley i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-left:6px}.eq-ley i.eb{background:#22c55e}.eq-ley i.em{background:#f59e0b}.eq-ley i.ex{background:#ef4444}
.eq-premio{background:linear-gradient(160deg,#facc15,#d97706);color:#2a1602;text-align:center;border:1px solid #fde68a}.eq-premio strong{font:400 38px "Lilita One",sans-serif;color:#2a1602}.eq-premio small{color:#3b2405;font-weight:700}.eq-tag{justify-self:center;background:#2a1602;color:#fde68a;border-radius:99px;padding:4px 12px;font-weight:800;font-size:13px}
.eq-logros{background:linear-gradient(160deg,#6d28d9,#2e1065);border:1px solid #a78bfa}.eq-logros .eq-st{color:#ddd6fe}.eq-logros div{display:flex;flex-wrap:wrap;gap:6px}.eq-logros span{background:#ffffff1f;border:1px solid #c4b5fd88;border-radius:99px;padding:5px 12px;font-weight:800;font-size:13px}
.eq-rec-c{display:flex;align-items:center;gap:12px;background:#111;border:2px solid #facc15}.eq-rec-c>span{font-size:36px}.eq-rec-c p{margin:0;color:#fde68a;font-size:14px}.eq-rec-c b{display:block;color:#facc15;font-size:16px}.eq-rec-c.nuevo{background:linear-gradient(90deg,#3b2a05,#111);box-shadow:0 0 18px #facc1566}
.eq-chatbtn{min-height:52px;border-radius:16px;background:#1f2937;border:1px solid #14b8a6;color:#fff;font-weight:900;font-size:16px;display:flex;align-items:center;justify-content:center;gap:8px}
.eq-chatbtn.nuevo{background:linear-gradient(90deg,#14b8a6,#22c55e);color:#04201c;border-color:#5eead4;animation:eqlate 1.2s infinite}.eq-chatbtn em{font-style:normal;background:#ef4444;color:#fff;border-radius:99px;min-width:24px;height:24px;display:grid;place-items:center;font-size:13px}
@keyframes eqlate{50%{transform:scale(1.03);box-shadow:0 0 20px #5eead4aa}}
.eq-pop{position:fixed;inset:0;z-index:70;background:#000a;display:flex;align-items:flex-end;justify-content:center}
.eq-popc{width:100%;max-width:560px;height:78dvh;background:#101826;border:1px solid #14b8a6;border-radius:22px 22px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:grid;grid-template-rows:auto 1fr auto auto auto;gap:10px;animation:entra .25s ease-out}
.eq-pophead{display:flex;justify-content:space-between;align-items:center}.eq-pophead b{font:400 20px "Lilita One",sans-serif}.eq-pophead button{width:44px;height:44px;border-radius:50%;background:#ffffff1a;color:#fff;font-size:20px}
.eq-popc .eq-msgs{max-height:none;overflow-y:auto;align-content:start;background:#0005;border-radius:14px;padding:10px}
@media(prefers-reduced-motion:reduce){.eq-chatbtn.nuevo{animation:none}}
.eq-esp{margin:0;color:#e6fffb;font-weight:700}.eq-ani{justify-items:center;text-align:center}.eq-ani small{color:#ddd6fe}.eq-ani .eq-animo{gap:6px;flex-wrap:nowrap}.eq-ani .eq-animo button{width:46px;height:46px;font-size:24px;background:#ffffff1f;border-color:#c4b5fd88}
#eq-aviso{position:fixed;top:calc(8px + env(safe-area-inset-top));left:0;z-index:9000;max-width:calc(100% - 16px);display:flex;align-items:center;gap:6px;padding:6px 14px 6px 10px;border-radius:0 999px 999px 0;background:linear-gradient(90deg,rgba(20,184,166,.7),rgba(15,118,110,.55));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#f0fdfa;font-weight:700;font-size:14px;border:1px solid #5eead466;border-left:0;box-shadow:0 4px 14px #0005;transform:translateX(-110%);transition:transform .5s ease;cursor:pointer;white-space:nowrap}
#eq-aviso.on{transform:none}#eq-aviso.mini{top:calc(70px + env(safe-area-inset-top));padding:6px 12px 6px 10px;gap:4px;animation:eqbrilla 1.6s ease-in-out infinite}#eq-aviso.mini em{font-style:normal;background:#ef4444;color:#fff;border-radius:99px;min-width:20px;height:20px;display:grid;place-items:center;font-size:12px;font-weight:900}
@keyframes eqbrilla{0%,100%{box-shadow:0 4px 14px #0005;filter:brightness(1)}50%{box-shadow:0 0 18px #5eead4cc;filter:brightness(1.35)}}
@media(prefers-reduced-motion:reduce){#eq-aviso.mini{animation:none}}#eq-aviso span{font-size:17px}#eq-aviso i{font-style:normal;font-weight:600;overflow:hidden;text-overflow:ellipsis}#eq-aviso small{font-weight:600;opacity:.8;font-size:12px}
.eq-chat{display:grid;gap:8px;background:#00000040;border:1px solid #14b8a655;border-radius:14px;padding:10px}.eq-chat .rt-lab{margin:0}
.eq-msgs{display:grid;gap:6px;max-height:220px;overflow-y:auto}.eq-msg{max-width:80%;justify-self:start;background:#1f2937;border-radius:12px 12px 12px 4px;padding:6px 10px}.eq-msg.yo{justify-self:end;background:#0f766e;border-radius:12px 12px 4px 12px}.eq-msg b{display:block;font-size:11px;color:#5eead4}.eq-msg.yo b{color:#ccfbf1}.eq-msg span{font-size:15px;overflow-wrap:anywhere}
.eq-escribe{display:flex;gap:6px}.eq-escribe input{flex:1;min-height:44px;border-radius:99px;border:1px solid #3a3a48;background:#15141f;color:#fff;padding:0 14px;font-size:16px}.eq-escribe .rt-b{min-height:44px}
@media(prefers-reduced-motion:reduce){.eq-burbuja,.eq-pts3 i{animation:none}}
/* La barrita tiene su propio espacio abajo: el juego termina arriba de ella y nunca queda tapado (Obed) */
body.eq-con-tira .sheet.full{background:#0d0a1a}body.eq-con-tira .sheet.full>div{height:calc(100dvh - 84px - env(safe-area-inset-bottom));padding-bottom:12px}
.eq-tira.con-msg{flex-direction:column;align-items:stretch;border-radius:18px;padding:8px 12px;gap:6px;box-shadow:0 0 16px #5eead477}.eq-trow{display:flex;gap:10px;align-items:center;justify-content:center}
.eq-tira .eq-tmsg{display:-webkit-box;white-space:normal;max-width:min(86vw,420px);font-size:14px;line-height:1.3;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;animation:entra .25s ease-out}.eq-tira .eq-tmsg b{color:#5eead4}.eq-temo{font-size:20px}
.eq-msgc{background:linear-gradient(160deg,#0f766e,#0b1f1e);border:1px solid #14b8a6}.eq-msgc .eq-st{color:#99f6e4}.eq-msgc .eq-msgs:empty{display:none}
.eq-prev{display:grid;justify-items:end;gap:3px;margin:4px 0}.eq-prev small{font-size:11px;color:#99f6e4}.eq-prevbar{max-width:min(78vw,320px);background:#0b1f1ee6;border:1px solid #14b8a6;border-radius:14px;padding:7px 11px;display:grid;gap:4px;box-shadow:0 0 12px #5eead455}.eq-prevbar .eq-tmsg{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.3;color:#fff}.eq-prevbar .eq-tmsg b{color:#5eead4}.eq-prevrow{font-size:10px;color:#5eead4aa;text-align:center;letter-spacing:1px}
.eq-tira{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;display:flex;gap:10px;align-items:center;background:#0b1f1ee6;border:1px solid #14b8a6;border-radius:99px;padding:6px 14px;box-shadow:0 6px 18px #0009;font-size:12px;color:#fff;white-space:nowrap}
.eq-tira div{display:flex;align-items:center}.eq-tira .eq-dots{margin-left:4px;gap:3px}.eq-tira .eq-dots i{width:9px;height:9px}.eq-tira em{font-style:normal;font-weight:800;color:#5eead4}
</style>`);
