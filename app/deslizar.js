// ---------- Quitar deslizando hacia un lado (Obed 2026-12-23) ----------
// Los avisos que van llegando se quitan así, para que no estorben: avisos chiquitos, mensajes de arriba y las ventanas de subir
// o bajar de liga. La lista de Notificaciones NO: ahí siempre salen todos (Obed). Un aviso nuevo se agrega en QUE.
// Quien tenga que recordar algo escucha 'deslizado'.
// Todos llevan también su tachita (TACHE), para quitarlos con un toque (Obed 2026-12-24).
export const TACHE = '<span class="av-x" data-avx role="button" aria-label="Quitar aviso">×</span>';
const QUE = '#nt-chip,#slv-aviso,#rt-aviso,#lnaviso,.toast,.ln-pop>.ln,.tp-pop>.tp';
let d = null, frena = 0;
const mover = (el, x, suave) => { el.style.transition = suave ? 'translate .2s ease-out,opacity .2s' : 'none'; el.style.translate = x ? `${x}px 0` : ''; el.style.opacity = x ? Math.max(0, 1 - Math.abs(x) / (innerWidth * 0.9)) : ''; };
const regresa = (el) => { mover(el, 0, true); setTimeout(() => { if (d?.el === el) return; el.style.transition = ''; el.classList.remove('desliza'); }, 220); };
document.addEventListener('pointerdown', (e) => {
  if (d || !e.isPrimary || e.button) return;
  const el = e.target.closest?.(QUE); if (el && !el.dataset.fuera) d = { el, id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), va: false };
});
document.addEventListener('pointermove', (e) => {
  if (!d || e.pointerId !== d.id) return;
  const x = e.clientX - d.x, y = e.clientY - d.y;
  if (!d.va) {
    if (Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { d = null; return; } // está bajando la lista
    if (Math.abs(x) < 10) return;
    d.va = true; d.el.classList.add('desliza'); try { d.el.setPointerCapture(d.id); } catch { /* ya soltó */ }
  }
  mover(d.el, x);
});
function soltar(e) {
  if (!d || e.pointerId !== d.id) return;
  const { el, va, t } = d, x = e.clientX - d.x; d = null; if (!va) return;
  frena = Date.now() + 80; // soltar después de deslizar no cuenta como toque
  const lejos = Math.min(110, el.offsetWidth * 0.35), rapido = Math.abs(x) > 35 && Math.abs(x) / Math.max(1, Date.now() - t) > 0.5;
  if (e.type === 'pointercancel' || (Math.abs(x) < lejos && !rapido)) return regresa(el);
  sacar(el, Math.sign(x));
}
function sacar(el, lado) {
  if (el.dataset.fuera) return; el.dataset.fuera = '1'; mover(el, lado * innerWidth, true);
  setTimeout(() => {
    el.dispatchEvent(new CustomEvent('deslizado', { bubbles: true }));
    (el.closest('.nivel-pop') || el).remove();
  }, 200);
}
document.addEventListener('pointerup', soltar);
document.addEventListener('pointercancel', soltar);
document.addEventListener('click', (e) => { if (Date.now() < frena) { frena = 0; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('click', (e) => { // la tachita quita el aviso sin abrirlo
  const x = e.target.closest?.('[data-avx]'), el = x?.closest(QUE); if (el) { e.stopPropagation(); e.preventDefault(); sacar(el, el.classList.contains('toast') ? 1 : -1); }
}, true);
document.addEventListener('dragstart', (e) => { if (e.target.closest?.(QUE)) e.preventDefault(); }); // en computadora, que no arrastre la imagen
