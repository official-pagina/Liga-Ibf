import { pasos } from './acceso.js';
import { $, esc } from './utiles.js';
import { S, D, render } from './estado.js';
import { modo, ponerModo } from './login.js';
// ---------- Términos, privacidad y avisos de primera vez (Obed 2026-12-22) ----------
// 1) Se aceptan una sola vez: antes de crear la cuenta o, quien ya tenía, al abrir la app.
//    Queda en aceptaciones/{uid} (solo lo ven la persona y el líder): { uid, v, fecha, menor, tutor }.
// 2) La primera vez que se usa la ciudad, el chat, las fotos o el audio sale un aviso corto (avisado()).
// Si los textos cambian en algo importante, cambia VERSION y todos vuelven a aceptarlos.
export const VERSION = '2026-12-22', FECHA_TXT = '22 de diciembre de 2026';
// La ley pide que el aviso diga quién es responsable y dónde.
export const RESPONSABLE = { nombre: 'Obed Ochoa Aguirre', domicilio: 'Granjas la Joya, esquina con calle Jade, C.P. 30770, Tapachula, Chiapas', correo: 'ligaibf.contacto@gmail.com' };
const dato = (k, falta) => (RESPONSABLE[k] ? esc(RESPONSABLE[k]) : `<mark>[Falta: ${falta}]</mark>`);

const terminos = () => [
  ['Qué es LIBF', '<p>Es una app para miembros de la iglesia: misiones, minijuegos de la Biblia, puntos, ligas y una comunidad para animarse. Es gratis. Los puntos, las ligas y los premios de la app no valen dinero.</p>'],
  ['Tu cuenta', '<ul><li>Usa tu propio correo y no compartas tu contraseña.</li><li>Una cuenta por persona. No te hagas pasar por alguien más.</li><li>Si tienes menos de 18 años, necesitas el permiso de tu papá, mamá o tutor.</li></ul>'],
  ['Cómo nos tratamos', '<p>No se permite:</p><ul><li>Groserías, insultos, burlas o acoso.</li><li>Fotos con desnudos o poca ropa, sin playera, con alcohol, en bares o antros, o de besos.</li><li>Compartir capturas de chats o perfiles para molestar a alguien. En ellos sale tenue el @usuario de quien está viendo.</li><li>Pedir o dar teléfonos, redes sociales o direcciones en los chats.</li><li>Buscar a menores con malas intenciones. Se cierra la cuenta y se puede avisar a sus papás y a las autoridades.</li><li>Hacer trampa en las misiones o en los juegos.</li></ul>'],
  ['Lo que subes', '<ul><li>Tus fotos, audios y textos siguen siendo tuyos. Nos das permiso de guardarlos y mostrarlos dentro de la app, solo para que funcione.</li><li>Si en tu foto salen otras personas, pídeles permiso. Si son menores, pídeselo a sus papás.</li><li>Un administrador revisa las fotos de perfil, publicaciones y estados antes de que se vean.</li><li>Las fotos de tus misiones no se publican, a menos que tú lo escojas. Si publicas una (en tu perfil, en tu estado o en los dos), ganas 1 punto en total y no la puedes quitar hasta que pase un día; si es urgente, pídeselo a un administrador.</li></ul>'],
  ['Qué pueden hacer los administradores', '<ul><li>Revisar cada cuenta nueva. Mientras tanto puedes jugar, pero los chats, los amigos y las publicaciones se abren cuando la aprueban. Si la rechazan, ya no podrás entrar.</li><li>Aprobar o rechazar fotos y nombres, y borrar mensajes o publicaciones. Tú no puedes borrar los mensajes que mandas; si necesitas quitar uno, pídeselo a un administrador.</li><li>Recibir una alerta cuando un mensaje trae una frase de riesgo, por ejemplo si alguien pide fotos o pide guardar un secreto.</li><li>Quitar puntos si una prueba no cuenta.</li><li>Revisar los chats, también los privados. Si revisan uno privado, a los dos les sale el aviso.</li><li>Cada foto rechazada es una falta. Cada 3 faltas, 3 días sin poder subir fotos.</li><li>Ver una ficha de tu cuenta: ciudad, iglesia, cuándo entraste, alertas y reportes. No incluye tu dirección.</li><li>Suspender tu cuenta mientras revisan un problema. Lo que hace cada administrador queda anotado en un historial.</li><li>Cerrar la cuenta de quien rompa estas reglas de forma grave o repetida.</li></ul>'],
  ['Seguridad y fallas', '<p>Hacemos nuestro mejor esfuerzo para que la app sea segura: hay filtro de palabras, revisión de fotos, reportes y administradores atentos. Aun así, ninguna app es perfecta. Al usarla aceptas que:</p><ul><li>Algún mensaje, foto o conducta indebida puede pasar los filtros antes de que lo veamos. Si ves algo, repórtalo y lo revisaremos lo antes posible.</li><li>Cada quien es responsable de lo que escribe, sube y hace en la app.</li><li>La app está en versión beta: puede fallar, cambiar, dejar de funcionar por ratos o perder puntos o avance.</li><li>Hasta donde la ley lo permite, el responsable de la app y los administradores no responden por fallas ajenas a ellos, ni por lo que hagan otros usuarios dentro o fuera de la app.</li></ul><p>Esto no quita los derechos que te da la ley ni nuestro deber de cuidar tus datos y de actuar cuando nos avisen de un problema.</p>'],
  ['En una emergencia', '<p>La app no es un servicio de emergencia y nadie revisa los chats todo el tiempo. Si tú o alguien está en peligro, habla con un adulto de confianza y llama al 911.</p>'],
  ['Cambios y dudas', `<p>Si cambiamos algo importante, te lo mostraremos en la app para que lo aceptes otra vez. Se aplican las leyes de México. Dudas: ${dato('correo', 'correo de contacto')}.</p>`],
];
const privacidad = () => [
  ['Quién cuida tus datos', `<p>El responsable es ${dato('nombre', 'nombre del responsable')}, con domicilio en ${dato('domicilio', 'domicilio')}. Contacto: ${dato('correo', 'correo de contacto')}.</p>`],
  ['Qué datos guardamos', '<ul><li><b>Tu cuenta:</b> correo y contraseña. La contraseña la guarda Google protegida; nosotros no podemos verla.</li><li><b>Tu perfil:</b> nombre, @usuario, foto, frase, color, versículo favorito, y tu ciudad e iglesia. No guardamos tu dirección.</li><li><b>Tus misiones:</b> fotos, audios leyendo la Biblia, capítulo, notas, respuestas y fecha.</li><li><b>Tu avance:</b> puntos, liga, resultados de los juegos y número de salvos (sin nombres de esas personas).</li><li><b>Tu comunidad:</b> amigos, publicaciones, estados, reacciones, mensajes, retos y reportes.</li><li><b>Tu aceptación:</b> la fecha, si eres menor y el nombre de quien te dio permiso.</li></ul>'],
  ['Datos sobre tu fe', '<p>Usar esta app muestra que participas en una iglesia. También guarda tus lecturas de la Biblia, tu asistencia y en qué sirves. La ley considera las creencias religiosas un <b>dato sensible</b>, y por eso te pedimos tu permiso aparte.</p>'],
  ['Para qué los usamos', '<p>Para que la app funcione: tu cuenta, tus puntos, las misiones, la comunidad, y para cuidar a los miembros. No vendemos tus datos ni los usamos para publicidad.</p>'],
  ['Quién ve cada cosa', '<ul><li><b>Todos los miembros:</b> tu perfil, puntos, actividades recientes, publicaciones (también las fotos de misiones que escojas publicar) y lo que escribes en los chats de grupo.</li><li><b>Los de tu ciudad:</b> tus mensajes del chat local. Al entrar ahí se nota de qué ciudad eres, aunque no salga en tu perfil.</li><li><b>Tus amigos:</b> tus estados y los mensajes privados que les mandes.</li><li><b>Los administradores:</b> tus fotos y audios de misiones, las fotos por revisar, los reportes, tu ciudad, tu iglesia y tu aceptación. También pueden revisar los chats.</li><li><b>Solo tú y quien administra la app:</b> tu correo.</li></ul>'],
  ['Tu ubicación, cámara y micrófono', '<ul><li>Tu teléfono te pide permiso antes de usarlos, y puedes decir que no.</li><li>La ubicación solo sirve para sugerirte tu ciudad. Se calcula en tu celular; no la guardamos ni la mandamos.</li><li>El micrófono solo se usa cuando tú grabas tu lectura.</li></ul>'],
  ['Dónde se guardan', '<p>En Firebase, un servicio de Google, con servidores que pueden estar fuera de México. La página la aloja GitHub, y las letras se cargan de Google. Tu celular también guarda algunas cosas, como tus preferencias. No entregamos tus datos a nadie más, salvo que una autoridad lo pida conforme a la ley.</p>'],
  ['Cuánto tiempo', '<ul><li>Los estados se quitan después de 24 horas.</li><li>Las fotos de privilegios se borran cuando un administrador las revisa.</li><li>Lo demás se guarda mientras tengas tu cuenta o hasta que pidas borrarlo.</li></ul>'],
  ['Tus derechos', `<p>Puedes pedir ver tus datos, corregirlos, borrarlos u oponerte a su uso, y también retirar tu permiso y cerrar tu cuenta. Son tus derechos ARCO. Escribe a ${dato('correo', 'correo de contacto')} desde el correo de tu cuenta y di qué necesitas. Te respondemos en máximo 20 días y, si procede, lo hacemos en los 15 días siguientes. Si no quedas conforme, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno.</p>`],
  ['Menores de edad', '<p>Quien tiene menos de 18 años necesita que su papá, mamá o tutor lea esto y dé permiso. Ellos pueden pedir ver o borrar los datos de su hijo o hija, o cerrar su cuenta, cuando quieran.</p>'],
  ['Cambios a este aviso', '<p>Si cambia algo importante, te lo mostraremos al abrir la app. Este aviso siempre está al final de tu perfil.</p>'],
];

// ---------- Leer completo ----------
export function leerCompleto(cual = 'terminos') {
  const s = document.createElement('div'); s.className = 'sheet tm-hoja';
  const pinta = () => {
    const T = cual === 'terminos', l = T ? terminos() : privacidad();
    s.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${T ? 'Términos' : 'Aviso de privacidad'}"><button class="x" aria-label="Cerrar">×</button>
      <div class="cm-tabs tm-tabs"><button data-tm="terminos" class="${T ? 'on' : ''}">Términos</button><button data-tm="privacidad" class="${T ? '' : 'on'}">Privacidad</button></div>
      <h2>${T ? 'Términos de uso' : 'Aviso de privacidad'}</h2><p class="tm-fe">Actualizado el ${FECHA_TXT}</p>
      ${l.map(([t, x]) => `<section class="tm-sec"><h3>${t}</h3>${x}</section>`).join('')}<button class="btn sec tm-cerrar">Cerrar</button></div>`;
  };
  s.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (e.target === s || b?.matches('.x,.tm-cerrar')) return s.remove();
    if (b?.dataset.tm) { cual = b.dataset.tm; pinta(); }
  });
  pinta(); document.body.append(s);
}

// ---------- Aceptar ----------
let previa = null; // lo que aceptó antes de tener cuenta; se guarda en cuanto la cuenta existe
let de = '', ok = null; // ok: null = no sabemos, 'leyendo', true, false
const clave = () => `terminos_${S.yo.uid}`;
const recuerda = () => { try { return localStorage.getItem(clave()) === VERSION; } catch { return false; } };
const recordar = () => { try { localStorage.setItem(clave(), VERSION); } catch { /* sin almacenamiento */ } };
export const faltaPrevia = () => modo === 'registro' && !previa;
export const olvidarPrevia = () => { previa = null; };

function vista(nuevo) {
  return `<div class="login bienv tm-pag"><h1>${nuevo ? 'Antes de empezar' : 'Una cosa antes de seguir'}</h1><p>${nuevo ? `Paso 1 de ${pasos()}: conoce las reglas y cómo cuidamos tus datos.` : 'Ahora LIBF tiene términos y aviso de privacidad. Solo los aceptas una vez.'}</p>
  <div class="tm-res">
    <div><span>🤝</span><p><b>Respeto ante todo.</b> Sin groserías, burlas ni fotos indebidas.</p></div>
    <div><span>🛡️</span><p><b>Los administradores cuidan la comunidad.</b> Aprueban fotos y pueden revisar los chats, también los privados.</p></div>
    <div><span>🔒</span><p><b>Guardamos lo que subes</b> para que la app funcione. No vendemos tus datos.</p></div>
    <div><span>⚠️</span><p><b>Hacemos lo mejor posible,</b> pero algo puede fallar o pasar los filtros. Si ves algo malo, repórtalo.</p></div>
    <div><span>🗑️</span><p><b>Tú decides.</b> Puedes pedir que borremos tus datos y tu cuenta.</p></div>
  </div>
  <button type="button" class="btn sec" data-tmleer="terminos">📄 Leer todo completo</button>
  <form id="ftm" novalidate>
    <fieldset class="tm-edad"><legend>¿Cuántos años tienes?</legend><label><input type="radio" name="tmed" value="mayor"><span>18 o más</span></label><label><input type="radio" name="tmed" value="menor"><span>Menos de 18</span></label></fieldset>
    <div class="tm-tutor" id="tmtutor" hidden><b>👨‍👩‍👧 Pásale el celular a tu papá, mamá o tutor</b><label for="tmnom">Nombre de tu papá, mamá o tutor</label><input id="tmnom" maxlength="60" autocomplete="off" placeholder="Nombre y apellido">
      <label class="tm-chk"><input type="checkbox" id="tmper"><span>Soy su papá, mamá o tutor. Leí esto y le doy permiso de usar LIBF.</span></label></div>
    <label class="tm-chk"><input type="checkbox" id="tmace"><span>Acepto los términos y el aviso de privacidad.</span></label>
    <label class="tm-chk"><input type="checkbox" id="tmfe"><span>Doy permiso de guardar datos sobre mi fe, como mis lecturas de la Biblia, mi asistencia y en qué sirvo.</span></label>
    <div class="err" id="tmerr" role="alert"></div>
    <button class="btn">Aceptar y continuar</button>
  </form>
  <p><button class="link" id="${nuevo ? 'cambiar' : 'tmsalir'}">${nuevo ? 'Ya tengo cuenta' : 'No acepto, cerrar sesión'}</button></p></div>`;
}
export const vTerminosNuevo = () => vista(true);

// La llama render(): regresa la pantalla de aceptar, "Cargando…" o '' si ya aceptó.
export function puertaTerminos() {
  if (de !== S.yo.uid) { de = S.yo.uid; ok = null; }
  if (ok === true) return '';
  if (ok === false) return vista(false);
  if (D.demo) { previa = null; ok = true; return ''; } // en la vista previa no se pide al abrir ni al cambiar de cuenta (Obed 2026-12-23); se ve con "Ver términos otra vez"
  if (ok === 'leyendo') return CARGANDO;
  const uid = de, fin = (x) => { if (de !== uid) return; ok = x; render(); };
  if (previa) { // cuenta recién creada: ya aceptó un paso antes
    const p = previa; ok = 'leyendo';
    D.aceptar(p).then(() => { previa = null; recordar(); fin(true); }).catch((x) => { console.error(x); previa = null; fin(false); });
    return CARGANDO;
  }
  if (recuerda()) { ok = true; return ''; }
  ok = 'leyendo';
  // Sin internet, o si faltan las reglas en Firebase, no se bloquea a nadie: se vuelve a preguntar la próxima vez
  D.leerAceptacion().then((a) => { const si = a?.v === VERSION; if (si) recordar(); fin(si); }).catch((x) => { console.error(x); fin(true); });
  return CARGANDO;
}
const CARGANDO = '<div class="login tm-pag"><h1>LIBF</h1><p>Cargando…</p></div>';
export const cerroSesion = () => { de = ''; ok = null; };

document.addEventListener('change', (e) => {
  if (e.target.name !== 'tmed') return;
  $('#tmtutor').hidden = e.target.value !== 'menor'; $('#tmerr').textContent = '';
});
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'ftm') return;
  e.preventDefault();
  const err = $('#tmerr'), ed = document.querySelector('[name=tmed]:checked')?.value, menor = ed === 'menor', tutor = $('#tmnom').value.trim().replace(/\s+/g, ' ');
  err.textContent = !ed ? 'Elige cuántos años tienes.'
    : menor && !/^\p{L}{2,}.*\s\p{L}{2,}/u.test(tutor) ? 'Escribe el nombre y apellido de tu papá, mamá o tutor.'
    : menor && !$('#tmper').checked ? 'Falta que tu papá, mamá o tutor marque su permiso.'
    : !$('#tmace').checked ? 'Marca que aceptas los términos y el aviso de privacidad.'
    : !$('#tmfe').checked ? 'Falta tu permiso para los datos sobre tu fe. Sin él la app no puede funcionar.' : '';
  if (err.textContent) return;
  const a = { v: VERSION, menor, tutor: menor ? tutor : '' };
  if (!S.yo) { previa = a; render(); scrollTo(0, 0); return; }
  const b = e.target.querySelector('.btn'); b.disabled = true; b.textContent = 'Guardando…';
  try { await D.aceptar(a); recordar(); ok = true; render(); scrollTo(0, 0); }
  catch (x) { console.error(x); err.textContent = 'No se pudo guardar. Revisa tu internet e intenta otra vez.'; b.disabled = false; b.textContent = 'Aceptar y continuar'; }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tmleer) leerCompleto(b.dataset.tmleer);
  else if (b.id === 'tmsalir') { ponerModo('entrar'); D.salir(); }
  else if (b.id === 'probtm') { // vista previa: volver a ver todo desde cero
    try { Object.keys(localStorage).filter((k) => /^(terminos|aviso1)_/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* sin almacenamiento */ }
    vistos.clear(); ok = false; render(); scrollTo(0, 0);
  }
});

// ---------- Avisos de la primera vez ----------
const AVISOS = {
  ciudad: ['📍', 'Tu ciudad', 'Sirve para entrar al chat local. No sale en tu perfil, pero en ese chat sabrán que eres de ahí. Si buscas con tu teléfono, tu ubicación no se guarda.'],
  chat: ['💬', 'Antes de chatear', 'No des tu teléfono, dirección ni contraseñas. Lo que mandes no se puede borrar. Los administradores pueden revisar los chats y reciben alertas de mensajes de riesgo; si revisan uno privado, les avisa a los dos.'],
  perfil: ['📷', 'Tu foto de perfil', 'Primero la revisa un administrador. Si la aprueba, la verán todos los miembros.'],
  crear: ['🖼️', 'Lo que publicas', 'Las publicaciones las ve toda la comunidad; los estados, solo tus amigos. Si salen otras personas en tu foto, pídeles permiso.'],
  mision: ['📸', 'Tus fotos de misiones', 'Solo las ven los administradores, para confirmar tu misión. Si tú escoges publicarla, también la verán los demás. Si salen otras personas, pídeles permiso.'],
  audio: ['🎙️', 'Tu audio de lectura', 'Solo lo escuchan los administradores, para confirmar tu misión. El micrófono se usa únicamente mientras grabas.'],
};
const vistos = new Set();
// Uso: if (!avisado('chat', () => abrirChat(con))) return;   La primera vez sale el aviso y, al tocar "Entendido", sigue.
export function avisado(k, seguir) {
  const c = `aviso1_${k}_${S.yo.uid}`;
  let ya = vistos.has(c); if (!ya) try { ya = !!localStorage.getItem(c); } catch { /* sin almacenamiento */ }
  if (ya) return true;
  if ($('.tm-av')) return false;
  const [ico, t, x] = AVISOS[k], v = document.createElement('div'); v.className = 'nivel-pop tm-av';
  v.innerHTML = `<div class="np-caja" role="dialog" aria-modal="true" aria-label="${t}"><span class="tm-ico">${ico}</span><b>${t}</b><p>${x}</p><button class="btn">Entendido</button><button class="np-x">Ahora no</button></div>`;
  v.addEventListener('click', (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    if (!e.target.closest('.btn')) return;
    vistos.add(c); try { localStorage.setItem(c, '1'); } catch { /* sin almacenamiento */ }
    v.remove(); seguir(); // en el mismo toque, para que el teléfono deje abrir la cámara o la galería
  });
  document.body.append(v); return false;
}
