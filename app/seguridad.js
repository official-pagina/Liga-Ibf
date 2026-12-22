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
export const miembroLimpio = (u) => (u.salvos ? { ...u, salvos: { ...Object.fromEntries(['nt', 'dia', 'nd', 'sem', 'n', 'nm', 'anio', 'na'].map((k) => [k, num(u.salvos[k])])), mes: String(u.salvos.mes || '') } } : u);
export const envioLimpio = (e) => ({ ...e, partes: num(e.partes), ...(e.quiz ? { quiz: { ...e.quiz, bien: num(e.quiz.bien), total: num(e.quiz.total) } } : {}) });
