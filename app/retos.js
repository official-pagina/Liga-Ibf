import { DIFS, tope } from '../juegos/comun.js';
import { hoy, JUEGOS, abrirJuego } from '../juegos.js';
import { esc, toast, av } from './utiles.js';
import { D, S } from './estado.js';
import { difDeHoy, ESTILO_J } from './minijuegos.js';
import { amigosDe } from './comunidad.js';
import { abrirVivo } from './vivo.js';
import { dibujo } from '../arte.js';
// ---------- Retos con amigos (Obed 2026-12-16): duelo 1 vs 1, guerra 3 vs 3 y en vivo ----------
// Todos juegan las mismas preguntas (semilla del reto). Los puntos de los retos NO suman a la liga: dan medallas 🎖️.
export const RETOS_ON = () => D.demo; // Retos y duelos: por ahora solo en la vista previa (Obed los quiere revisar más)
export const RETO_MAX = 3; // retos que cada quien puede jugar al día
export const MEDALLAS = { '1v1': [3, 1], '3v3': [5, 2], vivo: [3, 1] }; // [por ganar, por empatar]
export const RETO_TXT = { '1v1': ['⚔️', 'Duelo 1 vs 1'], '3v3': ['🛡️', 'Guerra 3 vs 3'], vivo: ['🎯', 'En vivo'] };
// Plazos (Obed): se acuerdan entre los jugadores. Normal = 24 h, Relámpago = 1 h
export const PLAZO_TXT = { 24: '⏳ <b>Normal</b> · 24 horas para jugar', 1: '⚡ <b>Relámpago</b> · 1 hora para jugar' }, PLAZO_CORTO = { 24: '⏳ Normal (24 h)', 1: '⚡ Relámpago (1 h)' };
export const responde = (r) => (r.propone && r.propone !== r.creador ? r.creador : r.para); // a quién le toca aceptar
export const SEG_VIVO = { facil: 12, medio: 10, dificil: 8, experto: 6 }, NIVEL_VIVO = { facil: 1, medio: 2, dificil: 3, experto: 3 };
export const nom1 = (uid) => (uid === S.yo.uid ? 'Tú' : esc((S.users.find((u) => u.uid === uid)?.nombre || 'Alguien').split(' ')[0]));
export const diaDe = (t) => Math.floor((t - 6 * 36e5) / 864e5);
export const misRetos = () => (S.retos || []).filter((r) => r.uids?.includes(S.yo.uid));
export const retosHoy = () => (S.retos || []).filter((r) => r.res?.[S.yo.uid] && diaDe(r.res[S.yo.uid].fecha) === hoy()).length;
export const faltaH = (t) => { const ms = Math.max(0, t - Date.now()), h = Math.floor(ms / 36e5); return h ? `${h} h` : `${Math.ceil(ms / 6e4)} min`; };
export function estadoReto(r) {
  const A = r.equipos?.A || [], B = r.equipos?.B || [], todos = [...A, ...B], ahora = Date.now();
  const suma = (eq) => eq.reduce((a, u) => a + (r.res?.[u]?.p || 0), 0), ms = (eq) => eq.reduce((a, u) => a + (r.res?.[u]?.ms || 0), 0), jug = (eq) => eq.filter((u) => r.res?.[u]).length;
  let fase = r.estado;
  if (fase === 'pendiente' && ahora > r.vence) fase = 'vencido';
  if (fase === 'jugando' && (todos.every((u) => r.res?.[u]) || ahora > r.vence)) fase = 'terminado';
  let gana = null, porTiempo = false;
  if (fase === 'terminado') {
    const a = suma(A), b = suma(B);
    if (!jug(A) && !jug(B)) gana = 'nadie';
    else if (a !== b) gana = a > b ? 'A' : 'B';
    else if (jug(A) === A.length && jug(B) === B.length && ms(A) !== ms(B)) { gana = ms(A) < ms(B) ? 'A' : 'B'; porTiempo = true; }
    else gana = 'empate';
  }
  return { fase, A, B, todos, a: suma(A), b: suma(B), gana, porTiempo, faltan: todos.filter((u) => !r.res?.[u]) };
}
export function medallasEn(r, uid) {
  if (r.tipo === 'vivo') {
    if (r.fase !== 'fin' || !r.res?.[uid]) return 0;
    const pts = Object.values(r.res).map((x) => x.p), top = Math.max(...pts);
    if (!top || r.res[uid].p !== top) return 0;
    return pts.filter((p) => p === top).length > 1 ? MEDALLAS.vivo[1] : MEDALLAS.vivo[0];
  }
  const e = estadoReto(r); if (e.fase !== 'terminado') return 0;
  const lado = e.A.includes(uid) ? 'A' : e.B.includes(uid) ? 'B' : null; if (!lado) return 0;
  return e.gana === lado ? MEDALLAS[r.tipo][0] : e.gana === 'empate' ? MEDALLAS[r.tipo][1] : 0;
}
export const medallasDe = (uid) => (S.retos || []).reduce((a, r) => a + medallasEn(r, uid), 0);
// ¿Qué necesita de mí este reto? (para avisar en Mi liga)
export function accionReto(r) {
  const me = S.yo.uid;
  if (r.tipo === 'vivo') return r.fase === 'sala' && !(r.listos || []).includes(me) ? 'entrar' : r.fase === 'jugando' && (r.listos || []).includes(me) ? 'vivo' : '';
  const e = estadoReto(r);
  if (e.fase === 'pendiente' && responde(r) === me) return 'aceptar';
  if ((e.fase === 'pendiente' || e.fase === 'jugando') && !r.res?.[me]) return 'jugar';
  return '';
}
export const retosPorHacer = () => (S.yo && RETOS_ON() ? misRetos().filter((r) => accionReto(r)).length : 0);

export function vRetos() {
  const me = S.yo.uid, reciente = (t) => Date.now() - t < 2 * 864e5;
  const l = misRetos().filter((r) => {
    if (r.tipo === 'vivo') return r.fase !== 'fin' ? reciente(r.creado) : reciente(r.creado);
    const e = estadoReto(r); return e.fase === 'rechazado' ? false : ['terminado', 'vencido'].includes(e.fase) ? reciente(r.vence) : true;
  }).sort((a, b) => (!!accionReto(b) - !!accionReto(a)) || b.creado - a.creado).slice(0, 8);
  const fila = (r) => {
    const [ico, tipoN] = RETO_TXT[r.tipo], J = JUEGOS.find((x) => x.id === r.juego), Dn = DIFS.find((d) => d.id === r.dif)?.n || '';
    let tit, est = '', btn = '';
    if (r.tipo === 'vivo') {
      tit = `${ico} En vivo · sala de ${nom1(r.creador)}`;
      const dentro = (r.listos || []).includes(me);
      if (r.fase === 'fin') { const m = medallasEn(r, me), lug = Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p).findIndex(([u]) => u === me) + 1; est = m ? `🏆 ¡${m === MEDALLAS.vivo[0] ? 'Ganaste' : 'Empataste'}! +${m} 🎖️` : lug ? `Quedaste en el lugar ${lug}` : 'Terminó'; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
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
  return `<div class="rt-box"><div class="rt-head"><b>⚔️ Retos con amigos</b><small>Hoy ${retosHoy()} de ${RETO_MAX} · 🎖️ ${medallasDe(me)}</small></div>
    <div class="rt-nuevos"><button data-rnuevo="1v1"><span>⚔️</span>Duelo<br>1 vs 1</button><button data-rnuevo="3v3"><span>🛡️</span>Guerra<br>3 vs 3</button><button data-rnuevo="vivo"><span>🎯</span>En vivo<br>con amigos</button></div>
    ${l.map(fila).join('') || '<p class="rt-vacio">Reta a un amigo: los dos juegan las mismas preguntas y gana quien saque más puntos.</p>'}</div>`;
}

// Ventana para armar un reto nuevo
export function nuevoReto(tipo, pre) {
  const me = S.yo.uid, amigos = amigosDe(me).map((uid) => S.users.find((u) => u.uid === uid)).filter(Boolean);
  const necesita = tipo === '3v3' ? 3 : 1;
  if (amigos.length < necesita) return toast(tipo === '3v3' ? 'Para una guerra 3 vs 3 necesitas al menos 3 amigos.' : 'Primero agrega amigos en Comunidad para retarlos.');
  const hechosHoy = (S.retos || []).filter((r) => r.creador === me && diaDe(r.creado) === hoy()).length;
  if (hechosHoy >= RETO_MAX) return toast(`Ya creaste ${RETO_MAX} retos hoy. Vuelve mañana.`);
  const st = { plazo: 24, A: new Set(pre ? [pre] : []), C: null, juego: tipo === 'vivo' ? 'trivia' : 'trivia', dif: difDeHoy() || 'medio' };
  const v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  const chip = (u, g) => `<button type="button" class="rt-am" data-g="${g}" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`;
  const exp = { '1v1': 'Los dos juegan el mismo juego con las mismas preguntas, cada quien cuando pueda dentro del plazo. Gana quien saque más puntos; si empatan, el más rápido.', '3v3': 'Tú y 2 amigos contra el equipo de un capitán rival. Todos juegan el mismo juego con las mismas preguntas dentro del plazo y se suman los puntos de cada equipo.', vivo: 'Todos entran a la sala al mismo tiempo y les sale la misma pregunta. Quien contesta bien primero gana más puntos.' }[tipo];
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[tipo][0]} ${RETO_TXT[tipo][1]}</b><small>${exp}</small>
    <p class="rt-lab">${tipo === '3v3' ? '1. Elige a 2 amigos para tu equipo' : tipo === 'vivo' ? '1. ¿A quién invitas? (hasta 5)' : '1. ¿A quién retas?'}</p>
    <div class="rt-amigos">${amigos.map((u) => chip(u, 'A')).join('')}</div>
    ${tipo === '3v3' ? `<p class="rt-lab">2. ¿Quién es el capitán rival?</p><div class="rt-amigos">${amigos.map((u) => chip(u, 'C')).join('')}</div><small class="rt-nota">El capitán rival elige a sus 2 compañeros cuando acepte.</small>` : ''}
    ${tipo !== 'vivo' ? `<p class="rt-lab">${tipo === '3v3' ? '3' : '2'}. Juego</p><div class="rt-opc">${JUEGOS.map((J) => `<button type="button" data-j="${J.id}">${ESTILO_J[J.id][0]} ${esc(J.n)}</button>`).join('')}</div>` : '<p class="rt-lab">2. Se juega Trivia</p>'}
    <p class="rt-lab">Dificultad</p><div class="rt-opc">${DIFS.map((d) => `<button type="button" data-d="${d.id}">${esc(d.n)}</button>`).join('')}</div>
    ${tipo !== 'vivo' ? `<p class="rt-lab">Plazo para jugar</p><div class="rt-plazos">${[24, 1].map((h) => `<button type="button" class="rt-plazo" data-pl="${h}">${PLAZO_TXT[h]}</button>`).join('')}</div><small class="rt-nota">Quien acepte puede quedarse con este plazo o proponer el otro.</small>` : ''}
    <div class="err" id="rterr"></div>
    <button class="btn" id="rtok">${tipo === 'vivo' ? '⚡ Abrir la sala' : '⚔️ Enviar reto'}</button><button class="np-x">Cancelar</button></div>`;
  const pintar = () => {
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
    const ahora = Date.now(), semilla = Math.floor(Math.random() * 2 ** 31);
    const r = tipo === 'vivo'
      ? { tipo, juego: 'trivia', dif: st.dif, semilla, creador: me, uids: [me, ...A], listos: [me], fase: 'sala', idx: 0, rev: -1, resp: {}, creado: ahora }
      : { tipo, juego: st.juego, dif: st.dif, semilla, creador: me, para: tipo === '1v1' ? A[0] : st.C, equipos: { A: tipo === '1v1' ? [me] : [me, ...A], B: tipo === '1v1' ? [A[0]] : [st.C] }, uids: tipo === '1v1' ? [me, A[0]] : [me, ...A, st.C], estado: 'pendiente', plazo: st.plazo, propone: me, res: {}, creado: ahora, vence: ahora + st.plazo * 36e5 };
    try {
      const id = await D.crearReto(r); v.remove();
      if (tipo === 'vivo') return abrirVivo(id);
      toast(tipo === '1v1' ? `¡Reto enviado a ${nom1(A[0])}! Ya puedes jugar tu parte.` : '¡Guerra enviada! Ya puedes jugar tu parte.');
    } catch (x) { console.error(x); err.textContent = 'No se pudo crear el reto. Revisa tu internet.'; }
  });
  document.body.append(v); pintar();
}

// Aceptar un reto: se acuerda el plazo entre los dos (Obed). Quien responde puede aceptar el plazo propuesto
// o proponer el otro; entonces le toca responder al que creó el reto. En 3 vs 3 el capitán rival elige a sus 2 compañeros.
export async function aceptarReto(r) {
  const me = S.yo.uid, otro = r.plazo === 1 ? 24 : 1, armar = r.tipo === '3v3' && (r.equipos?.B || []).length < 3;
  const libres = armar ? amigosDe(me).filter((u) => !r.uids.includes(u)).map((u) => S.users.find((x) => x.uid === u)).filter(Boolean) : [];
  if (armar && libres.length < 2) return toast('Necesitas 2 amigos más (que no estén en el otro equipo) para aceptar.');
  const sel = new Set(), v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[r.tipo][0]} ${r.propone === r.creador ? `${nom1(r.creador)} te retó` : `${nom1(r.propone)} propone otro plazo`}</b>
    <small>${esc(JUEGOS.find((x) => x.id === r.juego)?.n || '')} · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')}</small>
    <div class="rt-plazo on">${PLAZO_TXT[r.plazo]}</div>
    ${armar ? `<p class="rt-lab">Eres el capitán: elige a 2 amigos para tu equipo</p><div class="rt-amigos">${libres.map((u) => `<button type="button" class="rt-am" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`).join('')}</div>` : ''}
    <div class="err" id="rterr"></div>
    <button class="btn" id="rtok">✓ Aceptar ${PLAZO_CORTO[r.plazo]}</button>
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
      if (ok) { await D.retoSet(r.id, { estado: 'jugando', vence: ahora + r.plazo * 36e5, ...equipo }); toast(`¡Aceptado! Tienen ${r.plazo === 1 ? '1 hora' : '24 horas'} para jugar.`); }
      else { await D.retoSet(r.id, { plazo: otro, propone: me, vence: ahora + otro * 36e5, ...equipo }); toast(`Propusiste ${PLAZO_CORTO[otro]}. Ahora ${nom1(r.creador)} debe aceptar.`); if (D.demo) setTimeout(() => D.retoSet(r.id, { estado: 'jugando', vence: Date.now() + otro * 36e5 }).then(() => toast(`Vista previa: ${nom1(r.creador)} aceptó tu plazo`)), 2000); }
      v.remove();
    } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
  });
  document.body.append(v);
}

export function jugarReto(r) {
  if (r.res?.[S.yo.uid]) return toast('Ya jugaste este reto.');
  if (retosHoy() >= RETO_MAX && !D.demo) return toast(`Ya jugaste ${RETO_MAX} retos hoy. Vuelve mañana.`);
  const J = JUEGOS.find((x) => x.id === r.juego), contra = r.tipo === '1v1' ? nom1(r.equipos.A[0] === S.yo.uid ? r.para : r.equipos.A[0]) : '';
  abrirJuego(J.id, (p, txt, d, ms) => D.retoSet(r.id, { [`res.${S.yo.uid}`]: { p, ms: ms || 0, fecha: Date.now() } }).then(() => D.demo && simularReto(r.id)), {
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: r.dif, full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id), sinEstrellas: true, semilla: r.semilla,
    aviso: `${RETO_TXT[r.tipo][0]} <b>${r.tipo === '1v1' ? `Duelo contra ${contra}` : 'Guerra 3 vs 3'}</b>: todos juegan las mismas preguntas. Gana quien saque más puntos${r.tipo === '1v1' ? ' (si empatan, el más rápido)' : ' sumando a todo el equipo'}. Estos puntos no suman a tu liga: dan medallas 🎖️. Si sales a la mitad, cuenta con 0.`,
  });
}

// Vista previa: los demás "juegan solos" para que se vea cómo termina un reto
export function simularReto(id) {
  setTimeout(() => {
    const r = (S.retos || []).find((x) => x.id === id); if (!r || r.tipo === 'vivo') return;
    const patch = {};
    if (r.estado === 'pendiente') { if (responde(r) === S.yo.uid) return; patch.estado = 'jugando'; patch.vence = Date.now() + (r.plazo || 24) * 36e5; if (r.tipo === '3v3') { const libres = S.users.map((u) => u.uid).filter((u) => !r.uids.includes(u)).slice(0, 2); patch['equipos.B'] = [r.para, ...libres]; patch.uids = [...r.uids, ...libres]; } }
    const todos = [...r.equipos.A, ...(patch['equipos.B'] || r.equipos.B)], J = JUEGOS.find((x) => x.id === r.juego);
    todos.filter((u) => u !== S.yo.uid && !r.res?.[u]).forEach((u) => { patch[`res.${u}`] = { p: Math.floor(Math.random() * (tope(J, r.dif) + 1)), ms: 40000 + Math.floor(Math.random() * 60000), fecha: Date.now() }; });
    D.retoSet(id, patch); toast('Vista previa: los demás ya jugaron para que veas el resultado');
  }, 1500);
}

export function verReto(r) {
  const me = S.yo.uid, v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  let cuerpo;
  if (r.tipo === 'vivo') {
    const l = Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p);
    cuerpo = `<div class="rt-eq">${l.map(([u, x], k) => `<div class="rt-jug${u === me ? ' yo' : ''}"><span>${['🥇', '🥈', '🥉'][k] || k + 1}</span><b>${nom1(u)}</b><i>${x.p} pts</i></div>`).join('')}</div>`;
  } else {
    const e = estadoReto(r), fin = e.fase === 'terminado';
    const eq = (lista, lado, n) => `<div class="rt-eq${fin && e.gana === lado ? ' gana' : ''}"><p>${r.tipo === '1v1' ? '' : `Equipo de ${nom1(lista[0] || r.para)}`}${fin ? ` <b>${n} pts</b>${e.gana === lado ? ' 🏆' : ''}` : ''}</p>${(lista.length ? lista : [r.para]).map((u) => `<div class="rt-jug${u === me ? ' yo' : ''}"><b>${nom1(u)}</b><i>${r.res?.[u] ? (fin ? `${r.res[u].p} pts · ${Math.round(r.res[u].ms / 1000)} s` : '✓ ya jugó') : fin ? 'no jugó' : '⏳ falta'}</i></div>`).join('')}</div>`;
    cuerpo = `${eq(e.A, 'A', e.a)}<div class="rt-vs">VS</div>${eq(e.B, 'B', e.b)}${fin ? `<p class="rt-res">${e.gana === 'empate' ? '🤝 ¡Empate!' : e.gana === 'nadie' ? 'Nadie jugó' : `🏆 Gana ${r.tipo === '1v1' ? nom1((e.gana === 'A' ? e.A : e.B)[0]) : `el equipo de ${nom1((e.gana === 'A' ? e.A : e.B)[0])}`}${e.porTiempo ? ' por ser más rápido' : ''}`}</p>` : '<p class="rt-nota">Los puntos se ven cuando todos jueguen.</p>'}`;
  }
  const J = JUEGOS.find((x) => x.id === r.juego);
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[r.tipo][0]} ${RETO_TXT[r.tipo][1]}</b><small>${esc(J?.n || '')} · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')}</small>${cuerpo}<button class="btn" id="rtcerrar">Listo</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('#rtcerrar')) v.remove(); });
  document.body.append(v);
}
