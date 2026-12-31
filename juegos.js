import { mezclar, rng, NIVEL, leerMem, guardarMem, GRUPO, exacto, esc, DIFS, tope, porAciertos, ganarComodines, comodines, reglas, ponerAlRonda, ayudas, sinAyudas, MAX_COMODINES } from './juegos/comun.js';
import { prepararEstrella, gameOver, quitarDorado } from './juegos/estrella-sorpresa.js';
import { esDoble, mas } from './app/dias-dobles.js';
import { sonar } from './app/sonidos.js';
import { TRIVIA, trivia } from './juegos/trivia.js';
import { VERSOS, versiculo } from './juegos/versiculo.js';
import { libros } from './juegos/libros.js';
import { memorama } from './juegos/memorama.js';
import { QUIEN, quien } from './juegos/quien.js';
// ---------- Juegos del día ----------
// Cada juego se juega una vez al día. El día cambia a las 12:00 a.m. (hora del centro de México, UTC-6).
export const hoy = () => Math.floor((Date.now() - 6 * 36e5) / 864e5);

export const JUEGOS = [
  { id: 'trivia', n: 'Trivia bíblica', d: '5 preguntas sobre la Biblia', max: 3, pts: '1 a 3',
    // Extremo (Obed): 0-1 buenas = 0, 2 = 4, 3 = 6, 4 = 8, 5 = 10
    exp: (r) => { const b = Math.round(r * 10) / 2; return b >= 2 ? Math.round(b * 2) : 0; }, topExp: 10 },
  { id: 'versiculo', n: 'Completa el versículo', d: 'Completa las palabras que faltan en 5 versículos', max: 4, pts: '1 a 4',
    // Extremo (Obed): se cuenta por palabras (20 en total). 20 = 10, 19 = 9, 16-18 = 8, 14-15 = 7, y baja 1 punto cada 2 palabras hasta 0
    exp: (r) => { const b = Math.round(r * 20); return b >= 20 ? 10 : b === 19 ? 9 : b >= 16 ? 8 : Math.floor(b / 2); }, topExp: 10 },
  { id: 'libros', n: 'Ordena los libros', d: '5 grupos: toca los libros en el orden de la Biblia', max: 5, pts: '1 a 5' },
  { id: 'memorama', n: 'Memorama bíblico', d: '5 bloques: encuentra las parejas', max: 4, pts: '2 a 4' },
  { id: 'quien', n: '¿Quién soy?', d: 'Adivina 5 personajes con pistas', max: 3, pts: '1 a 3' },
];


// Elige n al azar de la lista; si en ese nivel no hay suficientes, completa con el nivel más cercano
// Para no repetir: cada celular recuerda qué preguntas ya le salieron y primero da las que no ha visto.
// Cuando ya vio todas las de su nivel, vuelve a empezar.
// Retos con amigos: con enReto = true todos reciben las mismas preguntas (azar con semilla) y no se usa el grupo personal
export let enReto = false;
export const delReto = (lista, dist, n) => mezclar(lista, Math.random).sort((a, b) => dist(a) - dist(b)).slice(0, n);
export const azarCon = rng;
export function delNivel(lista, nivelDe, dif, n, clave, idDe) {
  const quiero = NIVEL[dif], dist = (x) => Math.min(...quiero.map((q) => Math.abs(q - (nivelDe(x) || 2))));
  if (enReto) return delReto(lista, dist, n);
  const k = `vistas_${clave}_${dif}`; let vistas = [];
  try { vistas = JSON.parse(leerMem(k) || '[]'); } catch { vistas = []; }
  const ya = new Set(vistas);
  const orden = mezclar(lista, Math.random).sort((a, b) => dist(a) - dist(b) || ya.has(idDe(a)) - ya.has(idDe(b)));
  const elegidas = orden.slice(0, n);
  const delNivelSinVer = orden.filter((x) => dist(x) === 0 && !ya.has(idDe(x))).length;
  vistas = delNivelSinVer <= n ? [] : vistas;
  vistas.push(...elegidas.map(idDe));
  guardarMem(k, JSON.stringify(vistas.slice(-300)));
  return elegidas;
}
// Trivia y ¿Quién soy?: igual que los versículos, cada persona tiene un grupo de 10 preguntas de su nivel (Obed).
// Salen al azar de esas 10, primero las que aún no contesta bien. Cuando ya contestó bien las 10, entran 10 nuevas
// (las anteriores se quedan en el grupo). Así no se abruman y repasan hasta aprenderlas.
// niveles (opcional): tabla propia del juego; al acabarse los de su nivel, primero entran los del nivel de ARRIBA
// (Fácil→Intermedio, Intermedio→Difícil, Difícil→Extremo) y Extremo con Difícil (Obed 2026-12-22, ¿Quién soy?).
export function grupoDe(lista, nivelDe, dif, n, clave, idDe, niveles) {
  const quiero = (niveles || NIVEL)[dif], dist = (x) => Math.min(...quiero.map((q) => { const v = nivelDe(x) || 2; return Math.abs(q - v) + (niveles && v < q ? 0.5 : 0); }));
  if (enReto) return { items: delReto(lista, dist, n), pasar() {}, estado: () => '' };
  const k = `grupo_${clave}_${dif}`; let st = { ids: [], ok: [] };
  try { st = { ...st, ...JSON.parse(leerMem(k) || '{}') }; } catch { /* nuevo */ }
  const porId = new Map(lista.map((x) => [idDe(x), x]));
  st.ids = st.ids.filter((id) => porId.has(id)); st.ok = st.ok.filter((id) => st.ids.includes(id));
  const fuera = mezclar(lista.filter((x) => !st.ids.includes(idDe(x))), Math.random).sort((a, b) => dist(a) - dist(b));
  if (st.ids.length < GRUPO || st.ids.every((id) => st.ok.includes(id))) st.ids.push(...fuera.slice(0, st.ids.length < GRUPO ? GRUPO - st.ids.length : GRUPO).map(idDe));
  guardarMem(k, JSON.stringify(st));
  const ok = new Set(st.ok), faltan = mezclar(st.ids.filter((id) => !ok.has(id)), Math.random), pasados = mezclar(st.ids.filter((id) => ok.has(id)), Math.random);
  const items = [...faltan, ...pasados].slice(0, n).map((id) => porId.get(id));
  const pasar = (id) => { try { const g = JSON.parse(leerMem(k) || '{}'); g.ok = [...new Set([...(g.ok || []), id])]; guardarMem(k, JSON.stringify(g)); } catch { /* dañado */ } };
  const estado = (que) => { try { const g = JSON.parse(leerMem(k) || '{}'); return `Tu grupo: ${(g.ok || []).length} de ${(g.ids || []).length} ${que} aprendidas`; } catch { return ''; } };
  return { items: mezclar(items, Math.random), pasar, estado };
}
// Completa el versículo: cada persona practica un grupo de 10 versículos (de su nivel).
// No entran nuevos hasta que "pasa" (completa bien) los 10; entonces entran 10 más y se mezclan con los pasados.
// En cada partida salen hasta 3 que aún no pasa y el resto de los ya pasados.
export function grupoVersos(lista, dif, n) {
  const niv = NIVEL[dif][0], k = `grupo_versos_${niv}`, dist = (v) => Math.abs((v[6] || 2) - niv);
  if (enReto) return { versos: delReto(lista, dist, n), pasar() {}, estado: () => '' };
  let st = { ids: [], ok: [] };
  try { st = { ...st, ...JSON.parse(leerMem(k) || '{}') }; } catch { /* nuevo */ }
  const porId = new Map(lista.map((v) => [v[0], v]));
  st.ids = st.ids.filter((id) => porId.has(id)); st.ok = st.ok.filter((id) => st.ids.includes(id));
  const fuera = mezclar(lista.filter((v) => !st.ids.includes(v[0])), Math.random).sort((a, b) => dist(a) - dist(b));
  const todosPasados = st.ids.every((id) => st.ok.includes(id));
  if (!st.ids.length || todosPasados) st.ids.push(...fuera.slice(0, GRUPO).map((v) => v[0]));
  guardarMem(k, JSON.stringify(st));
  const ok = new Set(st.ok), faltan = mezclar(st.ids.filter((id) => !ok.has(id)), Math.random), pasados = mezclar(st.ids.filter((id) => ok.has(id)), Math.random);
  const pide = Math.min(3, faltan.length);
  const elegidos = [...faltan.slice(0, pide), ...pasados, ...faltan.slice(pide)].slice(0, n);
  const pasar = (cita) => {
    try { const g = JSON.parse(leerMem(k) || '{}'); g.ok = [...new Set([...(g.ok || []), cita])]; guardarMem(k, JSON.stringify(g)); } catch { /* dañado */ }
  };
  const estado = () => { try { const g = JSON.parse(leerMem(k) || '{}'); return `Tu grupo: ${(g.ok || []).length} de ${(g.ids || []).length} versículos pasados`; } catch { return ''; } };
  return { versos: mezclar(elegidos.map((id) => porId.get(id)), Math.random), pasar, estado };
}
export function contarTrivia(extra = []) {
  const c = { 1: 0, 2: 0, 3: 0 };
  TRIVIA.forEach((q) => c[q[6]]++); extra.forEach((q) => c[q.nivel || 2]++);
  return c;
}
export const totalTrivia = () => TRIVIA.length;
// Versículos y personajes que agregó el líder, en el mismo formato que las listas de arriba
export const versosExtra = (l = []) => l.map((v) => [v.cita, v.txt, v.ok, ...(v.m || []).concat(['', '', '']).slice(0, 3), v.nivel || 2]);
export const quienExtra = (l = []) => l.map((p) => [p.n, ...(p.p || []).slice(0, 3), ...(p.m || []).slice(0, 3), p.cita, p.nivel || 2]);
export function contarBanco(cual, extra = []) {
  const c = { 1: 0, 2: 0, 3: 0, 4: 0 };
  (cual === 'versos' ? [...VERSOS, ...versosExtra(extra)] : [...QUIEN, ...quienExtra(extra)]).forEach((x) => c[cual === 'versos' ? x[6] : x[8]]++);
  return c;
}


export const JUGAR = { trivia, versiculo, libros, memorama, quien };

// Lista final para estudiar: cada pregunta que falló con dónde leerla (sin la respuesta).
// En Memorama salen todas las parejas con su historia y dónde leerla.
export function estudio(juego, dif, leer) {
  const items = leer.map((x) => (typeof x === 'string' ? { q: '', cita: x } : x));
  if (!items.length) return juego === 'memorama' ? '' : '<p class="jleer">🎉 ¡No fallaste ninguna! Nada pendiente por estudiar.</p>';
  const titulo = juego === 'memorama' ? '📖 Lee su historia y descubre su pareja' : juego === 'libros' ? '📖 Repasa el orden de estos libros' : '📖 Para estudiar: lo que te faltó';
  const nota = juego === 'libros' ? 'En verde, los libros del juego; en gris, los que van entre ellos. Repásalos en el índice de tu Biblia.' : exacto(dif) || (juego === 'versiculo' && dif === 'dificil') ? 'Busca cada cita en tu Biblia (Reina-Valera 1960).' : 'En este nivel solo te damos el capítulo: léelo completo y encuentra la respuesta.';
  return `<div class="jestudio"><p class="jest-t">${titulo}</p><p class="jest-n">${nota}</p><ol>${items.map((x) => `<li${x.ok ? ' class="ok"' : ''}>${x.html || (x.q ? `<span>${esc(x.q)}</span>` : '')}${x.cita ? `<b class="cita">📖 ${esc(x.cita)}</b>` : ''}</li>`).join('')}</ol></div>`;
}

// Abre un juego. guardar(puntos, resumen, dificultad) se llama una sola vez, al terminar o al salir antes de tiempo.
export function abrirJuego(id, guardar, { demo, extra = {}, full, estilo, arte, dif: difFija, alFinal, sinEstrellas, aviso, semilla, equipo, directo, alTerminar } = {}) {
  const J = JUEGOS.find((x) => x.id === id), doble = (semilla == null || !!equipo) && esDoble(); // los retos no se duplican
  // Reto: el azar sale de la semilla del reto mientras se juega, para que todos tengan las mismas preguntas
  const azar0 = Math.random; let t0 = 0;
  const soltarAzar = () => { if (semilla != null) { Math.random = azar0; enReto = false; } ponerAlRonda(null); };
  let jugando = false, guardado = false, dif = DIFS.find((d) => d.id === difFija) || DIFS[0];
  const s = document.createElement('div'); s.className = full ? `sheet full${doble ? ' dd-todo' : ''}` : 'sheet';
  s.innerHTML = full
    ? `<div role="dialog" aria-modal="true" style="--c1:${estilo[1]};--c2:${estilo[2]}"><div class="mj-top jg"><button class="mj-back x2" aria-label="Volver">‹</button><h2>${estilo[0]} ${esc(J.n)}</h2><span class="mj-pts"></span></div><div class="juego"></div></div>`
    : `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:26px">${esc(J.n)}</h2><p class="mj-pts" style="color:var(--gold);font-weight:800;margin:6px 0 12px"></p><div class="juego"></div></div>`;
  const caja = s.querySelector('.juego');
  const ponerDif = (d) => {
    dif = d;
    s.classList.toggle('experto', d.id === 'experto');
    s.querySelector('.mj-pts').innerHTML = `hasta ${mas(tope(J, d.id), doble)}`;
    caja.querySelectorAll('[data-dif]').forEach((b) => b.classList.toggle('on', b.dataset.dif === d.id));
  };
  // bono: { n, txt } puntos extra que da el juego al final, sobre el tope (Memorama Difícil/Extremo por pocos errores, Obed 2026-12-22)
  const terminar = async (base, resumen, leer = [], r = base / J.max, menos = 0, bono = null) => {
    if (guardado) return; guardado = true; jugando = false; quitarDorado(caja); soltarAzar(); const ms = Date.now() - t0;
    // Modo equipo: los puntos los calcula el equipo (app/equipo.js) cuando terminen los dos
    if (equipo) return equipo.alFin(caja, { r, ms, salio: resumen === 'Saliste antes de terminar', estudio: estudio(J.id, dif.id, leer), cerrar: () => s.remove() });
    // menos: puntos que se restan al final (Intermedio: 1 por cada cita después de la primera)
    let sinResta = porAciertos(J, dif.id, r), p = Math.max(0, Math.floor(sinResta - menos)), tabla = true, txt = `${dif.n} · ${resumen}`, falta = dif.id !== 'facil' && base > 0 && p <= base;
    const pct = Math.round(r * 100);
    const nota = tabla ? `<small class="jbono${p ? '' : ' no'}">${p ? (dif.id !== 'experto' ? `${p} de ${tope(J, dif.id)} puntos: tuviste bien el ${pct}%${menos ? ` (${sinResta} − ${menos} por ${J.id === 'quien' ? 'pistas' : 'citas'})` : ''}` : J.id === 'trivia' ? `Extremo: ${p / 2} buenas × 2 = ${p} puntos 🔥` : `Extremo: ${p} de 10 puntos 🔥`) : (dif.id !== 'experto' ? 'Necesitas más aciertos para ganar puntos.' : J.id === 'trivia' ? 'En Extremo necesitas al menos 2 buenas para ganar puntos.' : J.id === 'versiculo' ? 'En Extremo necesitas al menos 2 palabras bien para ganar puntos.' : `En Extremo necesitas tener bien al menos el 40% para ganar puntos (tuviste ${pct}%).`)}</small>` : p > base ? `<small class="jbono">${dif.id === 'experto' && p === base * 2 ? `¡Perfecto! ${base} del juego × 2 en ${esc(dif.n)} 🔥` : `${base} del juego + ${p - base} extra por tener bien el ${pct}% en ${esc(dif.n)}`}</small>`
      : falta ? `<small class="jbono no">${dif.id === 'experto' && p === 0 ? `En Extremo necesitas tener bien al menos la mitad para ganar. Te salió bien el ${pct}%.` : `Sin extra: el extra empieza cuando tienes bien al menos la mitad (te salió bien el ${pct}%).`}</small>` : '';
    const extraB = bono?.n && p > 0 ? bono.n : 0; p += extraB;
    const notaB = extraB ? `<small class="jbono">${esc(bono.txt)}</small>` : '';
    const ganados = resumen === 'Saliste antes de terminar' || sinEstrellas ? [] : ganarComodines(J, dif, p); // Las partidas extra por anuncio no dan estrellas
    if (ganados.length) sonar('mas-uno');
    const notaCom = ganados.length ? `<small class="jcom">🌟 ¡Ganaste ${ganados.length > 1 ? `${ganados.length} estrellas` : 'una estrella'}! (${esc(ganados.join(' · '))}). Tienes ${comodines()}.</small>` : '';
    const notaDob = doble && p > 0 ? `<span class="dd-x2"><img src="dobles/x2.webp" width="34" height="34" alt="">${p} puntos x2 por Días dobles</span>` : '';
    // Desbloquear dificultades: solo partidas normales terminadas (app/desbloqueo.js)
    const notaDes = alTerminar && resumen !== 'Saliste antes de terminar' ? alTerminar({ dif: dif.id, perfecto: r >= 1 - 1e-9, ayudas }) : null;
    caja.innerHTML = `<div class="jfin${notaDes?.nota ? ' db-nor' : ''}">${notaDes?.nota ? '<div class="db-res">' : ''}<b>${p > 0 ? '¡Bien hecho!' : '¡Buen intento!'}</b><span>${esc(txt)}</span><strong>${p > 0 ? mas(p, doble) : '0'} puntos</strong>${notaDob}${nota}${notaB}${notaCom}${notaDes?.nota ? '</div>' : ''}${estudio(J.id, dif.id, leer)}${notaDes?.nota || ''}<small>${semilla != null ? '⚔️ Tu resultado del reto quedó guardado. Cuando todos jueguen verás quién ganó.' : 'Vuelve mañana para jugar otra vez.'}</small><button class="btn" id="jcerrar">Listo</button></div>`;
    if (notaDes?.fiesta) { caja.innerHTML = notaDes.fiesta(doble ? p * 2 : p, `${notaDob}${notaB}${notaCom}`); s.scrollTop = 0; }
    caja.querySelector('#jcerrar').onclick = () => s.remove();
    // GAME OVER si pierde la partida (0 puntos); al tocar "Ver resultado" queda su pantalla de siempre. No en equipo ni en la Arena
    if (p === 0 && semilla == null && resumen !== 'Saliste antes de terminar') gameOver({ dif: esc(dif.n), det: `Tuviste bien el ${pct}% · 0 puntos` });
    if (alFinal && resumen !== 'Saliste antes de terminar') alFinal(caja.querySelector('.jfin'), { p, cerrar: () => s.remove() });
    try { await guardar(p, txt, dif.id, ms); } catch (x) { console.error(x); caja.querySelector('small:last-of-type').textContent = 'No se pudieron guardar los puntos. Revisa tu internet.'; }
  };
  caja.innerHTML = `${full ? `<div class="jintro">${arte ? `<div class="jintro-art">${arte}</div>` : `<span>${estilo[0]}</span>`}<b>${esc(J.n)}</b></div>` : ''}
    <div class="jdifs"><div class="jdif d-${dif.id} on"><b>${dif.n}</b><small>${dif.d}</small><i>hasta ${mas(tope(J, dif.id), doble)}</i></div></div>
    <p class="jreg-t">📋 Reglas</p><ul class="jreglas">${reglas(id, dif).map((x) => `<li>${x}</li>`).join('')}${['trivia', 'versiculo', 'quien'].includes(id) ? `<li>${dif.id === 'experto' ? '🌟 En Extremo <b>no se pueden usar estrellas</b>.' : dif.id === 'facil' ? '🌟 En Fácil no hacen falta estrellas: las ayudas no cuestan.' : `🌟 <b>Estrellas: tienes ${comodines()}</b>. Como la estrella que guio a los magos (Mateo 2:9), úsala en una ayuda <span class="tnar">naranja</span> para guiarte a la respuesta sin que la pregunta valga la mitad.`} Se ganan con 7 días de racha, un juego perfecto en Difícil o los 5 juegos perfectos en Intermedio (máximo ${MAX_COMODINES}).</li>` : ''}</ul>
    <p class="aviso" style="text-align:left">${aviso || `Tienes <b>un intento al día</b>. Si sales a la mitad, cuenta como jugado.${demo ? ' (En esta vista previa puedes repetir.)' : ''}`}</p><button class="btn" id="jempezar">Empezar</button>`;
  ponerDif(dif);
  caja.querySelector('#jempezar').onclick = () => {
    jugando = true; t0 = Date.now(); sinAyudas(); prepararEstrella({ solo: semilla == null && !equipo, enPrueba: demo, dif: esc(dif.n) });
    if (semilla != null) { Math.random = rng(semilla); enReto = true; }
    // Equipo: en cada ronda nueva el azar vuelve a la semilla, para que los dos sigan con las mismas preguntas aunque usen pistas distintas
    if (equipo) ponerAlRonda((k, num, den) => { Math.random = rng(semilla + 7919 * (k + 1)); equipo.alRonda(k, num, den); });
    JUGAR[id](caja, dif, terminar, extra);
  };
  s.addEventListener('click', (e) => {
    if ((full || e.target !== s) && !e.target.closest('.x, .x2')) return;
    if (jugando && !confirmarSalida(s)) return;
    if (jugando) terminar(0, 'Saliste antes de terminar');
    soltarAzar(); s.remove();
  });
  document.body.append(s);
  // Equipo: ya le dieron "Empezar los dos" en la sala, así que entra directo a la partida
  if (directo) caja.querySelector('#jempezar').click();
}

// Pregunta dentro de la hoja (sin ventanas del navegador)
export function confirmarSalida(s) {
  if (s.dataset.salir) return true;
  s.dataset.salir = '1';
  const d = document.createElement('div'); d.className = 'toast mal largo'; d.innerHTML = '<span class="ti">!</span><span>Si sales ahora cuenta como jugado con 0 puntos. Toca otra vez para salir.</span>';
  // Va debajo del botón de salir y deja pasar los toques, para no taparlo (Obed 2026-12-25)
  const b = s.querySelector('.x2, .x'); if (b) d.style.top = `${Math.max(0, b.getBoundingClientRect().bottom) + 14}px`; d.style.pointerEvents = 'none';
  document.body.append(d); setTimeout(() => { d.remove(); delete s.dataset.salir; }, 3000);
  return false;
}

// Modo en vivo: preguntas de trivia iguales para todos los de la sala (misma semilla)
export function preguntasVivo(semilla, n = 7, nivel = 2, extra = []) {
  const r = rng(semilla), base = [...TRIVIA.map(([q, ok, m1, m2, m3, cita, niv, exacta]) => ({ q, ok, m: [m1, m2, m3], cita: exacta || cita, nivel: niv })), ...extra];
  return mezclar(base, r).sort((a, b) => Math.abs((a.nivel || 2) - nivel) - Math.abs((b.nivel || 2) - nivel)).slice(0, n)
    .map((x) => ({ q: x.q, ok: x.ok, cita: x.cita, ops: mezclar([x.ok, ...x.m.filter(Boolean)], r) }));
}
