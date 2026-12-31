import { ajuste } from './reglas.js';
// ---------- Seguridad (2026-12-22) ----------
// Los datos que escribe la gente nunca deben correr como código en el celular de otra persona (ni del líder).
// 1) El navegador solo corre los archivos de la app y de Firebase: cualquier otro código metido en un dato se bloquea.
export function candadoCodigo() {
  const m = document.createElement('meta'); m.httpEquiv = 'Content-Security-Policy';
  m.content = "script-src 'self' https://www.gstatic.com/firebasejs/ https://apis.google.com; object-src 'none'; base-uri 'none'; form-action 'self'";
  document.head.append(m);
}
// 2) Lo que debe ser número, siempre número
const num = (x) => (Number.isFinite(+x) ? +x : 0);
// Quien no ha abierto la app se ve con los puntos que ya le tocan (deuda = lo que falta guardar)
const conTemporada = (u) => {
  const v = { ...u, puntos: num(u.puntos), ...(u.semMis === undefined ? {} : { semMis: num(u.semMis), mesLey: num(u.mesLey) }), ...(u.meses ? { meses: Object.fromEntries(Object.entries(u.meses).map(([k, x]) => [k, num(x)])) } : {}) }, p = ajuste(v).puntos;
  return { ...v, puntos: p, deuda: v.puntos - p };
};
export const miembroLimpio = (u) => conTemporada(u.salvos ? { ...u, salvos: { ...Object.fromEntries(['nt', 'dia', 'nd', 'sem', 'n', 'nm', 'anio', 'na'].map((k) => [k, num(u.salvos[k])])), mes: String(u.salvos.mes || '') } } : u);
// 3) Marca de agua: el @usuario de quien está viendo, repetido y muy tenue. Si sale una captura por ahí, se sabe de qué cuenta es
const arroba = (u) => `@${String(u || '').replace(/[^a-z0-9._-]/gi, '')}`;
// La única que sí se ve: avisa que la captura lleva su nombre. Si la recortan, quedan las tenues
export function marcaVisible(usuario) {
  const m = document.createElement('span'); m.className = 'marca-uno'; m.setAttribute('aria-hidden', 'true'); m.textContent = arroba(usuario);
  return m;
}
export function marcaDeAgua(usuario, fija) {
  const t = arroba(usuario), d = document.createElement('div'); d.className = `marca${fija ? ' fija' : ''}`; d.setAttribute('aria-hidden', 'true');
  d.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="190" height="116"><text x="95" y="66" text-anchor="middle" transform="rotate(-20 95 58)" fill="#fff" font-family="sans-serif" font-weight="700" font-size="${t.length > 16 ? 13 : 16}">${t}</text></svg>`)}")`;
  return d;
}
export const envioLimpio = (e) => ({ ...e, partes: num(e.partes), ...(e.quiz ? { quiz: { ...e.quiz, bien: num(e.quiz.bien), total: num(e.quiz.total) } } : {}) });
