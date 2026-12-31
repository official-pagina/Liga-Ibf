import { LIGAS } from './reglas.js';
import { img, $, toast } from './utiles.js';
import { render, D } from './estado.js';
import { pasos } from './acceso.js';
import { faltaPrevia, olvidarPrevia, vTerminosNuevo } from './terminos.js';
// ---------- Login ----------
export let modo = 'entrar';
export const ponerModo = (m) => { modo = m; }; // para cambiar a registro desde otros archivos
export function vLogin() {
  const reg = modo === 'registro';
  if (faltaPrevia()) return vTerminosNuevo(); // primero los términos, luego el correo
  return `<div class="login">${img(LIGAS[7])}<h1>LIBF</h1><p>Sube de liga sirviendo a Dios con tu iglesia.</p>
  <form id="flogin">
    ${reg ? `<p class="bv-intro">Paso 2 de ${pasos()}: crea tu cuenta con tu correo y una contraseña. Después eliges tu nombre.</p>` : ''}
    <label for="le">Correo</label><input id="le" type="email" required autocomplete="email">
    <label for="lp">Contraseña</label><input id="lp" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}">
    <div class="err" id="lerr"></div>
    <button class="btn">${reg ? 'Crear mi cuenta' : 'Entrar'}</button>
  </form>
  <p><button class="link" id="cambiar">${reg ? 'Ya tengo cuenta' : 'Soy nuevo, crear cuenta'}</button></p>
  ${reg ? '' : '<p><button class="link" id="olvide">Olvidé mi contraseña</button></p>'}<p><button class="link" data-tmleer="terminos">Términos y privacidad</button></p>${reg ? '' : '<p><button class="link" id="cllider" style="font-size:13px;opacity:.8">Soy administrador: entrar con Google</button></p>'}</div>`;
}
export const MSG = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos. Si aún no tienes cuenta, toca "Soy nuevo, crear cuenta".',
  'auth/invalid-login-credentials': 'Correo o contraseña incorrectos. Si aún no tienes cuenta, toca "Soy nuevo, crear cuenta".',
  'auth/user-not-found': 'Ese correo no tiene cuenta todavía. Toca "Soy nuevo, crear cuenta".',
  'auth/wrong-password': 'La contraseña no es correcta.',
  'auth/email-already-in-use': 'Ese correo ya tiene cuenta. Mejor entra.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'Ese correo no es válido.',
  'auth/missing-password': 'Escribe tu contraseña.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
  'auth/unauthorized-domain': 'Esta página no está autorizada en Firebase (falta agregar el dominio en Authentication).',
  'auth/operation-not-allowed': 'El inicio con correo no está activado en Firebase (Authentication > Método de acceso).',
  'auth/configuration-not-found': 'Authentication no está activado en Firebase todavía.',
  'permission-denied': 'Firebase rechazó el guardado: revisa las reglas de Firestore.',
  'usuario-ocupado': 'Ese nombre de usuario ya está ocupado. Prueba con otro.',
};
export const errMsg = (x) => (MSG[x?.code] || 'Algo salió mal. Intenta otra vez.') + (x?.code ? ` (${x.code})` : '');
export function bindLogin() {
  $('#cambiar').onclick = () => { modo = modo === 'entrar' ? 'registro' : 'entrar'; olvidarPrevia(); render(); scrollTo(0, 0); };
  if (!$('#flogin')) return;
  $('#olvide') && ($('#olvide').onclick = async () => {
    const e = $('#le').value.trim(); if (!e) return ($('#lerr').textContent = 'Escribe tu correo primero.');
    try { await D.recuperar(e); toast('Te mandamos un correo para cambiar tu contraseña'); } catch (x) { $('#lerr').textContent = errMsg(x); }
  });
  $('#flogin').onsubmit = async (ev) => {
    ev.preventDefault(); $('#lerr').textContent = '';
    const e = $('#le').value.trim(), p = $('#lp').value;
    try {
      if (modo === 'registro') await D.registro(e, p);
      else await D.login(e, p);
    }
    catch (x) { console.error(x); $('#lerr').textContent = errMsg(x); }
  };
}
