import { seguro } from './seguro.js';
import { avisado } from './terminos.js';
import { achicar, noPuedePublicar } from './publicaciones.js';
import { ponerReporte, reloj } from '../juegos/comun.js';
import { TAREAS, puntosLectura, mmss, cultoAhora, cultoSubir, sigCulto, diaMx, semanaMx, CULTOS, horaCulto } from './reglas.js';
import { prohibido } from '../filtro.js';
import { advertenciaRoja } from './perfil.js';
import { esc, fecha, signo, toast } from './utiles.js';
import { S, D, render } from './estado.js';
import { amigosDe } from './comunidad.js';
import { CAPS, VERSOS, clave, QUIZ } from '../capitulos.js';
import { abrirLectura } from './lectura.js';
import { bono, BONO, vPrivCard, diaHoy, PRIV_INFO } from './privilegios.js';
import { cofresOn } from './cofre-cartas.js';
import { compartioVersiculo, mensajesMes, MAX_MENSAJES } from './cofre-mes.js';
import { eventosHoy, fotoEvento, botonEvento, horario, EV_INFO } from './especiales.js';
// ---------- Misiones: envíos, fotos, audios y quiz del capítulo ----------
export const ESTADO = { pendiente: ['En revisión', 'pend'], aprobado: ['Sumada', 'ok'], rechazado: ['Quitada por un administrador', 'no'] };
export function vEnvios(es) {
  if (!es.length) return '<p class="empty">Aún no completas misiones. Abre "Misiones semanales" y toca Completar.</p>';
  return `<ul class="hist">${es.map((e) => { const T = TAREAS.find((x) => x.id === e.tarea) || { n: e.tarea, p: 0 }, [txt, cls] = ESTADO[e.estado] || ESTADO.pendiente; return `<li><span>${esc(T.n)}<small>${fecha(e.fecha)}</small></span><span style="display:flex;gap:8px;align-items:center"><span class="estado ${cls}">${txt}</span><span class="pos">${signo(e.puntos ?? T.p)}</span></span></li>`; }).join('')}</ul>`;
}

// Huella de la foto (dHash de 64 bits): dos fotos iguales o casi iguales dan huellas casi iguales
export function huellaFoto(src) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 9; c.height = 8;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 9, 8);
      const d = x.getImageData(0, 0, 9, 8).data, g = (i) => d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
      let h = '';
      for (let f = 0; f < 8; f++) { let n = 0; for (let k = 0; k < 8; k++) n = (n << 1) | (g(f * 9 + k) > g(f * 9 + k + 1) ? 1 : 0); h += (n >>> 0).toString(16).padStart(2, '0'); }
      res(h);
    };
    im.onerror = () => res('');
    im.src = src;
  });
}
export function distancia(a, b) {
  if (!a || !b || a.length !== b.length) return 99;
  let n = 0; for (let i = 0; i < a.length; i += 2) { let v = parseInt(a.substr(i, 2), 16) ^ parseInt(b.substr(i, 2), 16); while (v) { n += v & 1; v >>= 1; } }
  return n;
}
export const PARECIDA = 6; // bits distintos para considerar que es la misma foto
export const parecidaA = (e, lista) => e.huella ? lista.find((o) => o.id !== e.id && o.huella && (o.fecha || 0) < (e.fecha || 0) && distancia(e.huella, o.huella) <= PARECIDA) : null;

export function reducirFoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.6));
    };
    im.onerror = () => rej(new Error('foto'));
    im.src = url;
  });
}

// Divide un audio largo en partes de ~85 s (WAV 8 kHz, 8 bits, mono) para que cada una quepa en Firestore
export async function partirAudio(file, maxPartes) {
  const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx(), datos = await file.arrayBuffer();
  const buf = await new Promise((res, rej) => { const p = ctx.decodeAudioData(datos, res, rej); if (p && p.then) p.then(res, rej); });
  ctx.close && ctx.close();
  const SR = 8000, PARTE = 85 * SR, paso = buf.sampleRate / SR, total = Math.floor(buf.length / paso);
  if (Math.ceil(total / PARTE) > maxPartes) throw new Error('largo');
  const canales = [...Array(buf.numberOfChannels)].map((_, c) => buf.getChannelData(c)), mono = new Float32Array(total);
  let pico = 0.01;
  for (let i = 0; i < total; i++) {
    const a = Math.floor(i * paso), b = Math.max(a + 1, Math.floor((i + 1) * paso)); let v = 0;
    for (const ch of canales) for (let k = a; k < b && k < ch.length; k++) v += ch[k];
    mono[i] = v / ((b - a) * canales.length); pico = Math.max(pico, Math.abs(mono[i]));
  }
  const gan = Math.min(4, 0.95 / pico), partes = [];
  for (let ini = 0; ini < total; ini += PARTE) {
    const n = Math.min(PARTE, total - ini), w = new DataView(new ArrayBuffer(44 + n));
    const str = (o, t) => [...t].forEach((ch, k) => w.setUint8(o + k, ch.charCodeAt(0)));
    str(0, 'RIFF'); w.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true);
    w.setUint32(24, SR, true); w.setUint32(28, SR, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); str(36, 'data'); w.setUint32(40, n, true);
    for (let k = 0; k < n; k++) w.setUint8(44 + k, Math.max(0, Math.min(255, Math.round(128 + mono[ini + k] * gan * 127))));
    partes.push(new Blob([w.buffer], { type: 'audio/wav' }));
  }
  return partes;
}

// Duración (segundos) de un audio subido; 0 si no se puede leer
const durac = async (f) => { try { const c = new (window.AudioContext || window.webkitAudioContext)(), b = await new Promise((res, rej) => { const p = c.decodeAudioData(f, res, rej); if (p && p.then) p.then(res, rej); }); c.close && c.close(); return b.duration; } catch { return 0; } };

// Fecha en que se TOMÓ la foto (dato EXIF de las fotos JPG). 0 si no la trae (WhatsApp, capturas, editadas).
async function fechaExif(f) {
  try {
    const b = new DataView(await f.slice(0, 131072).arrayBuffer()); if (b.getUint16(0) !== 0xFFD8) return 0;
    for (let o = 2; o < b.byteLength - 10;) {
      const m = b.getUint16(o), l = b.getUint16(o + 2);
      if (m === 0xFFE1 && b.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = b.getUint16(t) === 0x4949, u16 = (x) => b.getUint16(t + x, le), u32 = (x) => b.getUint32(t + x, le);
        const buscar = (ifd, tag) => { const n = u16(ifd); for (let i = 0; i < n; i++) if (u16(ifd + 2 + i * 12) === tag) return ifd + 2 + i * 12; return 0; };
        const txt = (e) => { if (!e) return ''; const off = u32(e + 8); let r = ''; for (let i = 0; i < 19; i++) r += String.fromCharCode(b.getUint8(t + off + i)); return r; };
        const ifd0 = u32(4), ex = buscar(ifd0, 0x8769);
        const r = ((ex && txt(buscar(u32(ex + 8), 0x9003))) || txt(buscar(ifd0, 0x0132))).match(/(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/);
        return r ? new Date(+r[1], r[2] - 1, +r[3], +r[4], +r[5]).getTime() : 0;
      }
      if ((m & 0xFF00) !== 0xFF00) break; o += 2 + l;
    }
  } catch (x) { console.error(x); }
  return 0;
}
// Publicar la foto de la misión en el perfil o en el estado (Obed 2026-12-23): opcional, +1 cuando un líder la aprueba.
// El texto es fijo: el comentario (que puede traer el nombre del invitado) sigue siendo solo para los líderes.
const TXT_PUB = { iglesia: '⛪ En la casa de Dios', evento: '🏕️ En un evento especial', amigo: '🤝 Traje a un invitado a la iglesia', evangelizar: '🚶 En la Ganancia de almas', alma: '🗣️ Hoy le hablé de Jesús a alguien' };
const PERMISO = { amigo: 'a tu invitado', evangelizar: 'a las personas que salen', alma: 'a esa persona', iglesia: 'a quienes salgan de cerca', evento: 'a quienes salgan de cerca' };
export function completarMision(id) {
  const T = TAREAS.find((x) => x.id === id), audio = T.tipo === 'audio', msj = id === 'mensaje', B = msj ? 0 : bono(), porT = !!T.porTiempo, segs = [], seg = () => segs.reduce((a, x) => a + x, 0); let P = (porT ? 0 : T.p) + B; const evento = id === 'evento'; let prueba = '', pubEn = [], audios = [], rec = null, tic = null;
  const almas = id === 'evangelizar', alma = id === 'alma';
  if (msj && mensajesMes() >= MAX_MENSAJES) return toast(`Ya invitaste a ${MAX_MENSAJES} amigos este mes ✓`);
  if (id === 'biblia' && yaBiblia()) return toast('Ya mandaste tu lectura de hoy ✓ Mañana puedes leer otra vez.');
  if (alma && !D.demo && !esDiaTest()) return toast(`Testificar solo se abre en tu día: el ${DIAS_SEM[diaTest()]}.`);
  if (almas && !D.demo && new Date().getDay() !== 6) return toast('Ganancia de almas solo se sube los sábados.');
  if (almas && yaAlmas()) return toast('Ya subiste la foto de este sábado ✓');
  const iglesia = id === 'iglesia', amigo = id === 'amigo'; let culto = null; const ahora = iglesia || amigo ? cultoSubir() : null;
  if (amigo && !ahora && !D.demo) return toast(`Solo puedes subirla durante el culto o hasta 2 horas después. El próximo es ${sigCulto()}.`);
  if (amigo && ahora && invitadosCulto(`${diaHoy()}-${ahora.id}`) >= 5) return toast('Ya subiste 5 invitados en este culto ✓');
  const evs = evento ? eventosHoy() : []; let ev = evs[0] || null;
  if (evento && !ev) return toast('Ahora no hay un evento especial activo. Pídele a un administrador que lo cree o agrégalo tú.');
  if (iglesia && !ahora && !D.demo) return toast(`Solo puedes subirla durante el culto o hasta 2 horas después. El próximo es ${sigCulto()}.`);
  if (!avisado(audio ? 'audio' : 'mision', () => completarMision(id))) return;
  const s = document.createElement('div'); s.className = 'sheet';
  const zona = audio
    ? `<div class="grabar lb-grabar"><b id="cestado"></b><button class="lt-abrir" id="clectura" type="button"><span>🌙</span><span><b>Tiempo de lectura</b><small>Pantalla oscura con sonido de lluvia, río o fogata mientras lees</small></span></button><small id="ctiempo" hidden></small><div id="caudio"></div>
       <label class="lt-subir" for="cfoto">📁 Subir un audio que ya tengas</label><input id="cfoto" type="file" accept="audio/*" hidden></div>`
    : iglesia ? `<label class="foto" for="cfoto"><span id="cprev">📸 Toca para tomar o elegir la foto del culto</span></label><input id="cfoto" type="file" accept="image/*" hidden>`
    : amigo ? `<label class="foto" for="cfoto"><span id="cprev">📸 Toca para tomar o elegir la foto con tu invitado</span></label><input id="cfoto" type="file" accept="image/*" hidden>`
    : evento ? `<label class="foto" for="cfoto"><span id="cprev">Toca para tomar o elegir la foto del evento</span></label><input id="cfoto" type="file" accept="image/*" hidden>`
    : almas ? `<label class="foto" for="cfoto"><span id="cprev">📸 Toca para tomar o elegir la foto de hoy</span></label><input id="cfoto" type="file" accept="image/*" hidden>`
    : msj ? `<label class="foto" for="cfoto"><span id="cprev">💬 Toca para elegir la captura del mensaje</span></label><input id="cfoto" type="file" accept="image/*" hidden>`
    : `<label class="foto" for="cfoto"><span id="cprev">Toca para tomar o elegir la foto</span></label><input id="cfoto" type="file" accept="image/*" hidden>`;
  const cabeza = `<button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">${esc(T.n)}</h2><p style="color:var(--gold);font-weight:800;margin:6px 0">${msj ? 'Cuenta para tu cofre del mes' : `${porT ? '3, 6 o 12' : signo(T.p)} puntos`}${B ? ` <span class="mis-bono">+${B} 🎖️ privilegio</span>` : ''}</p>`;
  const PRIV = '🔒 Lo que subas no es público: solo los administradores lo verán para confirmar tu misión.';
  const priv = '<p class="mis-priv">🔒 Lo que subas no es público: solo los administradores lo verán para confirmar tu misión.</p>';
  const txtBoton = () => (msj ? 'Completar misión' : pubEn.length ? `Completar y publicar (+${P} y +1)` : `Completar misión (+${P})`);
  s.innerHTML = audio
    ? `<div role="dialog" aria-modal="true">${cabeza}
    ${porT ? '<div class="lb-metas"><span><b>3 min</b>+3 pts</span><span><b>6 min</b>+6 pts</span><span><b>10 min</b>+12 pts</span></div><p class="lb-sub">Si lees menos de 3 minutos no cuenta.</p>' : ''}
    <section class="lb-paso lb-1"><h3><i>1</i>Lee en voz alta</h3><p class="lb-sub">Di primero el libro y capítulo.</p>${zona}</section>
    <section class="lb-paso lb-2"><h3><i>2</i>¿Qué capítulo leíste?</h3><div class="dos"><select id="clibro"><option value="">Libro</option>${CAPS.map(([l]) => `<option>${esc(l)}</option>`).join('')}</select><select id="ccap" disabled><option value="">Capítulo</option></select></div></section>
    <section class="lb-paso lb-3"><h3><i>3</i>Versículo del día <small>(opcional)</small></h3><p class="lb-sub">El versículo que más te habló hoy.</p>
      <div class="lb-vers"><span id="cref">Elige el capítulo</span><input id="cvers" type="number" min="1" max="176" inputmode="numeric" placeholder="Vers."></div><p class="lb-mal" id="cvmal" hidden></p>
      <textarea id="cnota" maxlength="140" rows="2" placeholder="Escríbelo o di por qué te gustó"></textarea>
      <label class="lb-chk"><input type="checkbox" id="ccomp" checked><span>Compartir en mi perfil</span></label>
      <label class="lb-chk"><input type="checkbox" id="cfav"><span>${S.yo.versoFav?.ref ? `Cambiar mi versículo favorito (${esc(S.yo.versoFav.ref)}) por este ⭐` : 'Hacerlo mi versículo favorito ⭐'}</span></label></section>
    <div class="lb-final">${porT ? '<p class="lt-pts" id="cpts">Aún no has leído</p>' : ''}<button class="btn" id="cenviar" disabled>Completar misión${porT ? '' : ` (+${P})`}</button></div>${priv}</div>`
    : `<div role="dialog" aria-modal="true">${cabeza}
    ${iglesia ? `<div class="card igl-culto">⛪ <b id="cculto">Foto del culto</b><small>Puede ser de tu galería, pero tiene que haberse tomado durante este culto o hasta 1 hora después. Que se vea tu cara y, detrás, la iglesia con más hermanos.</small></div>` : amigo ? `<div class="card igl-culto">🤝 <b id="cculto">Foto con tu invitado</b><small>Tú y tu invitado en el culto. Puede ser de tu galería, pero tiene que haberse tomado durante el culto o hasta 1 hora después.</small><small>Solo cuenta si viene por <b>primera vez</b> a la iglesia. Hasta 5 invitados por culto.</small><small class="ev-sancion">Si se descubre alguna trampa, serás sancionado.</small></div>` : evento ? `<div class="card igl-culto ev-card">${evs.length > 1 ? `<select id="cevsel">${evs.map((x, k) => `<option value="${k}">${esc(x.nombre)}</option>`).join('')}</select>` : `<b>${esc(ev.nombre)}</b>`}<small id="cevhor">Hoy ${horario(ev)}${ev.lugar ? ` · ${esc(ev.lugar)}` : ''}</small><small>Puede ser de tu galería, pero tiene que haberse tomado hoy durante el evento o hasta 1 hora después. Que se vea tu cara y el lugar donde están reunidos.</small><small class="ev-sancion">Si se descubre alguna trampa, serás sancionado.</small></div>` : almas ? `<div class="card igl-culto">🚶 <b>Salida del sábado</b><small>Una foto tomada hoy con tu grupo. Si fuiste solo, que se vea tu Biblia y la calle a donde fuiste. Puede ser de tu galería, pero tiene que ser de hoy.</small><small class="ev-sancion">Si se descubre alguna trampa, serás sancionado.</small></div>` : `<div class="card" style="text-align:center"><b>Prueba:</b> ${esc(T.prueba)}</div>`}${priv}${zona}
    ${almas ? '<label for="csalvos">¿Cuántas personas aceptaron a Cristo? (opcional, solo para el conteo, no da puntos)</label><input id="csalvos" type="number" min="0" max="99" inputmode="numeric" placeholder="0">' : ''}
    ${alma ? '<input id="cnota" type="hidden" value="">' : amigo ? '<label for="cnota">Nombre de tu invitado</label><input id="cnota" maxlength="40" autocomplete="off" placeholder="Ej. Juan Pérez">' : `<label for="cnota">Comentario (opcional)</label><input id="cnota" maxlength="120" placeholder="${msj ? 'Ej. Invité a mi amigo Luis' : evento ? 'Ej. Día 2, hoy hubo bautismos' : iglesia ? 'Ej. Hoy predicó el pastor de visita' : almas ? 'Ej. Fuimos a la colonia Centro' : 'Ej. Traje a mi primo Juan'}">`}
    ${D.admin || msj ? '' : '<section class="pm" id="cpub" hidden></section>'}
    <button class="btn" id="cenviar" disabled>${txtBoton()}</button></div>`;
  const pintarPub = () => { // aparece al elegir la foto
    const c = s.querySelector('#cpub'); if (!c) return; c.hidden = !prueba; if (!prueba) pubEn = [];
    const op = (k, ico, t, x) => `<button type="button" data-puben="${k}" class="${pubEn.includes(k) ? 'on' : ''}" aria-pressed="${pubEn.includes(k)}"><span>${ico}</span><b>${t}</b><small>${x}</small></button>`;
    c.innerHTML = `<div class="pm-h">📢 ¿Quieres publicarla?<em>+1 punto</em></div><small class="pm-s">Es opcional. Escoge uno o los dos: es 1 punto en total.</small>
      <div class="pm-o">${op('publicaciones', '👤', 'En mi perfil', 'La ve la comunidad')}${op('estados', '⏳', 'En mi estado', 'Tus amigos, 24 horas')}</div>
      ${pubEn.length ? `<p class="pm-n per">🙋 Pídele permiso ${PERMISO[id]} antes de publicarla. Si es menor, también a sus papás.</p><p class="pm-n">🔒 Cuando se publique, no la podrás quitar hasta que pase 1 día. El +1 llega cuando un administrador la apruebe.</p>` : ''}`;
    s.querySelector('.mis-priv').textContent = pubEn.length ? `${!pubEn.includes('publicaciones') ? '👥 Escogiste publicarla: la verán tus amigos' : '🌎 Escogiste publicarla: la verá toda la comunidad'} cuando un administrador la apruebe.` : PRIV;
    s.querySelector('#cenviar').textContent = txtBoton();
  };
  const MAXP = 10;
  const revisar = () => {
    if (porT) { const t = seg(), b = puntosLectura(t); P = b + (b ? B : 0); s.querySelector('#cpts').innerHTML = audios.length ? `Llevas <b>${mmss(t)}</b> leídos → <b>${b ? `+${b} pts` : 'aún 0 pts'}</b>${t < 600 ? ` · ${t < 180 ? 'a los 3:00 ganas 3' : t < 360 ? 'a los 6:00 ganas 6' : 'a los 10:00 ganas 12'}` : ' 🏆'}` : 'Aún no has leído'; s.querySelector('#cenviar').textContent = P ? `Completar misión (+${P})` : 'Lee al menos 3 minutos'; }
    s.querySelector('#cenviar').disabled = !audios.length || !s.querySelector('#ccap').value || !P;
  };
  const pintar = () => {
    revisar();
    s.querySelector('#caudio').innerHTML = audios.map((a, k) => `<div class="parte"><small>Parte ${k + 1}</small><audio controls src="${a}"></audio><button class="link" type="button" data-qparte="${k}">Quitar</button></div>`).join('');
    const lleno = audios.length >= MAXP;
    s.querySelector('#clectura').style.display = lleno ? 'none' : ''; s.querySelector('label[for=cfoto]').style.display = lleno ? 'none' : '';
    s.querySelector('#cestado').textContent = lleno ? `Ya tienes ${MAXP} partes (el máximo)` : audios.length ? '¿Leíste más? Sigue leyendo o sube otra parte' : '';
    s.querySelector('label[for=cfoto]').textContent = audios.length ? '📁 Subir otra parte que ya tengas' : '📁 Subir un audio que ya tengas';
  };
  const listo = (src, sg = 0) => {
    if (audio) { audios.push(src); segs.push(sg); return pintar(); }
    prueba = src; pintarPub(); s.querySelector('#cenviar').disabled = false;
    { s.querySelector('#cprev').innerHTML = `<img src="${src}" alt="Tu foto">`; }
  };
  const leer = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const parar = () => { if (rec && rec.state !== 'inactive') rec.stop(); };
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.x')) {
      const n = audios.length, graba = rec?.state === 'recording'; // con grabaciones sin mandar, primero pregunta (Obed 2026-12-23)
      if ((n || graba) && !(await seguro({ ico: '🎙️', tit: '¿Salir sin mandar tu lectura?', txt: `${n > 1 ? `Tus <b>${n} grabaciones</b> se borran` : 'Tu grabación se borra'} y no ganas los puntos. No se puede recuperar.`, si: 'Sí, salir y borrar', no: 'No, seguir aquí' }))) return;
      parar(); return s.remove();
    }
    if (e.target.dataset.qparte) { if (!(await seguro({ ico: '🎙️', tit: `¿Quitar la parte ${+e.target.dataset.qparte + 1}?`, txt: 'La grabación se borra y pierdes ese tiempo de lectura. No se puede recuperar.', si: 'Sí, quitar' }))) return; audios.splice(+e.target.dataset.qparte, 1); segs.splice(+e.target.dataset.qparte, 1); return pintar(); }
    const pe = e.target.closest('[data-puben]')?.dataset.puben;
    if (pe) { const ya = pubEn.includes(pe), no = !ya && noPuedePublicar(pe); if (no) return toast(no); pubEn = ya ? pubEn.filter((k) => k !== pe) : [...pubEn, pe]; return pintarPub(); }
    if (e.target.closest('#clectura')) return abrirLectura({ quedan: MAXP - audios.length, leer, yaSeg: seg(), onParte: (a, sg) => { audios.push(a); segs.push(sg); pintar(); } });
    if (e.target.id === 'cgrabar') {
      if (rec && rec.state === 'recording') return parar();
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
        rec = new MediaRecorder(st, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 16000 });
        const partes = []; let seg = 0;
        rec.ondataavailable = (ev) => ev.data.size && partes.push(ev.data);
        rec.onstop = async () => {
          clearInterval(tic); st.getTracks().forEach((t) => t.stop());
          e.target.classList.remove('on'); e.target.textContent = '●'; s.querySelector('#ctiempo').textContent = 'Máximo 3:00 por audio';
          const blob = new Blob(partes, { type: rec.mimeType || 'audio/mp4' });
          if (blob.size > 730000) { pintar(); return toast('El audio quedó muy pesado. Graba uno más corto.'); }
          listo(await leer(blob), seg);
        };
        rec.start(); e.target.classList.add('on'); e.target.textContent = '■'; s.querySelector('#cestado').textContent = 'Grabando… toca para terminar';
        tic = setInterval(() => { seg++; s.querySelector('#ctiempo').textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')} de 3:00`; if (seg >= 180) parar(); }, 1000);
      } catch (x) { console.error(x); toast('No se pudo usar el micrófono. Revisa el permiso o sube un audio.'); }
      return;
    }
    if (e.target.id === 'cenviar') {
      const com = s.querySelector('#cnota').value.trim();
      if (alma && !esDiaTest() && !D.demo) return toast(`Testificar solo se abre en tu día: el ${DIAS_SEM[diaTest()]}.`);
      if (alma && almasHoy() >= MAX_TEST) return toast(`Ya llevas ${MAX_TEST} hoy. ¡Gloria a Dios!`);
      if (amigo) {
        const nom = com.replace(/\s+/g, ' ');
        if (!/\p{L}.*\p{L}/u.test(nom)) { s.querySelector('#cnota').focus(); return toast('Escribe el nombre de tu invitado'); }
        const malo = prohibido(nom); if (malo) return advertenciaRoja(malo);
        if (S.envios.some((o) => o.tarea === 'amigo' && o.estado !== 'rechazado' && nomInvitado(o.nota) === normal(nom))) return toast(`Ese invitado (${nom}) ya lo habías registrado. Solo cuenta si viene por primera vez.`);
      }
      if (!audio) { const huella = await huellaFoto(prueba), rep = S.envios.some((o) => o.huella && distancia(o.huella, huella) <= PARECIDA), sv = almas ? Math.min(99, Math.max(0, Math.floor(+s.querySelector('#csalvos').value || 0))) : 0; return mandar(e.target, { foto: prueba, nota: amigo ? `Invitado: ${com.replace(/\s+/g, ' ')}` : evento ? ev.nombre + (com ? ` · ${com}` : '') : sv ? `🙏 ${sv} ${sv === 1 ? 'salvo' : 'salvos'}${com ? ` · ${com}` : ''}` : com, ...(sv ? { salvos: sv } : {}), huella, ...(rep ? { repetida: true } : {}), ...(culto ? { culto: culto.clave } : {}), ...(evento ? { evento: ev.id } : {}) }, pubEn.length && { ks: pubEn, texto: evento ? `🏕️ ${ev.nombre}`.slice(0, 140) : TXT_PUB[id] }); }
      if (s.dataset.vmal) { s.querySelector('#cvers').focus(); return toast('Ese versículo no existe en el capítulo'); }
      const malo = prohibido(com); if (malo) return advertenciaRoja(malo);
      const vv = s.querySelector('#cvers').value, cap = clave(s.querySelector('#clibro').value, s.querySelector('#ccap').value), nota = cap + (vv ? `:${vv}` : '') + (com ? ` · ${com}` : '');
      const banco = [...(QUIZ[cap] || []), ...(S.preguntas[cap] || [])];
      if (!banco.length) return mandar(e.target, { audios, foto: '', nota });
      quizCapitulo(s, cap, banco, (quiz) => mandar(s.querySelector('#qfin'), { audios, foto: '', nota, quiz }));
    }
  });
  // Lo que se comparte en el perfil: capítulos de hoy, versículo del día y racha de días leyendo
  const datosLectura = () => {
    const comp = s.querySelector('#ccomp')?.checked, fav = s.querySelector('#cfav')?.checked; if (!comp && !fav) return null;
    const cap = clave(s.querySelector('#clibro').value, s.querySelector('#ccap').value), v = s.querySelector('#cvers').value, ref = v ? `${cap}:${v}` : '', txt = s.querySelector('#cnota').value.trim();
    const L = S.yo.lectura || {}, d = diaMx(), hoyYa = L.dia === d, out = {};
    if (comp) out.lectura = { dia: d, caps: hoyYa ? [...new Set([...(L.caps || []), cap])].slice(-6) : [cap], verso: ref || (hoyYa ? L.verso || '' : ''), txt: ref ? txt : (hoyYa ? L.txt || '' : ''), racha: hoyYa ? L.racha || 1 : L.dia === d - 1 ? (L.racha || 1) + 1 : 1 };
    if (fav && ref) out.versoFav = { libro: s.querySelector('#clibro').value, cap: +s.querySelector('#ccap').value, v: +v, ref, txt };
    return Object.keys(out).length ? out : null;
  };
  const mandar = async (btn, d, pub) => {
    btn.disabled = true; btn.textContent = 'Enviando…'; const extra = audio ? datosLectura() : null;
    try { if (pub) { pub.foto = await achicar(prueba); pub.amigos = amigosDe(S.yo.uid); } await D.enviar({ tarea: id, ...d, ...(pub ? { pub } : {}), ...(porT ? { base: P - B, seg: Math.round(seg()) } : {}), ...(B ? { bono: B } : {}) }); s.remove(); toast(`¡Misión completada! ${msj ? 'Cuenta para tu cofre del mes' : `${signo(P)} puntos`}${pub ? '. El +1 llega cuando un administrador apruebe tu foto' : ''}`); if (extra) D.perfil(S.yo.uid, extra).catch((x) => console.error(x)); if (extra?.lectura?.verso) { compartioVersiculo(); render(); }
      if (d.salvos) { const w = semanaMx(), o = S.yo.salvos || {}, f = new Date().toLocaleDateString('en-CA'), mes = f.slice(0, 7), anio = +f.slice(0, 4);
        const dd = diaMx(); D.perfil(S.yo.uid, { salvos: { nt: (o.nt || 0) + d.salvos, dia: dd, nd: (o.dia === dd ? o.nd || 0 : 0) + d.salvos, sem: w, n: (o.sem === w ? o.n || 0 : 0) + d.salvos, mes, nm: (o.mes === mes ? o.nm || 0 : 0) + d.salvos, anio, na: (o.anio === anio ? o.na || 0 : 0) + d.salvos } }).catch((x) => console.error(x)); } }
    catch (x) { console.error(x); btn.disabled = false; btn.textContent = audio ? `Completar misión (+${P})` : txtBoton(); toast('No se pudo enviar. Intenta otra vez.'); }
  };
  if (audio) {
    s.querySelector('#clibro').addEventListener('change', (e) => {
      const c = CAPS.find(([l]) => l === e.target.value), sel = s.querySelector('#ccap');
      sel.innerHTML = `<option value="">Capítulo</option>${c ? Array.from({ length: c[1] }, (_, i) => `<option>${i + 1}</option>`).join('') : ''}`;
      sel.disabled = !c; if (c && c[1] === 1) sel.value = '1'; revisar();
    });
    const ref = () => {
      const l = s.querySelector('#clibro').value, c = s.querySelector('#ccap').value, i = CAPS.findIndex(([x]) => x === l), max = i >= 0 && c ? VERSOS[i][c - 1] : 0, inp = s.querySelector('#cvers'), v = +inp.value, mal = s.querySelector('#cvmal');
      s.querySelector('#cref').textContent = l && c ? `${l} ${c}:` : 'Elige el capítulo'; inp.max = max || 176;
      const malo = inp.value !== '' && (!Number.isInteger(v) || v < 1 || (max && v > max));
      mal.hidden = !malo; mal.textContent = malo ? (max ? `${l} ${c} solo tiene ${max} versículos. Revisa el número.` : 'Ese número de versículo no existe.') : '';
      inp.classList.toggle('mal', malo); s.dataset.vmal = malo ? '1' : '';
    };
    s.querySelector('#cvers').addEventListener('input', ref);
    s.querySelector('#clibro').addEventListener('change', ref);
    s.querySelector('#ccap').addEventListener('change', () => { revisar(); ref(); });
  }
  s.querySelector('#cfoto').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      if (audio) {
        e.target.value = '';
        if (f.size <= 730000) return listo(await leer(f), await durac(await f.arrayBuffer()));
        s.querySelector('#cestado').textContent = 'Preparando tu audio…';
        try { for (const b of await partirAudio(f, MAXP - audios.length)) { audios.push(await leer(b)); segs.push((b.size - 44) / 8000); } pintar(); if (audios.length > 1) toast(`Tu audio se dividió en partes para poder guardarlo`); }
        catch (x) { console.error(x); pintar(); toast(x.message === 'largo' ? 'Ese audio es muy largo. El máximo son unos 14 minutos en total.' : 'No se pudo leer ese audio. Prueba grabándolo aquí.'); }
      }
      else {
        if (iglesia || amigo) {
          const t = (await fechaExif(f)) || f.lastModified || Date.now(), c = cultoAhora(new Date(t)), dia = new Date(t).toLocaleDateString('en-CA');
          const no = (m) => { e.target.value = ''; culto = null; prueba = ''; pintarPub(); s.querySelector('#cenviar').disabled = true; s.querySelector('#cprev').textContent = amigo ? '📸 Toca para tomar o elegir la foto con tu invitado' : '📸 Toca para tomar o elegir la foto del culto'; s.querySelector('#cculto').textContent = amigo ? 'Foto con tu invitado' : 'Foto del culto'; toast(m); };
          const F = new Date(t), cuando = `${F.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' })} a las ${F.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`;
          if (!c || (ahora && (c.id !== ahora.id || dia !== diaHoy()))) return no(`Esa foto se tomó el ${cuando}, y tiene que ser de este culto, tomada durante el culto o hasta 1 hora después.`);
          if (t < lunes()) return no('Esa foto es de otra semana. Sube una del culto de esta semana.');
          if (iglesia && S.envios.some((o) => o.tarea === 'iglesia' && o.culto === `${dia}-${c.id}` && o.estado !== 'rechazado')) return no('Ya subiste la foto de ese culto ✓');
          if (amigo && invitadosCulto(`${dia}-${c.id}`) >= 5) return no('Ya subiste 5 invitados en ese culto ✓');
          culto = { ...c, clave: `${dia}-${c.id}` }; s.querySelector('#cculto').textContent = `${c.n} ✓ (foto del ${cuando})`;
        }
        if ((almas || alma) && !D.demo) {
          const t = (await fechaExif(f)) || f.lastModified || Date.now();
          if (new Date(t).toLocaleDateString('en-CA') !== diaHoy()) { e.target.value = ''; prueba = ''; pintarPub(); s.querySelector('#cenviar').disabled = true; s.querySelector('#cprev').textContent = '📸 Toca para tomar o elegir la foto de hoy'; return toast(alma ? 'Esa foto no es de hoy. Sube una foto tomada hoy cuando testificaste.' : 'Esa foto no es de hoy. Sube una foto tomada hoy en la salida.'); }
        }
        if (evento) {
          const m = fotoEvento((await fechaExif(f)) || f.lastModified || Date.now(), ev);
          if (m) { e.target.value = ''; prueba = ''; pintarPub(); s.querySelector('#cenviar').disabled = true; s.querySelector('#cprev').textContent = 'Toca para tomar o elegir la foto del evento'; return toast(m); }
        }
        listo(await reducirFoto(f));
        const h = await huellaFoto(prueba), igual = S.envios.find((o) => o.huella && distancia(o.huella, h) <= PARECIDA);
        s.querySelector('.foto + .aviso')?.remove();
        if (igual) s.querySelector('.foto').insertAdjacentHTML('afterend', `<p class="aviso" style="color:var(--red)">Esta foto se parece mucho a una que ya mandaste (${esc((TAREAS.find((t) => t.id === igual.tarea) || {}).n || '')}, ${fecha(igual.fecha)}). Si la mandas, un administrador la va a revisar.</p>`);
      }
    } catch { toast('No se pudo leer el archivo'); }
  });
  s.querySelector('#cevsel')?.addEventListener('change', (e) => {
    ev = evs[+e.target.value]; s.querySelector('#cevhor').innerHTML = `Hoy ${horario(ev)}${ev.lugar ? ` · ${esc(ev.lugar)}` : ''}`;
    prueba = ''; pintarPub(); s.querySelector('#cfoto').value = ''; s.querySelector('#cenviar').disabled = true; s.querySelector('#cprev').textContent = 'Toca para tomar o elegir la foto del evento';
  });
  document.body.append(s);
}

// Mini quiz del capítulo leído (no da puntos extra; tu líder ve el resultado)
export function quizCapitulo(s, cap, banco, listo) {
  const qs = [...banco].sort(() => Math.random() - 0.5).slice(0, 3), caja = s.querySelector('[role=dialog]');
  let k = 0, bien = 0;
  const paso = () => {
    if (k >= qs.length) {
      caja.innerHTML = `<div class="jfin"><b>${bien === qs.length ? '¡Excelente!' : '¡Gracias por leer!'}</b><span>Quiz de ${esc(cap)}: ${bien} de ${qs.length} correctas</span><button class="btn" id="qfin">Completar misión</button></div>`;
      return caja.querySelector('#qfin').onclick = () => listo({ bien, total: qs.length });
    }
    const Q = qs[k], ops = [Q.ok, ...Q.m].sort(() => Math.random() - 0.5);
    caja.innerHTML = `<h2 style="font-size:24px">Quiz de ${esc(cap)}</h2><p class="jprog">Pregunta ${k + 1} de ${qs.length} · sobre lo que leíste</p><h3 class="jq">${esc(Q.q)}</h3><div class="jops">${ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    const fallo = (txt, elegida) => {
      caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Vuelve a leer <b>${esc(cap)}</b> y descubre la respuesta.</p><button class="btn" id="qsig">${k + 1 < qs.length ? 'Siguiente' : 'Ver resultado'}</button>`);
      caja.querySelector('#qsig').onclick = () => { k++; paso(); };
      ponerReporte(caja, { juego: `Quiz de ${cap}`, pregunta: Q.q, elegida, correcta: Q.ok, cita: cap });
    };
    const parar = reloj(caja, 10, () => fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)'));
    caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
      parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      if (b.dataset.o === Q.ok) { bien++; b.classList.add('bien'); return setTimeout(() => { k++; paso(); }, 1100); }
      b.classList.add('mal'); fallo('No es esa.', b.dataset.o);
    });
  };
  paso();
}

// ---------- Tarjeta de Misiones semanales (estilo juego) ----------
const ICONO = { biblia: ['📖', '#22c55e', '#065f46'], iglesia: ['⛪', '#14b8a6', '#134e4a'], servicio: ['🙌', '#84cc16', '#365314'], amigo: ['🤝', '#10b981', '#064e3b'], evento: ['🏕️', '#a3e635', '#3f6212'], evangelizar: ['🚶', '#f59e0b', '#78350f'], alma: ['🗣️', '#eab308', '#713f12'], mensaje: ['💬', '#f59e0b', '#7c2d12'] };
const CORTO = { biblia: 'Lee un capítulo en voz alta y contesta el quiz. Una vez al día.', iglesia: 'Foto tomada en el culto. +10 por culto, hasta 3 por semana.', evento: 'Foto en conferencias, campamentos o escuelita. +20 por día.', amigo: 'Foto con tu invitado que viene por primera vez. Hasta 5 por culto.', evangelizar: 'Foto en la salida del sábado. +20, una vez por sábado.', alma: 'En tu día de testificar: una foto por persona, +20 cada una, hasta 10.', mensaje: 'Captura del mensaje donde lo invitas a la iglesia. Hasta 3 al mes.' };
function info(id) {
  const T = TAREAS.find((x) => x.id === id), v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja mis-pop"><b>${id === 'priv' ? '🎖️ Privilegio en la iglesia' : `${(ICONO[id] || ['⭐'])[0]} ${esc(T.n)}`}</b><p>${id === 'priv' ? PRIV_INFO : id === 'evento' ? EV_INFO : `<b>${T.cofre ? 'Cuenta para el cofre del mes.' : T.porTiempo ? 'Vale 3, 6 o 12 puntos según el tiempo que leas.' : `Vale ${signo(T.p)} puntos.`}</b> ${esc(T.prueba)}`}</p><button class="np-x">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x')) v.remove(); });
  document.body.append(v);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-info]'); if (b) info(b.dataset.info); });
const lunes = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const yaAlmas = () => S.envios.some((e) => e.tarea === 'evangelizar' && e.estado !== 'rechazado' && new Date(e.fecha).toLocaleDateString('en-CA') === diaHoy());
// En la vista previa (demo) los candados de horario quedan abiertos para probar; este aviso lo explica
export const avisoDemo = (cuando) => `<small style="display:block;font-size:11px;font-weight:600;opacity:.85;margin-top:3px">🧪 Prueba: en la app real solo se abre ${cuando}</small>`;
// Testificar: solo en SU día (sábado o el que escoja, se cambia 1 vez al mes), hasta 10 fotos, una por persona (Obed 2026-12-23)
export const DIAS_SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MAX_TEST = 10, MES = 30 * 864e5;
const diaTest = () => (Number.isInteger(S.yo?.diaTest?.d) ? S.yo.diaTest.d : 6);
const esDiaTest = () => new Date().getDay() === diaTest();
function cambiarDiaTest() {
  const ult = S.yo?.diaTest?.cambio || 0;
  if (Date.now() - ult < MES) return toast(`Ya lo cambiaste este mes. Podrás cambiarlo otra vez el ${fecha(ult + MES)}.`);
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja mis-pop mis-dia"><b>🗣️ Tu día de testificar</b><p>Escoge el día que sales a ganar almas. Ese día se abre Testificar (hasta ${MAX_TEST} personas). <b>Solo lo puedes cambiar una vez al mes.</b></p><div class="mis-dias">${DIAS_SEM.map((n, i) => `<button class="${i === diaTest() ? 'on' : ''}" data-dtest="${i}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('')}</div><button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-dtest]');
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    if (!b) return; const d = +b.dataset.dtest; v.remove();
    if (d === diaTest()) return;
    try { await D.perfil(S.yo.uid, { diaTest: { d, cambio: Date.now() } }); S.yo.diaTest = { d, cambio: Date.now() }; toast(`Listo: tu día de testificar es el ${DIAS_SEM[d]} ✓`); render(); } catch (x) { console.error(x); toast('No se pudo guardar. Intenta otra vez.'); }
  });
  document.body.append(v);
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-diatest]')) cambiarDiaTest(); });
const almasHoy = () => S.envios.filter((e) => e.tarea === 'alma' && e.estado !== 'rechazado' && new Date(e.fecha).toLocaleDateString('en-CA') === diaHoy()).length;
function botonTestificar() {
  const n = almasHoy(), cambiar = `<button class="link mis-cambia" data-diatest="1">Tu día: ${DIAS_SEM[diaTest()]} · Cambiar</button>`;
  if (!esDiaTest()) return botonCerrado('alma', 'Subir foto testificando', `Testificar se abre en tu día: el ${DIAS_SEM[diaTest()]}, todo el día, hasta ${MAX_TEST} personas. Si sales otro día, puedes cambiar tu día una vez al mes.`) + cambiar;
  if (n >= MAX_TEST) return `<button class="mis-go" disabled>✓ ${MAX_TEST} de ${MAX_TEST} hoy</button>${cambiar}`;
  return `<button class="mis-go" data-completar="alma">📸 ${n ? `Otra persona (${n}/${MAX_TEST})` : `Subir foto (0/${MAX_TEST})`}</button>${cambiar}`;
}
// Línea "cuándo puedes subir tu foto hoy" en las misiones con horario (Obed 2026-12-23)
function horaMision(id) {
  const f = new Date(), m = f.getHours() * 60 + f.getMinutes(), rango = (a, b) => `de ${horaCulto(a)} a ${horaCulto(b % 1440)}`;
  const linea = (cls, txt) => `<p class="mis-hora ${cls}">${txt}</p>`;
  if (id === 'iglesia' || id === 'amigo') {
    const c = cultoSubir(f); if (c) return linea('si', `🟢 Abierta ahora: sube tu foto hasta las ${horaCulto(c.fin + 60)}`);
    const hoy = CULTOS.filter((x) => x.d === f.getDay() && x.ini > m);
    if (hoy.length) return linea('hoy', `🕒 Hoy puedes subir tu foto ${hoy.map((x) => rango(x.ini, x.fin + 60)).join(' y ')}`);
    return linea('no', `🔒 Hoy ya no hay culto. Próximo: ${sigCulto(f)}`);
  }
  if (id === 'alma') return f.getDay() === diaTest() ? linea('si', `🟢 Hoy es tu día de testificar: hasta ${MAX_TEST} personas`) : linea('no', `🔒 Tu día de testificar: el ${DIAS_SEM[diaTest()]}`);
  if (id === 'evangelizar') return f.getDay() === 6 ? linea('si', '🟢 Hoy es sábado: puedes subir tu foto todo el día') : linea('no', '🔒 Solo los sábados, todo el día');
  if (id === 'evento') {
    const hoy = (S.especiales || []).filter((e) => e.estado === 'activo' && e.dias.includes(diaHoy()) && m < e.fin + 120);
    if (!hoy.length) return '';
    const ab = hoy.find((e) => m >= e.ini);
    return ab ? linea('si', `🟢 Abierta ahora (${esc(ab.nombre)}): sube tu foto hasta las ${horaCulto((ab.fin + 120) % 1440)}`)
      : linea('hoy', `🕒 Hoy puedes subir tu foto ${hoy.map((e) => `${rango(e.ini, e.fin + 120)} (${esc(e.nombre)})`).join(' y ')}`);
  }
  return '';
}
// Botón con candado: se ve bloqueado y al tocarlo explica cuándo se abre (Obed 2026-12-23)
export const botonCerrado = (id, txt, msg) => `<button class="mis-go cerrado" data-cerrado="${id}" data-msg="${esc(msg)}">🔒 ${txt}</button>`;
function avisoCerrado(b) {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja mis-pop mis-cand"><span class="mis-cand-ico">🔒</span><b>Todavía no puedes subir tu foto</b><p>${esc(b.dataset.msg)}</p>${D.demo ? '<button class="btn sec mis-probar">🧪 Probar de todos modos (solo en la prueba)</button>' : ''}<button class="np-x">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x')) v.remove(); else if (e.target.closest('.mis-probar')) { v.remove(); completarMision(b.dataset.cerrado); } });
  document.body.append(v);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-cerrado]'); if (b) avisoCerrado(b); });
const MSG_CULTO = () => `Se abrirá en el horario del culto (${sigCulto()}) y hasta 2 horas después de que termine.`;
// Leer la Biblia: una lectura con puntos por día (Obed 2026-12-23)
const yaBiblia = () => S.envios.some((e) => e.tarea === 'biblia' && e.estado !== 'rechazado' && new Date(e.fecha).toLocaleDateString('en-CA') === diaHoy());
// Máximo de puntos de la semana (Obed 2026-12-23): cuenta cuántas veces se puede hacer cada misión, el +1 por publicar cada foto y el bono de privilegio si lo tienes
function maxSemana(B) {
  const ini = lunes(), dias = new Set();
  for (const e of S.especiales || []) if (e.estado === 'activo') for (const d of e.dias || []) { const t = new Date(`${d}T12:00`).getTime(); if (t >= ini && t < ini + 7 * 864e5) dias.add(d); }
  const veces = { biblia: [7, 12, 0], iglesia: [3, 10, 1], evento: [dias.size, 20, 1], amigo: [15, 15, 1], evangelizar: [1, 20, 1], alma: [MAX_TEST, 20, 1] };
  return Object.values(veces).reduce((a, [n, p, pub]) => a + n * (p + B + pub), 0);
}
function botonAlmas() {
  if (yaAlmas()) return '<button class="mis-go" disabled>✓ Ya subiste la de este sábado</button>';
  const sab = new Date().getDay() === 6;
  if (sab) return '<button class="mis-go" data-completar="evangelizar">📸 Subir foto de la salida</button>';
  return botonCerrado('evangelizar', 'Subir foto de la salida', 'Se abrirá el sábado, todo el día, para la Ganancia de almas.');
}
// Trae a un invitado: hasta 5 por culto, cada invitado solo una vez (primera vez que viene)
export const normal = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const nomInvitado = (nota) => { const m = String(nota || '').match(/^Invitado: (.+)$/); return m ? normal(m[1]) : ''; };
const invitadosCulto = (clave) => S.envios.filter((e) => e.tarea === 'amigo' && e.culto === clave && e.estado !== 'rechazado').length;
function botonInvitado() {
  const c = cultoSubir(), k = c ? invitadosCulto(`${diaHoy()}-${c.id}`) : 0;
  if (k >= 5) return '<button class="mis-go" disabled>✓ 5 de 5 invitados en este culto</button>';
  if (c) return `<button class="mis-go" data-completar="amigo">📸 ${k ? `Subir otro invitado (${k}/5)` : 'Subir foto con tu invitado'}</button>`;
  return botonCerrado('amigo', 'Subir foto con tu invitado', MSG_CULTO());
}
function botonIglesia(n) {
  if (n >= 3) return '<button class="mis-go" disabled>✓ 3 de 3 cultos esta semana</button>';
  const c = cultoSubir(), clave = c && `${diaHoy()}-${c.id}`;
  if (clave && S.envios.some((e) => e.tarea === 'iglesia' && e.culto === clave && e.estado !== 'rechazado')) return '<button class="mis-go" disabled>✓ Ya subiste la de este culto</button>';
  if (c) return '<button class="mis-go" data-completar="iglesia">📸 Subir foto del culto</button>';
  return botonCerrado('iglesia', 'Subir foto del culto', MSG_CULTO());
}
export function vMisiones() {
  const ts = TAREAS.filter((t) => !t.soloLider && !t.vieja && !t.cofre), tarjetas = [...ts, ...(cofresOn() ? TAREAS.filter((t) => t.cofre) : [])], desde = lunes(), B = bono(), hoyEv = S.envios.some((e) => e.tarea === 'evento' && e.estado !== 'rechazado' && new Date(e.fecha).toLocaleDateString('en-CA') === diaHoy());
  const semana = S.envios.filter((e) => (e.fecha || 0) >= desde && e.estado !== 'rechazado');
  const veces = (id) => semana.filter((e) => e.tarea === id).length;
  const hechas = ts.filter((t) => veces(t.id)).length, xp = semana.reduce((a, e) => a + (e.puntos ?? ((TAREAS.find((t) => t.id === e.tarea) || {}).p || 0)), 0);
  const total = maxSemana(B);
  return `<details class="mis" id="misiones"${S.misiones ? ' open' : ''}><summary class="mis-banner"><span class="mis-ico">🎯</span><span class="mis-txt"><b>Misiones semanales</b><small>${hechas === ts.length ? '¡Completaste todas esta semana! 🏆' : `${hechas} de ${ts.length} esta semana · hasta ${total} pts`}</small><span class="mis-dots">${ts.map((t) => `<i${veces(t.id) ? ' class="on"' : ''}></i>`).join('')}</span></span><span class="mis-fl"></span></summary>
  <div class="mis-in">
    <div class="mis-hud"><div><b>${xp}</b><small>pts esta semana</small></div><div><b>${hechas}/${ts.length}</b><small>misiones</small></div><div><b>⏳ ${Math.max(1, Math.ceil((desde + 7 * 864e5 - Date.now()) / 864e5))}</b><small>días para reiniciar</small></div></div>
    <div class="mis-bar"><i style="width:${Math.round(hechas / ts.length * 100)}%"></i></div>
    <p class="mis-priv">🔒 Lo que subas en misiones no es público: solo los administradores lo ven para confirmar tu misión. Si tú quieres, puedes publicar tu foto y ganar +1 punto.</p>
    <div class="mis-lista">${vPrivCard()}${tarjetas.map((t, k) => { const [ic, c1, c2] = ICONO[t.id] || ['⭐', '#10b981', '#064e3b'], n = veces(t.id); return `<div class="mis-card${n ? ' hecha' : ''}" style="--c1:${c1};--c2:${c2};animation-delay:${k * 0.05}s"><span class="mis-em">${ic}</span><span class="mis-info"><b>${esc(t.n)}</b><small>${esc(CORTO[t.id] || t.prueba)}</small>${horaMision(t.id)}<button class="mis-mas" data-info="${t.id}">Cómo funciona</button></span><span class="mis-xp">${t.cofre ? `${mensajesMes()}/${MAX_MENSAJES}<small>cofre</small>` : `${t.porTiempo ? '3-12' : signo(t.p)}<small>pts</small>`}${B && !t.cofre ? `<em>+${B} 🎖️</em>` : ''}</span>${n ? `<span class="mis-ok">✓ ${t.id === 'iglesia' ? `${Math.min(n, 3)}/3 cultos` : `Hecha${n > 1 ? ` ×${n}` : ''}`}</span>` : ''}${t.id === 'iglesia' ? botonIglesia(n) : t.id === 'evento' ? botonEvento(hoyEv) : t.id === 'evangelizar' ? botonAlmas() : t.id === 'alma' ? botonTestificar() : t.id === 'amigo' ? botonInvitado() : t.cofre && mensajesMes() >= MAX_MENSAJES ? '<button class="mis-go" disabled>✓ 3 de 3 este mes</button>' : t.id === 'biblia' && yaBiblia() ? '<button class="mis-go" disabled>✓ Ya leíste hoy · mañana otra vez</button>' : `<button class="mis-go" data-completar="${t.id}">${n ? '↻ Otra vez' : '▶ Completar'}</button>`}</div>`; }).join('')}</div>
    <p class="aviso">Los puntos se suman al momento. Un administrador revisa las fotos y puede quitarlos si la prueba no cuenta. Faltar sin avisar: −5. Eventos especiales: +20 por cada día que asistas. Las misiones se reinician cada lunes. Si en una semana no haces ninguna, pierdes 100 puntos.</p>
    <section class="mis-hechas"><h3>✅ Misiones completadas</h3>${vEnvios(S.envios.slice(0, 10))}</section>
  </div></details>`;
}
