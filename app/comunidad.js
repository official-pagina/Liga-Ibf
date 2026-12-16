import { hoy } from '../juegos.js';
import { liga } from './reglas.js';
import { esc, img, av, toast } from './utiles.js';
import { S, D } from './estado.js';
import { limpiarUsuario } from '../filtro.js';
// ---------- Comunidad: amigos, solicitudes y recomendados (Obed) ----------
// No se muestran todos los perfiles: tus amigos, quién te pidió amistad y algunos recomendados.
export const relacion = (uid) => {
  const me = S.yo.uid, a = (S.amistades || []).find((x) => (x.de === me && x.para === uid) || (x.de === uid && x.para === me));
  return !a ? null : a.estado === 'aceptada' ? 'amigo' : a.de === me ? 'enviada' : 'recibida';
};
export const amigosDe = (uid) => (S.amistades || []).filter((x) => x.estado === 'aceptada' && (x.de === uid || x.para === uid)).map((x) => (x.de === uid ? x.para : x.de));
export function recomendados(n = 6) {
  const me = S.yo.uid, mia = liga(S.yo.puntos).i, mios = new Set(amigosDe(me));
  return S.users.filter((u) => u.uid !== me && !['amigo', 'recibida'].includes(relacion(u.uid)))
    .map((u) => { const comunes = amigosDe(u.uid).filter((x) => mios.has(x)).length, d = Math.abs(liga(u.puntos).i - mia); return { u, comunes, score: comunes * 3 + (d === 0 ? 3 : d === 1 ? 2 : 0) + ((u.uid.charCodeAt(u.uid.length - 1) + hoy()) % 3) / 3 }; })
    .sort((a, b) => b.score - a.score).slice(0, n);
}
export function botonAmistad(uid) {
  const r = relacion(uid);
  return r === 'amigo' ? '<span class="cm-est ok">✓ Amigos</span>' : r === 'enviada' ? `<button class="cm-btn sec" data-amcancel="${esc(uid)}">⏳ Enviada</button>`
    : r === 'recibida' ? `<button class="cm-btn" data-amok="${esc(uid)}">Aceptar</button>` : `<button class="cm-btn" data-amadd="${esc(uid)}">➕ Agregar</button>`;
}
export const tarjeta = (u, extra = '') => { const L = liga(u.puntos); return `<div class="cm-card"><button class="cm-ver" data-ver="${esc(u.uid)}">${img(L)}<b>${esc(u.nombre)}</b>${u.usuario ? `<i class="cm-us">@${esc(u.usuario)}</i>` : ''}<small>${esc(L.nombre)} · ${u.puntos || 0} pts</small>${extra}</button>${botonAmistad(u.uid)}</div>`; };
export function vBuscar() {
  const q = (S.buscar || '').trim().toLowerCase();
  if (q.length < 3) return q ? '<p class="cm-vacio">Escribe al menos 3 letras.</p>' : '';
  const qn = limpiarUsuario(q).replace(/^@/, ''), l = S.users.filter((u) => u.uid !== S.yo.uid && (limpiarUsuario(u.nombre).includes(qn.replace(/\./g, '.')) || u.nombre.toLowerCase().includes(q) || (u.usuario || '').includes(qn))).slice(0, 8);
  return l.length ? `<div class="grid cm-grid">${l.map((u) => tarjeta(u)).join('')}</div>` : '<p class="cm-vacio">No encontramos a nadie con ese nombre.</p>';
}
export function vJovenes() {
  const me = S.yo.uid, amigos = amigosDe(me).map((id) => S.users.find((u) => u.uid === id)).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const recibidas = (S.amistades || []).filter((x) => x.para === me && x.estado === 'pendiente').map((x) => S.users.find((u) => u.uid === x.de)).filter(Boolean);
  const rec = recomendados();
  return `<div class="top"><h1>Comunidad</h1><small>${amigos.length} ${amigos.length === 1 ? 'amigo' : 'amigos'}</small></div>
  <input id="cmbuscar" class="cm-buscar" type="search" placeholder="🔎 Buscar por nombre o usuario" value="${esc(S.buscar || '')}" autocomplete="off"><div id="cmres">${vBuscar()}</div>
  ${recibidas.length ? `<h3 class="sec-t">📩 Te quieren agregar (${recibidas.length})</h3><div class="cm-sols">${recibidas.map((u) => `<div class="cm-sol"><button class="cm-ver fila" data-ver="${esc(u.uid)}">${av(u)}<span><b>${esc(u.nombre)}</b><small>${esc(liga(u.puntos).nombre)}</small></span></button><button class="cm-btn" data-amok="${esc(u.uid)}">Aceptar</button><button class="cm-btn sec" data-amno="${esc(u.uid)}">Rechazar</button></div>`).join('')}</div>` : ''}
  <h3 class="sec-t">👥 Mis amigos</h3>
  ${amigos.length ? `<div class="grid cm-grid">${amigos.map((u) => tarjeta(u)).join('')}</div>` : '<p class="cm-vacio">Todavía no tienes amigos aquí. ¡Agrega a alguien de los recomendados!</p>'}
  <h3 class="sec-t">✨ Recomendados para ti</h3>
  ${rec.length ? `<div class="grid cm-grid">${rec.map(({ u, comunes }) => tarjeta(u, comunes ? `<em class="cm-com">${comunes} ${comunes === 1 ? 'amigo' : 'amigos'} en común</em>` : '')).join('')}</div>` : '<p class="cm-vacio">Ya agregaste a todos. 🎉</p>'}
  <p class="aviso">Solo tus amigos podrán escribirte en privado. Los líderes cuidan la comunidad y pueden revisar los chats.</p>`;
}
export async function accionAmistad(b) {
  try {
    if (b.dataset.amadd) { await D.pedirAmistad(b.dataset.amadd); toast('Solicitud enviada'); }
    else if (b.dataset.amok) { await D.responderAmistad(b.dataset.amok, true); toast('¡Ahora son amigos! 🙌'); }
    else if (b.dataset.amno) { await D.responderAmistad(b.dataset.amno, false); toast('Solicitud rechazada'); }
    else if (b.dataset.amcancel) { await D.quitarAmistad(b.dataset.amcancel); toast('Solicitud cancelada'); }
    else if (b.dataset.amquitar) { await D.quitarAmistad(b.dataset.amquitar); toast('Lo quitaste de tus amigos'); }
  } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
}
