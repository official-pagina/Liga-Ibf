import { S, D, render } from './estado.js';
import { $, esc, av, toast, fecha } from './utiles.js';
import { pedirCiudad } from './ciudad.js';
import { confirmar, vEntrarLider } from './cuenta-lider.js';
import { RESPONSABLE } from './terminos.js';
import { prohibidoTexto } from '../filtro.js';
import { advertenciaRoja } from './perfil.js';
// ---------- Quién puede entrar: el líder aprueba cada cuenta (Obed 2026-12-23) ----------
// Quien se registra dice su ciudad e iglesia y entra a jugar (acc = 'nueva'). Chats, amigos y publicaciones se abren cuando un líder la aprueba.
// Lo exigen las reglas: dentro() es que ya entró; aprobado(), que ya la revisaron.
// En la vista previa se muestra solo con APROBAR_ON; en la app real siempre está activo.
export const APROBAR_ON = true;
// Administrador oculto y líderes que juegan (Obed 2026-12-23): en la vista previa, solo con ROLES_ON; en la app real siempre está activo.
export const ROLES_ON = true;
// Un líder no revisa lo suyo; el administrador no juega, así que revisa todo
export const ajeno = (uid) => (D.demo && !ROLES_ON) || D.admin || uid !== S.yo?.uid;
// Fotos, publicaciones, privilegio y eventos: con el modo líder, Obed también aprueba lo suyo (2026-12-24)
export const revisable = (uid) => ajeno(uid) || !!D.modo?.puede;
export const esAdministrador = (uid) => (D.admin && uid === S.yo?.uid) || (S.lideresL || []).some((l) => l.uid === uid && l.rol === 'admin');
// La cuenta de administrador está oculta: no publica, no escribe ni agrega amigos
export const oculta = () => { if (D.admin) toast('Tu cuenta de administrador principal está oculta. Hazlo desde tu cuenta normal.'); return !!D.admin; };
export const esNueva = (u = S.yo) => u?.acc === 'nueva';
export const cerrado = () => { if (esNueva()) toast('Se abre cuando un administrador apruebe tu cuenta'); return esNueva(); };
export const avisoNueva = (corto) => (!esNueva() ? '' : `<div class="card ac-nueva"><b>${corto ? '🔒 Se abre cuando te aprueben' : '👋 ¡Hola! Ya puedes jugar'}</b><p>Un administrador va a revisar tu cuenta. Cuando la apruebe, se abren los chats, los amigos y las publicaciones.</p></div>`);
export const pasos = () => (D.demo && !APROBAR_ON ? 3 : 4); // pasos del registro: el 4 es iglesia y ciudad
export const IGLESIA = 'Jóvenes IBF';
export const accesoDe = (uid) => (S.accesos || []).find((a) => a.uid === uid);

export const vSuspendida = (salir = '') => `<div class="login ac-pag"><span class="ac-ico">⛔</span><h1>Tu cuenta está suspendida</h1><p>Un administrador la está revisando. Tus puntos y tu avance siguen guardados.</p><p class="aviso">Si crees que es un error, habla con un administrador o escribe a <b>${esc(RESPONSABLE.correo)}</b>.</p>${salir}</div>`;
document.addEventListener('click', (e) => { if (e.target.closest('#probsus')) { S.verSus = false; render(); } });
// La llama render(): '' si puede pasar
export function puertaAcceso() {
  const u = S.yo; if (D.dentro) return '';
  const salir = '<p><button class="link" id="salir">Cerrar sesión</button></p>', caja = (ico, t, x, mas = '') => `<div class="login ac-pag"><span class="ac-ico">${ico}</span><h1>${t}</h1><p>${x}</p>${mas}${salir}</div>`;
  if (D.admin) return `<div class="ac-pag">${vEntrarLider()}${salir}</div>`; // el administrador solo entra con Google
  if (u.acc === 'sus') return vSuspendida(salir);
  if (u.acc === 'no') return caja('🚪', 'Tu cuenta no fue aprobada', 'Si eres de la iglesia, habla con un administrador para que la revise otra vez.', `<p class="aviso">También puedes escribir a <b>${esc(RESPONSABLE.correo)}</b>.</p>`);
  return `<div class="login ac-pag"><span class="ac-ico">⛪</span><h1>¿De qué iglesia eres?</h1><p>Último paso y entras a jugar.</p>
  <form id="facceso"><label for="acig">Tu iglesia</label><select id="acig"><option>${IGLESIA}</option><option value="otra"${S.acOtra ? ' selected' : ''}>Otra iglesia</option></select>
    <div id="acotra"${S.acOtra ? '' : ' hidden'}><label for="acnom">¿Cuál?</label><input id="acnom" maxlength="60" placeholder="Nombre de tu iglesia" autocomplete="off"></div>
    <label>Tu ciudad</label><button type="button" class="ciu-btn" data-ciudad="1">📍 ${u.ciudad ? `<b>${esc(u.ciudad.n)}, ${esc(u.ciudad.e)}</b>` : 'Poner mi ciudad'}<span>›</span></button>
    <small class="aviso">Solo guardamos tu ciudad e iglesia, nunca tu dirección. Las ven los administradores.</small>
    <div class="err" id="acerr"></div><button class="btn">Entrar a LIBF</button></form>${salir}</div>`;
}
document.addEventListener('change', (e) => { if (e.target.id === 'acig') { S.acOtra = e.target.value === 'otra'; $('#acotra').hidden = !S.acOtra; } });
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'facceso') return; e.preventDefault();
  const err = $('#acerr'), n = S.acOtra ? $('#acnom').value.trim().replace(/\s+/g, ' ') : IGLESIA, mal = S.acOtra && prohibidoTexto(n);
  if (mal) return advertenciaRoja(mal);
  if (n.length < 3) return (err.textContent = 'Escribe el nombre de tu iglesia.');
  if (!S.yo.ciudad) { err.textContent = 'Falta tu ciudad.'; return pedirCiudad(); }
  const b = e.target.querySelector('.btn'); b.disabled = true;
  try { await D.pedirAcceso(n); toast('¡Listo! Ya estás en LIBF'); scrollTo(0, 0); }
  catch (x) { console.error(x); err.textContent = 'No se pudo mandar. Revisa tu internet.'; b.disabled = false; }
});

// ---------- Panel del líder ----------
export const ciudadDe = (u) => (u.ciudad ? `${u.ciudad.n}, ${u.ciudad.e}` : 'Sin ciudad');
const sinRevisar = (u) => !u.acc && !accesoDe(u.uid) && !esAdministrador(u.uid);
const dias = (t) => { const n = Math.floor((Date.now() - t) / 864e5); return n === 1 ? '1 día' : `${n} días`; };
function rechazar(u) {
  const v = document.createElement('div'); v.className = 'nivel-pop cl-conf';
  v.innerHTML = `<div class="np-caja" role="dialog" aria-modal="true"><span class="cl-ico">🚪</span><h3>¿Rechazar a ${esc(u.nombre)}?</h3><p>Ya no podrá entrar ni saldrá en el ranking. Se guarda lo que hizo. Si fue un error, la regresas en Seguridad de administradores.</p><button class="btn cl-rojo" data-si="1">Sí, rechazar</button><button class="btn sec" data-no="1">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.dataset.no) return v.remove(); if (!b) return; b.disabled = true;
    try { await D.ponerAcceso(u, 'no'); v.remove(); toast('Listo, cuenta rechazada'); } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); b.disabled = false; }
  });
  document.body.append(v);
}
export function vAprobar() {
  if (D.demo && !APROBAR_ON || !S.accesos) return '';
  const T = S.todos || [], viejas = T.filter(sinRevisar), l = S.accesos.filter((a) => a.estado === 'pendiente').map((a) => ({ a, u: T.find((x) => x.uid === a.uid) })).filter((x) => x.u?.usuario).sort((x, y) => x.a.t - y.a.t);
  // Cuentas sin pedir entrar todavía: las que ya existían antes, o quien se quedó a medias al registrarse
  return `${viejas.length ? `<div class="card ac-viejas"><b>👥 ${viejas.length} ${viejas.length === 1 ? 'cuenta espera' : 'cuentas esperan'} tu revisión</b><p class="aviso">Son cuentas que ya existían o que no han terminado de registrarse. Mira la lista y quita la marca a quien no conozcas.</p>
    <details${S.acLista ? ' open' : ''} id="aclista"><summary>Ver la lista</summary><div class="sel">${viejas.map((u) => `<label><input type="checkbox" data-acsel="${esc(u.uid)}"${S.acNo?.has(u.uid) ? '' : ' checked'}>${av(u)}<span style="flex:1">${esc(u.nombre)}<small class="ac-us">${u.usuario ? `@${esc(u.usuario)}` : 'sin terminar'}</small></span></label>`).join('')}</div></details>
    <button class="btn" data-acvarias="1" style="margin-top:10px">Aprobar ${viejas.filter((u) => !S.acNo?.has(u.uid)).length}</button></div>` : ''}
  <details class="misiones${l.length ? ' alerta' : ''}" id="aprobar"${S.acAb ?? l.length > 0 ? ' open' : ''} style="margin-bottom:22px"><summary><span>Cuentas por revisar</span><small>${l.length ? `🆕 ${l.length} ${l.length === 1 ? 'nueva' : 'nuevas'}` : 'Ninguna'}</small></summary><div class="tareas">
  ${l.length ? l.map(({ a, u }) => `<div class="card reporte ac-uno"><div class="ac-q">${av(u)}<span><b>${esc(u.nombre)}</b><small>@${esc(u.usuario)} · entró el ${fecha(a.t)}</small>${Date.now() - a.t > 864e5 ? `<small class="ac-tarde">⏰ Lleva ${dias(a.t)} sin revisar</small>` : ''}</span></div><p>⛪ ${esc(a.iglesia)}${a.iglesia === IGLESIA ? '' : ' <em class="al-men">Otra iglesia</em>'}<br>📍 ${esc(ciudadDe(u))}</p>
    <div class="nr-btns"><button class="btn sec ac-si" data-acok="${esc(u.uid)}">✓ Aprobar</button><button class="btn sec nr-no" data-acno="${esc(u.uid)}">✕ Rechazar</button></div><button class="link" data-ficha="${esc(u.uid)}">Ver su ficha</button></div>`).join('') : '<p class="empty">No hay cuentas nuevas.</p>'}
  <p class="aviso">Ya pueden jugar, pero no chatean, no agregan amigos ni publican hasta que las apruebes. Si no conoces a la persona, pregunta antes. Una cuenta rechazada ya no puede entrar.</p></div></details>`;
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'aprobar') S.acAb = e.target.open; if (e.target.id === 'aclista') S.acLista = e.target.open; }, true);
document.addEventListener('change', (e) => { const k = e.target.dataset.acsel; if (!k) return; S.acNo ||= new Set(); e.target.checked ? S.acNo.delete(k) : S.acNo.add(k); const y = scrollY, q = e.target.closest('.sel').scrollTop; render(); scrollTo(0, y); const n = $('#aclista .sel'); if (n) n.scrollTop = q; });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'), d = b?.dataset; if (!b || !D?.lider || !(d.acok || d.acno || d.acvarias)) return;
  const u = (S.todos || []).find((x) => x.uid === (d.acok || d.acno)); b.disabled = true;
  try {
    if (d.acvarias) { const l = S.todos.filter((x) => sinRevisar(x) && !S.acNo?.has(x.uid)); if (l.length) { await D.aprobarVarias(l, IGLESIA); toast(`Listo, ${l.length === 1 ? 'aprobaste 1 cuenta' : `aprobaste ${l.length} cuentas`}`); } else b.disabled = false; }
    else if (d.acok) { await D.ponerAcceso(u, 'ok'); toast(`Listo, ${u.nombre} ya puede entrar`); }
    else { b.disabled = false; rechazar(u); }
  } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); b.disabled = false; }
});
export const cambiarAcceso = async (u, estado, motivo) => {
  if (!(await confirmar(`${estado === 'sus' ? 'suspender' : u.acc === 'sus' ? 'reactivar' : 'aprobar'} la cuenta de <b>${esc(u.nombre)}</b>`))) return false;
  await D.ponerAcceso(u, estado, { motivo, antes: u.acc }); return true;
};
