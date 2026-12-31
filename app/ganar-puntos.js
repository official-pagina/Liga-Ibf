import { S, render } from './estado.js';
import { LIGA_RETOS, retosAbiertos } from './desbloqueo.js';
import { NOMBRE } from './cofre.js';
import { RETOS_ON, EQUIPO_ON } from './retos.js';
// ---------- "¿Cómo ganar puntos?" (Obed 2026-12-22): botón en Mis últimos puntos ----------
const tarjeta = (c, ico, tit, txt, ir, bot) => `<div class="gp-c ${c}"><span class="gp-i">${ico}</span><div><b>${tit}</b><p>${txt}</p></div><button data-gp="${ir}">${bot} ›</button></div>`;
export function comoGanar() {
  const v = document.createElement('div'); v.className = 'nivel-pop gp';
  v.innerHTML = `<div class="np-caja"><div class="gp-h"><b>¿Cómo ganar puntos?</b><button data-gp="x" aria-label="Cerrar">✕</button></div>
    ${tarjeta('mi', '🎯', 'Haz misiones semanales', 'Lee la Biblia, ve a la iglesia, trae a un amigo y más. Ganas de <em>3 a 20 puntos</em> por misión.', 'mis', 'Ir a misiones semanales')}
    ${tarjeta('mj', '🎮', 'Juega minijuegos', `Juega solo${EQUIPO_ON() ? ' o con un amigo' : ''}. Hay 5 cada día, y si juegas los 5 abres un ${NOMBRE.toLowerCase()} de hasta <em>+12</em>, según tu dificultad. Los últimos 3 días del mes todo vale el doble.`, 'mj', 'Ir a minijuegos')}
    ${RETOS_ON() ? tarjeta('rt', '⚔️', 'Reta a tus amigos', `Los dos ponen una entrada y el que gana se lleva <em>el doble</em>. Si pierdes, pierdes tu entrada.${retosAbiertos() ? '' : ` 🔒 Se abre en ${LIGA_RETOS.n}.`}`, 'mj', 'Retar en minijuegos') : ''}</div>`;
  v.addEventListener('click', (e) => {
    const a = e.target === v ? 'x' : e.target.closest('[data-gp]')?.dataset.gp; if (!a) return;
    v.remove();
    if (a === 'mis') { S.misiones = true; render(); document.querySelector('#misiones')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (a === 'mj') document.querySelector('#minijuegos')?.click();
  });
  document.body.append(v);
}
document.addEventListener('click', (e) => { if (e.target.closest('#comoganar')) comoGanar(); });
