// ---------- Salvos (Ganancia de almas) ----------
// Al abrir la app sale un aviso delgado arriba (entra de izquierda a derecha): sábado = salvos de hoy, otro día = de la semana; a los 5 s se esconde.
// El botón "Salvos" de Mi liga abre hoy / semana / mes / año.
import { TACHE } from './deslizar.js';
import { S } from './estado.js';
import { diaMx, semanaMx } from './reglas.js';

const hoyTxt = () => new Date().toLocaleDateString('en-CA');
export function totalesSalvos() {
  const d = diaMx(), w = semanaMx(), f = hoyTxt(), mes = f.slice(0, 7), anio = +f.slice(0, 4), us = (S.users || []).map((u) => u.salvos || {});
  const suma = (ok, k) => us.reduce((a, x) => a + (ok(x) ? x[k] || 0 : 0), 0);
  return { hoy: suma((x) => x.dia === d, 'nd'), sem: suma((x) => x.sem === w, 'n'), mes: suma((x) => x.mes === mes, 'nm'), anio: suma((x) => x.anio === anio, 'na'), anioN: anio };
}
const pl = (k) => `${k} ${k === 1 ? 'salvo' : 'salvos'}`;

const css = `
#slv-aviso{position:fixed;top:calc(8px + env(safe-area-inset-top));left:0;z-index:9000;max-width:calc(100% - 16px);display:flex;align-items:center;gap:8px;padding:6px 14px 6px 10px;border-radius:0 999px 999px 0;background:linear-gradient(90deg,rgba(245,158,11,.55),rgba(180,83,9,.45));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff7e0;font-weight:700;font-size:14px;border:1px solid #fbbf2466;border-left:0;box-shadow:0 4px 14px #0005;transform:translateX(-110%);transition:transform .5s ease;cursor:pointer}
#slv-aviso.on{transform:none}
#slv-aviso span{font-size:17px}
#slv-aviso small{font-weight:600;opacity:.75;font-size:12px;color:#fff}
.slv-btn{display:flex;align-items:center;gap:8px;width:100%;margin:14px 0 14px;padding:8px 14px;border:0;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#92400e);color:#fff;font:inherit;font-weight:800;font-size:15px;box-shadow:0 4px 14px #f59e0b44;cursor:pointer}
.slv-btn small{margin-left:auto;font-weight:700;opacity:.9;font-size:13px}
.slv-mio{margin-top:6px;padding:10px 12px;border-radius:14px;background:#ffffff0d;border:1px solid #ffffff1f}
.slv-mio h4{margin:0 0 6px;font-size:14px}
.slv-mio div{display:flex;justify-content:space-between;text-align:center}
.slv-mio b{display:block;font-size:18px;color:#fbbf24}
.slv-mio small{font-size:11px;opacity:.8}
.slv-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.slv-grid div{border-radius:16px;padding:14px 8px;text-align:center;background:linear-gradient(135deg,#f59e0b33,#78350f66);border:1px solid #f59e0b77}
.slv-grid div.ancho{grid-column:1/-1}
.slv-grid b{display:block;font-size:34px;color:#fbbf24;line-height:1.1}
.slv-grid small{font-weight:700;opacity:.85}
.slv-mio span{flex:1}`;

// Tus propios salvos (sección pequeña en la ventana de Salvos)
function misSalvos() {
  const x = (S.yo && S.yo.salvos) || {}, f = hoyTxt(), mes = f.slice(0, 7), anio = +f.slice(0, 4), v = (ok, k) => (ok ? x[k] || 0 : 0);
  return `<div class="slv-mio"><h4>Tus salvos</h4><div><span><b>${v(x.dia === diaMx(), 'nd')}</b><small>Hoy</small></span><span><b>${v(x.sem === semanaMx(), 'n')}</b><small>Semana</small></span><span><b>${v(x.mes === mes, 'nm')}</b><small>Mes</small></span><span><b>${v(x.anio === anio, 'na')}</b><small>Año</small></span><span><b>${x.nt || 0}</b><small>Total</small></span></div></div>`;
}
function abrirSalvos() {
  const t = totalesSalvos(), mesTxt = new Date().toLocaleDateString('es-MX', { month: 'long' });
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:26px">🙏 Salvos</h2>
    <p style="color:var(--mute);margin:4px 0 0">Almas ganadas entre todos en Ganancia de almas.</p>
    <div class="slv-grid"><div class="ancho"><b>${t.hoy}</b><small>Hoy</small></div><div><b>${t.sem}</b><small>Esta semana</small></div><div><b>${t.mes}</b><small>En ${mesTxt}</small></div><div class="ancho"><b>${t.anio}</b><small>🏆 En ${t.anioN}</small></div></div>${misSalvos()}</div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); });
  document.body.append(s);
}

// Salvos de una persona (se abre al tocar "salvos" en su perfil)
function abrirSalvosDe(uid) {
  const u = (S.users || []).find((x) => x.uid === uid) || (S.yo && S.yo.uid === uid ? S.yo : null); if (!u) return;
  const x = u.salvos || {}, f = hoyTxt(), mes = f.slice(0, 7), anio = +f.slice(0, 4), mesTxt = new Date().toLocaleDateString('es-MX', { month: 'long' });
  const v = (ok, k) => (ok ? x[k] || 0 : 0), nom = String(u.nombre || '').replace(/[<>&"]/g, '');
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:24px">🙏 Salvos de ${nom}</h2>
    <p style="color:var(--mute);margin:4px 0 0">Personas que aceptaron a Cristo en sus salidas de Ganancia de almas.</p>
    <div class="slv-grid"><div><b>${v(x.dia === diaMx(), 'nd')}</b><small>Hoy</small></div><div><b>${v(x.sem === semanaMx(), 'n')}</b><small>Esta semana</small></div><div><b>${v(x.mes === mes, 'nm')}</b><small>En ${mesTxt}</small></div><div><b>${v(x.anio === anio, 'na')}</b><small>En ${anio}</small></div><div class="ancho"><b>${x.nt || 0}</b><small>🏆 En total</small></div></div></div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); });
  document.body.append(s);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-salvos]'); if (b) abrirSalvosDe(b.dataset.salvos); });

// Botón delgado "Salvos" en Mi liga, arriba de ranking / liga / actividades (lo pinta estado.js)
export const botonSalvos = () => `<button type="button" class="slv-btn" data-slvver>🙏 Salvos: ${totalesSalvos().sem}<small>Ver más ›</small></button>`;
document.addEventListener('click', (e) => { if (e.target.closest('[data-slvver]')) abrirSalvos(); });

let listo = false, visto = false;
function montar() {
  if (listo) return; listo = true;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
}
function aviso() {
  const t = totalesSalvos(), sab = new Date().getDay() === 6, n = sab ? t.hoy : t.sem; if (!n) return; // en 0 no avisa
  const a = document.createElement('div'); a.id = 'slv-aviso';
  a.innerHTML = `<span>🙏</span>${pl(n)} ${sab ? 'hoy' : 'esta semana'} <small>· ver más</small>${TACHE}`;
  a.addEventListener('click', () => { a.classList.remove('on'); abrirSalvos(); });
  document.body.append(a);
  setTimeout(() => a.classList.add('on'), 400);
  setTimeout(() => { a.classList.remove('on'); setTimeout(() => a.remove(), 600); }, 5400);
}
// Espera a que haya sesión y datos de los miembros; el aviso sale cada vez que se abre la app (si hay salvos)
const espera = setInterval(() => {
  if (!(S.yo && (S.users || []).length) || document.querySelector('.tm-pag')) return;
  clearInterval(espera); montar(); aviso();
}, 700);
