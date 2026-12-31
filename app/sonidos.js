import { firebaseConfig } from '../config.js';
// ---------- Efectos de sonido de las animaciones (Obed 2026-12-25) ----------
// INTERRUPTOR: 'prueba' = solo en la página de prueba · 'si' = para todos · 'no' = apagados. Apagados no se descarga ningún archivo.
// Se hacen con ideas-sonidos/*.py. Usa Web Audio para que en iPhone respeten el botón de silencio y no corten la música de fondo.
export const SONIDOS = 'si';
const activo = SONIDOS === 'si' || (SONIDOS === 'prueba' && !firebaseConfig);
const NOMBRES = ['toque', 'clic', 'mal', 'pareja', 'libro-1', 'libro-2', 'libro-3', 'libro-4', 'libro-5', 'libro-6', 'correcta', 'game-over', 'mas-uno', 'candado', 'estrella', 'segunda-oportunidad', 'escudo-sube', 'escudo-baja', 'cofre-bolita', 'insignia', 'insignia-oro', 'insignia-maestro', 'insignia-beater',
  ...['abre', '1', '2', '3', 'mayor', 'ultimo', 'ultimo-mayor', 'ultimo-especial', 'resumen'].map((n) => `regalo-${n}`)];
let ctx = null; const listos = new Map(), nada = () => {};
async function cargar() {
  for (const n of NOMBRES) {
    try { const datos = await (await fetch(`efectos/${n}.${n === 'clic' || n === 'mal' ? 'wav' : 'mp3'}`)).arrayBuffer(); listos.set(n, await new Promise((si, no) => ctx.decodeAudioData(datos, si, no))); }
    catch (x) { console.warn('Sin sonido:', n, x); }
  }
}
// Un solo archivo con muchos sonidos pegados (cofres): 4 bytes con el tamaño del índice, el índice { nombre: tamaño } y los mp3. Se baja hasta que se usa
export async function cargarPaquete(url) {
  if (!activo || !ctx) return; const r = await fetch(url); if (!r.ok) return;
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  for (const [k, t] of Object.entries(j)) { const d = b.slice(p, p + t); p += t; if (!listos.has(k)) try { listos.set(k, await new Promise((si, no) => ctx.decodeAudioData(d, si, no))); } catch (x) { console.warn('Sin sonido:', k, x); } }
}
// El celular solo deja sonar después del primer toque; también se vuelve a prender al regresar a la app
function prender() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession?.type === 'auto') navigator.audioSession.type = 'ambient'; } catch { /* Safari viejo */ }
    ctx = new A(); cargar();
  }
  if (ctx.state !== 'running') ctx.resume().catch(nada);
}
if (activo) for (const e of ['touchend', 'click']) addEventListener(e, prender, { capture: true, passive: true });
// Todos los botones suenan con el clic "huequito" (Obed 2026-12-25). Si ese toque trae su propio sonido, ese gana y el clic se calla antes de oírse
let clic = null;
if (activo) addEventListener('click', (e) => {
  if (!e.isTrusted || !e.target.closest?.('button, a[href], [role="button"], summary')) return;
  clic = null; const calla = sonar('clic'); clic = { calla, t: performance.now() };
}, { capture: true, passive: true });
// Toca un efecto y regresa la función que lo calla (para cuando se salta la animación)
export function sonar(nombre, vol = 1) {
  if (nombre === 'correcta' || nombre === 'game-over') callarFondo();
  const audio = listos.get(nombre); if (!audio || ctx.state !== 'running' || document.hidden) return nada;
  if (clic && performance.now() - clic.t < 60) clic.calla(0); clic = null;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = audio; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start();
  return (d = 0.15) => { try { if (!d) { g.disconnect(); return s.stop(); } g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + d); s.stop(ctx.currentTime + d + 0.01); } catch { /* ya terminó */ } };
}
// Fondo muy bajito que da vueltas (segunda oportunidad dorada, Obed 2026-12-25). El archivo repite de 1 a 9 s sin que se note. espera = segundos antes de entrar
let fondoYa = null;
export function fondo(nombre, vol, espera = 0) {
  callarFondo(0.1); const audio = listos.get(nombre); if (!audio || ctx.state !== 'running' || document.hidden) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + espera; s.buffer = audio; s.loop = true; s.loopStart = 1; s.loopEnd = 9;
  g.gain.setValueAtTime(0, ctx.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.4); s.connect(g).connect(ctx.destination); s.start(t); fondoYa = { s, g };
}
export function callarFondo(d = 0.5) {
  if (!fondoYa) return; const { s, g } = fondoYa, t = ctx.currentTime, v = g.gain.value; fondoYa = null;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + d); s.stop(t + d + 0.01);
}
// Si se sale de la app con el fondo puesto, se pausa; al regresar sigue
if (activo) document.addEventListener('visibilitychange', () => { if (fondoYa) ctx[document.hidden ? 'suspend' : 'resume']().catch(nada); });
