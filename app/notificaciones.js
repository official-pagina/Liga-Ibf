import { liga, LIGAS, T_SEM, T_LEY } from './reglas.js';
import { esc, av, img, fecha } from './utiles.js';
import { S, D, render } from './estado.js';
import { abrirSec, amigosDe, accionAmistad } from './comunidad.js';
import { misRetos, accionReto, RETOS_ON } from './retos.js';
import { abrirMinijuegos } from './minijuegos.js';
import { quePaso, verReto } from './resultados.js';
import { retosAbiertos, seccionEquipoAbierta } from './desbloqueo.js';
import { invitacionesDe, comoJugar } from './como-jugar.js';
import { fotoDe, cargarHasta } from './publicaciones.js';
import { verPub } from './perfil.js';
import { nuevos, abrirChat } from './chat.js';
import { JUEGOS } from '../juegos.js';
import { RESPONSABLE } from './terminos.js';
import { TACHE } from './deslizar.js';
// ---------- Notificaciones (Obed 2026-12-22): campana en Mi liga y lista como la de Instagram ----------
// La lista se arma con lo que la app ya descarga: no escribe nada en Firebase ni necesita reglas nuevas.
// Lo que no trae fecha (reacciones, solicitud aceptada, subidas de liga, fotos revisadas) se nota comparando
// con lo último que vio este celular; eso y lo ya visto se guardan aquí, en localStorage noti_{uid}.
const DIA = 864e5, MES = 30 * DIA, TITAN = LIGAS.findIndex((l) => l.img === 'titan');
const COLOR = { bronce: '#c98a5a', plata: '#a8b3c7', oro: '#facc15', cristal: '#8b5cf6', maestro: '#c3cad8', campeon: '#ef4444', titan: '#fbbf24', leyenda: '#22d3ee' };
const usr = (uid) => S.users.find((u) => u.uid === uid);
const nomJ = (id) => esc(JUEGOS.find((x) => x.id === id)?.n || 'Trivia');

// ---------- Lo que recuerda este celular ----------
let mem = null, de = ''; const demos = {};
const nueva = () => ({ ini: Date.now(), visto: Date.now() - DIA, lig: {}, pend: [], fp: false, rev: {}, re: {}, it: [] });
function memoria() {
  const uid = S.yo.uid; if (mem && de === uid) return mem;
  de = uid; mem = null;
  if (D.demo) return (mem = demos[uid] ||= { ...nueva(), ...ejemplos(uid) }); // en la vista previa no se guarda: cada vez que se abre salen los ejemplos (pero sí al cambiar de cuenta)
  try { const x = JSON.parse(localStorage.getItem(`noti_${uid}`)); if (x?.ini) mem = { ...nueva(), ...x }; } catch { /* sin almacenamiento */ }
  return (mem ||= nueva());
}
const guardar = () => { if (!D.demo) try { localStorage.setItem(`noti_${de}`, JSON.stringify(mem)); } catch { /* sin almacenamiento */ } };
function ejemplos(uid) {
  const h = 36e5, t = Date.now();
  // Fotos de misiones de la cuenta de miembro (demo-publicaciones.js): en proceso, aprobada y rechazada
  const mis = uid === 'u0' ? [{ id: 'rev-mi1', k: 'foto', q: 'publicaciones', pub: 'mi1', mas: 1, esp: 1, t: t - h / 60 }, { id: 'rev-mi2', k: 'foto', q: 'publicaciones', pub: 'mi2', mas: 1, ok: true, t: t - h / 30 }, { id: 'rev-mi3', k: 'foto', q: 'estados', pub: 'mi3', mas: 1, ok: false, mot: 'Sale alguien sin permiso', t: t - h / 20 }] : [];
  return { visto: t - 2.5 * h, rev: mis.length ? { mi1: 'publicaciones' } : {}, re: { p0: ['u1', 'u4', 'u6', 'u9', 'u13'] }, it: [
    { id: 're-p0', k: 're', pub: 'p0', u: 'u1', r: 1, t: t - h / 3 }, { id: 'lig-u1-4', k: 'lig', u: 'u1', i: 4, t: t - h }, { id: 'lig-u14-6', k: 'lig', u: 'u14', i: 6, t: t - 5 * h },
    { id: 'ami-u4', k: 'ami', u: 'u4', t: t - 6 * h }, { id: 'fp-1', k: 'foto', ok: true, q: 'perfil', t: t - 7 * h }, ...mis ] };
}

// ---------- Notar lo nuevo ----------
function notar() {
  if (!S.yo?.usuario || !S.users.length) return false;
  const m = memoria(), me = S.yo.uid, ahora = Date.now(), antes = JSON.stringify(m);
  const pon = (x) => { m.it = m.it.filter((y) => y.id !== x.id); m.it.push({ t: ahora, n: ahora, ...x }); };
  // Subidas de liga: de tus amigos, y de cualquiera que llegue a Titán o Leyenda (Obed)
  const amigos = new Set(amigosDe(me));
  S.users.forEach((u) => {
    if (u.uid === me) return;
    const i = liga(u.puntos).i, a = m.lig[u.uid];
    if (a === undefined || i > a) m.lig[u.uid] = i;
    if (a !== undefined && i > a && (amigos.has(u.uid) || i >= TITAN)) pon({ id: `lig-${u.uid}-${i}`, k: 'lig', u: u.uid, i, t: S.movs.find((x) => x.uid === u.uid && x.puntos > 0)?.fecha || ahora });
  });
  // Solicitudes que mandé y ya aceptaron
  const mias = (S.amistades || []).filter((a) => a.de === me);
  mias.filter((a) => a.estado === 'aceptada' && m.pend.includes(a.para)).forEach((a) => pon({ id: `ami-${a.para}`, k: 'ami', u: a.para }));
  if (S.amistades?.length) m.pend = mias.filter((a) => a.estado === 'pendiente').map((a) => a.para);
  // Foto de perfil revisada
  if (m.fp && !S.yo.fotoPend) pon({ id: `fp-${ahora}`, k: 'foto', q: 'perfil', ok: !S.yo.fotoMotivo });
  m.fp = !!S.yo.fotoPend;
  // Publicaciones y estados con foto: en espera de revisión y, en el mismo aviso, si se aprobó o no (Obed 2026-12-23). Y reacciones nuevas a mis publicaciones (un solo aviso por publicación)
  const revisa = (k, l) => {
    const r = {};
    l.forEach((p) => { const dos = k === 'publicaciones' && p.mision && ((S.estados || []).some((e) => e.id === p.id) || m.it.find((y) => y.id === `rev-${p.id}`)?.dos); // va también en tu estado: un solo aviso
      const x = { id: `rev-${p.id}`, k: 'foto', q: k, pub: p.id, ...(p.mision ? { mas: 1 } : {}), ...(dos ? { dos: 1 } : {}) };
      if (p.estado === 'revision') { r[p.id] = k; if (!m.rev[p.id]) pon({ ...x, esp: 1 }); } else if (m.rev[p.id]) pon({ ...x, ok: p.estado === 'activo', ...(p.motivo ? { mot: p.motivo } : {}) }); });
    m.it = m.it.filter((x) => !(x.esp && x.q === k && !r[x.pub])); // la canceló antes de que la revisaran
    m.rev = { ...Object.fromEntries(Object.entries(m.rev).filter(([, x]) => x !== k)), ...r };
  };
  if (S.misPubs) {
    revisa('publicaciones', S.misPubs);
    S.misPubs.forEach((p) => {
      const hay = Object.keys(p.reac || {}).filter((u) => u !== me), ya = m.re[p.id] || (p.fecha > m.ini ? [] : hay), nuevas = hay.filter((u) => !ya.includes(u));
      if (nuevas.length) pon({ id: `re-${p.id}`, k: 're', pub: p.id, u: nuevas.at(-1), r: p.reac[nuevas.at(-1)] });
      m.re[p.id] = [...new Set([...ya, ...hay])]; // si alguien quita y vuelve a poner su reacción, no avisa otra vez
    });
    Object.keys(m.re).forEach((id) => { if (!S.misPubs.some((p) => p.id === id) && !D.demo) delete m.re[id]; });
  }
  if (S.estados && S.misPubs) revisa('estados', S.estados.filter((e) => e.uid === me && !S.misPubs.some((p) => p.id === e.id)));
  m.it = m.it.filter((x) => x.t > ahora - MES);
  const cambio = JSON.stringify(m) !== antes; if (cambio) guardar();
  return cambio;
}

// ---------- Armar la lista ----------
function lista() {
  if (!S.yo) return [];
  const me = S.yo.uid, ahora = Date.now(), l = [], pon = (x) => l.push(x), amigos = new Set(amigosDe(me));
  memoria().it.forEach((x) => {
    if (x.u && !usr(x.u)) return;
    if (x.k === 're') { const p = (S.misPubs || []).find((y) => y.id === x.pub), q = Object.keys(p?.reac || {}).filter((u) => u !== me && usr(u)); if (!q.length) return; return pon({ ...x, p, u: q.includes(x.u) ? x.u : q[0], mas: q.length - 1 }); }
    pon(x);
  });
  (S.amistades || []).forEach((a) => { if (a.para === me && a.estado === 'pendiente' && usr(a.de)) pon({ id: `sol-${a.de}`, k: 'sol', u: a.de, t: a.fecha || 0 }); });
  (S.pubs || []).forEach((p) => { if (p.uid !== me && amigos.has(p.uid) && usr(p.uid)) pon({ id: `pub-${p.id}`, k: 'pub', u: p.uid, p, t: p.pub }); });
  S.movs.forEach((x) => { if (x.uid === me && x.puntos < 0 && !/reto/i.test(x.tarea)) pon({ id: `mov-${x.id}`, k: 'mov', m: x, t: x.fecha }); });
  const hoy = new Date().toLocaleDateString('en-CA');
  (S.especiales || []).forEach((e) => { if (e.estado === 'activo' && e.creador !== me && e.dias?.at(-1) >= hoy) pon({ id: `ev-${e.id}`, k: 'ev', e, t: e.revisado || e.creado || 0 }); });
  if (RETOS_ON()) misRetos().forEach((r) => {
    if (accionReto(r) === 'aceptar') { const u = r.propone || r.creador; if (retosAbiertos() && usr(u)) pon({ id: `rt-${r.id}`, k: 'rt', u, r, t: r.creado }); return; }
    const q = quePaso(r), rival = r.creador === me ? r.para || r.uids.find((u) => u !== me) : r.creador;
    if (q && q !== 'nadie' && usr(rival)) pon({ id: `fin-${r.id}`, k: 'fin', u: rival, r, q, t: Math.min(r.uids.every((u) => r.res?.[u]) ? Math.max(...Object.values(r.res).map((x) => x.fecha || 0)) || r.vence : r.vence || r.creado, ahora) });
  });
  // Mensajes privados sin leer: uno por persona; al leerlos se quitan solos. Los de grupo no salen (Obed 2026-12-22)
  (S.chats || []).forEach((c) => { const u = c.uids?.length === 2 && c.uids.find((x) => x !== me), num = u && usr(u) && c.ult ? nuevos(c) : 0; if (num) pon({ id: `msj-${c.id}`, k: 'msj', u, num, x: /^🗑️/.test(c.ult.x) ? '' : c.ult.x, t: c.ult.t }); });
  const inv = invitacionesDe().filter((r) => usr(r.creador)).sort((a, b) => b.creado - a.creado);
  if (inv.length) pon({ id: 'eq', k: 'eq', u: inv[0].creador, r: inv[0], mas: new Set(inv.map((r) => r.creador)).size - 1, t: inv[0].creado });
  return l.filter((x) => x.t > ahora - MES).sort((a, b) => b.t - a.t).slice(0, 80);
}
const nuevas = (l, corte) => l.filter((x) => (x.n || x.t) > corte);
export const cuantasNoti = () => (S.yo && S.users.length ? nuevas(lista(), memoria().visto).length : 0);
export const campana = () => { const n = cuantasNoti(); return `<button class="nt-camp" id="notis" aria-label="Notificaciones${n ? `, ${n} nuevas` : ''}"><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/></svg>${n ? `<i>${n > 99 ? '99+' : n}</i>` : ''}</button>`; };

// ---------- Dibujo ----------
const hace = (t) => { const m = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return m < 1 ? 'ahora' : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h` : m < 10080 ? `${Math.floor(m / 1440)} d` : fecha(t); };
const boton = (t, si) => `<button class="nt-bt${si ? ' si' : ''}">${t}</button>`;
const mini = (p) => { const f = p.foto ? fotoDe(p) : '', L = liga(usr(p.uid)?.puntos || 0); return `<span class="nt-mini" style="--m:${COLOR[L.img]}">${f ? `<img src="${esc(f)}" alt="">` : p.foto ? '📷' : `<span>${esc(p.texto.slice(0, 40))}</span>`}</span>`; };
// Foto en revisión (Obed 2026-12-23): el aviso es corto. Al tocarlo: aprobada, lleva a la publicación; en proceso o rechazada, sale una ventana con la información
const COSA = { perfil: 'foto de perfil', publicaciones: 'publicación', estados: 'estado' };
const resFoto = (x) => x.dos ? `Tu publicación y tu estado ${x.esp ? 'están en proceso' : `fueron ${x.ok ? 'aprobados' : 'rechazados'}`}` : `Tu ${COSA[x.q]} ${x.esp ? 'está en proceso' : `fue ${x.ok ? 'aprobad' : 'rechazad'}${x.q === 'estados' ? 'o' : 'a'}`}`;
function ventanaFoto(x) {
  const est = x.q === 'estados', lo = x.dos ? 'los' : est ? 'lo' : 'la', mot = x.mot || (x.q === 'perfil' ? S.yo.fotoMotivo : '');
  const correo = `mailto:${RESPONSABLE.correo}?subject=${encodeURIComponent(`LIBF: revisar mi ${COSA[x.q]}`)}&body=${encodeURIComponent(`Hola, soy @${S.yo.usuario}. Creo que hubo un error con mi foto: `)}`;
  const info = x.esp ? `<p>Un administrador ${lo} va a revisar antes de que se ${x.dos ? 'vean' : 'vea'}. Te avisamos cuando ${lo} revise.</p>${x.mas ? '<p class="nf-pt">⭐ Si se aprueba, ganas <b>+1 punto</b></p>' : ''}`
    : `${mot ? `<p class="nf-mot"><small>Motivo</small><b>${esc(mot)}</b></p>` : ''}${x.mas ? '<p>Los puntos de tu misión siguen igual.</p>' : ''}<p>Si crees que fue un error o hay algún problema, habla con un administrador o manda un mensaje.</p>`;
  const [ico, c] = dibujo(x), v = document.createElement('div'), tit = x.esp ? resFoto(x) : `Lo siento, ${resFoto(x).replace('Tu', 'tu')}`; v.className = 'nivel-pop'; v.style.setProperty('--k', c);
  v.innerHTML = `<div class="np-caja nf" role="dialog" aria-modal="true" aria-label="${tit}"><span class="nf-ico">${ico}</span><b>${tit}</b><img class="nf-img" alt="Tu foto" hidden>${info}${x.esp ? '' : `<a class="btn sec nf-msj" href="${esc(correo)}">✉️ Mandar un mensaje</a>`}<button class="np-x">Entendido</button></div>`;
  v.addEventListener('click', (e) => { 
    const ok = e.target.closest('.np-x'); if (e.target !== v && !ok) return; v.remove();
    // "Entendido" en una rechazada también quita su mensaje rojo de Comunidad (Obed 2026-12-23)
    if (ok && !x.esp && x.pub) [['publicaciones', S.misPubs], ['estados', S.estados]].forEach(([k, l]) => { if ((l || []).some((y) => y.id === x.pub && y.estado === 'no')) D.borrarPub(k, x.pub).catch((er) => console.error(er)); });
  });
  document.body.append(v);
  if (x.pub) D.fotoPub(x.q, x.pub).then((f) => { if (/^data:image\//.test(f || '')) { const i = v.querySelector('.nf-img'); i.src = f; i.hidden = false; } }).catch(() => {}); // si ya se borró, sale sin foto
}
function dibujo(x) {
  const n = x.u ? `<b>${esc(usr(x.u).nombre)}</b>` : '', mas = x.mas ? ` y <b>${x.mas} más</b>` : '', LG = x.k === 'lig' ? LIGAS[x.i] : null;
  switch (x.k) {
    case 'sol': return ['👤', '#3b82f6', `${n} te mandó una solicitud de amistad.`, `<span class="nt-dos"><button class="nt-bt si" data-amok="${esc(x.u)}">Aceptar</button><button class="nt-bt" data-amno="${esc(x.u)}" aria-label="Rechazar">✕</button></span>`];
    case 'msj': return ['💬', '#06b6d4', `${n} te mandó ${x.num > 1 ? `<b>${x.num} mensajes</b>` : 'un mensaje'}${x.x ? `: «${esc(x.x.length > 45 ? `${x.x.slice(0, 44)}…` : x.x)}»` : '.'}`, boton('Abrir', true)];
    case 'ami': return ['🤝', '#14b8a6', `${n} aceptó tu solicitud de amistad.`, boton('Ver')];
    case 're': return [['🙏', '❤️', '🔥', '🙌'][x.p.reac[x.u]] || '❤️', '#ec4899', `${n}${mas} ${x.mas ? 'reaccionaron' : 'reaccionó'} a tu publicación.`, mini(x.p)];
    case 'pub': return ['📷', '#8b5cf6', `${n} subió una publicación.`, mini(x.p)];
    case 'lig': return [x.i >= TITAN ? '👑' : '🏆', COLOR[LG.img], `${n} ${x.i >= TITAN ? 'llegó' : 'subió'} a <em>${esc(LG.n)}</em>. ${x.i >= TITAN ? '¡Toda la comunidad lo celebra!' : '¡Mándale felicidades!'}`, `<span class="nt-esc">${img(LG)}</span>`];
    case 'rt': return ['⚔️', '#7c3aed', x.r.propone && x.r.propone !== x.r.creador ? `${n} propone otro plazo para su duelo de <em>${nomJ(x.r.juego)}</em>.` : `${n} te retó a un duelo de <em>${nomJ(x.r.juego)}</em>.`, boton('Ver reto', true)];
    case 'eq': return ['🤝', '#14b8a6', x.mas ? `${n}${mas} te invitaron a jugar en equipo.` : `${n} te invitó a jugar <em>${nomJ(x.r.juego)}</em> en equipo.`, boton('Ver', true)];
    case 'fin': return ['⚔️', { gano: '#16a34a', perdio: '#ef4444', empate: '#64748b' }[x.q], `${n} y tú terminaron su duelo: <em class="${x.q}">${{ gano: '¡ganaste!', perdio: 'perdiste', empate: 'empate' }[x.q]}</em>`, boton('Resultado')];
    case 'foto': return x.esp ? ['⏳', '#f59e0b', `<b>${resFoto(x)}</b>`, boton('Ver')] : x.ok ? ['✅', '#22c55e', `<b>${resFoto(x)}</b>`, boton('Ver')] : ['🚫', '#ef4444', `<b>${resFoto(x)}</b>`, boton('Ver')];
    case 'mov': if (x.m.tarea === T_SEM) return ['📉', '#ef4444', `<b>Perdiste ${-x.m.puntos} puntos:</b> pasaste una semana sin hacer ninguna misión.`, boton('Ver')];
      if (x.m.tarea === T_LEY) return ['🏆', '#c04bff', '<b>Empezó un mes nuevo:</b> todas las Leyendas regresan a 22,000 puntos.', boton('Ver')]; { const q = /^Quitado: /.test(x.m.tarea), a = esc(x.m.tarea.replace(/^Quitado: /, '')); return ['➖', '#ef4444', `<b>Te quitaron ${-x.m.puntos} puntos:</b> ${q ? `la prueba de «${a}» no contó.` : `${a}.`}`, boton('Ver')]; }
    case 'ev': return ['📅', '#f59e0b', `<b>Evento especial nuevo:</b> ${esc(x.e.nombre)}.`, boton('Ver')];
  }
}
function fila(x, nueva) {
  const [ico, c, txt, der] = dibujo(x);
  return `<div class="nt${nueva ? ' nuevo' : ''}" style="--k:${c}" data-nt="${esc(x.id)}" role="button" tabindex="0">${x.u ? `<span class="nt-a">${av(usr(x.u))}<i>${ico}</i></span>` : `<span class="nt-g">${ico}</span>`}<p>${txt} <small>${hace(x.t)}</small></p>${der}</div>`;
}
let hoja = null, corte = 0, ultimo = '';
function pintar() {
  const l = lista(), nv = nuevas(l, corte), resto = l.filter((x) => !nv.includes(x)), cero = new Date().setHours(0, 0, 0, 0), sem = Date.now() - 7 * DIA;
  const parte = (t, xs, n) => (xs.length ? `<h3>${t}</h3>${xs.map((x) => fila(x, n)).join('')}` : '');
  const h = parte('Nuevas', nv, true) + parte('Hoy', resto.filter((x) => x.t >= cero)) + parte('Esta semana', resto.filter((x) => x.t < cero && x.t >= sem)) + parte('Este mes', resto.filter((x) => x.t < cero && x.t < sem))
    || '<div class="nt-nada"><span>🔔</span><b>Todavía no tienes notificaciones</b><p>Aquí verás solicitudes, reacciones, retos y lo nuevo de tus amigos.</p></div>';
  if (h !== ultimo) { ultimo = h; hoja.querySelector('.nt-lista').innerHTML = h; }
  if (nuevas(l, memoria().visto).length) { mem.visto = Date.now(); guardar(); }
}
export function abrirNotis(id) {
  if (hoja?.isConnected) return;
  notar(); corte = memoria().visto; mem.visto = Date.now(); guardar(); ultimo = ''; encolar(); cola = []; sobran = 0; quitar();
  hoja = document.createElement('div'); hoja.className = 'sheet full nt-hoja';
  hoja.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Notificaciones"><div class="nt-h"><button data-ntx="1" aria-label="Regresar">‹</button><h1>Notificaciones</h1></div><div class="nt-lista"></div></div>';
  hoja.addEventListener('click', async (e) => {
    if (e.target.closest('[data-ntx]')) { hoja.remove(); hoja = null; return render(); } // regresa a donde estaba, también a Minijuegos
    const am = e.target.closest('[data-amok],[data-amno]');
    if (am) { am.parentElement.querySelectorAll('button').forEach((b) => { b.disabled = true; }); await accionAmistad(am); ultimo = ''; if (hoja) pintar(); return; }
    const f = e.target.closest('[data-nt]'), x = f && lista().find((y) => y.id === f.dataset.nt); if (x) ir(x);
  });
  hoja.addEventListener('keydown', (e) => { if (['Enter', ' '].includes(e.key) && e.target.dataset.nt) { e.preventDefault(); e.target.click(); } });
  pintar(); document.body.append(hoja); render();
  // Si llegó tocando un aviso chiquito, ese brilla en la lista
  const f = id && hoja.querySelector(`[data-nt="${CSS.escape(id)}"]`); if (f) { f.scrollIntoView({ block: 'center' }); f.classList.add('nt-foco'); }
}
function cerrar() { hoja?.remove(); hoja = null; document.querySelector('#mj')?.remove(); render(); }
// Cada aviso lleva a su sección, no se queda en Mi liga (Obed 2026-12-22): cierra la lista, cambia de pestaña y baja hasta lo que toca.
// Repite unos momentos porque las fotos que van llegando mueven la pantalla; si la persona la toca, ya no la mueve.
let vuelta = 0;
function irA(tab, sel) {
  const v = ++vuelta; let toco = false; const suelta = () => { toco = true; };
  cerrar(); S.tab = tab; render();
  ['touchstart', 'wheel', 'mousedown'].forEach((n) => addEventListener(n, suelta, { once: true, passive: true }));
  if (!sel) return setTimeout(() => scrollTo(0, 0), 90);
  [90, 350, 800, 1500].forEach((ms) => setTimeout(() => {
    const el = v === vuelta && S.tab === tab && document.querySelector(sel); if (!el) return;
    el.classList.add('nt-foco'); if (!toco) el.scrollIntoView({ block: 'center' });
  }, ms));
  setTimeout(() => document.querySelectorAll('.nt-foco').forEach((x) => x.classList.remove('nt-foco')), 3200);
}
const cual = (id) => CSS.escape(id);
// "Publicaciones más recientes" de Mi liga: tocar una la abre en Comunidad y la resalta (Obed 2026-12-23). Sus botones (nombre y reacciones) siguen igual
document.addEventListener('click', (e) => {
  const c = !e.target.closest('button,a') && e.target.closest('.pr-l .pb[data-pub]'), p = c && (S.pubs || []).find((x) => x.id === c.dataset.pub);
  if (p) irAPub(p);
});
async function irAPub(p) {
  S.cmTab = 'pub'; irA('miembros', `main .pb[data-pub="${cual(p.id)}"]`); const v = vuelta;
  if ((S.pubs || []).some((x) => x.id === p.id)) return;
  const esta = await cargarHasta(p.id); if (v !== vuelta || S.tab !== 'miembros') return;
  if (esta) irA('miembros', `main .pb[data-pub="${cual(p.id)}"]`); else verPub(p); // muy vieja: se abre sola
}
function ir(x) {
  if (x.k === 're' || x.k === 'pub') return irAPub(x.p);
  if (x.k === 'msj') { S.cmTab = 'chats'; irA('miembros'); return abrirChat(x.u); }
  if (x.k === 'sol') { S.cmTab = 'amigos'; abrirSec('sol'); return irA('miembros', `.cm-sol:has([data-ver="${cual(x.u)}"])`); }
  if (x.k === 'ami') { S.cmTab = 'amigos'; abrirSec('ami'); return irA('miembros', `.cm-card:has([data-ver="${cual(x.u)}"])`); }
  if (x.k === 'lig') { S.filtro = 'todos'; return irA('ranking', `main .row[data-ver="${cual(x.u)}"]`); }
  // Juegos: abre Minijuegos y, encima, su parte de amigos o la Arena
  if (['rt', 'fin', 'eq'].includes(x.k)) {
    cerrar(); abrirMinijuegos();
    if (x.k === 'eq') return seccionEquipoAbierta() ? comoJugar(null, 'eq') : comoJugar(x.r.juego, 'eq');
    if (x.k === 'rt' || retosAbiertos()) comoJugar(null, 'rt'); if (x.k === 'fin') verReto(x.r); return;
  }
  if (x.k === 'ev') { S.misiones = true; return irA('liga', '.mis-card:has([data-info="evento"])'); }
  if (x.k === 'mov') return irA('liga', '.up');
  if (x.k === 'foto' && !x.ok) return ventanaFoto(x);
  if (x.q === 'perfil') return irA('perfil');
  const p = x.ok && x.q === 'publicaciones' && (S.misPubs || []).find((y) => y.id === x.pub); if (p) return irAPub(p);
  S.cmTab = 'pub'; irA('miembros');
}
// La llama render() cada vez que llegan datos: nota lo nuevo, actualiza el número y la lista si está abierta
let espera = 0;
export function revisarNotis() {
  clearTimeout(espera);
  espera = setTimeout(() => {
    if (!S.yo) { hoja?.remove(); hoja = null; mem = null; cola = []; sobran = 0; quitar(); return; }
    if (notar()) render();
    encolar();
    if (hoja?.isConnected) pintar();
  }, 300);
}
document.addEventListener('click', (e) => { if (e.target.closest('#notis')) abrirNotis(); });

// ---------- Avisos chiquitos al instante (Obed 2026-12-22) ----------
// Como el de los retos, cada uno con su color, debajo del aviso grande de salvos. Salen uno por uno: 5 s si es uno solo,
// 2.4 s si hay más esperando. Nunca encima de un juego o de otra ventana: esperan. Al tocarlos abren la lista de Notificaciones.
// Los duelos terminados no van aquí: ya tienen su aviso en resultados.js (también se acorta si hay otros esperando).
const SOLO = 5000, VARIOS = 2400, TOPE = 5;
let cola = [], sobran = 0, chip = null, salio = 0, tic = 0, rtDesde = 0, hechos = null, hechosDe = '', desde = 0;
const cuando = (x) => x.n || x.t;
function encolar() {
  if (!S.yo || !S.users.length || !D.dentro || S.verSus) return;
  const m = memoria(); if (hechosDe !== de) { hechos = {}; hechosDe = de; desde = Math.max(m.visto, m.sal || 0); }
  const l = lista().filter((x) => x.k !== 'fin' && cuando(x) > (hechos[x.id] || desde)).sort((a, b) => cuando(a) - cuando(b)); if (!l.length) return;
  l.forEach((x) => { hechos[x.id] = cuando(x); cola = cola.filter((y) => y.id !== x.id); cola.push(x); });
  m.sal = Math.max(m.sal || 0, ...l.map(cuando)); guardar();
  if (hoja) { cola = []; return; } // con la lista abierta ya los está viendo
  if (cola.length > TOPE) sobran += cola.splice(0, cola.length - TOPE).length; // muchos de golpe: los 5 más nuevos y luego "+3 avisos más"
  tic ||= setInterval(turno, 250);
}
function corto(x) {
  const n = x.u ? `<b>${esc(usr(x.u).nombre.split(' ')[0])}</b>` : '', y = x.mas ? ` y ${x.mas} más` : '';
  switch (x.k) {
    case 'sol': return `${n} te mandó solicitud`;
    case 'msj': return `${n} te mandó ${x.num > 1 ? `${x.num} mensajes` : 'un mensaje'}`;
    case 'ami': return `${n} aceptó tu solicitud`;
    case 're': return `${n}${y} ${x.mas ? 'reaccionaron' : 'reaccionó'} a tu publicación`;
    case 'pub': return `${n} subió una publicación`;
    case 'lig': return `${n} ${x.i >= TITAN ? 'llegó' : 'subió'} a <b>${esc(LIGAS[x.i].n)}</b>`;
    case 'rt': return `${n} te retó a un duelo`;
    case 'eq': return `${n}${y} te ${x.mas ? 'invitaron' : 'invitó'} a jugar`;
    case 'foto': return resFoto(x);
    case 'mov': return x.m.tarea === T_SEM ? `Perdiste <b>${-x.m.puntos} puntos</b>` : x.m.tarea === T_LEY ? 'Empezó un mes nuevo de Leyenda' : `Te quitaron <b>${-x.m.puntos} puntos</b>`;
    case 'ev': return `Evento nuevo: <b>${esc(x.e.nombre)}</b>`;
  }
}
function quitar() { if (!chip) return; const c = chip; chip = null; c.classList.remove('on'); setTimeout(() => c.remove(), 350); }
function mostrar(ico, color, txt, id) {
  const a = document.createElement('button'); a.id = 'nt-chip'; a.type = 'button'; a.style.setProperty('--k', color);
  a.innerHTML = `<span>${ico}</span><i>${txt}</i><small>· ver</small>${TACHE}`;
  // Si está el aviso de "¡Llegaste a Oro!", sale debajo para no taparlo
  const ln = document.getElementById('lnaviso')?.getBoundingClientRect(); if (ln && ln.right > 0 && ln.bottom > 48) a.style.top = `${ln.bottom + 6}px`;
  a.onclick = () => { quitar(); abrirNotis(id); }; // abre Notificaciones (Obed 2026-12-22)
  document.body.append(a); chip = a; salio = Date.now(); setTimeout(() => a.classList.add('on'), 40);
}
function turno() {
  const hay = cola.length + (sobran ? 1 : 0), libre = !document.hidden && !document.querySelector('.tm-pag,.nivel-pop,.cj-fondo,#vivo,.sheet:not(#mj),.cofre-anim,.db-lk,.eq-pop,.lectura');
  if (chip && !chip.isConnected) chip = null; // lo quitó deslizando
  if (chip?.classList.contains('desliza') || chip?.dataset.fuera) return;
  if (chip) { if (!libre || Date.now() - salio >= (hay ? VARIOS : SOLO)) quitar(); return; }
  if (!hay) { clearInterval(tic); tic = 0; rtDesde = 0; return; }
  const rt = document.getElementById('rt-aviso');
  if (rt) { rtDesde ||= Date.now(); if (Date.now() - rtDesde >= VARIOS) { rt.classList.remove('on'); setTimeout(() => rt.remove(), 500); rtDesde = 0; } return; }
  rtDesde = 0; if (!libre || document.getElementById('nt-chip')) return;
  if (!cola.length) { const n = sobran; sobran = 0; return mostrar('🔔', '#8b5cf6', `<b>+${n}</b> ${n === 1 ? 'aviso más' : 'avisos más'}`); }
  const c = cola.shift(), x = lista().find((y) => y.id === c.id); if (!x) return; // ya no aplica (por ejemplo, ya aceptó la solicitud)
  const [ico, color] = dibujo(x); mostrar(ico, color, corto(x), x.id);
}
// Vista previa: botón para ver uno de cada tipo
document.addEventListener('click', (e) => {
  if (!e.target.closest('#probavisos')) return;
  const ya = new Set(); quitar(); sobran = 0; cola = lista().filter((x) => { const k = x.k + (x.esp ? 'esp' : x.ok ?? ''); return x.k !== 'fin' && !ya.has(k) && ya.add(k); });
  tic ||= setInterval(turno, 250);
});
