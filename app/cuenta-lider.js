import { S, D, render } from './estado.js';
import { esc, toast } from './utiles.js';
import { miEquipo } from './datos-lider.js';
// ---------- Proteger la cuenta de líder (Obed 2026-12-22) ----------
// Entrar con Google, volver a confirmar antes de lo delicado, aviso de equipo nuevo, bloqueo de emergencia e historial.
export const G = '<svg class="cl-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
const nomL = (uid) => (S.todos || S.users).find((u) => u.uid === uid)?.nombre || 'Otro administrador';
export const falla = (x) => (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(x?.code) ? 'No se confirmó: cerraste la ventana de Google' : x?.code === 'auth/popup-blocked' ? 'No se pudo abrir Google. Permite las ventanas emergentes de esta página.'
  : x?.code === 'auth/user-mismatch' ? 'Esa no es la cuenta de Google de este administrador' : x?.code === 'no-lider' ? 'Esa cuenta de Google no es de administrador' : x?.code === 'auth/operation-not-allowed' ? 'No se pudo: falta activar Google en Firebase' : 'No se pudo confirmar. Revisa tu internet.');

// Uso: if (!(await confirmar('abrir el chat de <b>Ana</b>'))) return;   (el texto ya viene con esc())
export function confirmar(que) {
  if (D.reciente()) return Promise.resolve(true);
  return new Promise((fin) => {
    const v = document.createElement('div'); v.className = 'nivel-pop cl-conf';
    v.innerHTML = `<div class="np-caja" role="dialog" aria-modal="true" aria-label="Confirma que eres tú"><span class="cl-ico">👋</span><h3>¿Sigues siendo tú?</h3><p>Vas a ${que}. Confirma con Google para seguir.</p><button class="cl-google" data-si="1">${G}Confirmar que soy yo</button><button class="btn sec" data-no="1">Cancelar</button><small>Después de confirmar, no te vuelve a preguntar por 10 minutos.</small></div>`;
    const cierra = (x) => { v.remove(); fin(x); };
    v.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (e.target === v || b?.dataset.no) return cierra(false); if (!b) return; b.disabled = true;
      try { await D.reconfirmar(); cierra(true); } catch (x) { console.error(x); toast(falla(x)); b.disabled = false; }
    });
    document.body.append(v);
  });
}

// ---------- Entrar como líder ----------
export function vEntrarLider() {
  const cong = D.faltaLider === 'congelado';
  return `<div class="cl-pag"><h1>🛡️ Cuenta de administrador</h1><p class="cl-sub">${cong ? 'Otro administrador congeló esta cuenta.' : 'Los administradores entran con Google, con la verificación en dos pasos activada.'}</p>
  <div class="card cl-caja">${cong ? `<span class="cl-ico">🧊</span><h3>Cuenta congelada</h3><p>El panel de administrador no se puede usar hasta que otro administrador la revise y la descongele. ${D.admin ? '' : 'Tu cuenta de miembro sigue igual.'}</p>`
    : `<span class="cl-ico">🔐</span><h3>Entrar como administrador</h3><p>Usa la cuenta de Google con ${D.admin ? 'el correo de administrador principal' : 'el mismo correo de tu cuenta'}.</p><button class="cl-google" id="clentrar">${G}Continuar con Google</button>`}</div>
  ${cong ? '' : '<p class="aviso">Desde ese momento entras a LIBF con Google, ya no con tu contraseña de la app.</p>'}</div>`;
}
// Desde la pantalla de entrar: pide el correo primero, para que un miembro no use este botón por error
export function hojaEntrar() {
  const v = document.createElement('div'); v.className = 'nivel-pop cl-conf'; let vale = '';
  v.innerHTML = `<form class="np-caja"><span class="cl-ico">🔐</span><h3>Entrar como administrador</h3><p>Esto es solo para administradores. Si eres miembro, entra con tu correo y contraseña.</p><input type="email" id="clcorreo" required placeholder="Tu correo de administrador" autocomplete="email" aria-label="Tu correo de administrador"><div class="err"></div><button class="cl-google">${G}Continuar con Google</button><button type="button" class="btn sec" data-no="1">Cancelar</button></form>`;
  const i = v.querySelector('input'), err = v.querySelector('.err');
  i.addEventListener('input', async () => { err.textContent = ''; const x = i.value; vale = ''; if (/.@.+\../.test(x) && await D.esCorreoLider(x)) vale = x.trim(); }); // se revisa al escribir: Google debe abrirse en el mismo toque
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('[data-no]')) v.remove(); });
  v.addEventListener('submit', async (e) => {
    e.preventDefault(); if (!vale || vale !== i.value.trim()) return (err.textContent = 'Ese correo no es de un administrador.');
    const b = v.querySelector('.cl-google'); b.disabled = true;
    try { await D.entrarGoogle(vale); v.remove(); } catch (x) { console.error(x); err.textContent = falla(x); b.disabled = false; }
  });
  document.body.append(v); i.focus();
}

// ---------- Panel: aviso de equipo nuevo ----------
// Congelar al administrador necesita dos líderes: '' nadie lo ha pedido, 'yo' ya lo pedí, 'otro' falta que yo confirme
const pideDe = (l) => (l?.rol !== 'admin' || !l.pide || l.pide.t < Date.now() - 864e5 || !(S.lideresL || []).some((x) => x.uid === l.pide.uid && x.activo) ? '' : l.pide.uid === S.yo.uid ? 'yo' : 'otro');
function botonCongelar(l) {
  if (!l) return '';
  if (l.congelado) return `<button class="btn sec" data-descongelar="${esc(l.uid)}">Descongelar</button>`;
  const p = pideDe(l), b = (t) => `<button class="btn cl-rojo" data-congelar="${esc(l.uid)}">${t}</button>`;
  return l.rol !== 'admin' ? b('🧊 Congelar la cuenta') : p === 'yo' ? '<p class="cl-falta">⏳ Ya lo pediste. Falta que otro administrador lo confirme antes de 24 horas.</p>' : p === 'otro' ? b('🧊 Confirmar y congelar') : `${b('🧊 Pedir que se congele')}<small>Es la cuenta de administrador principal: se necesitan dos administradores.</small>`;
}
function vPideCongelar() {
  const l = (S.lideresL || []).find((x) => !x.congelado && pideDe(x)); if (!l || pideDe(l) === 'yo') return '';
  return `<div class="card cl-nuevo"><b>🧊 Piden congelar la cuenta de administrador principal</b><p><b>${esc(nomL(l.pide.uid))}</b> lo pidió. ${cuando(l.pide.t)}</p>${l.uid === S.yo.uid ? '<small>Si no hay razón, habla con esa persona o quítala como administrador. Con un solo administrador no se congela.</small>' : `<small>Pregúntale por qué antes de confirmar. Hazlo solo si crees que alguien se metió a la cuenta.</small>${botonCongelar(l)}`}</div>`;
}
const cuando = (t) => { const d = new Date(t), h = new Date(), h2 = d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }), ay = new Date(Date.now() - 864e5).toDateString(); return `${d.toDateString() === h.toDateString() ? 'Hoy' : d.toDateString() === ay ? 'Ayer' : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}, ${h2}`; };
const esEste = (q) => q.id === `${S.yo.uid}_${miEquipo()}`;
export function vEquipoNuevo() {
  // Si nadie contesta, el aviso se quita a los 7 días; en el historial se queda
  return vPideCongelar() + (S.equipos || []).filter((q) => !q.ok && q.t > Date.now() - 7 * 864e5).map((q) => { const mio = q.uid === S.yo.uid, este = esEste(q);
    return `<div class="card cl-nuevo"><b>⚠️ ${este ? 'Este equipo es nuevo' : 'Entró un equipo nuevo'}</b><p>La cuenta de <b>${esc(nomL(q.uid))}</b> se abrió en un <b>${esc(q.n)}</b><br>${cuando(q.t)}</p>
    ${este ? '<small>Para quitar este aviso, toca "Fui yo" desde tu otro equipo.</small>' : mio ? `<div class="cl-dos"><button class="btn sec" data-fuiyo="${esc(q.id)}">✓ Fui yo</button><button class="btn cl-rojo" data-nofui="1">No fui yo</button></div>`
    : `<small>Pregúntale si entró con otro equipo. Si no contesta o no fue, congela su cuenta.</small>${botonCongelar((S.lideresL || []).find((l) => l.uid === q.uid))}`}</div>`; }).join('');
}
function noFuiYo() {
  const v = document.createElement('div'); v.className = 'nivel-pop cl-conf';
  v.innerHTML = `<div class="np-caja"><span class="cl-ico">🚨</span><h3>Protege tu cuenta ahora</h3><ol class="cl-pasos"><li><b>Cambia la contraseña de tu Google</b> y saca los equipos que no conozcas.<a class="btn sec" href="https://myaccount.google.com/security" target="_blank" rel="noopener">Abrir seguridad de Google</a></li><li><b>Saca a los demás equipos de LIBF.</b> Solo este seguirá usando el panel de administrador.<button class="btn cl-rojo" data-sacar="1">Sacar a los demás equipos</button></li><li><b>Revisa el historial de administradores</b> para ver si hicieron algo.</li></ol><button class="np-x">Cerrar</button></div>`;
  v.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (e.target === v || b?.classList.contains('np-x')) return v.remove(); if (!b?.dataset.sacar) return; b.disabled = true; if (await sacar()) { v.remove(); verHistorial(); } else b.disabled = false; });
  document.body.append(v);
}
async function sacar() {
  if (!(await confirmar('sacar a los demás equipos de tu cuenta'))) return false;
  try { await D.sacarEquipos(); toast('Listo, solo queda este equipo'); return true; } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); return false; }
}

// ---------- Panel: equipos, bloqueo e historial ----------
export function vSeguridad() {
  const mios = (S.equipos || []).filter((q) => q.uid === S.yo.uid).sort((a, b) => esEste(b) - esEste(a) || b.ult - a.ult), otros = (S.lideresL || []).filter((l) => l.activo && l.uid !== S.yo.uid).sort((a, b) => (b.rol === 'admin') - (a.rol === 'admin'));
  const sus = (S.todos || []).filter((u) => u.acc === 'sus' || u.acc === 'no');
  return `<details class="misiones" id="segl"${S.segAb ? ' open' : ''} style="margin:0 0 22px"><summary><span>🛡️ Seguridad de administradores</span><small>${mios.length} ${mios.length === 1 ? 'equipo' : 'equipos'}</small></summary><div class="tareas">
  <button class="btn sec cl-hist" data-clhist="1">📒 Historial de administradores</button>
  <div class="card"><b>📱 Equipos con tu cuenta</b>${mios.map((q) => `<div class="cl-eq"><span>📱</span><span><b>${esc(q.n)}</b><small>${esEste(q) ? 'Este equipo · en uso' : q.ok ? `Última vez: ${cuando(q.ult)}` : `Nuevo · ${cuando(q.t)}`}</small></span></div>`).join('') || '<p class="aviso">Cargando…</p>'}${mios.length > 1 ? '<button class="btn sec" data-sacar="1" style="margin-top:10px">Sacar a los demás equipos</button>' : ''}</div>
  <div class="card"><b>🧊 Bloqueo de emergencia</b><p class="aviso" style="text-align:left">Si crees que alguien se metió a la cuenta de otro administrador, congélala. No podrá usar el panel hasta que se revise.</p>
  ${otros.length ? otros.map((l) => `<div class="cl-eq"><span>${l.congelado ? '🧊' : '👤'}</span><span><b>${esc(nomL(l.uid))}</b><small>${l.rol === 'admin' ? 'Administrador principal' : 'Administrador'}${l.congelado ? ' · congelada' : ''}</small></span></div>${botonCongelar(l)}`).join('') : '<p class="cl-falta">Se activa cuando haya otro administrador.</p>'}</div>
  ${sus.length ? `<div class="card"><b>⛔ Cuentas sin acceso</b>${sus.map((u) => `<button class="cl-eq cl-sus" data-ficha="${esc(u.uid)}"><span>${u.acc === 'sus' ? '⛔' : '🚪'}</span><span><b>${esc(u.nombre)}</b><small>${u.acc === 'sus' ? 'Suspendida' : 'No aprobada'} · toca para ver la ficha</small></span></button>`).join('')}</div>` : ''}
  ${D.demo ? '<p class="aviso">(Vista previa) El otro administrador y el Android son inventados.</p><button class="btn sec" data-clver="entrar">Ver cómo entra un administrador</button><button class="btn sec" data-clver="sus" style="margin-top:8px">Ver una cuenta suspendida</button>' : ''}</div></details>`;
}
const ICO = { equipo: '📱', sacar: '📱', puntos: '➖', dar: '➕', chat: '🛡️', mensaje: '🗑️', borrar: '🗑️', foto: '🖼️', nombre: '🏷️', privilegio: '🎖️', evento: '📅', alerta: '⚠️', aprobar: '👤', rechazar: '🚪', suspender: '⛔', reactivar: '✅', lider: '👑', nolider: '👑', congelar: '🧊', descongelar: '🧊', avisar: '💬', modo: '🛡️' };
const tituloDia = (t) => { const d = new Date(t).toDateString(); return d === new Date().toDateString() ? 'Hoy' : d === new Date(Date.now() - 864e5).toDateString() ? 'Ayer' : new Date(t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); };
export function verHistorial() {
  const s = document.createElement('div'); s.className = 'sheet cl-hoja'; let n = 60;
  s.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Historial de administradores"><button class="x" aria-label="Cerrar">×</button><h2>📒 Historial de administradores</h2><p class="cl-sub">Se anota solo. Nadie lo puede cambiar ni borrar desde la app.</p><div class="cl-lista"><p class="empty">Cargando…</p></div></div>';
  const carga = async () => {
    const c = s.querySelector('.cl-lista');
    try {
      const l = await D.historial(n); let d = '';
      c.innerHTML = (l.map((h) => { const x = tituloDia(h.t), t = x === d ? '' : `<h4>${x}</h4>`; d = x; return `${t}<div class="cl-h"><span>${ICO[h.k] || '•'}</span><span><b>${esc(h.nombre.split(' ')[0])} ${esc(h.txt.replace('modo líder', 'modo administrador'))}</b><small>${new Date(h.t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}${h.det ? ` · ${esc(h.det)}` : ''}</small></span></div>`; }).join('') || '<p class="empty">Todavía no hay nada anotado.</p>') + (l.length >= n ? '<button class="btn sec" data-mas="1">Ver más</button>' : '');
    } catch (x) { console.error(x); c.innerHTML = '<p class="empty">No se pudo cargar. Revisa tu internet.</p>'; }
  };
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); else if (e.target.closest('[data-mas]')) { n += 60; carga(); } });
  document.body.append(s); carga();
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'segl') S.segAb = e.target.open; }, true);
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'cllider') return hojaEntrar();
  if (b.id === 'clentrar') { b.disabled = true; try { await D.entrarGoogle(); } catch (x) { console.error(x); toast(falla(x)); } b.disabled = false; return; }
  if (!S.yo || !D.lider || b.closest('.nivel-pop')) return;
  try {
    if (d.fuiyo) { if (await confirmar('confirmar que ese equipo es tuyo')) { await D.fuiYo(d.fuiyo); toast('Listo, equipo confirmado'); } }
    else if (d.nofui) noFuiYo();
    else if (d.sacar) await sacar();
    else if (d.clhist) verHistorial();
    else if (d.clver === 'entrar') { D.faltaLider = 'google'; render(); scrollTo(0, 0); }
    else if (d.clver === 'sus') { S.verSus = true; render(); scrollTo(0, 0); }
    else if (d.congelar || d.descongelar) {
      const uid = d.congelar || d.descongelar, n = nomL(uid), si = !!d.congelar, l = S.lideresL.find((x) => x.uid === uid);
      if (si && l?.rol === 'admin' && pideDe(l) !== 'otro') { if (await confirmar(`pedir que se congele la cuenta de <b>${esc(n)}</b>`)) { await D.pedirCongelar(uid, n); toast('Listo, falta que otro administrador lo confirme'); } return; }
      if (await confirmar(`${si ? 'congelar' : 'descongelar'} la cuenta de <b>${esc(n)}</b>`)) { await D.congelar(uid, si, n); toast(si ? 'Listo, cuenta congelada' : 'Listo, ya puede usar el panel'); }
    }
  } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
});
