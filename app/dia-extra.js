import { JUEGOS, hoy } from '../juegos.js';
import { S, D, render } from './estado.js';
import { toast } from './utiles.js';
import { anunciosUsados } from './anuncios.js';
import { faltaReinicio, pintarMJ, vueltaHoy } from './minijuegos.js';
import { NOMBRE } from './cofre.js';
// ---------- Día extra (Obed 2026-12-24): vuelve a empezar el día de minijuegos ----------
// Sale 1% en el regalo del día, se guardan hasta 2 y, si no cabe, se cambia por 1 estrella. Donarlo llegará con los clanes.
// Se guarda en diaextra/{uid} = { uid, n: guardados, dia, v: vuelta de ese día, gan: último día que le tocó }.
// Los juegos de la vuelta 2 en adelante se guardan aparte, con v. No da otro día de racha, ni estrellas, ni más sorpresas.
export const MAX_DX = 2;
export const guardados = () => S.extras?.n || 0;
const puede = () => !!S.juegos.cofre && JUEGOS.every((x) => S.juegos[x.id]);
const moneda = (w) => `<img class="dx-mo" src="cofre/dia-extra.webp" width="${w}" height="${w}" alt="">`;
export function vDiaExtra() {
  const n = guardados(); if (!n) return '';
  return `<button class="dx-tj" id="dxusar">${moneda(58)}<span><b>Día extra</b><small>${puede() ? `Tienes ${n} de ${MAX_DX}` : `Tienes ${n} de ${MAX_DX} · Primero juega los ${JUEGOS.length} y abre tu ${NOMBRE.toLowerCase()}`}</small></span><i class="${puede() ? '' : 'no'}">Usar</i></button>`;
}
export function usarDiaExtra() {
  if (!guardados()) return;
  if (!puede()) return toast(`Primero juega los ${JUEGOS.length} minijuegos y abre tu ${NOMBRE.toLowerCase()} de hoy.`);
  const u = anunciosUsados(), sobran = 5 - u.repetir - u.otra - u.doble, dia = hoy();
  const v = document.createElement('div'); v.className = 'nivel-pop dx-pop';
  const li = (a, b, c = '') => `<div><span>${a}</span><b class="${c}">${b}</b></div>`;
  v.innerHTML = `<div class="dx-vn" role="dialog" aria-modal="true">${moneda(92)}<h3>¿Usar un Día extra?</h3><p>Los puntos se suman a los de hoy.</p>
    <div class="dx-li">${li(`🎮 Los ${JUEGOS.length} minijuegos`, 'otra vez')}${li('🎬 Los 5 anuncios', 'otra vez')}${li(`🎁 ${NOMBRE} del día (solo puntos)`, 'otra vez')}${li('🎯 Escoger dificultad', 'otra vez')}${li('🔥 Racha', 'queda igual', 'no')}</div>
    <p class="dx-av">⏳ Se acaba a la medianoche: te quedan <b>${faltaReinicio()}</b>.${sobran > 0 ? `<br>🎬 Todavía tienes <b>${sobran === 1 ? '1 anuncio' : `${sobran} anuncios`}</b> sin usar${u.doble ? '' : `, y no has duplicado tu ${NOMBRE.toLowerCase()}`}. Los que no uses se pierden.` : ''}</p>
    <button class="dx-bt" data-dx="si">Sí, empezar de nuevo</button><button class="dx-no" data-dx="no">Cancelar</button></div>`;
  const abierto = Date.now(); let va = false;
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-dx]')?.dataset.dx || (e.target === v ? 'no' : ''); if (!b || va || Date.now() - abierto < 350) return;
    if (b === 'no') return v.remove();
    if (hoy() !== dia || !puede()) { v.remove(); return toast('Ya empezó otro día. Tu Día extra sigue guardado.'); }
    va = true;
    try { await D.usarExtra(); v.remove(); render(); pintarMJ(); document.querySelector('#mj')?.scrollTo({ top: 0 }); toast(`¡Listo! Tus minijuegos empezaron de nuevo${vueltaHoy() > 2 ? ' otra vez' : ''}.`); }
    catch (x) { console.error(x); va = false; toast('No se pudo usar. Revisa tu internet.'); }
  });
  document.body.append(v);
}
