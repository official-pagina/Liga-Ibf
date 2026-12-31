import { S, D, render } from './estado.js';
import { esc, toast } from './utiles.js';
import { G, falla } from './cuenta-lider.js';
// ---------- Modo líder (Obed 2026-12-24) ----------
// Su cuenta normal juega como todas. Al activar el modo líder se abre el panel y se cierra solo en 1 hora.
// Las reglas exigen haber entrado con Google y que el modo esté encendido. La cara o huella es un candado de este teléfono:
// el teléfono solo contesta "sí es"; la app nunca ve ni guarda la cara ni la huella.
const llave = () => `cara_${S.yo.uid}`, SIGUE = 'modoSigue', ABRE = 'modoAbre';
const lee = (k, d = localStorage) => { try { return d.getItem(k) || ''; } catch { return ''; } };
const pon = (k, v, d = localStorage) => { try { if (v) d.setItem(k, v); else d.removeItem(k); } catch { /* sin almacenamiento */ } };
const azar = () => crypto.getRandomValues(new Uint8Array(32));
const aTexto = (b) => btoa(String.fromCharCode(...new Uint8Array(b))), aBytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const hayCara = async () => { if (D.demo) return true; try { return !!(await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { return false; } };
async function guardarCara() {
  if (D.demo) return pon(llave(), 'demo');
  const c = await navigator.credentials.create({ publicKey: { challenge: azar(), rp: { name: 'LIBF' }, user: { id: new TextEncoder().encode(S.yo.uid), name: `Modo administrador @${S.yo.usuario}`, displayName: 'Modo administrador' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
  pon(llave(), aTexto(c.rawId));
}
async function pedirCara() {
  if (D.demo) return new Promise((r) => setTimeout(r, 600));
  const c = await navigator.credentials.get({ publicKey: { challenge: azar(), allowCredentials: [{ type: 'public-key', id: aBytes(lee(llave())), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
  if (!(new Uint8Array(c.response.authenticatorData)[32] & 4)) throw new Error('sin verificar'); // 4: el teléfono sí revisó la cara, la huella o el código
}

const quedan = () => Math.max(0, Math.ceil((D.modo.hasta - Date.now()) / 6e4));
const CARA = '<svg class="mo-cara" viewBox="0 0 74 74" aria-hidden="true"><path d="M4 20V12a8 8 0 0 1 8-8h8M54 4h8a8 8 0 0 1 8 8v8M70 54v8a8 8 0 0 1-8 8h-8M20 70h-8a8 8 0 0 1-8-8v-8M24 26v7M50 26v7M37 26v14h-4M25 50q12 9 24 0"/></svg>';
// Tarjeta del perfil: solo sale en una cuenta que puede activar el modo
export function vModo() {
  if (!D.modo?.puede) return '';
  if (D.modo.congelado) return '<div class="card mo-card"><b>🧊 Modo administrador congelado</b><p>Otro administrador congeló este permiso. Tu cuenta de miembro sigue igual.</p></div>';
  return D.lider ? '<div class="card mo-card"><b>🛡️ Modo administrador</b><p>Está encendido. Se apaga solo cuando pasa 1 hora.</p><button class="btn cl-rojo" data-modo="apagar">Apagar modo administrador</button></div>'
    : '<div class="card mo-card"><b>🛡️ Modo administrador</b><p>Está apagado. Juegas como un miembro normal.</p><button class="btn" data-modo="activar">Activar modo administrador</button></div>';
}
// Franja de arriba mientras está encendido
export const barraModo = () => (D.modo?.puede && D.lider ? '<div class="mo-bar"><b>🛡️ Modo administrador<span id="momin"></span></b><button data-modo="apagar">Apagar</button></div>' : '');
const minutos = () => { const m = document.getElementById('momin'); if (m && D?.modo) m.textContent = ` · ${quedan()} min`; };
export const pintarModo = () => {
  minutos(); if (!D?.modo?.puede || !S.yo?.usuario) return;
  if (D.lider && lee(ABRE, sessionStorage)) { pon(ABRE, '', sessionStorage); S.tab = 'lider'; render(); scrollTo(0, 0); }
  if (!D.lider && lee(SIGUE, sessionStorage)) { pon(SIGUE, '', sessionStorage); hoja(); }
};

async function encender(v) { pon(ABRE, '1', sessionStorage); try { await D.modoLider(true); v.remove(); toast('Modo administrador activado'); } catch (x) { pon(ABRE, '', sessionStorage); throw x; } }
// Pasos: entrar con Google (la primera vez en este teléfono), guardar la cara o huella, y después ya solo la cara
async function hoja() {
  if (document.querySelector('.mo-hoja')) return;
  const v = document.createElement('div'); v.className = 'nivel-pop cl-conf mo-hoja'; document.body.append(v);
  const puede = await hayCara(), nombre = esc(S.yo.nombre.split(' ')[0]);
  const pinta = () => {
    const paso = D.modo.google && lee(llave()) && puede ? 'cara' : D.modo.google && D.reciente() ? 'guardar' : 'google';
    v.innerHTML = `<div class="np-caja" role="dialog" aria-modal="true" aria-label="Activar modo administrador">${paso === 'google' ? '<span class="cl-ico">🔐</span>' : CARA}<h3>¿Eres tú, ${nombre}?</h3>${paso === 'cara' ? `<p>Confirma para activar el modo administrador.</p><button class="btn" data-mo="cara">Usar mi cara o mi huella</button><button class="cl-google" data-mo="google">${G}Usar mi contraseña de Google</button>`
      : paso === 'guardar' ? (puede ? '<p>Google ya confirmó que eres tú. ¿Quieres usar tu cara o tu huella la próxima vez en este teléfono?</p><button class="btn" data-mo="guardar">Sí, usar mi cara o mi huella</button><button class="btn sec" data-mo="ya">Ahora no, solo activar</button>' : '<p>Google ya confirmó que eres tú.</p><button class="btn" data-mo="ya">Activar modo administrador</button>')
      : `<p>Confirma con Google, con el mismo correo de tu cuenta.${D.modo.google ? '' : ' Desde ese momento entras a LIBF con Google, ya no con tu contraseña de la app.'}</p><button class="cl-google" data-mo="google">${G}Continuar con Google</button>`}<button class="btn sec" data-mo="no">Cancelar</button><small>Se apaga solo en 1 hora.</small></div>`;
  };
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button')?.dataset.mo; if (e.target === v || b === 'no') return v.remove(); if (!b) return;
    const todos = v.querySelectorAll('button'); todos.forEach((x) => { x.disabled = true; });
    try {
      if (b === 'google' && !D.modo.google) { pon(SIGUE, '1', sessionStorage); try { await D.entrarGoogle(); } catch (x) { pon(SIGUE, '', sessionStorage); throw x; } if (D.demo) { pon(SIGUE, '', sessionStorage); pinta(); } return; } // en la app se vuelve a cargar y sigue sola
      if (b === 'google') { const tenia = lee(llave()) && puede; await D.reconfirmar(); if (!tenia) return pinta(); }
      if (b === 'cara') await pedirCara();
      if (b === 'guardar') await guardarCara();
      await encender(v);
    } catch (x) {
      console.error(x); toast(b === 'cara' ? 'No se pudo confirmar. Prueba otra vez o usa Google.' : b === 'guardar' ? 'No se guardó. Prueba otra vez o toca "Ahora no".' : b === 'google' ? falla(x) : 'No se pudo activar. Revisa tu internet.');
      todos.forEach((y) => { y.disabled = false; });
    }
  });
  pinta();
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-modo]'); if (!b || !D?.modo?.puede) return;
  if (b.dataset.modo === 'activar') return hoja();
  b.disabled = true; try { await D.modoLider(false); toast('Modo administrador apagado'); } catch (x) { console.error(x); toast('No se pudo apagar. Revisa tu internet.'); b.disabled = false; }
});
setInterval(minutos, 15000);
