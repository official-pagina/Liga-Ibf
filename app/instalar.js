import { toast, esc } from './utiles.js';
import { render } from './estado.js';
// ---------- Instalar la app ----------
export let promptInstalar = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalar = e; });
window.addEventListener('appinstalled', () => { promptInstalar = null; toast('¡App instalada!'); render(); });
export const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const esIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const ICO_COMPARTIR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
export async function instalar() {
  if (promptInstalar) { promptInstalar.prompt(); try { await promptInstalar.userChoice; } catch {} promptInstalar = null; return; }
  const ios = esIphone();
  const ua = navigator.userAgent;
  const fueraDeSafari = ios && (!/Safari\//.test(ua) || /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|Line\/|Snapchat|TikTok|GSA\//.test(ua));
  const url = location.href.split('#')[0];
  const abrirSafari = fueraDeSafari ? `<div class="safari"><p>Estás en otra app o navegador. Primero ábrela en Safari:</p><a class="btn" id="safari" href="x-safari-${esc(url)}">Abrir en Safari para descargar la app</a><button class="btn sec" id="copiar" type="button">Copiar link para pegarlo en Safari</button></div>` : '';
  const pasos = ios
    ? [...(fueraDeSafari ? [`Abre esta página en <b>Safari</b> con el botón de arriba.`] : []), `Toca el botón <b>Compartir</b> ${ICO_COMPARTIR}. En iPhone con iOS nuevo está dentro del botón <b>···</b> de la barra de abajo; en los anteriores está abajo en el centro.`, `Baja (o toca <b>"Ver más"</b>) y elige <b>"Agregar a inicio"</b>.`, `Si aparece <b>"Abrir como app web"</b>, déjalo activado. Toca <b>Agregar</b>. Listo: aparece el escudo de Liga IBF en tu pantalla.`]
    : [`Abre esta página en <b>Chrome</b>.`, `Toca los <b>tres puntos ⋮</b> de arriba a la derecha.`, `Elige <b>"Instalar app"</b> o <b>"Agregar a la pantalla principal"</b>.`, `Toca <b>Instalar</b>. Listo: aparece el escudo de Liga IBF en tu pantalla.`];
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">Instalar la app</h2><p style="color:var(--mute);margin:6px 0 14px">${ios ? 'En iPhone' : 'En Android'} se instala desde el navegador, no desde la tienda de apps.</p>${abrirSafari}<ol class="pasos">${pasos.map((p) => `<li>${p}</li>`).join('')}</ol><button class="btn" id="entendido">Entendido</button></div>`;
  s.addEventListener('click', async (e) => {
    if (e.target.id === 'safari') { setTimeout(() => { if (!document.hidden) toast('Si no se abrió Safari, usa "Copiar link" y pégalo en Safari.'); }, 1500); return; }
    if (e.target.id === 'copiar') { try { await navigator.clipboard.writeText(url); toast('Link copiado. Pégalo en Safari.'); } catch { toast(url); } return; }
    if (e.target === s || e.target.closest('.x') || e.target.id === 'entendido') s.remove();
  });
  document.body.append(s);
}
export const btnInstalar = (cls = '') => instalada() ? '' : `<button class="btn ${cls}" id="instalar">Instalar la app en mi celular</button>`;

// Leyenda es una liga oculta: se revela cuando tú o alguien del grupo llega
// Leyenda solo aparece en Rangos y en el camino para quien ya llegó; los demás solo la ven en el ranking o perfil de esa persona