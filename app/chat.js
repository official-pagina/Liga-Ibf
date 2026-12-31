import { probo } from './probar.js';
import { seguro } from './seguro.js';
import { liga } from './reglas.js';
import { $, esc, img, av, toast } from './utiles.js';
import { S, D, render } from './estado.js';
import { ajeno, oculta, cerrado } from './acceso.js';
import { amigosDe, relacion } from './comunidad.js';
import { advertenciaRoja } from './perfil.js';
import { hace } from './publicaciones.js';
import { avisado } from './terminos.js';
import { prohibidoTexto } from '../filtro.js';
import { RIESGOS, riesgo } from './alertas.js';
import { marcaDeAgua, marcaVisible } from './seguridad.js';
import { confirmar } from './cuenta-lider.js';
const SEG_MSJ = { tit: '¿Borrar este mensaje?', txt: 'Se quita para todos en el chat. No se puede deshacer.', si: 'Sí, borrar' };
// ---------- Chat estilo videojuego (Obed 2026-12-22) ----------
// Un chat de grupo para todos y uno privado con cada amigo. El marco de cada mensaje lleva el color de la liga
// de quien escribe; los tuyos, además, van a la derecha con fondo verde. Un líder puede revisar los privados,
// y al hacerlo queda el aviso a la vista de los dos.
// Chat local: todos los de la misma ciudad (id 'local_' + clave de la ciudad; se pone en app/ciudad.js).
export const GRUPO = 'grupo', LOCAL = 'local', MAX_MSJ = 300;
const esLocal = (id) => id.startsWith('local_'), publico = (id) => id === GRUPO || esLocal(id);
const miLocal = () => (S.yo?.ciudad ? `local_${S.yo.ciudad.k}` : '');
const deCiudad = (k) => S.users.filter((u) => u.ciudad?.k === k);
const nomCiudad = (id) => deCiudad(id.slice(6))[0]?.ciudad.n || id.slice(6);
const RAPIDOS = ['🙌', '🙏', '🔥', '👏', '😂', '💪'];
const RAZONES = ['Me hace sentir incómodo', 'Groserías o insultos', 'Es una burla o falta de respeto', 'Pide teléfono o redes sociales', 'Otra cosa'];
export const idChat = (a, b) => [a, b].sort().join('_');
const quien = (uid) => (S.todos || S.users).find((u) => u.uid === uid) || (S.yo?.uid === uid ? S.yo : null);
const nom = (uid) => quien(uid)?.nombre || 'Miembro';
const color = (uid) => { const c = liga(quien(uid)?.puntos || 0).c; return `--c:${c};--c6:${c}73;--c3:${c}40`; };
const hora = (t) => new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
const dia = (t) => { const d = new Date(t).toDateString(), h = Date.now(); return d === new Date(h).toDateString() ? 'Hoy' : d === new Date(h - 864e5).toDateString() ? 'Ayer' : new Date(t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); };

let offChats = null;
export const oirChats = () => { if (!D.aprobado) return; offChats?.(); offChats = D.onChats((l) => { S.chats = l; render(); }, miLocal()) || null; }; // también al cambiar de ciudad
let offAlertas = null;
// Líder: alertas por frases de riesgo, y quién es menor de edad en cada una
async function ponerAlertas(l) {
  S.alertas = l.filter((a) => ajeno(a.de)); render(); S.menores ||= {};
  const faltan = [...new Set(l.flatMap((a) => [a.de, ...(publico(a.chat) ? [] : a.chat.split('_'))]))].filter((u) => S.menores[u] === undefined);
  if (!faltan.length) return;
  await Promise.all(faltan.map(async (u) => { try { S.menores[u] = await D.esMenor(u); } catch { /* sin dato: no se marca */ } })); render();
}
export const escucharChats = () => { oirChats(); offAlertas = D.onAlertas(ponerAlertas) || null; return () => { offAlertas?.(); offAlertas = null; S.alertas = undefined; S.menores = undefined; offChats?.(); offChats = null; S.chats = undefined; S.chatsRev = undefined; $('#chat')?.remove(); }; };

// ---------- Mensajes sin leer (se recuerda en este celular cuántos mensajes ya viste de cada chat) ----------
let mem = null;
const leidos = () => { if (mem) return mem; try { mem = D.demo ? { 'u0/grupo': 4, 'u0/u0_u6': 2 } : JSON.parse(localStorage.getItem('chLeido') || '{}'); } catch { mem = {}; } return mem; };
const clave = (id) => `${S.yo.uid}/${id}`;
function marcar(id, n) { const l = leidos(); if (l[clave(id)] === n) return; l[clave(id)] = n; if (!D.demo) try { localStorage.setItem('chLeido', JSON.stringify(l)); } catch { /* sin almacenamiento */ } }
export function nuevos(c) {
  if (c.ult?.u === S.yo.uid) return 0; // si el último es tuyo, ya lo viste
  const v = leidos()[clave(c.id)];
  if (v === undefined && publico(c.id) && !D.demo) { marcar(c.id, c.n || 0); return 0; } // celular nuevo: el grupo empieza al corriente
  return Math.max(0, (c.n || 0) - (v || 0));
}
export const sinLeer = () => (S.yo ? (S.chats || []).reduce((s, c) => s + nuevos(c), 0) : 0);
export const globito = (n) => (n ? `<em class="ch-n">${n > 99 ? '99+' : n}</em>` : '');

// Secciones que se abren y se cierran (el celular recuerda cómo las dejaste)
let abiertas = null;
const secAb = () => { if (!abiertas) try { abiertas = JSON.parse(localStorage.getItem('chSec') || '{}'); } catch { abiertas = {}; } return abiertas; };
const seccion = (id, t, n, nuevosN, dentro) => { const ab = !!secAb()[id]; return `<section class="ch-grp ${id}${ab ? ' ab' : ''}"><button class="ch-sec${ab ? ' ab' : ''}" data-chsec="${id}" aria-expanded="${ab}"><b>${t}</b><small>${n}</small>${globito(nuevosN)}<i>›</i></button>${ab ? `<div class="ch-den">${dentro}</div>` : ''}</section>`; };
function avisoGlobal() {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = '<div class="np-caja ch-prox"><span>🌎🔒</span><b>Próximamente</b><p>Aquí podrás platicar con jóvenes de otras iglesias, ciudades y países.</p><button class="btn">Entendido</button></div>';
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.btn')) v.remove(); }); document.body.append(v);
}
function vFilaLocal() {
  const y = S.yo.ciudad; if (!y) return '<button class="ch-fila local" data-ciudad="chat"><span class="ch-ico">📍</span><span class="ch-tx"><b>Chat local</b><small>Pon tu ciudad para entrar</small></span></button>';
  const c = S.chats.find((x) => x.id === miLocal());
  return `<button class="ch-fila local" data-chat="${LOCAL}"><span class="ch-ico">📍</span><span class="ch-tx"><b>Chat local ${esc(y.n)}</b><small>${previa(c, true) || 'Todos los de tu ciudad'}</small></span><span class="ch-h">${c?.ult ? hace(c.ult.t) : ''}${c ? globito(nuevos(c)) : ''}</span></button>`;
}
// ---------- Pestaña Chats ----------
const previa = (c, grupo) => (c?.ult ? `${c.ult.u === S.yo.uid ? 'Tú: ' : grupo ? `${esc(nom(c.ult.u).split(' ')[0])}: ` : ''}${esc(c.ult.x)}` : '');
export function vChats() {
  if (!S.chats) return '<p class="cm-vacio">Cargando chats…</p>';
  const me = S.yo.uid, de = (id) => S.chats.find((c) => c.id === id), g = de(GRUPO) || { id: GRUPO, n: 0 }, ng = nuevos(g);
  const ids = [...new Set([...S.chats.filter((c) => !publico(c.id)).map((c) => c.uids.find((u) => u !== me)), ...amigosDe(me)])].filter(quien);
  const l = ids.map((uid) => ({ uid, c: de(idChat(me, uid)) })).sort((a, b) => (b.c?.ult?.t || 0) - (a.c?.ult?.t || 0) || nom(a.uid).localeCompare(nom(b.uid)));
  const sumaP = l.reduce((t, x) => t + (x.c ? nuevos(x.c) : 0), 0);
  // Orden de Obed: global y local arriba; luego Grupos y Privados, que se abren y se cierran
  return `<button class="ch-fila global" data-chglobal="1"><span class="ch-ico">🌎</span><span class="ch-tx"><b>Chat global</b><small>Próximamente</small></span><span class="ch-cand">🔒</span></button>
  ${vFilaLocal()}
  ${seccion('grupos', '👥 Grupos', 1, ng, `<button class="ch-fila grupo" data-chat="${GRUPO}"><span class="ch-ico">🔥</span><span class="ch-tx"><b>Jóvenes IBF</b><small>${previa(g, true) || 'El chat de todos. ¡Saluda!'}</small></span><span class="ch-h">${g.ult ? hace(g.ult.t) : ''}${globito(ng)}</span></button>`)}
  ${seccion('privados', '💬 Privados', l.length, sumaP, l.length ? l.map(({ uid, c }) => { const u = quien(uid), n = c ? nuevos(c) : 0; return `<button class="ch-fila${n ? ' nuevo' : ''}" data-chat="${esc(uid)}" style="${color(uid)}">${av(u)}<span class="ch-tx"><b>${esc(u.nombre)}</b><small>${previa(c) || 'Toca para escribirle'}</small></span><span class="ch-h">${c?.ult ? hace(c.ult.t) : ''}${globito(n)}</span></button>`; }).join('') : '<p class="cm-vacio">Cuando tengas amigos aquí, podrás escribirles en privado.</p>')}
  <p class="aviso">Solo tus amigos pueden escribirte en privado. Los administradores cuidan la comunidad y pueden revisar los chats; si revisan uno privado, les sale el aviso a los dos.</p>`;
}

// En el perfil de otra persona: los grupos donde están los dos (el de todos y el de su ciudad)
const gruposComun = (uid) => (quien(uid) ? [{ id: GRUPO, n: 'Jóvenes IBF', ico: '🔥', m: S.users.length }, ...(S.yo.ciudad && quien(uid).ciudad?.k === S.yo.ciudad.k ? [{ id: LOCAL, n: `Chat local ${S.yo.ciudad.n}`, ico: '📍', m: deCiudad(S.yo.ciudad.k).length }] : [])] : []);
export function vGruposComun(uid) {
  if (uid === S.yo.uid) return '';
  const l = gruposComun(uid);
  return l.length ? `<h3 class="sec-t">👥 ${l.length === 1 ? '1 grupo' : `${l.length} grupos`} en común</h3>${l.map((g) => `<button class="ch-fila ${g.id}" data-chat="${esc(g.id)}"><span class="ch-ico">${g.ico}</span><span class="ch-tx"><b>${esc(g.n)}</b><small>${g.m} miembros · Toca para abrir</small></span></button>`).join('')}` : '';
}

// ---------- Conversación ----------
export function abrirChat(con, { revisa } = {}) {
  if (cerrado()) return;
  if (!revisa && !avisado('chat', () => abrirChat(con))) return;
  $('#chat')?.remove();
  const me = S.yo.uid, id = revisa ? revisa.id : con === GRUPO ? GRUPO : con === LOCAL ? miLocal() : idChat(me, con), grupo = publico(id), u = grupo || revisa ? null : quien(con);
  let limite = 50, l = null, off = null, resp = null, abajo = true, mandando = false;
  const v = document.createElement('div'); v.id = 'chat'; v.className = 'sheet full ch-hoja';
  const puede = () => grupo || relacion(con) === 'amigo';
  const caraDe = grupo ? `<span class="ch-ico">${esLocal(id) ? '📍' : '🔥'}</span>` : revisa ? '<span class="ch-ico">🛡️</span>' : av(u);
  const titulo = esLocal(id) ? `Chat local ${nomCiudad(id)}` : grupo ? 'Jóvenes IBF' : revisa ? revisa.uids.map((x) => nom(x).split(' ')[0]).join(' y ') : u.nombre;
  v.innerHTML = `<div class="ch-caja" role="dialog" aria-modal="true" aria-label="Chat"><header class="ch-top"><button data-h="x" aria-label="Regresar">‹</button>${u ? `<button class="ch-quien" data-ver="${esc(con)}">${caraDe}<span><b>${esc(titulo)}</b><small>${u.usuario ? `@${esc(u.usuario)}` : esc(liga(u.puntos).nombre)}</small></span></button>` : `<div class="ch-quien">${caraDe}<span><b>${esc(titulo)}</b><small>${esLocal(id) ? `${((n) => `${n} ${n === 1 ? 'miembro' : 'miembros'}`)(deCiudad(id.slice(6)).length)}` : grupo ? `${S.users.length} miembros` : 'Estás revisando este chat'}</small></span></div>`}${esLocal(id) && !revisa ? '<button class="ch-ciu" data-ciudad="1" aria-label="Cambiar mi ciudad">✏️</button>' : ''}</header>
    <div class="ch-ms" id="chms"><p class="cm-vacio">Cargando…</p></div><div class="ch-pie"></div></div>`;
  const ms = v.querySelector('#chms'), pie = v.querySelector('.ch-pie');
  // En privado, debajo de un mensaje de riesgo que te mandaron: recordatorio de que puedes reportarlo (solo tú lo ves)
  const tip = (m) => {
    if (grupo || revisa || m.rev || m.u === me) return ''; const k = riesgo(m.x); if (!k) return '';
    respaldo(id, m, k);
    return k === 'ayuda' ? '<p class="ch-tip"><span>💛 Puede necesitar ayuda. Avísale hoy a un adulto de confianza. Si hay peligro, llamen al 911.</span></p>' : `<p class="ch-tip"><span>🛡️ ¿Te incomoda este mensaje? No tienes que contestar.</span><button data-tip="${esc(m.id)}">Reportar</button></p>`;
  };
  const vMsj = (m) => {
    if (m.rev) return `<p class="ch-av">🛡️ Un administrador revisó este chat<br>el ${new Date(m.t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}, ${hora(m.t)}</p>`;
    const mio = m.u === me, U = quien(m.u), cta = {}; Object.values(m.reac || {}).forEach((r) => { if (RAPIDOS[r]) cta[r] = (cta[r] || 0) + 1; });
    return `<div class="ch-l${mio ? ' yo' : ''}" style="${color(m.u)}">${mio ? '' : `<button class="ch-esc" data-ver="${esc(m.u)}" aria-label="Ver perfil de ${esc(nom(m.u))}">${img(liga(U?.puntos || 0))}</button>`}<div class="ch-b" data-msj="${esc(m.id)}" role="button" tabindex="0">${grupo || revisa ? `<u>${mio ? 'Tú' : esc(nom(m.u))}</u>` : ''}${m.re ? `<q><b>${m.re.u === me ? 'Tú' : esc(nom(m.re.u).split(' ')[0])}</b>${esc(m.re.x)}</q>` : ''}<span>${esc(m.x)}</span><i>${hora(m.t)}</i>${Object.keys(cta).length ? `<div class="ch-re">${Object.entries(cta).map(([r, n]) => `<em${m.reac[me] === +r ? ' class="mi"' : ''}>${RAPIDOS[r]}${n > 1 ? ` ${n}` : ''}</em>`).join('')}</div>` : ''}</div></div>`;
  };
  const pinta = () => {
    let d = '';
    const h = ms.scrollHeight - ms.scrollTop;
    ms.innerHTML = `${l.length >= limite ? '<button class="cm-btn sec ch-mas" data-h="mas">Ver anteriores</button>' : `<p class="ch-nota">${esLocal(id) ? 'Aquí hablan los de tu ciudad. No des tu dirección ni tu teléfono 🙂' : grupo ? 'Este es el chat de todos. Sé amable 🙂' : revisa ? 'Los dos ya tienen el aviso de que lo revisaste.' : 'Sé amable 🙂. Los administradores pueden revisar este chat.'}</p>`}${l.map((m) => { const x = dia(m.t), s = x === d ? '' : `<p class="ch-dia">${x}</p>`; d = x; return s + vMsj(m) + tip(m); }).join('')}`;
    ms.scrollTop = abajo ? ms.scrollHeight : ms.scrollHeight - h;
  };
  const pintaPie = () => {
    const k = revisa ? 'rev' : puede() ? 'si' : 'no'; if (pie.dataset.k === k) return; pie.dataset.k = k;
    pie.innerHTML = k === 'rev' ? '<p class="ch-nota">Solo puedes leer y borrar mensajes.</p>' : k === 'no' ? '<p class="ch-nota">Ya no son amigos, así que no pueden escribirse.</p>'
      : `<div class="ch-resp" hidden></div><div class="ch-emo">${RAPIDOS.map((x) => `<button data-emo="${x}" aria-label="Poner ${x}">${x}</button>`).join('')}</div><form class="ch-form"><input id="chtx" maxlength="${MAX_MSJ}" placeholder="Escribe un mensaje…" autocomplete="off" enterkeyhint="send" aria-label="Mensaje"><button aria-label="Enviar">➤</button></form>`;
  };
  const responder = (m) => { resp = m; const r = pie.querySelector('.ch-resp'); if (!r) return; r.hidden = !m; r.innerHTML = m ? `<span><b>↩️ ${m.u === me ? 'Tu mensaje' : esc(nom(m.u))}</b>${esc(m.x)}</span><button data-h="noresp" aria-label="No responder">✕</button>` : ''; if (m) pie.querySelector('#chtx').focus(); };
  const leido = () => { if (!revisa) { const c = (S.chats || []).find((x) => x.id === id); if (c) marcar(id, c.n || 0); } };
  const oir = () => { off?.(); off = D.onMsjs(id, (x) => { l = x; pintaPie(); pinta(); }, limite); };
  // El teclado del celular tapa la parte de abajo: la hoja se ajusta a lo que sí se ve
  const vv = window.visualViewport, ajusta = () => { v.style.height = `${vv.height}px`; v.style.top = `${vv.offsetTop}px`; if (abajo) ms.scrollTop = ms.scrollHeight; };
  vv?.addEventListener('resize', ajusta); vv?.addEventListener('scroll', ajusta);
  const reloj = setInterval(leido, 700);
  new MutationObserver((_, o) => { if (v.isConnected) return; o.disconnect(); off?.(); clearInterval(reloj); vv?.removeEventListener('resize', ajusta); vv?.removeEventListener('scroll', ajusta); if (S.yo) render(); }).observe(document.body, { childList: true });
  ms.addEventListener('scroll', () => { abajo = ms.scrollHeight - ms.scrollTop - ms.clientHeight < 60; });
  // Dejar el dedo (o tocar) un mensaje abre sus opciones
  let dedo = 0;
  const opciones = (e) => { clearTimeout(dedo); const b = e.target.closest('.ch-b'), m = b && l?.find((x) => x.id === b.dataset.msj); if (m && !$('.ch-menu')) menu(m); };
  ms.addEventListener('pointerdown', (e) => { clearTimeout(dedo); if (e.target.closest('.ch-b')) dedo = setTimeout(() => opciones(e), 420); });
  ['pointerup', 'pointercancel', 'pointermove'].forEach((n) => ms.addEventListener(n, (e) => { if (n !== 'pointermove' || Math.abs(e.movementY) > 3) clearTimeout(dedo); }));
  ms.addEventListener('contextmenu', (e) => { if (e.target.closest('.ch-b')) { e.preventDefault(); opciones(e); } });
  ms.addEventListener('keydown', (e) => { if (e.key === 'Enter') opciones(e); });
  v.addEventListener('click', (e) => {
    if (e.target.closest('.ch-b')) return opciones(e);
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.h === 'x') v.remove();
    else if (b.dataset.tip) { const m = l?.find((x) => x.id === b.dataset.tip); if (m) menu(m, true); }
    else if (b.dataset.h === 'mas') { limite += 50; abajo = false; oir(); }
    else if (b.dataset.h === 'noresp') responder(null);
    else if (b.dataset.emo) { const i = pie.querySelector('#chtx'); if (i.value.length + 2 <= MAX_MSJ) i.value += b.dataset.emo; }
  });
  v.addEventListener('submit', async (e) => {
    e.preventDefault();
    const i = pie.querySelector('#chtx'), x = i.value.trim().replace(/\s+/g, ' '); if (!x || mandando || oculta()) return;
    const mal = prohibidoTexto(x); if (mal) return advertenciaRoja(mal);
    mandando = true; const re = resp && { u: resp.u, x: resp.x.slice(0, 80) };
    i.value = ''; abajo = true;
    try { responder(null); await D.mandarMsj(id, x, re, grupo ? [] : [me, con].sort()); }
    catch (z) { console.error(z); if (!i.value) i.value = x; toast('No se pudo enviar. Revisa tu internet.'); }
    mandando = false;
  });
  function menu(m, reportar) {
    const mio = m.u === me, p = document.createElement('div'); p.className = 'nivel-pop ft-menu ch-menu';
    p.innerHTML = `<div class="np-caja"><p class="ch-cita">${esc(m.x)}</p>
      ${revisa || !puede() ? '' : `<div class="ch-emo">${RAPIDOS.map((x, r) => `<button data-r="${r}" class="${m.reac?.[me] === r ? 'mi' : ''}" aria-label="Reaccionar ${x}">${x}</button>`).join('')}</div><button class="ft-op" data-m="resp"><span>↩️</span><span><b>Responder</b></span></button>`}
      ${mio || revisa ? '' : '<button class="ft-op" data-m="rep"><span>🚩</span><span><b>Reportar a un administrador</b><small>Un administrador lo va a revisar</small></span></button>'}
      ${D.lider && ajeno(m.u) ? '<button class="ft-op" data-m="borrar"><span>🗑️</span><span><b>Borrar mensaje</b><small>Se quita para todos</small></span></button>' : ''}<button class="np-x">Cerrar</button></div>`;
    const vRazones = `<b>¿Qué tiene de malo?</b>${RAZONES.map((r) => `<button class="ft-op" data-raz="${esc(r)}"><span>🚩</span><span><b>${esc(r)}</b></span></button>`).join('')}<button class="np-x">Cancelar</button>`; if (reportar) p.firstChild.innerHTML = vRazones;
    const abierto = Date.now(), haz = async (f, ok, no) => { try { await f(); if (ok) toast(ok); } catch (x) { console.error(x); toast(no); } p.remove(); };
    p.addEventListener('click', (e) => {
      if (Date.now() - abierto < 350) return; // el mismo toque que lo abrió
      const b = e.target.closest('button'); if (e.target === p || b?.classList.contains('np-x')) return p.remove(); if (!b) return;
      if (b.dataset.r) haz(() => D.reacMsj(id, m.id, m.reac?.[me] === +b.dataset.r ? null : +b.dataset.r).then(() => probo('reac')), '', 'No se pudo guardar. Revisa tu internet.');
      else if (b.dataset.m === 'resp') { p.remove(); responder(m); }
      else if (b.dataset.m === 'borrar') { p.remove(); seguro(SEG_MSJ).then((si) => si && haz(() => D.borrarMsj(id, m), 'Listo, se borró', 'No se pudo borrar. Revisa tu internet.')); }
      else if (b.dataset.m === 'rep') p.firstChild.innerHTML = vRazones;
      else if (b.dataset.raz) { b.disabled = true; haz(() => D.reportar({ chat: id, msj: m.id, t: m.t, de: m.u, motivo: b.dataset.raz, juego: esLocal(id) ? 'mensaje en el chat local' : grupo ? 'mensaje en el grupo' : 'mensaje privado', pregunta: m.x }), 'Listo, un administrador lo va a revisar', 'No se pudo mandar. Revisa tu internet.'); }
    });
    document.body.append(p);
  }
  v.querySelector('.ch-caja').append(marcaDeAgua(S.yo.usuario)); v.querySelector('.ch-quien').after(marcaVisible(S.yo.usuario));
  document.body.append(v); if (vv) ajusta(); pintaPie(); oir(); leido();
}

// Manda la alerta desde el celular de quien recibe, una sola vez por mensaje
const mandadas = new Set();
function respaldo(id, m, k) {
  if (mandadas.has(m.id)) return; mandadas.add(m.id);
  let l = []; try { l = JSON.parse(localStorage.getItem('chAlertas') || '[]'); } catch { /* sin almacenamiento */ }
  if (l.includes(m.id)) return;
  const listo = () => { try { localStorage.setItem('chAlertas', JSON.stringify([...l, m.id].slice(-200))); } catch { /* sin almacenamiento */ } };
  D.alertar(id, m, k).then(listo, (x) => { if (x?.code === 'permission-denied') listo(); }); // ya existía
}

// ---------- Líder: alertas, mensajes reportados y revisar un chat privado ----------
const menor = (u) => (S.menores?.[u] ? ' <em class="al-men">Menor</em>' : '');
function vAlerta(a) {
  const priv = !publico(a.chat), para = priv ? a.chat.split('_').find((u) => u !== a.de) : '', [ico, txt] = RIESGOS[a.k] || ['⚠️', 'Mensaje por revisar'];
  return `<div class="card reporte ch-al${a.k === 'ayuda' ? ' ayuda' : ''}"><b>${ico} ${esc(txt)}</b><small><button class="fi-nom" data-ficha="${esc(a.de)}">${esc(nom(a.de))}</button>${menor(a.de)} → ${priv ? `${esc(nom(para))}${menor(para)}` : esLocal(a.chat) ? 'chat local' : 'grupo'} · ${hace(a.t)}</small><p>${esc(a.x)}</p>
    <div class="nr-btns"><button class="btn sec" data-alok="${esc(a.id)}">✓ Está bien</button>${priv && !a.chat.split('_').includes(S.yo.uid) ? `<button class="btn sec" data-alver="${esc(a.chat)}">🛡️ Ver chat</button>` : ''}<button class="btn sec nr-no" data-albaja="${esc(a.id)}">🗑️ Borrar</button></div></div>`;
}
export function vChatLider() {
  const rs = (S.reportes || []).filter((r) => r.chat), l = (S.chatsRev || []).filter((c) => !publico(c.id) && !c.uids.includes(S.yo.uid)), loc = (S.chatsRev || []).filter((c) => esLocal(c.id));
  const al = S.alertas || [], nr = rs.length + al.length;
  return `<details class="misiones${nr ? ' alerta' : ''}" id="chatrev"${S.chatAb ? ' open' : ''} style="margin-top:22px"><summary><span>Chats</span><small>${nr ? `🚩 ${nr} por revisar` : 'Sin reportes'}</small></summary><div class="tareas">
  ${al.length ? `<h3 class="sec-t">Mensajes de riesgo</h3>${al.map(vAlerta).join('')}<p class="aviso">La app reconoce frases, no intenciones: puede ser algo normal. Lee el mensaje antes de decidir.</p>` : ''}
  ${rs.length ? '<h3 class="sec-t">Reportados</h3>' : ''}
  ${rs.map((r) => `<div class="card reporte"><b>🚩 ${esc(r.motivo)}</b><small>${esc(r.juego)} de <button class="fi-nom" data-ficha="${esc(r.de)}">${esc(nom(r.de))}</button> · lo reportó ${esc(r.nombre)} · ${hace(r.fecha)}</small><p>${esc(r.pregunta)}</p>
    <div class="nr-btns"><button class="btn sec" data-chdeja="${esc(r.id)}">✓ Está bien</button><button class="btn sec nr-no" data-chbaja="${esc(r.id)}">🗑️ Borrarlo</button></div></div>`).join('')}
  ${loc.length ? `<h3 class="sec-t">Chats locales</h3>${loc.map((c) => `<div class="ch-rev"><span><b>📍 Chat local ${esc(nomCiudad(c.id))}</b><small>${c.n || 0} mensajes · ${c.ult ? hace(c.ult.t) : ''}</small></span><button class="cm-btn sec" data-chrev="${esc(c.id)}">Abrir</button></div>`).join('')}` : ''}
  <h3 class="sec-t">Chats privados</h3>
  ${!S.chatsRev ? '<p class="empty">Cargando…</p>' : l.length ? l.map((c) => `<div class="ch-rev"><span><b>${c.uids.map((x) => esc(nom(x))).join(' y ')}</b><small>${c.n || 0} mensajes · ${c.ult ? hace(c.ult.t) : ''}</small></span><button class="cm-btn sec" data-chrev="${esc(c.id)}">🛡️ Revisar</button></div>`).join('') : '<p class="empty">Todavía no hay chats privados entre otros miembros.</p>'}
  <p class="aviso">Al revisar un chat privado, a los dos les sale el aviso con la fecha y la hora.</p></div></details>`;
}
const cargarRev = async () => { try { S.chatsRev = await D.chatsLider(); } catch (x) { console.error(x); S.chatsRev = []; toast('No se pudo cargar. Revisa tu internet.'); } render(); };
function confirmarRevision(c) {
  const v = document.createElement('div'); v.className = 'nivel-pop ft-menu';
  v.innerHTML = `<div class="np-caja"><b>¿Revisar el chat de ${c.uids.map((x) => esc(nom(x).split(' ')[0])).join(' y ')}?</b><small>A los dos les saldrá el aviso de que un administrador lo revisó.</small><button class="btn" data-si="1">🛡️ Sí, revisarlo</button><button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.classList.contains('np-x')) return v.remove(); if (!b) return; b.disabled = true; const n = c.uids.map((x) => nom(x)).join(' y ');
    if (!(await confirmar(`abrir el chat privado de <b>${esc(n)}</b>`))) { b.disabled = false; return; }
    try { await D.avisarRevision(c.id, n); v.remove(); abrirChat(null, { revisa: c }); } catch (x) { console.error(x); toast('No se pudo abrir. Revisa tu internet.'); b.disabled = false; } // primero el aviso, luego el chat
  });
  document.body.append(v);
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'chatrev' && S.chatAb !== e.target.open) { S.chatAb = e.target.open; if (S.chatAb) cargarRev(); } }, true);

document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if (d.chglobal) avisoGlobal();
    else if (d.chsec) { secAb()[d.chsec] = !secAb()[d.chsec]; try { localStorage.setItem('chSec', JSON.stringify(abiertas)); } catch { /* sin almacenamiento */ } render(); }
    else if (d.chat) { b.closest('.sheet')?.remove(); abrirChat(d.chat); }
    else if (d.chrev) { const c = S.chatsRev?.find((x) => x.id === d.chrev); if (c) esLocal(c.id) ? abrirChat(null, { revisa: c }) : confirmarRevision(c); }
    else if (d.alok) { await D.cerrarAlerta(d.alok); toast('Listo, se queda'); }
    else if (d.alver) confirmarRevision({ id: d.alver, uids: d.alver.split('_') });
    else if (d.albaja) { const a = S.alertas.find((x) => x.id === d.albaja); if (a && await seguro(SEG_MSJ)) { await D.borrarMsj(a.chat, { id: a.msj, t: a.t, u: a.de }); await D.cerrarAlerta(a.id); toast('Listo, se borró'); } }
    else if (d.chdeja) { await D.resolverReporte(d.chdeja); toast('Listo, se queda'); }
    else if (d.chbaja) { const r = S.reportes.find((x) => x.id === d.chbaja); if (r && await seguro(SEG_MSJ)) { await D.borrarMsj(r.chat, { id: r.msj, t: r.t, u: r.de }); await D.resolverReporte(r.id); toast('Listo, se borró'); } }
  } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
});
