import { TEXTO_TRIVIA } from './trivia.js';
import { VERSOS } from './versiculo.js';
import { hoy, JUEGOS } from '../juegos.js';
import { CAPS } from '../capitulos.js';
import { tocaEstrella, estrellaSorpresa, OTRA, quitarMalas, quitarDorado } from './estrella-sorpresa.js';
import { sonar } from '../app/sonidos.js';
// Cosas que usan todos los juegos: azar, reloj, opciones, dificultad, memoria y estrellas.
export const LIBROS = ['Génesis', 'Éxodo', 'Levítico', 'Números', 'Deuteronomio', 'Josué', 'Jueces', 'Rut', '1 Samuel', '2 Samuel', '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas', 'Esdras', 'Nehemías', 'Ester', 'Job', 'Salmos', 'Proverbios', 'Eclesiastés', 'Cantares', 'Isaías', 'Jeremías', 'Lamentaciones', 'Ezequiel', 'Daniel', 'Oseas', 'Joel', 'Amós', 'Abdías', 'Jonás', 'Miqueas', 'Nahúm', 'Habacuc', 'Sofonías', 'Hageo', 'Zacarías', 'Malaquías',
  'Mateo', 'Marcos', 'Lucas', 'Juan', 'Hechos', 'Romanos', '1 Corintios', '2 Corintios', 'Gálatas', 'Efesios', 'Filipenses', 'Colosenses', '1 Tesalonicenses', '2 Tesalonicenses', '1 Timoteo', '2 Timoteo', 'Tito', 'Filemón', 'Hebreos', 'Santiago', '1 Pedro', '2 Pedro', '1 Juan', '2 Juan', '3 Juan', 'Judas', 'Apocalipsis'];

// [pregunta, correcta, incorrecta, incorrecta, incorrecta, dónde leerlo, nivel 1 fácil · 2 intermedio · 3 difícil]
// ---------- Dónde estudiar ----------
// Fácil e Intermedio: el versículo exacto. Difícil y Extremo: solo el capítulo, para que lo busquen y lo estudien (Obed).
export const capitulo = (c) => String(c || '').replace(/:[\d\-–,]+/g, '');
export const exacto = (dif) => dif === 'facil' || dif === 'medio';
export const dondeLeer = (dif, exacta, cap) => (exacto(dif) && exacta ? exacta : cap || capitulo(exacta));

// [personaje, pista 1 (difícil), pista 2, pista 3 (fácil), 3 opciones incorrectas, dónde leerlo, nivel]
// Minijuegos en equipo: cada juego avisa cuánto sacó en cada ronda (num de den). Fuera del modo equipo no hace nada.
let alRonda = null;
export const ponerAlRonda = (f) => { alRonda = f; };
export const ronda = (k, num, den) => { try { alRonda?.(k, num, den); } catch (x) { console.error(x); } };
export function rng(sem) { let a = sem >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function mezclar(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// En toda pista, la palabra o frase que da la respuesta sale en verde (Obed 2026-12-27). Busca sin fijarse en acentos ni mayúsculas.
const planoV = (s) => [...String(s ?? '').normalize('NFC')].map((c) => c.normalize('NFD')[0].toLowerCase()).join('');
export function verde(txt, frases = []) {
  const t = String(txt ?? '').normalize('NFC'), p = planoV(t), marca = new Array(t.length).fill(false), letra = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
  for (const f of frases) {
    const b = planoV(f); if (!b) continue;
    for (let i = p.indexOf(b); i >= 0; i = p.indexOf(b, i + b.length)) if (!(letra(b[0]) && letra(p[i - 1])) && !(letra(b.at(-1)) && letra(p[i + b.length]))) marca.fill(true, i, i + b.length);
  }
  let out = '', i = 0;
  while (i < t.length) { let j = i; while (j < t.length && marca[j] === marca[i]) j++; out += marca[i] ? `<b class="pv">${esc(t.slice(i, j))}</b>` : esc(t.slice(i, j)); i = j; }
  return out;
}
// Fácil (Obed 2026-12-27): primero el reto y después la pista. Es gratis; si se acaba el tiempo sin verla, se abre sola y el reloj vuelve a empezar.
export const TU_PISTA = '📖 Tu pista es…', BOTON_PISTA = '📖 Ver pista (gratis)', SEG_PISTA = 15;

// Preguntas de opción múltiple (trivia y versículos)
// Reportar un problema con una pregunta (lo recibe el líder)
export let enviarReporte = null;
export const configurarReportes = (fn) => { enviarReporte = fn; };
export const MOTIVOS = ['Mi respuesta sí era correcta', 'La pregunta está mal escrita', 'La cita no corresponde', 'Otro'];
export function ponerReporte(caja, info) {
  if (!enviarReporte) return;
  caja.insertAdjacentHTML('beforeend', `<button class="link jrep" type="button">⚑ Reportar problema con esta pregunta</button>`);
  const btn = caja.querySelector('.jrep');
  btn.onclick = () => {
    btn.outerHTML = `<form class="jrepf card"><b>¿Qué problema tiene?</b>${MOTIVOS.map((m, i) => `<label class="jrepop"><input type="radio" name="mot" value="${esc(m)}" ${i ? '' : 'checked'}> ${esc(m)}</label>`).join('')}
      <input name="txt" maxlength="200" placeholder="Explica (opcional). Ej. Dice Lucas 6, pero es Lucas 9"><button class="btn sec">Enviar reporte</button></form>`;
    const f = caja.querySelector('.jrepf');
    f.onsubmit = async (e) => {
      e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…';
      try { await enviarReporte({ ...info, motivo: f.mot.value, texto: f.txt.value.trim() }); f.outerHTML = '<p class="jprog">✓ Gracias, un administrador va a revisar esta pregunta.</p>'; }
      catch (x) { console.error(x); b.disabled = false; b.textContent = 'Enviar reporte'; }
    };
  };
}

// Cuenta regresiva: una barra que se vacía; al llegar a 0 llama a acabo()
export function reloj(caja, segs, acabo, texto = '') {
  // Si arriba hay una etiqueta (.jetq), la barra va justo debajo de ella
  // Si las respuestas acaban de aparecer (seguro de toque), el tiempo empieza a correr cuando ya se pueden tocar
  const espera = Math.max(0, (caja._bloqHasta || 0) - Date.now());
  const html = `<div class="jreloj${texto ? ' contexto' : ''}"><i style="animation-duration:${segs}s;animation-delay:${espera}ms"></i><span>${texto ? `${esc(texto)} ` : ''}<b class="jn">${segs}</b></span></div>`;
  const etq = caja.querySelector(':scope > .jetq');
  etq ? etq.insertAdjacentHTML('afterend', html) : caja.insertAdjacentHTML('afterbegin', html);
  const t0 = Date.now() + espera, el = caja.querySelector('.jreloj .jn');
  const id = setInterval(() => {
    if (!el.isConnected) return clearInterval(id);
    const q = Math.min(segs, Math.max(0, segs - Math.floor((Date.now() - t0) / 1000))); el.textContent = q;
    if (Date.now() - t0 >= segs * 1000) { clearInterval(id); acabo(); }
  }, 200);
  return () => { clearInterval(id); caja.querySelector('.jreloj')?.classList.add('parado'); };
}

// Difícil y Extremo: primero unos segundos para leer; las respuestas aparecen después.
// Arriba sale "Lee la pregunta" en blanco y debajo la barra que se vacía (con la pregunta adentro si se da texto).
export function primeroLeer(caja, segs, luego, { texto = '', etiqueta = '📖 Lee la pregunta', despues = '', boton = 'Contestar' } = {}) {
  if (!segs) { if (despues) caja.insertAdjacentHTML('afterbegin', `<p class="jetq">${despues}</p>`); return luego(); }
  const ocultos = [...caja.querySelectorAll('.jops, #jmas')]; ocultos.forEach((x) => { x.hidden = true; });
  caja.insertAdjacentHTML('afterbegin', `<p class="jetq">${etiqueta}</p>`);
  const etq = caja.querySelector(':scope > .jetq');
  let hecho = false;
  const listo = () => {
    if (hecho || !etq.isConnected) return; hecho = true; parar();
    caja.querySelector('#jya')?.remove();
    caja.querySelector('.jreloj')?.remove(); ocultos.forEach((x) => { x.hidden = false; });
    if (despues) etq.innerHTML = despues; else etq.remove();
    pausaToques(caja); luego();
  };
  const parar = reloj(caja, segs, listo, texto);
  caja.querySelector('.jreloj').classList.add('jleyendo');
  botonYa(caja, segs, listo, boton);
}
// En los tiempos de lectura largos (5 s o más) sale un botón para pasar a responder antes (Obed)
export function botonYa(caja, segs, listo, txt = 'Contestar') {
  if (segs < 5) return;
  caja.insertAdjacentHTML('beforeend', `<button class="btn jya" id="jya">${txt} ➜</button>`);
  caja.querySelector('#jya').onclick = listo;
}
// Seguro de toque (Obed): cuando se quita el botón de leer (por tiempo o al tocarlo), lo que sale en su lugar
// no se puede tocar durante 0.7 s, y la cuenta regresiva empieza después (no se come tiempo de contestar).
export function pausaToques(caja, ms = 700) {
  caja._bloqHasta = Date.now() + ms;
  caja.classList.add('bloq'); clearTimeout(caja._bloq);
  caja._bloq = setTimeout(() => caja.classList.remove('bloq'), ms);
}
// Libro de una cita ("1 Samuel 17" → "1 Samuel"); vacío si no es un libro de la Biblia
export const libroDe = (cita) => { const m = String(cita || '').match(/^(.+?)\s+\d/); return m && LIBROS.includes(m[1]) ? m[1] : ''; };
// Libros cercanos al correcto (para que sea difícil)
// Opciones de "libro y capítulo": la buena (primer capítulo de la cita), otro capítulo del mismo libro,
// el mismo capítulo en un libro cercano y otro libro cercano.
export function opcionesCap(cita, libro) {
  const caps = Object.fromEntries(CAPS), nums = [...String(cita).slice(libro.length).matchAll(/\d+/g)].map(Number);
  const rango = /\bal\b/.test(cita) && nums.length >= 2 ? Array.from({ length: nums[1] - nums[0] + 1 }, (_, i) => nums[0] + i) : nums;
  const cap = nums[0] || 1, bueno = `${libro} ${cap}`, set = new Set([bueno]);
  const add = (l, c) => { if (l && c >= 1 && c <= (caps[l] || 0) && !(l === libro && rango.includes(c))) set.add(`${l} ${c}`); };
  const cerca = librosCerca(libro, 4);
  // Otro capítulo del mismo libro solo si está lejos (8+ capítulos), para no tocar la misma historia
  const delta = (caps[libro] || 0) >= 20 ? mezclar([8, 9, 10, 12, 15, -8, -9, -10, -12, -15], Math.random) : [];
  for (const d of delta) { if (set.size >= 2) break; add(libro, cap + d); }
  for (const l of cerca) { if (set.size >= 3) break; add(l, cap); }
  for (const l of cerca) { if (set.size >= 4) break; add(l, 1 + Math.floor(Math.random() * (caps[l] || 1))); }
  for (const l of LIBROS) { if (set.size >= 4) break; add(l, 1 + Math.floor(Math.random() * (caps[l] || 1))); }
  return { bueno, ops: mezclar([...set], Math.random) };
}
// Una palabra muy parecida a la buena (Obed): primero cambiando su final (número, género o tiempo: "instruir" → "instruye");
// si no se puede, otra palabra de la Biblia que empiece con las mismas 3 o 4 letras ("Escritura" → "escribas"). Vacío si no hay.
export let PALABRAS_BIBLIA = null;
export function parecida(w) {
  if (!/^[A-ZÁÉÍÓÚÑ]/.test(w)) {
    const fuertes = [[/ción$/, 'ciones'], [/ciones$/, 'ción'], [/ado$/, 'ados'], [/ido$/, 'idos'], [/aba$/, 'ó'], [/ará$/, 'aría'], [/aría$/, 'ará'], [/arán$/, 'aron'], [/aron$/, 'arán'], [/éis$/, 'emos'], [/áis$/, 'amos'], [/ad$/, 'ades'], [/ó$/, 'aba']];
    const verbo = [[/[uü]ir$/, 'uye'], [/egir$/, 'ige'], [/edir$/, 'ide'], [/ir$/, 'e'], [/ar$/, 'a'], [/er$/, 'e']].find(([re]) => re.test(w));
    if (verbo) return w.replace(verbo[0], verbo[1]);
    const suaves = w.length < 4 ? [] : [[/os$/, 'o'], [/as$/, 'a'], [/es$/, 'e'], [/([aeo])$/, '$1s']];
    for (const grupo of [fuertes, suaves]) for (const [re, x] of mezclar(grupo, Math.random)) { if (re.test(w)) { const n = w.replace(re, x); if (n.toLowerCase() !== w.toLowerCase()) return n; } }
  }
  if (!PALABRAS_BIBLIA) PALABRAS_BIBLIA = [...new Set([...VERSOS.map((v) => v[1]), ...Object.values(TEXTO_TRIVIA)].join(' ').toLowerCase().match(/[a-záéíóúüñ]{4,}/g))];
  const lw = w.toLowerCase();
  for (const k of [4, 3]) {
    if (lw.length < k + 1) continue;
    const ops = PALABRAS_BIBLIA.filter((x) => x !== lw && x.startsWith(lw.slice(0, k)) && !x.startsWith(lw) && !lw.startsWith(x));
    if (ops.length) { const n = ops[Math.floor(Math.random() * ops.length)]; return w[0] === w[0].toUpperCase() ? n[0].toUpperCase() + n.slice(1) : n; }
  }
  return '';
}
// Extremo (Completa el versículo): 4 citas parecidas — la buena, otro versículo del mismo capítulo,
// otro capítulo del mismo libro y el mismo capítulo:versículo en un libro cercano.
export function opcionesCita(cita) {
  const m = String(cita).match(/^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/);
  if (!m) return null;
  const caps = Object.fromEntries(CAPS), libro = m[1], c = +m[2], v = +m[3], largo = m[4] ? +m[4] - v : 0;
  const f = (l, cc, vv) => `${l} ${cc}:${vv}${largo ? `-${vv + largo}` : ''}`, set = new Set([cita]);
  // Para no inventar versículos que no existen: en el mismo capítulo se usan números menores (si se puede),
  // y en otros capítulos/libros versículos de 1 a 15, que casi siempre existen.
  const otroV = v > 3 ? mezclar([-1, -2, -3], Math.random) : [1, 2, 3], vv2 = v <= 15 ? v : 1 + Math.floor(Math.random() * 15);
  for (const d of otroV) { if (set.size >= 2) break; set.add(f(libro, c, v + d)); }
  for (const d of mezclar([1, 2, 3, -1, -2, -3], Math.random)) { if (set.size >= 3) break; if (c + d >= 1 && c + d <= (caps[libro] || 0)) set.add(f(libro, c + d, vv2)); }
  for (const l of librosCerca(libro, 6)) { if (set.size >= 4) break; if (c <= (caps[l] || 0)) set.add(f(l, c, vv2)); }
  for (const d of [1, 2, 3]) { if (set.size >= 4) break; set.add(f(libro, c, v + (v > 6 ? -3 - d : 3 + d))); }
  return mezclar([...set], Math.random);
}
// No se ponen como opción libros que cuentan la misma historia (Samuel/Reyes/Crónicas y los 4 evangelios)
export const PARALELOS = [['1 Samuel', '2 Samuel', '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas'], ['Mateo', 'Marcos', 'Lucas', 'Juan']];
export const librosCerca = (libro, n) => {
  const i = LIBROS.indexOf(libro), grupo = PARALELOS.find((g) => g.includes(libro)) || [libro];
  const ok = LIBROS.filter((x) => !grupo.includes(x));
  return mezclar(ok.filter((x) => Math.abs(LIBROS.indexOf(x) - i) <= 8), Math.random).slice(0, n);
};
export function opciones(caja, rondas, titulo, puntosPor, fin, segs, leerSegs = 0) {
  let k = 0, bien = 0, citas = 0, rep = 0, antes = 0; const leer = [];
  const paso = () => {
    quitarDorado(caja);
    if (k > rep) { ronda(k - 1, bien - antes, 1); antes = bien; rep = k; } // modo equipo
    if (k >= rondas.length) return fin(puntosPor(bien), `${bien} de ${rondas.length} correctas${citas ? ` · usaste ${citas} ${rondas[0].pista !== undefined ? (citas > 1 ? 'pistas' : 'pista') : citas > 1 ? 'citas' : 'cita'}` : ''}`, [...new Set(leer)], bien / rondas.length);
    const R = rondas[k];
    caja.innerHTML = `<p class="jprog">${titulo} ${k + 1} de ${rondas.length}</p><div class="jops">${R.ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    // media = lo que vale si falla la segunda parte; seguir = cómo continúa si sale la estrella sorpresa (vuelve a dar los segundos para leer, Obed 2026-12-25); buena = la respuesta de esa parte
    const fallo = (txt, elegida, media = 0, seguir = leerlo, buena = R.ok) => {
      if (tocaEstrella()) return estrellaSorpresa(() => {
        if (!caja.isConnected) return;
        caja.querySelectorAll(':scope > .jetq, .jreloj, #jcita, #jcitac').forEach((x) => x.remove()); quitarMalas(caja, buena, elegida); seguir(true);
      });
      bien += media;
      caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); caja.querySelector('#jcita')?.remove(); leer.push({ q: R.txt, cita: R.cita });
      caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descubre la respuesta en <b class="cita">${esc(R.cita)}</b></p>${R.versoMal ? `<blockquote class="jverso"><span class="jvtxt">${verde(R.versoMal.txt, R.frases)}</span><cite>${esc(R.versoMal.cita)}</cite></blockquote>` : ''}<button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
      caja.querySelector('#jsig').onclick = () => { k++; paso(); };
      ponerReporte(caja, { juego: titulo === 'Pregunta' ? 'Trivia bíblica' : 'Completa el versículo', pregunta: R.txt, elegida, correcta: R.ok, cita: R.cita });
    };
    let parar = () => {};
    // Difícil/Extremo: si acierta, sale "¿En qué libro (y capítulo) está?"; si falla esa segunda parte, vale la mitad (Obed)
    const dobleLibro = () => {
      // Extremo, segunda parte: "¿En qué libro y capítulo se encuentra?" — 3 s para leer y luego 4 s para responder (Obed)
      // Difícil: solo el libro. Extremo: libro y capítulo.
      const { bueno, ops } = R.conCap ? opcionesCap(R.cita, R.libro) : { bueno: R.libro, ops: mezclar([R.libro, ...librosCerca(R.libro, 3)], Math.random) };
      caja.innerHTML = `<p class="jprog">${titulo} ${k + 1} de ${rondas.length} · 🔥 Segunda parte</p><p class="jprog jq2">${esc(R.txt)}</p><div class="jops">${ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      const P2 = R.conCap ? '¿En qué libro y capítulo se encuentra?' : '¿En qué libro se encuentra?';
      const media = pagoC ? 0.25 : 0.5, contestar = () => { parar = reloj(caja, 4, () => fallo('¡Se acabó el tiempo! Era otro libro o capítulo. Vale la mitad.', '(libro: se acabó el tiempo)', media, leer2, bueno), P2); };
      const leer2 = (otra) => primeroLeer(caja, 3, contestar, { texto: P2, etiqueta: otra ? OTRA + ' Lee la pregunta' : '🔥 Segunda parte', despues: otra ? OTRA : '⏱ ¡Responde!' });
      leer2();
      caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
        parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
        if (b.dataset.o === bueno) { bien += pagoC ? 0.5 : 1; R.pasar?.(); sonar('correcta'); b.classList.add('bien'); return setTimeout(() => { k++; paso(); }, 1100); }
        sonar('mal'); b.classList.add('mal'); fallo(`La respuesta era buena, pero no es ese ${R.conCap ? 'libro y capítulo' : 'libro'}. Vale la mitad.`, `(libro) ${b.dataset.o}`, media, leer2, bueno);
      });
    };
    // La pregunta va dentro de la barra del tiempo, con los segundos al final
    // Intermedio: si usó una cita pagada (después de la gratis), esa pregunta vale la mitad (Obed)
    let mitad = false, pagoC = false, porCom = false, vioPista = false;
    // Fácil: el versículo es la pista y sale después de la pregunta, con sus segundos para leerlo; luego el reloj de responder empieza de nuevo
    const abrirPista = () => {
      vioPista = true; citas++; usoAyuda(); parar();
      caja.querySelectorAll(':scope > .jetq, .jreloj, #jcita').forEach((x) => x.remove());
      caja.querySelector('.jops').insertAdjacentHTML('beforebegin', `<blockquote class="jverso" id="jvpista"><span class="jvtxt">${verde(R.pista.txt, R.pista.frases || R.frases)}</span>${R.pista.cita ? `<cite>${esc(R.pista.cita)}</cite>` : ''}</blockquote>`);
      primeroLeer(caja, SEG_PISTA, () => { caja.querySelector('#jvpista')?.remove(); responder(); }, { texto: R.txt, etiqueta: TU_PISTA, despues: '⏱ ¡Responde!', boton: 'Volver a responder' });
    };
    const responder = () => {
      const conPista = R.pista && !vioPista;
      parar = reloj(caja, segs, () => (conPista ? abrirPista() : fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)')), R.txt);
      if (conPista) { caja.insertAdjacentHTML('beforeend', `<button class="btn sec" id="jcita">${BOTON_PISTA}</button>`); caja.querySelector('#jcita').onclick = abrirPista; return; }
      // Intermedio: botón "Ver cita": 5 s para leer el versículo y luego responde; la primera es gratis y con cada una después esa pregunta vale la mitad (Obed)
      // Una ayuda en cada pregunta (Obed 2026-12-21): Intermedio la 1ª de la partida gratis y las demás valen la mitad; Difícil todas valen la mitad
      const maxC = rondas.length, gratisC = R.dif?.id === 'medio' ? 1 : 0, pagaC = citas >= gratisC;
      if (!R.verCita || mitad || citas >= maxC) return;
      caja.insertAdjacentHTML('beforeend', `<button class="btn sec${pagaC ? ' paga' : ''}" id="jcita">📖 Ver ${R.sinCita ? 'versículo' : 'cita'} (${pagaC ? 'la pregunta vale la mitad' : 'gratis'})</button>`);
      // También se vuelve a pintar si a media pregunta llega una estrella regalada (modo equipo)
      const pintarCom = () => {
        const cita = caja.querySelector('#jcita'); if (!cita || caja.querySelector('.jop:disabled')) return;
        caja.querySelector('#jcitac')?.remove(); if (!(pagaC && R.dif && puedeComodin(R.dif))) return;
        caja.insertAdjacentHTML('beforeend', botonComodin('jcitac', 'Usa una estrella para guiarte'));
        caja.querySelector('#jcitac').onclick = () => { if (usarComodin()) { porCom = true; cita.click(); } };
      };
      pintarCom(); alLlegarRegalo(pintarCom);
      caja.querySelector('#jcita').onclick = () => {
        mitad = true; pagoC = pagaC && !porCom; citas++; usoAyuda(); parar(); caja.querySelector('#jcita').remove(); caja.querySelector('#jcitac')?.remove(); caja.querySelector('.jreloj')?.remove();
        const ops = caja.querySelector('.jops'), etq = caja.querySelector(':scope > .jetq'); ops.hidden = true; if (etq) etq.textContent = R.textoCita ? '📖 Lee el versículo' : '📖 Lee la cita';
        ops.insertAdjacentHTML('beforebegin', R.textoCita ? `<blockquote class="jverso${pagoC ? ' paga' : ''}" id="jvcita"><span class="jvtxt">${verde(R.textoCita.txt, R.frases)}</span><cite>${R.sinCita ? '¿?' : esc(R.textoCita.cita)}</cite></blockquote>` : `<p class="jleer" id="jvcita">📖 La respuesta está en <b class="cita">${esc(R.cita)}</b></p>`);
        reloj(caja, 5, () => { if (etq) etq.textContent = '⏱ ¡Responde!'; caja.querySelector('#jvcita')?.remove(); caja.querySelector('.jreloj')?.remove(); ops.hidden = false; responder(); }, R.txt);
        caja.querySelector('.jreloj').classList.add('jleyendo');
      };
    };
    const leerlo = (otra) => primeroLeer(caja, leerSegs, responder, { texto: R.txt, etiqueta: otra ? OTRA + ' Lee la pregunta' : '📖 Lee la pregunta', despues: otra ? OTRA : '⏱ ¡Responde!' });
    leerlo();
    caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
      parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      if (b.dataset.o === R.ok && R.libro) { sonar('correcta'); b.classList.add('bien'); return setTimeout(dobleLibro, 700); }
      caja.querySelector('#jcita')?.remove();
      if (b.dataset.o === R.ok) { bien += pagoC ? 0.5 : 1; R.pasar?.(); sonar('correcta'); b.classList.add('bien'); R.despues && caja.insertAdjacentHTML('beforeend', R.despues); return setTimeout(() => { k++; paso(); }, R.despues ? 2200 : 1100); }
      sonar('mal'); b.classList.add('mal'); fallo('No es esa.', b.dataset.o);
    });
  };
  paso();
}

// ---------- Dificultad ----------
// Fácil, Intermedio y Difícil cambian el tiempo y las preguntas; Extremo es lo más difícil y da el doble.
export const DIFS = [
  { id: 'facil', n: 'Fácil', seg: 10, ico: '🟢', d: 'Lo más sencillo · hasta 4 puntos por juego' },
  { id: 'medio', n: 'Intermedio', seg: 7, ico: '🟡', d: 'Un poco más difícil · hasta 6 puntos por juego' },
  { id: 'dificil', n: 'Difícil', seg: 5, ico: '🟠', d: 'Más difícil · hasta 8 puntos por juego' },
  { id: 'experto', n: 'Extremo', seg: 4, ico: '🔥', d: 'Lo más difícil · hasta 10 puntos por juego' },
];
// Extra por fases (Intermedio, Difícil y Extremo), según el % de puntos del juego:
// 50% +1 · 70% +2 · 90% +3 · perfecto = doble. Debajo de 50%: sin extra, y en Extremo 0.
// r = qué tanto te salió bien el juego (0 a 1): respuestas buenas, aciertos, etc.
export const extraDif = (base, dif, max = base, r = base / max) => {
  if (base <= 0 || dif === 'facil') return 0;
  // Intermedio: +1 desde 50%, +2 desde 90%. Difícil: +1, +2, +3. Solo Extremo dobla con perfecto.
  if (dif === 'medio') return r >= 0.9 ? 2 : r >= 0.5 ? 1 : 0;
  if (dif === 'dificil') return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
  return r >= 1 ? base : r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
};
// Lo más que da un juego en esa dificultad
// Segundos para leer la pregunta de trivia antes de ver las respuestas (Obed)
export const LEER_TRIVIA = { facil: 5, medio: 4, dificil: 3, experto: 2 };
// Reglas cortas de cada juego según el nivel; se muestran antes de empezar
export function reglas(id, dif) {
  const d = dif.id, ex = d === 'experto', otra = d === 'facil' || d === 'medio', lee = d === 'dificil' || ex, top = TOPES[d];
  const pts = (txt) => `<b>Puntos:</b> ${txt}`, VERDE = '<b class="pv">verde</b>', SOLA = 'Si se acaba el tiempo y no la viste, <b>se abre sola</b> y el reloj vuelve a empezar.';
  if (id === 'trivia') return [
    '5 preguntas con 4 opciones.',
    `Primero tienes <b>${LEER_TRIVIA[d]} s para leer</b> la pregunta y luego <b>${dif.seg - (lee ? 1 : 0)} s para responder</b>.`,
    d === 'dificil' ? '🔥 Si aciertas, sale otra: <b>¿en qué libro se encuentra?</b> (3 s para leer y 4 s para responder). Si fallas la segunda, la pregunta vale <b>la mitad</b>. En <b>cada pregunta</b> puedes usar <span class="tnar">📖 Ver versículo</span> (5 s, sin decir el libro). Cada uso hace que esa pregunta <b>valga la mitad</b>.' : d === 'medio' ? '¿Atorado? Toca <b>📖 Ver cita</b>: ves el versículo 5 s y luego respondes, puedes usarlo en <b>cada pregunta</b>: la primera de la partida es <b>gratis</b> y las demás salen en <span class="tnar">naranja</span>: si la usas, esa pregunta <b>vale la mitad</b> (no pierdes puntos, solo ganas menos). Si fallas, te mostramos el versículo.' : ex ? '🔥 Si aciertas, sale otra: <b>¿en qué libro y capítulo se encuentra?</b> (3 s para leer y 4 s para responder). Si fallas la segunda, la pregunta vale <b>la mitad</b>.' : `¿Atorado? Toca <b>📖 Ver pista</b>: es <b>gratis</b> y te enseña el versículo con la respuesta en ${VERDE}. ${SOLA} Si fallas, te decimos dónde leerla.`,
    pts(ex ? '2 puntos por cada buena y 1 por cada media: 2 = 4, 3 = 6, 4 = 8, 5 = 10. Con menos de 2 buenas, 0.' : `según tus buenas, hasta <b>${top}</b>.`)];
  if (id === 'versiculo') return [
    d === 'facil' ? 'Un versículo en <b>5 fases</b> para aprenderlo: en cada fase falta <b>una palabra más</b> (de 1 a 5). Tócalas en orden de las de abajo.' : d === 'medio' ? '<b>5 versículos</b> diferentes, a cada uno le faltan <b>2 palabras</b>. Tócalas en orden de las de abajo.' : `5 versículos. A cada uno le faltan <b>${{ dificil: 3, experto: 4 }[d]} palabras</b>: tócalas en orden de las de abajo.`,
    `El versículo sale con sus huecos (no se ve completo). Tienes <b>${lee ? 7 : 10} s para leerlo</b> (o toca <b>Contestar</b>) y luego <b>${dif.seg} s por palabra</b>.`,
    ...(d === 'facil' ? [`¿Atorado? Toca <b>📖 Ver pista</b>: es <b>gratis</b> y te enseña el versículo completo, con las palabras que faltan en ${VERDE} (una vez por fase). ${SOLA}`] : []),
    `Si te equivocas o se acaba el tiempo${d === 'facil' ? ' después de ver la pista' : ''}, pasas ${d === 'facil' ? 'a la siguiente fase' : 'al siguiente versículo'}.${d === 'medio' ? ' ¿Atorado? <b>📖 Ver versículo</b> te lo enseña 3 s (una vez por versículo): los primeros <b>2 de la partida son gratis</b> y desde el tercero, el botón y el versículo salen en <span class="tnar">naranja</span>: si lo usas, las palabras de ese versículo <b>valen la mitad</b> (no pierdes puntos, solo ganas menos). Si fallas, te mostramos el versículo completo.' : d === 'dificil' ? ' ¿Atorado? <b>📖 Ver versículo</b> te lo enseña 3 s (una vez por versículo). Sale en <span class="tnar">naranja</span>: si lo usas, las palabras de ese versículo <b>valen la mitad</b>, salvo que uses una <b>🌟 estrella</b>.' : ex ? ' 🔥 La cita está escondida: al completarlo, elige la <b>cita exacta</b> (3 s para leer y 4 s). Si fallas la cita, las palabras de ese versículo valen <b>la mitad</b>.' : ''}`,
    pts(ex ? 'por palabras (20): todas = 10, 19 = 9, 16 a 18 = 8 y baja 1 punto cada 2 palabras.' : `según las palabras que pongas bien, hasta <b>${top}</b>.`)];
  if (id === 'libros') {
    const [n, , total, premio] = { facil: [4, 66, 15, 2], medio: [5, 66, 12, 2], dificil: [6, 22, 8, 1], experto: [7, 12, 6, 1] }[d];
    return [
      `<b>5 grupos</b> de ${n} libros${d === 'facil' ? ' seguidos' : ''}. Ordénalos como van en la Biblia, del primero al último.`,
      `En cada grupo tienes <b>5 s para mirar</b> los libros desordenados (o toca <b>Ordenar</b>) y luego <b>${total} s para ordenarlos</b>.${d === 'medio' ? ' Los libros vienen de partes muy separadas de la Biblia.' : ''}`,
      `Cada libro bien puesto te da <b>+${premio} s</b>. Si te equivocas o se acaba el tiempo${d === 'facil' ? ' después de ver la pista' : ''}, te enseñamos el orden correcto.`,
      d === 'facil' ? `¿Atorado? <b>📖 Ver pista</b> te enseña el orden correcto (una vez por grupo) y <b>💡 ¿Cuál sigue?</b> ilumina el libro que va después (2 por grupo). Todas son <b>gratis</b>. ${SOLA}` : d === 'medio' ? '¿Atorado? <b>💡 ¿Cuál sigue?</b> ilumina el libro que va después. Tienes <b>2 por grupo</b>; solo las <b>2 primeras de toda la partida son gratis</b>; desde la tercera, el botón sale en <span class="tnar">naranja</span> y ese libro <b>vale la mitad</b>, salvo que uses una <b>🌟 estrella</b>.' : d === 'dificil' ? '¿Atorado? <b>💡 ¿Cuál sigue?</b> ilumina el libro que va después. Tienes <b>1 por grupo</b> y sale en <span class="tnar">naranja</span>: ese libro <b>vale la mitad</b>, salvo que uses una <b>🌟 estrella</b>.' : '🔥 En Extremo <b>no hay pistas</b>.',
      pts(`según los libros bien puestos y los errores, hasta <b>${top}</b>.${ex ? ' Con menos de 40% bien, 0.' : ''}`)];
  }
  if (id === 'memorama') {
    const [n, segs] = { facil: [4, 30], medio: [6, 30], dificil: [6, 15], experto: [8, 15] }[d];
    return [
      `<b>5 bloques</b> de ${n} parejas: une cada personaje con lo que le corresponde.`,
      ex ? 'Desde el bloque 2, <b>la mitad</b> son parejas que <b>no encontraste</b> en el bloque anterior y la otra mitad son nuevas.' : 'En el bloque 2 se repiten algunas parejas que <b>ya encontraste</b>; del 3 en adelante, <b>la mitad</b> son las que <b>no encontraste</b> en el bloque anterior. ¡Fíjate bien!',
      `${d === 'facil' ? 'Al empezar cada bloque, las cartas se ven <b>5 s</b> para memorizarlas (o toca <b>Jugar</b>). ' : d === 'medio' ? 'Al empezar cada bloque, las cartas se ven <b>3 s</b> para memorizarlas. ' : d === 'dificil' ? 'Al empezar cada bloque, solo la <b>primera fila</b> se ve <b>3 s</b>. ' : ''}${d !== 'experto' ? 'Luego tienes' : 'Tienes'} <b>${segs} s</b> en cada bloque. Si se acaba el tiempo${d === 'facil' ? ' después de ver la pista' : ''}, pasas al siguiente.`,
      ...(d === 'facil' ? [`¿Atorado? Toca <b>📖 Ver pista</b>: es <b>gratis</b>, voltea otra vez todas las cartas <b>5 s</b> y te enseña una pareja en ${VERDE} (una vez por bloque). ${SOLA}`] : []),
      ...(conRegalos() && (d === 'medio' || d === 'dificil') ? [`🤝 En equipo: toca <b>👀 Ver las cartas</b> para verlas todas 3 s con el reloj detenido (una vez por bloque). ${d === 'medio' ? 'La <b>primera de la partida es gratis</b>; después sale' : 'Sale'} en <span class="tnar">naranja</span>: ese bloque <b>vale la mitad</b>, salvo que uses una <b>🌟 estrella</b>.`] : []),
      `Cada pareja encontrada te da <b>+${ex ? 3 : d === 'dificil' ? 4 : 5} s</b>.${d === 'facil' || d === 'medio' ? ' Al encontrarla, verás su cita para que la aprendas.' : ''}`,
      pts(`por cada pareja encontrada, hasta <b>${top}</b>.${ex ? ' Con menos de 40% de las parejas, 0.' : ''}`),
      ...(d === 'dificil' || ex ? ['🧠 <b>Bono por pocos intentos:</b> si encuentras <b>todas</b> las parejas de los 5 bloques y en promedio fallas menos de <b>5 intentos</b> por bloque, ganas <b>+2</b>; si fallas menos de <b>10</b>, <b>+1</b>.'] : [])];
  }
  return [
    `Adivina <b>5 personajes</b> con pistas${d === 'dificil' ? ', entre <b>5 opciones</b>' : ex ? ', entre <b>6 opciones</b>' : ''}. ${ex ? 'Solo está la pregunta original (de su historia): <b>no hay ayudas</b>.' : d === 'dificil' ? 'Después de la pregunta original puedes abrir <b>solo 1 pista</b> por personaje. Ojo: muchas veces la pista dice con qué letra empieza o termina su nombre, y varias opciones encajan.' : d === 'facil' ? 'Después de la pregunta original hay hasta 2 pistas; la última dice con qué letra empieza o termina su nombre.' : 'Después de la pregunta original hay hasta 2 pistas; a veces la última dice con qué letra empieza o termina su nombre.'}`,
    `Cada pista nueva te da <b>3 s para leerla</b> y luego <b>${dif.seg} s</b> para responder; ${otra ? 'si se acaba, sale la siguiente.' : 'si se acaba, pierdes ese personaje.'}`,
    d === 'facil' ? 'Todas las pistas son <b>gratis</b>. Si te equivocas, se abre sola la siguiente pista: <b>solo cuenta como mala si fallas con las 3 pistas</b>.' : d === 'medio' ? '<b>Ver otra pista</b>: las <b>2 primeras de la partida son gratis</b>. Después, cada pista sale en <span class="tnar">naranja</span>: si adivinas con una pista naranja, ese personaje <b>vale la mitad</b> (no pierdes puntos, solo ganas menos). Si te equivocas y aún te quedan gratis, se abre gratis la siguiente; si no, puedes pedir una pista más (naranja) o pasar al siguiente.' : d === 'dificil' ? 'Si te equivocas, pierdes ese personaje. La pista extra sale en <span class="tnar">naranja</span>: si adivinas con ella, ese personaje <b>vale la mitad</b>.' : 'Si te equivocas, pierdes ese personaje.',
    pts(`hasta <b>${top}</b>.${ex ? ' Con menos de 40% bien, 0.' : ''}`)];
}
// Tope por juego en cada nivel (Obed): Fácil 4, Intermedio 6, Difícil 8, Extremo 10
export const TOPES = { facil: 4, medio: 6, dificil: 8, experto: 10 };
export const tope = (J, dif) => TOPES[dif] || TOPES.facil;
// Puntos según qué tanto tuvo bien (r de 0 a 1). Extremo: tabla propia del juego, o 0 si tuvo bien menos del 40%.
export const porAciertos = (J, dif, r) => {
  if (dif === 'experto') return J.exp ? J.exp(r) : r < 0.4 ? 0 : Math.floor(10 * r + 1e-9);
  return Math.floor(tope(J, dif) * r + 1e-9);
};
export const puntosDif = (base, dif, max = base, r = base / max) => {
  if (base <= 0) return 0;
  if (dif === 'experto' && r < 0.5) return 0;
  return base + extraDif(base, dif, max, r);
};
export const NIVEL = { facil: [1], medio: [2], dificil: [3], experto: [3] };
// ---------- Avance de cada persona (preguntas ya vistas, grupo de versículos, palabras quitadas) ----------
// Se guarda en el celular y también en su cuenta, así no se pierde si cambia de celular.
export const MEM = ['vistas_', 'grupo_', 'huecos_', 'comodines_', 'desbloqueo_', 'premio_', 'versiculos_'];
// Ayudas usadas en la partida (pistas, ver cita, estrellas; también las gratis y las que se abren solas): para desbloquear dificultades (Obed 2026-12-22)
export let ayudas = 0;
export const usoAyuda = () => { ayudas++; };
export const sinAyudas = () => { ayudas = 0; };
export const GRUPO = 10;
export let alGuardar = null;
export function configurarMemoria(fn) { alGuardar = fn; }
// Al entrar a una cuenta: borra el avance que hubiera en el celular y pone el de la cuenta
export function cargarMemoria(m = {}) {
  try {
    Object.keys(localStorage).filter((k) => MEM.some((x) => k.startsWith(x))).forEach((k) => localStorage.removeItem(k));
    for (const [k, v] of Object.entries(m || {})) localStorage.setItem(k, v);
  } catch { /* sin memoria */ }
}
// El avance que ya hay en este celular (para subirlo la primera vez que la cuenta no tiene nada)
export function memoriaLocal() {
  try { return Object.fromEntries(Object.keys(localStorage).filter((k) => MEM.some((x) => k.startsWith(x))).map((k) => [k, localStorage.getItem(k)])); } catch { return {}; }
}
export const leerMem = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const guardarMem = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin espacio */ } alGuardar?.(k, v); };
// ---------- Comodines 🃏 (Obed) ----------
// Sirven para usar una ayuda que saldría en naranja sin que la pregunta valga menos. Solo en Intermedio y Difícil
// (en Extremo están prohibidos). Se ganan: 1 por cada 7 días de racha, 1 por cada juego perfecto en Difícil y 1 por
// hacer perfectos los 5 juegos del día en Intermedio. Se guardan hasta 20 (Obed 2026-12-24).
export const MAX_COMODINES = 20, K_COM = 'comodines_v1';
export const estadoCom = () => { try { return { n: 0, ultDia: 0, racha: 0, perf: { dia: 0, ids: [] }, ...JSON.parse(leerMem(K_COM) || '{}') }; } catch { return { n: 0, ultDia: 0, racha: 0, perf: { dia: 0, ids: [] } }; } };
export const comodines = () => estadoCom().n;
// Estrella regalada (modo equipo, Obed 2026-12-23): si uno usa una estrella suya, al compañero se le presta otra para esa partida.
// regalo = { quedan(), usar(), alUsar(), de }; lo pone app/equipo.js. Fuera del modo equipo es null.
let regalo = null, alLlegar = null;
export const ponerRegalo = (x) => { regalo = x; alLlegar = null; };
export const alLlegarRegalo = (f) => { alLlegar = f; };
export const llegoRegalo = () => alLlegar?.();
const regaladas = () => regalo?.quedan() || 0;
export const conRegalos = () => !!regalo; // true solo jugando en equipo, en Intermedio o Difícil, en un juego con estrella regalada
export const puedeComodin = (dif) => (dif.id === 'medio' || dif.id === 'dificil') && (regaladas() > 0 || comodines() > 0);
export function usarComodin() {
  if (regaladas() > 0) { regalo.usar(); return true; } // primero la regalada; no le regala otra al compañero
  const st = estadoCom(); if (st.n <= 0) return false; st.n--; guardarMem(K_COM, JSON.stringify(st)); regalo?.alUsar(); return true;
}
// Al terminar un juego: revisa si ganó comodines y regresa los motivos
export function ganarComodines(J, dif, p) {
  const st = estadoCom(), d = hoy(), motivos = [];
  if (st.ultDia !== d) { st.racha = st.ultDia === d - 1 ? st.racha + 1 : 1; st.ultDia = d; if (st.racha % 7 === 0) motivos.push(`${st.racha} días de racha`); }
  const perfecto = p > 0 && p >= tope(J, dif.id);
  if (dif.id === 'dificil' && perfecto) motivos.push('juego perfecto en Difícil');
  if (dif.id === 'medio' && perfecto) {
    if (st.perf.dia !== d) st.perf = { dia: d, ids: [] };
    if (!st.perf.ids.includes(J.id)) st.perf.ids.push(J.id);
    if (st.perf.ids.length === JUEGOS.length) motivos.push('los 5 juegos perfectos en Intermedio');
  }
  const antes = st.n; st.n = Math.max(antes, Math.min(MAX_COMODINES, st.n + motivos.length)); // las de los cofres pueden pasar de 20
  guardarMem(K_COM, JSON.stringify(st));
  return st.n > antes ? motivos.slice(0, st.n - antes) : [];
}
// Estrella con el regalito en la esquina = estrella regalada (Obed 2026-12-23, opción 2)
export const EST_REG = '<bdi style="position:relative;display:inline-block;font-size:1.35em;line-height:1;margin-right:.35em;vertical-align:-.12em">🌟<bdi style="position:absolute;right:-.3em;bottom:-.15em;font-size:.6em">🎁</bdi></bdi>';
export const botonComodin = (id, txt) => regaladas() > 0 ? `<button class="btn sec comodin" id="${id}">${EST_REG} Usa la estrella que te regaló ${regalo.de}</button>` : `<button class="btn sec comodin" id="${id}">🌟 ${txt} (tienes ${comodines()})</button>`;