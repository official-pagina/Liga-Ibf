import { S, D, render } from './estado.js';
import { toast } from './utiles.js';
// ---------- Líder: borrar los correos guardados en movimientos viejos ----------
const LISTO = 'correosLimpios';
export const correosListos = () => { try { return !!localStorage.getItem(LISTO); } catch { return false; } };
const renglones = (n) => `${n} ${n === 1 ? 'correo' : 'correos'}`;
export function vCorreos() {
  const c = S.correos || {}, n = c.ids?.length || 0;
  const [txt, btn] = c.borrando ? ['Borrando los correos. No cierres la app.', '<button class="btn" disabled>Borrando…</button>']
    : c.buscando ? ['Revisando todos los movimientos de puntos.', '<button class="btn" disabled>Buscando…</button>']
    : n ? [`Encontré <b>${renglones(n)}</b> en movimientos viejos. Se borra solo el correo: nadie pierde puntos, historial ni su cuenta. No se puede deshacer.`, `<button class="btn restar" data-correos="borrar">Borrar ${renglones(n)}</button><button class="btn sec" data-correos="cancelar" style="margin-top:8px">Ahora no</button>`]
    : correosListos() ? ['✓ Listo: ya no hay correos guardados en los movimientos.', '<button class="btn sec" data-correos="buscar">Buscar otra vez</button>']
    : ['Los movimientos viejos de puntos guardaron el correo de quien los hizo. Búscalos y bórralos; los puntos se quedan igual.', '<button class="btn" data-correos="buscar">Buscar correos viejos</button>'];
  return `<div class="card" id="correos" style="margin-top:14px"><b>🛡️ Proteger correos</b><p class="aviso" style="text-align:left;margin:6px 0 12px">${txt}</p>${btn}</div>`;
}
async function buscar() {
  S.correos = { buscando: true }; render();
  const ids = await D.buscarCorreos(); S.correos = { ids };
  if (!ids.length) { try { localStorage.setItem(LISTO, '1'); } catch { /* sin memoria */ } }
  render(); return ids.length;
}
document.addEventListener('click', async (e) => {
  const q = e.target.closest('[data-correos]')?.dataset.correos; if (!q || !D.lider) return;
  if (q === 'cancelar') { S.correos = null; render(); return; }
  if (S.correos?.buscando || S.correos?.borrando) return;
  try {
    if (q === 'buscar') { if (!(await buscar())) toast('No hay correos guardados'); return; }
    const ids = S.correos?.ids || []; S.correos = { borrando: true }; render();
    await D.borrarCorreos(ids);
    const quedan = await buscar(); // se vuelve a revisar: solo dice "Listo" si de verdad ya no queda ninguno
    toast(quedan ? `Todavía quedan ${renglones(quedan)}` : 'Correos borrados');
  } catch { S.correos = null; render(); toast('No se pudo. Revisa tu internet y vuelve a intentar.'); }
});
