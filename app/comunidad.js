import { seguro } from './seguro.js';
import { hoy } from '../juegos.js';
import { liga } from './reglas.js';
import { esc, img, av, toast } from './utiles.js';
import { S, D, render } from './estado.js';
import { oculta, esNueva, avisoNueva } from './acceso.js';
import { limpiarUsuario } from '../filtro.js';
import { vPublicaciones } from './publicaciones.js';
import { vChats, sinLeer, globito } from './chat.js';
// ---------- Comunidad: amigos, solicitudes y recomendados (Obed) ----------
// No se muestran todos los perfiles: tus amigos, quién te pidió amistad y algunos recomendados.
export const relacion = (uid) => {
  const me = S.yo.uid, a = (S.amistades || []).find((x) => (x.de === me && x.para === uid) || (x.de === uid && x.para === me));
  return !a ? null : a.estado === 'aceptada' ? 'amigo' : a.de === me ? 'enviada' : 'recibida';
};
export const amigosDe = (uid) => (S.amistades || []).filter((x) => x.estado === 'aceptada' && (x.de === uid || x.para === uid)).map((x) => (x.de === uid ? x.para : x.de));
export function recomendados(n = 6) {
  const me = S.yo.uid, mia = liga(S.yo.puntos).i, mios = new Set(amigosDe(me));
  return S.users.filter((u) => u.uid !== me && !esNueva(u) && !['amigo', 'recibida'].includes(relacion(u.uid)))
    .map((u) => { const comunes = amigosDe(u.uid).filter((x) => mios.has(x)).length, d = Math.abs(liga(u.puntos).i - mia); return { u, comunes, score: comunes * 3 + (d === 0 ? 3 : d === 1 ? 2 : 0) + ((u.uid.charCodeAt(u.uid.length - 1) + hoy()) % 3) / 3 }; })
    .sort((a, b) => b.score - a.score).slice(0, n);
}
export function botonAmistad(uid) {
  const r = relacion(uid);
  if (esNueva() || esNueva(S.users.find((u) => u.uid === uid))) return `<span class="cm-est">${esNueva() ? '🔒 Amigos: cuando te aprueben' : '🆕 Cuenta nueva'}</span>`;
  return r === 'amigo' ? '<span class="cm-est ok">✓ Amigos</span>' : r === 'enviada' ? `<button class="cm-btn sec" data-amcancel="${esc(uid)}">⏳ Enviada</button>`
    : r === 'recibida' ? `<button class="cm-btn" data-amok="${esc(uid)}">Aceptar</button>` : `<button class="cm-btn" data-amadd="${esc(uid)}">➕ Agregar</button>`;
}
// Tarjeta: su foto arriba sobre fondo oscuro y el escudo de su liga completo abajo, detrás de sus datos (comunidad.css)
export const tarjeta = (u, extra = '') => {
  const L = liga(u.puntos), amigo = relacion(u.uid) === 'amigo';
  return `<div class="cm-card lg-${L.img}"><div class="cm-in"><span class="cm-esc">${img(L)}</span><button class="cm-ver" data-ver="${esc(u.uid)}">${av(u)}<b>${esc(u.nombre)}</b>${u.usuario ? `<i class="cm-us">@${esc(u.usuario)}</i>` : ''}<small>${esc(L.nombre)} · ${u.puntos || 0} pts</small>${extra}</button>${amigo ? `<button class="cm-btn" data-chat="${esc(u.uid)}">💬 Mensaje</button>` : botonAmistad(u.uid)}</div></div>`;
};
export function vBuscar() {
  const q = (S.buscar || '').trim().toLowerCase();
  if (q.length < 3) return q ? '<p class="cm-vacio">Escribe al menos 3 letras.</p>' : '';
  const qn = limpiarUsuario(q).replace(/^@/, ''), l = S.users.filter((u) => u.uid !== S.yo.uid && !esNueva(u) && (limpiarUsuario(u.nombre).includes(qn.replace(/\./g, '.')) || u.nombre.toLowerCase().includes(q) || (u.usuario || '').includes(qn))).slice(0, 8);
  return l.length ? `<div class="grid cm-grid">${l.map((u) => tarjeta(u)).join('')}</div>` : '<p class="cm-vacio">No encontramos a nadie con ese nombre.</p>';
}
// Pestañas de Comunidad: Publicaciones, Amigos y Chats
export function vCabecera(n) {
  const t = S.cmTab || 'pub';
  return `<div class="top"><h1>Comunidad</h1>${D.admin ? '' : '<button class="pb-crear" id="pbcrear">＋ Crear</button>'}</div>
  <div class="cm-tabs">${[['pub', 'Publicaciones'], ['amigos', `Amigos${n ? ` (${n} 📩)` : ''}`], ['chats', `Chats${globito(sinLeer())}`]].map(([id, x]) => `<button data-cmtab="${id}" class="${t === id ? 'on' : ''}">${x}</button>`).join('')}</div>`;
}
// Secciones de Amigos en tarjeta de color: rosa solicitudes, verde amigos, azul recomendados (comunidad.css).
// Se abren y se cierran al tocar el título; empiezan abiertas y el celular recuerda las cerradas.
let cerradas = null;
const secCer = () => { if (!cerradas) try { cerradas = JSON.parse(localStorage.getItem('cmSec') || '{}'); } catch { cerradas = {}; } return cerradas; };
const cambiarSec = (id, cerrar) => { secCer()[id] = cerrar; try { localStorage.setItem('cmSec', JSON.stringify(cerradas)); } catch { /* sin almacenamiento */ } };
export const abrirSec = (id) => cambiarSec(id, false);
const seccion = (id, icono, titulo, nota, n, dentro) => {
  const ab = !secCer()[id];
  return `<section class="cm-sec ${id}${ab ? ' ab' : ''}" id="cm${id}"><h3><button class="cm-sec-h" data-cmsec="${id}" aria-expanded="${ab}"><i>${icono}</i><span><b>${titulo}</b><small>${nota}</small></span>${n ? `<em>${n}</em>` : ''}<u aria-hidden="true">›</u></button></h3>${ab ? `<div class="cm-sec-b">${dentro}</div>` : ''}</section>`;
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cmsec]'); if (!b) return;
  const id = b.dataset.cmsec; cambiarSec(id, !secCer()[id]); render();
  document.querySelector(`[data-cmsec="${id}"]`)?.focus({ preventScroll: true });
});
export function vJovenes() {
  const me = S.yo.uid, amigos = amigosDe(me).map((id) => S.users.find((u) => u.uid === id)).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const recibidas = (S.amistades || []).filter((x) => x.para === me && x.estado === 'pendiente').map((x) => S.users.find((u) => u.uid === x.de)).filter(Boolean);
  if (esNueva()) return `<div class="top"><h1>Comunidad</h1></div>${avisoNueva(true)}`;
  if ((S.cmTab || 'pub') === 'pub') return vCabecera(recibidas.length) + vPublicaciones();
  if (S.cmTab === 'chats') return vCabecera(recibidas.length) + vChats();
  const rec = recomendados();
  return `${vCabecera(recibidas.length)}
  <input id="cmbuscar" class="cm-buscar" type="search" placeholder="🔎 Buscar por nombre o usuario" value="${esc(S.buscar || '')}" autocomplete="off"><div id="cmres">${vBuscar()}</div>
  ${recibidas.length ? seccion('sol', '📩', 'Te quieren agregar', 'Acepta a quien conozcas', recibidas.length, `<div class="cm-sols">${recibidas.map((u) => `<div class="cm-sol lg-${liga(u.puntos).img}"><button class="cm-ver fila" data-ver="${esc(u.uid)}">${av(u)}<span><b>${esc(u.nombre)}</b><small>${esc(liga(u.puntos).nombre)}</small></span></button><button class="cm-btn" data-amok="${esc(u.uid)}">Aceptar</button><button class="cm-btn sec" data-amno="${esc(u.uid)}">Rechazar</button></div>`).join('')}</div>`) : ''}
  ${seccion('ami', '👥', 'Mis amigos', amigos.length ? 'Mándales un mensaje' : 'Aquí van a salir tus amigos', amigos.length, amigos.length ? `<div class="grid cm-grid">${amigos.map((u) => tarjeta(u)).join('')}</div>` : '<p class="cm-vacio">Todavía no tienes amigos aquí. ¡Agrega a alguien de los recomendados!</p>')}
  ${seccion('rec', '✨', 'Recomendados para ti', 'Agrega a más jóvenes', 0, rec.length ? `<div class="grid cm-grid">${rec.map(({ u, comunes }) => tarjeta(u, comunes ? `<em class="cm-com">${comunes} ${comunes === 1 ? 'amigo' : 'amigos'} en común</em>` : '')).join('')}</div>` : '<p class="cm-vacio">Ya agregaste a todos. 🎉</p>')}
  <p class="aviso">Solo tus amigos podrán escribirte en privado. Los administradores cuidan la comunidad y pueden revisar los chats.</p>`;
}
export async function accionAmistad(b) {
  try {
    if (b.dataset.amadd && !oculta()) { await D.pedirAmistad(b.dataset.amadd); toast('Solicitud enviada'); }
    else if (b.dataset.amok) { await D.responderAmistad(b.dataset.amok, true); toast('¡Ahora son amigos! 🙌'); }
    else if (b.dataset.amno) { await D.responderAmistad(b.dataset.amno, false); toast('Solicitud rechazada'); }
    else if (b.dataset.amcancel) { await D.quitarAmistad(b.dataset.amcancel); toast('Solicitud cancelada'); }
    else if (b.dataset.amquitar) { const u = S.users.find((x) => x.uid === b.dataset.amquitar); if (!(await seguro({ ico: '💔', tit: `¿Quitar a ${esc(u?.nombre || 'esta persona')} de tus amigos?`, txt: 'Ya no podrán escribirse en privado ni ver sus estados. Para volver a ser amigos, tendrás que mandarle otra solicitud y que la acepte.', si: 'Sí, quitar amigo' }))) return false; await D.quitarAmistad(b.dataset.amquitar); toast('Lo quitaste de tus amigos'); }
  } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
}
