import { sonar, fondo, callarFondo } from '../app/sonidos.js';
// ---------- Estrella sorpresa (Obed 2026-12-25) ----------
// Al perder una pregunta, versículo, grupo, bloque o personaje hay 1% de probabilidad de que salga la estrella y dé otra
// oportunidad ahí mismo, con una pista gratis. Máximo una por partida. No gasta estrellas, vale completo y SÍ cuenta como
// juego perfecto (por eso no llama a usoAyuda). Al volver, primero dan otra vez los segundos para leer y luego se responde. Sale en todas las dificultades, nunca en la Arena ni con un amigo.
// INTERRUPTOR: 'prueba' = solo en la página de prueba · 'si' = para todos · 'no' = apagada.
export const ESTRELLA = 'prueba', PROB = 0.01;
let activa = false, salio = false, demo = false, nivel = '';
export const FORZAR = 'estrellaProx'; // solo página de prueba: que salga en la próxima falla
export function prepararEstrella({ solo, enPrueba, dif = '' }) { nivel = dif; demo = !!enPrueba; activa = !!solo && (ESTRELLA === 'si' || (ESTRELLA === 'prueba' && demo)); salio = false; }
export function tocaEstrella() {
  if (!activa || salio) return false;
  let ya = false; if (demo) { try { ya = !!localStorage.getItem(FORZAR); localStorage.removeItem(FORZAR); } catch { /* sin memoria */ } }
  return (salio = ya || Math.random() < PROB);
}
// Etiqueta de arriba mientras juega la segunda oportunidad
// Mientras dura la segunda oportunidad, toda la pantalla del juego es dorada (Obed 2026-12-25); al pasar a lo que sigue vuelve a su color
export const quitarDorado = (caja) => { callarFondo(); const h = caja.closest('.sheet'); h?.classList.remove('dorada'); h?.querySelector('.dor-f')?.remove(); };
// Atrás de las preguntas: estrellitas que suben y se prenden, y partes del fondo que brillan de repente (Obed 2026-12-25). Sin rayos.
function ponerDorado(hoja) {
  if (!hoja || hoja.classList.contains('dorada')) return; hoja.classList.add('dorada');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) fondo('segunda-oportunidad', 0.148, 1.85); // entra cuando la estrella se va apagando y se calla al acertar o al pasar a lo que sigue
  const az1 = (a, b) => (a + Math.random() * (b - a)).toFixed(2), f = document.createElement('div'); f.className = 'dor-f'; f.setAttribute('aria-hidden', 'true');
  f.innerHTML = [[12, 24], [84, 38], [30, 62], [78, 78], [16, 92], [55, 48]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--t:${az1(160, 280)}px;animation-duration:${az1(3.4, 5.2)}s;animation-delay:${(i * 0.7).toFixed(1)}s"></i>`).join('')
    + Array.from({ length: 22 }, (_, i) => `<b style="left:${((i * 37) % 100) + +az1(-2, 3)}%;top:${10 + ((i * 53) % 92)}%;--t:${az1(9, 22)}px;--g:${az1(-60, 60)}deg;animation-duration:${az1(2.6, 4.8)}s;animation-delay:${az1(0, 3)}s"></b>`).join('');
  hoja.firstElementChild?.prepend(f);
}
export const OTRA = '🌟 ¡Otra oportunidad!';
export function avisoEstrella(caja, txt) {
  const e = caja.querySelector(':scope > .jetq') || (caja.insertAdjacentHTML('afterbegin', '<p class="jetq"></p>'), caja.firstElementChild);
  e.innerHTML = `🌟 ${txt}`;
}
// Quita respuestas malas: la que ya eligió y otras, hasta juntar 2 (siempre quedan la buena y al menos otra)
export function quitarMalas(caja, buena, elegida, n = 2) {
  elegida = String(elegida).replace(/^\((libro|cita)\) /, '');
  const malas = [...caja.querySelectorAll('.jops button.jop')].filter((b) => b.dataset.o !== buena).sort(() => Math.random() - 0.5).sort((a, b) => (b.dataset.o === elegida) - (a.dataset.o === elegida));
  malas.slice(0, Math.min(n, malas.length - 1)).forEach((b) => { const s = document.createElement('span'); s.className = 'jop jfuera'; s.textContent = b.textContent; b.replaceWith(s); });
  caja.querySelectorAll('button.jop').forEach((b) => { b.disabled = false; b.classList.remove('mal'); });
}

// ---------- GAME OVER (Obed 2026-12-25): al terminar una partida con 0 puntos, antes de ver el resultado ----------
export function gameOver({ dif, det }) {
  const v = document.createElement('div'); v.className = 'gov'; v.setAttribute('role', 'alertdialog'); v.setAttribute('aria-label', 'Game over');
  v.innerHTML = `<div class="gov-t" aria-hidden="true"><span>GAME</span><span>OVER</span></div><p>Perdiste en ${dif}</p><small>${det}</small><button type="button">Ver resultado</button>`;
  v.querySelector('button').onclick = () => v.remove();
  document.body.append(v); sonar('game-over');
  return v;
}

// ---------- Animación, IGUAL a la del tráiler (Obed 2026-12-25; copiada de trailer/fuentes/video/estrella3.html) ----------
// Falla (tiembla y pierde el color), GAME OVER, la estrella entra girando desde la esquina de arriba, crece, ilumina todo, rompe
// el GAME OVER en pedazos, regresa el color en círculo, "+1", y se encoge hasta la pista. Sin rayos. Los tiempos T son los del tráiler.
const P = (R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L');
const G = (id, y1, y2, c) => `<linearGradient id="${id}" x1="0" y1="${y1}" x2="0" y2="${y2}" gradientUnits="userSpaceOnUse">${c.map(([o, k]) => `<stop offset="${o}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const pico = (d, g) => `<path d="${d}" fill="url(#${g})" stroke="url(#${g})" stroke-width="5" stroke-linejoin="round"/>`;
const SVG = `<svg class="esx-s" viewBox="-100 -100 200 200" aria-hidden="true"><defs>${G('esA', -92, 92, [[0, '#f6d264'], [0.5, '#f5c443'], [1, '#d98a2c']])}${G('esB', -88, 84, [[0, '#fffef2'], [0.42, '#fffbd0'], [0.6, '#fcee8c'], [0.74, '#f8dc58'], [1, '#e39d35']])}${G('esC', -88, -46, [[0, '#fbe98c'], [1, '#ecbd45']])}${G('esD', 66, 104, [[0, '#f7cf58'], [1, '#dc9030']])}<filter id="esF" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="3.2"/></filter></defs>${pico('M-74 -70L-49 -87L-38 -47Z', 'esC')}${pico('M74 -70L49 -87L38 -47Z', 'esC')}${pico('M0 68L-14 102L14 102Z', 'esD')}<path d="M${P(84, 39)}Z" fill="url(#esA)" stroke="url(#esA)" stroke-width="20" stroke-linejoin="round"/><path d="M${P(82, 37)}Z" fill="url(#esB)" stroke="url(#esB)" stroke-width="11" stroke-linejoin="round" filter="url(#esF)"/></svg>`;
const cl = (x) => Math.max(0, Math.min(1, x)), out = (x) => 1 - (1 - cl(x)) ** 3, io = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const bk = (x) => { x = cl(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; }, az = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Segundos: falla, GAME OVER, entra la estrella, llega al centro, crece, ilumina todo, se va a la pista (y sigue el juego), termina
const T = { mal: 0.85, go: 1.3, cae: 1.9, cen: 2.7, crece: 3.8, pum: 4.2, vuelve: 5.9, sigue: 6.25, fin: 8 };
// GAME OVER en 12 pedazos: cada uno lleva el texto completo recortado
const PEDAZOS = []; {
  const X = [0, 18, 36, 52, 68, 84, 100], F = (i, j) => [X[i] + (i % 6 ? (az(i * 3 + j * 7) - 0.5) * 9 : 0), j * 50 + (j === 1 ? (az(i + 20) - 0.5) * 16 : 0)];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = F(i, j), b = F(i + 1, j), c = F(i + 1, j + 1), d = F(i, j + 1); if (j === 0) a[1] = b[1] = -20; else c[1] = d[1] = 125; if (i === 0) a[0] = d[0] = -5; if (i === 5) b[0] = c[0] = 105; PEDAZOS.push([a, b, c, d]); }
}
const PAL = '<span>GAME</span><span>OVER</span>';
export function estrellaSorpresa(luego) {
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H * 0.4, u = Math.min(W / 432, H / 768, 1.5), calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = document.createElement('div'); v.className = 'esx-v'; v.setAttribute('role', 'status'); v.setAttribute('aria-label', 'Otra oportunidad y pista gratis');
  // .esx-m es el cuadro del tráiler (432 de ancho, centro en 216,306) acomodado a esta pantalla
  v.innerHTML = `<div class="esx-g" aria-hidden="true"></div><div class="esx-r"></div><div class="esx-n"></div><div class="esx-m" style="transform:translate(${cx - 216 * u}px,${cy - 306 * u}px) scale(${u})"><div class="esx-luz"></div><div class="esx-go">${PAL}</div>${PEDAZOS.map((q) => `<div class="esx-go pz" style="clip-path:polygon(${q.map((p) => `${p[0]}% ${p[1]}%`).join(',')})">${PAL}</div>`).join('')}<div class="esx-c">Perdiste en ${nivel}</div>${'<i class="esx-p"></i>'.repeat(46)}${[3, 2, 1].map((k) => SVG.replace('esx-s', `esx-s gh" data-k="${k}`)).join('')}${SVG}<div class="esx-t"><span>¡Otra oportunidad</span><span class="o">y pista gratis!</span></div><b class="esx-mas">+1</b></div><div class="esx-pi"><b>Pista gratis</b></div><div class="esx-f"></div>`;
  const $ = (q) => v.querySelector(q), $$ = (q) => [...v.querySelectorAll(q)];
  // Copia de la pantalla del juego en gris; al iluminar todo se le abre un círculo y abajo está la de verdad, a color
  const hoja = [...document.querySelectorAll('.sheet')].pop(), gris = $('.esx-g');
  if (hoja && !calma) {
    const c = hoja.cloneNode(true); c.inert = true; gris.append(c); document.body.append(v);
    const de = [...hoja.querySelectorAll('.jreloj i')]; c.querySelectorAll('.jreloj i').forEach((x, i) => { const t = getComputedStyle(de[i]).transform; x.style.animation = 'none'; x.style.transform = t; });
    if (c.firstElementChild) c.firstElementChild.scrollTop = hoja.firstElementChild.scrollTop;
  } else document.body.append(v);
  if (!calma) sonar('estrella');
  const luz = $('.esx-luz'), es = $$('.esx-s').pop(), gh = $$('.gh'), go = $('.esx-go:not(.pz)'), pz = $$('.pz'), cero = $('.esx-c'), ps = $$('.esx-p'), rojo = $('.esx-r'), velo = $('.esx-n'), fl = $('.esx-f'), mas = $('.esx-mas'), tx = $$('.esx-t span'), pi = $('.esx-pi');
  const lejos = Math.max(470, (cy / u + 70) / 0.867); // que entre desde afuera también en pantallas altas
  const cam = (t) => { const w = cl((t - T.cae) / (T.cen - T.cae)), k = 1 - (1 - w) ** 1.9, R = lejos * (1 - k), a = -1.05 + 2.6 * k * k * k; return [216 + Math.cos(a) * R, 306 + Math.sin(a) * R]; };
  const gira = (t) => 620 * (t - T.cae) + (t > T.cen ? 430 * (t - T.cen) ** 2 : 0);
  // A dónde se va la estrella: a la 🌟 de la etiqueta "¡Otra oportunidad!", que sale arriba del juego
  const meta = () => { const r = (hoja?.querySelector('.juego > .jetq') || hoja?.querySelector('.juego'))?.getBoundingClientRect(); return r ? [(Math.max(40, r.left + r.width / 2 - 92) - cx) / u + 216, (Math.max(20, r.top + 14) - cy) / u + 306] : [216, 60]; };
  let t0 = 0, hecho = false, siguio = false, va = null;
  // El juego sigue cuando la estrella llega a la pista; la animación termina encima, sin estorbar los toques
  const sigue = () => { if (siguio) return; siguio = true; clearTimeout(seguro); v.style.pointerEvents = 'none'; gris.remove(); if (hoja) { hoja.style.transform = ''; ponerDorado(hoja); } luego(); const j = hoja?.querySelector('.juego > .jprog') || hoja?.querySelector('.juego > .jetq'); if (j) { const r = j.getBoundingClientRect(); pi.style.top = `${r.top + r.height / 2}px`; } };
  const acabar = () => { if (hecho) return; hecho = true; sigue(); v.remove(); };
  const seguro = setTimeout(acabar, (T.sigue - T.mal) * 1000 + 1500); // si el celular detiene la animación, el juego sigue
  const cuadro = (ahora) => {
    if (hecho) return; t0 ||= ahora; const t = (ahora - t0) / 1000 + (calma ? T.pum + 0.8 : T.mal), up = t - T.pum, w = t - T.vuelve;
    if (t >= T.fin || (siguio && !hoja?.isConnected)) return acabar();
    if (t >= T.sigue) sigue();
    const tb = (a, d, k) => (t > a && t < a + d ? (1 - (t - a) / d) * k : 0), am = calma ? 0 : tb(T.mal, 0.35, 9) + tb(T.go + 0.12, 0.35, 13) + tb(T.pum, 0.4, 10) + (t > T.cen && t < T.pum ? 4 * cl((t - T.cen) / 1.4) : 0), dx = Math.sin(t * 71) * am, dy = Math.cos(t * 93) * am;
    // Pantalla del juego: tiembla, pierde el color y lo recupera en círculo
    if (!siguio && !calma) {
      const tr = up > 0.65 ? '' : `translate(${dx}px,${dy}px) scale(${1.05 - 0.05 * io(up / 0.6)})`, k = cl((t - T.mal - 0.25) / 0.4);
      if (hoja) hoja.style.transform = up < 0 ? '' : tr;
      if (up >= 0) ponerDorado(hoja); // el círculo se abre ya en dorado
      if (up > 0.75) gris.style.display = 'none';
      else { gris.style.transform = tr; gris.style.filter = `grayscale(${k}) brightness(${1 - 0.35 * k})`; const R = out(up / 0.75) * Math.hypot(W, H); if (up > 0) gris.style.clipPath = `path(evenodd,"M-50 -50H${W + 50}V${H + 50}H-50ZM${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z")`; }
    }
    rojo.style.opacity = calma ? 0 : 0.85 * (1 - cl((t - T.mal) / 0.6)) + (t > T.go && up < 0 ? 0.28 : 0);
    velo.style.opacity = up < 0 ? 0.78 * cl((t - T.go) / 0.25) : 0.78 - 0.3 * cl(up / 0.4) - 0.48 * io(w / 0.45);
    // GAME OVER cae de grande a chico; la estrella lo rompe
    const g = t - T.go;
    go.style.opacity = g < 0 || up >= 0 ? 0 : cl(g / 0.06); go.style.transform = `translate(${dx}px,${dy}px) scale(${2.5 - 1.5 * out(g / 0.2) + (g > 0.2 ? 0.015 * Math.sin(t * 7) : 0)})`;
    pz.forEach((e, i) => {
      if (up < 0 || up > 0.95 || calma) { e.style.opacity = 0; return; }
      const c = PEDAZOS[i], px = (c.reduce((a, p) => a + p[0], 0) / 4 - 50) / 50, py = (c.reduce((a, p) => a + p[1], 0) / 4 - 50) / 50, d = out(up / 0.7);
      e.style.opacity = 1 - cl((up - 0.4) / 0.5); e.style.transformOrigin = `${px * 50 + 50}% ${py * 50 + 50}%`;
      e.style.transform = `translate(${px * 230 * d + (az(i) - 0.5) * 60 * d}px,${py * 190 * d + 460 * up * up}px) rotate(${(az(i + 9) - 0.5) * 420 * up}deg) scale(${1 - 0.3 * d})`;
    });
    cero.style.opacity = up < 0 ? cl((g - 0.4) / 0.2) : 0; cero.style.transform = `translate(${dx}px,${dy}px)`;
    // Estrella con su estela
    let x = 216, y = 306, s = 0, ro = 0;
    if (t >= T.cae && up < 0) { [x, y] = cam(t); const c = cl((t - T.cen) / (T.crece - T.cen)), h = cl((t - T.crece) / (T.pum - T.crece)); s = 0.26 + 0.12 * cl((t - T.cae) / (T.cen - T.cae)) + 0.26 * c + 0.03 * Math.sin(t * 16) * c + 1.05 * h * h; ro = gira(t); }
    else if (up >= 0) {
      s = (1.12 + 0.6 * (1 - out(up / 0.5))) * (1 + 0.03 * Math.sin(up * 4.2)); ro = (1 - out(up / 0.8)) * -560 + 5 * Math.sin(up * 2.6); y += 6 * Math.sin(up * 2.6);
      if (w > 0) { va ||= meta(); const k = io(w / 0.45); x = 216 + (va[0] - 216) * k + Math.sin(k * Math.PI) * 90; y += (va[1] - y) * k; s *= 1 - 0.86 * k; if (w > 0.45) s *= 1 - cl((w - 0.45) / 0.12); }
    }
    const pon = (e, r, z, o) => { e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${z})`; };
    pon(es, ro, s, s > 0 ? 1 : 0);
    const vel = calma ? 0 : t >= T.cae && up < 0 ? cl((gira(t) - gira(t - 0.033)) / 40) : up >= 0 && up < 0.4 ? 0.8 * (1 - up / 0.4) : 0;
    gh.forEach((e) => { const k = +e.dataset.k; pon(e, ro - k * 11 * vel, s * (1 + 0.012 * k), s > 0 ? vel * [0, 0.42, 0.26, 0.14][k] : 0); });
    luz.style.opacity = s > 0 ? (up < 0 ? 0.75 + 0.25 * cl(t - T.cen) : 0.85 + 0.15 * Math.sin(up * 4)) : w > 0.45 ? 1 - cl((w - 0.45) / 0.5) : 0;
    luz.style.transform = `translate(${x}px,${y}px) scale(${up < 0 ? 0.3 + 0.75 * cl((t - T.cen) / (T.crece - T.cen)) + 2.6 * cl((t - T.crece) / (T.pum - T.crece)) ** 2 : w > 0 ? Math.max(0.35, 1 - 0.65 * io(w / 0.45)) : 0.95 + 2.2 * (1 - out(up / 0.7))})`;
    fl.style.opacity = calma ? 0 : up >= 0 ? 0.97 * (1 - cl((up - 0.1) / 0.5)) : 0.97 * cl((t - T.crece - 0.08) / (T.pum - T.crece - 0.08)) ** 2;
    // Brillitos redondos: estela al llegar y polvito al iluminar
    ps.forEach((p, i) => {
      let o = 0, px = 0, py = 0;
      if (i < 22) { const a = T.cae + i / 22 * (T.cen - T.cae), q = (t - a) / 0.6; if (q > 0 && q < 1) { [px, py] = cam(a); px += (az(i + 40) - 0.5) * 34 * q; py += 50 * q * q; o = 1 - q; } }
      else { const q = up / (0.8 + az(i + 3) * 0.5); if (q > 0 && q < 1) { const a = az(i + 60) * 6.283, r = (90 + az(i + 80) * 170) * out(q); px = 216 + Math.cos(a) * r; py = 306 + Math.sin(a) * r + 60 * q * q; o = 1 - q * q; } }
      p.style.opacity = o; if (o) p.style.transform = `translate(${px}px,${py}px) scale(${(4 + az(i) * 5) / 7})`;
    });
    // Textos: salen con la estrella grande y se quitan al seguir jugando, para no tapar las respuestas
    tx.forEach((e, i) => { const q = up - 0.4 - i * 0.14, k = bk(q / 0.36); e.style.opacity = cl(q / 0.12) * (1 - cl(w / 0.3)); e.style.transform = `translateY(${(1 - k) * 34}px) scale(${0.8 + 0.2 * k})`; });
    const mq = up - 0.75; mas.style.opacity = mq > 0 ? cl(mq / 0.08) * (1 - cl(w / 0.2)) : 0; mas.style.transform = `rotate(-7deg) scale(${0.4 + 0.6 * bk(mq / 0.32)})`;
    const pq = w - 0.5; pi.style.opacity = pq > 0 ? cl(pq / 0.08) * (1 - cl((t - T.fin + 0.3) / 0.3)) : 0; pi.style.transform = `translateY(-50%) scale(${0.5 + 0.5 * bk(pq / 0.32)})`;
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
}
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', `<style>
.esx-v{position:fixed;inset:0;z-index:9999;overflow:hidden;touch-action:none}.esx-v>*{position:absolute;inset:0;pointer-events:none}
.esx-g .sheet,.esx-g .sheet *{animation:none!important}.esx-r{background:radial-gradient(circle at 50% 45%,#ff1e3a00 35%,#ff1e3acc);opacity:0}.esx-n{background:#05030c;opacity:0}.esx-f{background:#fff6d8;opacity:0}
.esx-v>.esx-m{inset:0 auto auto 0;width:432px;height:768px;transform-origin:0 0}.esx-m>*{position:absolute;opacity:0}
.esx-m>.esx-s{left:-130px;top:-130px;width:260px;height:260px;overflow:visible;will-change:transform}
.esx-luz{left:-310px;top:-310px;width:620px;height:620px;border-radius:50%;background:radial-gradient(closest-side,#ffe48acc,#ffb52a77 38%,#ff9f2a22 68%,#ff9f2a00);will-change:transform}
.esx-p{left:-3px;top:-3px;width:7px;height:7px;border-radius:50%;background:#fff3c0;box-shadow:0 0 10px 2px #ffcf4a}
.esx-go{left:0;top:190px;width:432px;height:240px;text-align:center}.esx-c{left:0;right:0;top:436px;text-align:center;font-weight:800;font-size:24px;color:#ffb8bf}
.esx-m>.esx-t{left:0;right:0;top:568px;text-align:center;opacity:1}.esx-t span{display:block;font:400 43px/1.14 "Lilita One",sans-serif;color:#fff;text-shadow:0 3px 0 #0005,0 6px 18px #000a;opacity:0}.esx-t .o{color:#ffc83d}
.esx-mas{left:296px;top:338px;width:104px;text-align:center;font:400 58px/72px "Lilita One",sans-serif;color:#fff;border-radius:22px;border:4px solid #fff;background:#17a864;box-shadow:0 8px 22px #000a,0 0 26px #38f0a066}
.esx-v>.esx-pi{inset:0 0 auto;text-align:center;opacity:0}.esx-pi b{display:inline-block;padding:4px 16px 5px;border-radius:99px;border:2px solid #fff3c0;background:linear-gradient(#ffe58a,#f2ae24);color:#3a1500;font-weight:800;font-size:17px;box-shadow:0 0 22px #ffcf4a99}
.gov-t span,.esx-go span{display:block;color:#ff4056;font:400 96px/.95 "Lilita One",sans-serif;letter-spacing:2px;text-shadow:0 5px 0 #7d0b1c,0 10px 26px #000}.esx-go span{font-size:112px;line-height:.96}
.gov{position:fixed;inset:0;z-index:9998;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;background:radial-gradient(circle at 50% 42%,#3a0610cc,#07040bf0 70%);animation:govEntra .25s ease-out}
.gov-t{transform:rotate(-4deg);animation:govGolpe .45s cubic-bezier(.2,1.5,.4,1)}.gov-t span{display:block}
.gov p{margin:22px 0 0;color:#ffb3bd;font-weight:900;font-size:19px}.gov small{display:block;margin-top:4px;color:#fff9;font-weight:700;font-size:15px}
.gov button{margin-top:28px;background:#ff4056;color:#fff;border:0;border-radius:16px;font-weight:900;font-size:17px;padding:14px 34px;box-shadow:0 5px 0 #7d0b1c;animation:govEntra .3s ease-out .6s both}
@keyframes govEntra{from{opacity:0}}@keyframes govGolpe{from{opacity:0;transform:rotate(-4deg) scale(2.4)}}
@media(prefers-reduced-motion:reduce){.gov,.gov-t,.gov button{animation:none}}
.jop.jfuera{display:grid;place-items:center;opacity:.32;text-decoration:line-through;pointer-events:none}
.sheet.full>div,.sheet .mj-top.jg{transition:background .4s}
.sheet.dorada>div{background:radial-gradient(150% 95% at 50% 0,#f0b52e,#c17c12 38%,#7d4a08 72%,#553004) #553004!important;--gold:#ffd95a;--mute:#fff0c4;--line:#ffd95a;--card:#4a2b05}
.sheet.dorada .mj-top.jg{background:linear-gradient(180deg,#fff0a8,#f6c443 45%,#dc9030)!important;color:#3a1c00;box-shadow:0 4px 22px #ffcf4a66}
.sheet.dorada .mj-top.jg .mj-pts{color:#3a1c00;background:#ffffff66}.sheet.dorada .mj-back{background:#3a1c0022}
.sheet.dorada .jetq{color:#fff;font-size:19px;text-shadow:0 2px 5px #5a3200}.sheet.dorada .jprog{text-shadow:0 1px 3px #5a3200}
.sheet.dorada .jreloj,.sheet.dorada .jreloj.jleyendo{border-color:#fff0a8;background:#3a2003}
.sheet.dorada .jreloj i,.sheet.dorada .jreloj.jleyendo i{background:linear-gradient(90deg,#a8620a,#e8a325)}
.sheet.dorada .jop,.sheet.dorada .carta{background:#4a2b05;border-color:#ffd95a;color:#fff6d8}
.sheet.dorada .carta.abierta{background:linear-gradient(#fff6cf,#ffdf85);border-color:#fff0a8;color:#3a1c00}
.sheet.dorada .carta.hecha,.sheet.dorada .jop.bien{background:#0f3d2a;border-color:#22c55e;color:#86efac}
.sheet.dorada .jop.mal{background:#4a0f14;border-color:#ff5d6c;color:#ff9aa4}
.sheet.dorada .jop.jpista{background:linear-gradient(#fff0a8,#f6c443);color:#3a1c00;border-color:#fff6cf;box-shadow:0 0 20px #ffcf4acc}
.sheet.dorada .btn:not(.sec){background:linear-gradient(#ffe88a,#f2ae24);color:#3a1c00;box-shadow:0 4px 16px #ffcf4a66}
.sheet.dorada .jorden li{background:#4a2b05}.sheet.dorada .btn.sec,.sheet.dorada .jpistas li.comodin{background:#4a2b05;border:1px solid #ffd95a;color:#fff0b8}.sheet.dorada .btn.sec.paga,.sheet.dorada .jpistas li.paga{border-color:#ff9a3d;color:#ffb46b}.sheet.dorada .hueco.actual{outline-color:#ffd95a;background:#ffd95a33}
.dor-f{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}.sheet.dorada .juego{position:relative;z-index:1}
.dor-f i,.dor-f b{position:absolute;width:var(--t);height:var(--t);margin:calc(var(--t) / -2);opacity:0;animation:dorBrilla 4s ease-in-out infinite}
.dor-f i{border-radius:50%;background:radial-gradient(closest-side,#fff3b0cc,#ffd04a77 45%,#ffc02a00)}
.dor-f b{background:linear-gradient(#fffbe0,#ffd84f);clip-path:polygon(50% 0,63% 34%,98% 36%,71% 58%,80% 93%,50% 73%,20% 93%,29% 58%,2% 36%,37% 34%);animation-name:dorEstrella}
@keyframes dorBrilla{0%,45%,100%{opacity:0;transform:scale(.6)}65%{opacity:.75;transform:scale(1.1)}}
@keyframes dorEstrella{0%,100%{opacity:0;transform:translateY(26px) scale(.3)}45%{opacity:.95;transform:translateY(0) rotate(calc(var(--g) / 2)) scale(1)}80%{opacity:0;transform:translateY(-34px) rotate(var(--g)) scale(.5)}}
@media(prefers-reduced-motion:reduce){.dor-f i{display:none}.dor-f b{animation:none;opacity:.5}}
</style>`);
