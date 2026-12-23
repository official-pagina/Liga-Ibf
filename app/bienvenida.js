import { COLORES, LIGAS } from './reglas.js';
import { img, esc, $, toast } from './utiles.js';
import { S, D } from './estado.js';
import { marcarRojo, advertenciaRoja } from './perfil.js';
import { MSG } from './login.js';
import { vRecuperar } from './recuperar.js';
import { prohibido, validarUsuario, validarNombre, limpiarUsuario } from '../filtro.js';
// ---------- Bienvenida: elegir @usuario y nombre visible (Obed 2026-12-16) ----------
export let colorReg = COLORES[0];
export const DIAS_NOMBRE = 30; // el nombre visible se puede cambiar 1 vez cada 30 días
export const fechaCorta = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
export const esperaNombre = (u) => (!u.nombreQuitado && u.nombreFecha && Date.now() - u.nombreFecha < DIAS_NOMBRE * 864e5 ? u.nombreFecha + DIAS_NOMBRE * 864e5 : 0);
export function vBienvenida() {
  const u = S.yo, quitado = u.nombreQuitado;
  return `${D.demo ? '<div class="demo">Vista previa: así lo ve alguien nuevo <button id="probfin">Volver a mi cuenta</button></div>' : ''}<div class="login bienv">${img(LIGAS[0])}<h1>${quitado ? 'Elige otro nombre' : '¡Bienvenido a Liga IBF!'}</h1>
  ${quitado ? '<p class="bv-quitado">Un líder quitó tu nombre anterior. Elige otro, por favor.</p>' : '<p>Paso 2 de 2: arma tu perfil.</p>'}
  ${quitado ? '' : vRecuperar()}
  <form id="fbienv">
    <div class="bv-paso"><span class="bv-n">1</span><div><b>Tu nombre único</b><small>Es solo tuyo: nadie más puede tenerlo. Con él tus amigos te encuentran a ti y a nadie más. Sin emojis, acentos ni espacios.</small></div></div>
    <div class="bv-arroba"><span>@</span><input id="lu" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ej. dani.perez"></div><small class="verr" id="luerr"></small>
    <div class="bv-aviso">🔒 <span><b>Este nombre no se puede cambiar.</b> Solo tienes <b>1 ficha 🎟️</b> para cambiarlo una sola vez. Piénsalo bien.</span></div>
    <div class="bv-paso"><span class="bv-n">2</span><div><b>¿Cómo quieres que te llamen?</b><small>Es el nombre que todos ven. Puede ser tu nombre real o un apodo, como tú quieras. Puede llevar emojis.</small></div></div>
    <input id="ln" maxlength="60" placeholder="ej. Dani Pérez 🙌" value="${u.nombre && u.nombre !== 'Miembro' && !quitado ? esc(u.nombre) : ''}"><small class="verr" id="lnerr"></small>
    <div class="bv-aviso suave">🗓️ <span>Este nombre lo puedes cambiar <b>1 vez al mes</b>.</span></div>
    <div class="bv-paso"><span class="bv-n">3</span><div><b>Tu color</b></div></div>
    <div class="colors">${COLORES.map((c) => `<button type="button" data-bcolor="${c}" class="${c === colorReg ? 'on' : ''}" style="background:${c}" aria-label="Color"></button>`).join('')}</div>
    <div class="err" id="berr"></div>
    <button class="btn">Listo, entrar</button>
  </form>
  <p><button class="link" id="bsalir">Cerrar sesión</button></p></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.bcolor) { colorReg = b.dataset.bcolor; document.querySelectorAll('[data-bcolor]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.id === 'bsalir') D.salir();
  else if (b.id === 'probfin') D.login();
});
document.addEventListener('submit', async (ev) => {
  if (ev.target.id !== 'fbienv') return;
  ev.preventDefault(); const err = $('#berr'); err.textContent = '';
  const pn = prohibido($('#ln').value), pu = prohibido($('#lu').value);
  if (pn || pu) { marcarRojo([pn && 'ln', pu && 'lu'].filter(Boolean)); return advertenciaRoja(pn || pu); }
  const eu = validarUsuario($('#lu').value), en = validarNombre($('#ln').value);
  if (eu || en) return (err.textContent = eu || en);
  const usuario = limpiarUsuario($('#lu').value), nombre = $('#ln').value.trim().replace(/\s+/g, ' ');
  try { if (!(await D.usuarioLibre(usuario))) return (err.textContent = MSG['usuario-ocupado']); } catch (x) { console.error(x); }
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja bv-conf"><b>¿Así está bien?</b>
    <div class="bv-res"><small>Tu nombre único</small><b>@${esc(usuario)} 🔒</b><small class="bv-nota">Ya no se puede cambiar (solo con tu 1 ficha 🎟️)</small></div>
    <div class="bv-res"><small>Así te van a llamar</small><b>${esc(nombre)}</b><small class="bv-nota">Lo puedes cambiar 1 vez al mes</small></div>
    <button class="btn" id="bvsi">Sí, así está bien</button><button class="np-x">Corregir</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    if (!e.target.closest('#bvsi')) return;
    v.remove();
    try {
      await D.perfil(S.yo.uid, { usuario, nombre, color: colorReg, nombreQuitado: false, nombreFecha: Date.now() });
      D.nombreNuevo({ nombre, usuario }).catch(() => {});
      toast(`¡Bienvenido, ${nombre}!`);
    } catch (x) { console.error(x); err.textContent = x?.code === 'usuario-ocupado' ? MSG['usuario-ocupado'] : 'No se pudo guardar. Intenta otra vez.'; }
  });
  document.body.append(v);
});

// Ficha: el @usuario solo se puede cambiar una vez en toda la vida de la cuenta
export function usarFicha() {
  if (S.yo.fichaUsada) return toast('Ya usaste tu ficha: tu nombre único ya no se puede cambiar.');
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<form class="np-caja" id="fficha"><b>🎟️ Usar mi ficha</b>
    <small>Ahora eres <b>@${esc(S.yo.usuario)}</b>. Escribe tu nuevo nombre único:</small>
    <div class="bv-arroba"><span>@</span><input id="pu" maxlength="20" autocapitalize="none" spellcheck="false"></div><small class="verr" id="puerr"></small>
    <div class="bv-aviso">⚠️ <span><b>Es tu única ficha.</b> Después de usarla, tu nombre único ya no se podrá cambiar nunca.</span></div>
    <div class="err" id="ferr"></div>
    <button class="btn">Sí, usar mi ficha y cambiarlo</button><button type="button" class="np-x">Cancelar</button></form>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x')) v.remove(); });
  v.querySelector('form').onsubmit = async (ev) => {
    ev.preventDefault(); const err = v.querySelector('#ferr'); err.textContent = '';
    const p = prohibido($('#pu').value); if (p) { marcarRojo(['pu']); return advertenciaRoja(p); }
    const x = validarUsuario($('#pu').value); if (x) return (err.textContent = x);
    const usuario = limpiarUsuario($('#pu').value); if (usuario === S.yo.usuario) return (err.textContent = 'Ese ya es tu nombre único.');
    try {
      if (!(await D.usuarioLibre(usuario))) return (err.textContent = MSG['usuario-ocupado']);
      await D.perfil(S.yo.uid, { usuario, fichaUsada: true });
      D.nombreNuevo({ nombre: S.yo.nombre, usuario, antes: S.yo.nombre }).catch(() => {});
      v.remove(); toast(`¡Listo! Ahora eres @${usuario}`);
    } catch (y) { console.error(y); err.textContent = y?.code === 'usuario-ocupado' ? MSG['usuario-ocupado'] : 'No se pudo guardar.'; }
  };
  document.body.append(v); setTimeout(() => $('#pu')?.focus(), 50);
}
