import { D } from './estado.js';
import { confirmar } from './cuenta-lider.js';
// ---------- "¿Seguro?" antes de lo que no se puede deshacer (Obed 2026-12-23) ----------
// Uso: if (!(await seguro({ ico, tit, txt, si }))) return;   (tit y txt ya vienen con esc())
// Todo botón nuevo que borre o quite algo importante debe pasar por aquí.
export function seguro({ ico = '🗑️', tit, txt = 'No se puede recuperar.', si = 'Sí, borrar', no = 'No, cancelar' }) {
  return new Promise((fin) => {
    const v = document.createElement('div'); v.className = 'nivel-pop sg-conf';
    v.innerHTML = `<div class="np-caja" role="alertdialog" aria-modal="true" aria-label="${si}"><span class="cl-ico">${ico}</span><h3>${tit}</h3><p>${txt}</p><button class="btn restar" data-si="1">${si}</button><button class="btn sec" data-no="1">${no}</button></div>`;
    const abierto = Date.now();
    v.addEventListener('click', (e) => {
      e.stopPropagation(); // que no le llegue a la pantalla de atrás
      if (Date.now() - abierto < 350) return; // doble toque: el segundo no confirma sin querer
      const b = e.target.closest('button'); if (e.target !== v && !b) return;
      v.remove(); fin(!!b?.dataset.si);
    });
    document.body.append(v);
  });
}
// Líder: si hace poco confirmó con Google ya no se le pregunta de nuevo, así que sale este aviso. Nunca salen los dos.
export const seguroLider = (que, o) => (D.reciente() ? seguro(o) : confirmar(que));
