import { toast, esc } from './utiles.js';
import { S, D } from './estado.js';
import { sinDoble, esDoble } from './dias-dobles.js';
import { jugarJuego } from './minijuegos.js';
import { COFRE, NOMBRE } from './cofre.js';
// ---------- Anuncios con recompensa (Obed): 5 al día para todos, nadie puede pasar de ahí ----------
// 2 "Repetir" (cuenta el mejor resultado), 2 "Volver a jugar" (se suman los puntos), 1 "Duplicar cofre".
export const ANUNCIOS = { repetir: 2, otra: 2, doble: 1 };
export const MODO_TXT = { repetir: 'repetido con anuncio', otra: 'otra vez con anuncio', doble: 'doble con anuncio', estrella: 'repetido con estrellas' };
export function anunciosUsados() {
  const l = Object.values(S.juegos);
  return { repetir: l.filter((x) => x.rep).length, otra: l.reduce((a, x) => a + (x.otras || 0), 0), doble: S.juegos.cofre?.doble ? 1 : 0 };
}
export const quedan = (tipo) => Math.max(0, ANUNCIOS[tipo] - anunciosUsados()[tipo]);
export function vAnuncios() {
  const u = anunciosUsados(), total = u.repetir + u.otra + u.doble;
  return `<div class="ar-ads"><b>🎬 Anuncios de hoy: ${total} de 5</b><span>Repetir ${u.repetir}/2</span><span>Volver a jugar ${u.otra}/2</span><span>Duplicar ${NOMBRE.toLowerCase()} ${u.doble}/1</span></div>`;
}
export async function otraVez(J) {
  if (!quedan('otra')) return toast('Ya usaste tus 2 "Jugar otra vez" de hoy.');
  if (!(await confirmarAd('🎬 Jugar otra vez', `Juega otra vez <b>${esc(J.n)}</b> para ganar y <b>sumar más puntos</b>. Primero ves un anuncio. Te ${quedan('otra') === 1 ? 'queda 1' : `quedan ${quedan('otra')}`} hoy.`, 'Ver anuncio y jugar'))) return;
  if (await verAnuncio(`jugar otra vez ${J.n} y sumar puntos`, '🎮 Jugar otra vez')) jugarJuego(J, 'otra');
}
export async function repetirJuego(J, cerrar) {
  if (S.juegos[J.id]?.rep || !quedan('repetir')) return toast('Ya no puedes repetir este juego hoy.');
  if (!(await confirmarAd('🎬 Repetir juego', `Si repites <b>${esc(J.n)}</b>, solo contará <b>la mejor puntuación</b> que hayas hecho (no se suman). Primero ves un anuncio. Te ${quedan('repetir') === 1 ? 'queda 1' : `quedan ${quedan('repetir')}`} hoy.`, 'Ver anuncio y repetir'))) return;
  if (await verAnuncio(`repetir ${J.n}`, '🔁 Repetir juego')) { cerrar?.(); jugarJuego(J, 'repetir'); }
}
// Ventana para confirmar antes de ver el anuncio (sin ventanas del navegador)
export function confirmarAd(tit, txt, si) {
  return new Promise((listo) => {
    const s = document.createElement('div'); s.className = 'anuncio';
    s.innerHTML = `<div class="an-caja an-conf"><b class="an-tit">${tit}</b><p class="an-para">${txt}</p><button class="btn ad" id="ansi">${si}</button><button class="btn sec" id="anno">Cancelar</button></div>`;
    document.body.append(s);
    s.querySelector('#ansi').onclick = () => { s.remove(); listo(true); };
    s.querySelector('#anno').onclick = () => { s.remove(); listo(false); };
  });
}
export async function duplicarCofre() {
  const c = S.juegos.cofre; if (!c || c.doble || !quedan('doble')) return;
  const n = sinDoble(c.puntos), d = esDoble(); // en Días dobles: x3 en total
  if (!(await verAnuncio(d ? `hacer que tu ${NOMBRE.toLowerCase()} valga x3 (+${n} más)` : `duplicar tu ${NOMBRE.toLowerCase()} (+${n})`, d ? `🎁 ${NOMBRE} x3 (+${n})` : `🎁 Duplicar premio (+${n})`))) return;
  try { await D.jugar(COFRE, n, `${NOMBRE} doble`, undefined, 'doble'); toast(`🎉 ${d ? `¡${NOMBRE} x3!` : `¡${NOMBRE} duplicado!`} +${n} puntos más`); } catch (x) { console.error(x); toast('No se pudo duplicar. Revisa tu internet.'); }
}
// Anuncio de EJEMPLO para la vista previa. Con AdSense se cambia por su anuncio con recompensa
// (adBreak type 'reward'): mismo resultado, true si lo vio completo y false si lo cerró antes.
export const AVISO_IGLESIA = `<div class="an-igl"><b class="an-igl-t">⛪ ¡No faltes a la iglesia!</b>
  <ul><li><b>Domingo en la mañana</b><span>10:30 am a 1:00 pm</span></li><li><b>Domingo en la noche</b><span>7:30 a 9:00 pm</span></li>
  <li><b>Miércoles en la noche</b><span>7:30 a 9:00 pm</span></li><li><b>Sábado · Canasta de almas</b><span>10:00 am o 4:00 pm, según tu ruta</span></li></ul>
  <p>📖 Lee tu Biblia y ora 🙏</p></div>`;
export const MOTIVOS_AD = ['Inadecuado', 'Engañoso o falso', 'Va contra la fe o los valores', 'Muy fuerte o violento', 'Otro'];
export function verAnuncio(para, boton = '🎁 Recibir premio') {
  return new Promise((listo) => {
    // Mientras no haya anuncios de Google, sale un aviso de la iglesia de 10 s (Obed). Al tener AdSense: GOOGLE = true.
    const GOOGLE = false, segs = GOOGLE ? 15 : 10, visto = new Date();
    const s = document.createElement('div'); s.className = 'anuncio';
    s.innerHTML = `<div class="an-caja"><div class="an-top"><span>${GOOGLE ? 'Anuncio' : 'Aviso de tu iglesia'}</span><b class="an-n">${segs}</b></div>
      ${GOOGLE ? '<div class="an-ej"><span>📺</span><b>Aquí saldrá el anuncio de Google</b></div>' : AVISO_IGLESIA}
      <p class="an-para">Al terminar podrás <b>${esc(para)}</b>.</p>
      <button class="btn sec" id="anok">✕ Cerrar sin premio</button>${GOOGLE ? '<button class="link an-rep" id="anrep">🚩 Reportar anuncio</button>' : ''}</div>`;
    document.body.append(s);
    const n = s.querySelector('.an-n'), ok = s.querySelector('#anok'); let q = segs, fin = false;
    const t = setInterval(() => {
      q--; if (!s.isConnected) return clearInterval(t);
      if (q > 0) { n.textContent = q; return; }
      clearInterval(t); fin = true; n.textContent = '✓'; ok.className = 'btn'; ok.textContent = boton;
    }, 1000);
    ok.onclick = () => { clearInterval(t); s.remove(); if (!fin) toast('Cerraste el anuncio antes de terminar: no recibiste el premio.'); listo(fin); };
    if (s.querySelector('#anrep')) s.querySelector('#anrep').onclick = (e) => {
      e.target.outerHTML = `<form class="jrepf card an-repf"><b>¿Qué tiene de malo este anuncio?</b>${MOTIVOS_AD.map((m, i) => `<label class="jrepop"><input type="radio" name="mot" value="${esc(m)}" ${i ? '' : 'checked'}> ${esc(m)}</label>`).join('')}
        <input name="txt" maxlength="200" placeholder="¿Qué anunciaba? (opcional)"><button class="btn sec">Enviar reporte</button></form>`;
      const f = s.querySelector('.an-repf');
      f.onsubmit = async (ev) => {
        ev.preventDefault(); const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…';
        try { await D.reportar({ juego: 'Anuncio', motivo: f.mot.value, texto: f.txt.value.trim(), pregunta: `Anuncio visto el ${visto.toLocaleDateString('es-MX')} a las ${visto.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })} (para ${para})`, anuncio: true }); f.outerHTML = '<p class="jprog">✓ Gracias, un administrador va a revisar este anuncio.</p>'; }
        catch (x) { console.error(x); b.disabled = false; b.textContent = 'Enviar reporte'; }
      };
    };
  });
}
