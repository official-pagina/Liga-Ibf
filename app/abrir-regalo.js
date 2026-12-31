import { mas } from './dias-dobles.js';
import { espacio } from './espacio.js';
import { sonar } from './sonidos.js';
// ---------- Abrir el regalo del día: alumbra por dentro y los premios salen uno por uno (Obed 2026-12-24) ----------
const CARTA = {
  puntos: (x) => ({ ico: '🏆', num: mas(x.n), nom: 'puntos', mayor: x.mayor }),
  estrella: (x) => ({ ico: '🌟', num: '+1', nom: 'estrella', nota: x.nota }),
  dia: () => ({ ico: '<img src="cofre/dia-extra.webp" alt="">', num: '+1', nom: 'Día extra' }),
};
const carta = (x, i = 0) => { const c = CARTA[x.t](x), lomo = x.mayor || x.t !== 'puntos' ? '?' : 'LIBF'; return `<div class="ab-c ab-${x.t}" style="--i:${i}">${c.mayor ? '<em>¡PREMIO MAYOR!</em>' : ''}<u class="ab-lomo" aria-hidden="true">${lomo}</u><u class="ab-lomo ab-fr" aria-hidden="true">${lomo}</u><span class="ab-i">${c.ico}</span><b>${c.num}</b><small>${c.nom}</small></div>${c.nota ? `<p class="ab-nota">${c.nota}</p>` : ''}`; };
// Brillitos redondos que suben con la carta y saltan cuando cae al centro
const BRILLOS = Array.from({ length: 14 }, (_, i) => `<i class="${i < 6 ? 'sube' : ''}" style="--a:${Math.round(Math.cos(i * 0.785) * 135)}px;--b:${Math.round(Math.sin(i * 0.785) * 120)}px;--x:${(i * 31) % 90 - 45}px;--e:${(i % 6) * 0.05}s;--t:${5 + (i % 3) * 2}px"></i>`).join('');
// Los puntos salen en partes, máximo 3, con la más grande al final (Obed 2026-12-24): 12 = 2 + 3 + 7
export function enPartes(n, azar = Math.random) {
  if (n < 2) return [n];
  if (n < 5) { const a = 1 + Math.floor(azar() * Math.floor(n / 2)); return [a, n - a]; }
  const a = 1 + Math.floor(azar() * Math.max(1, Math.floor(n / 4))), b = a + Math.floor(azar() * (Math.floor((n - a) / 2) - a + 1));
  return [a, b, n - a - b];
}
// Cerrado está al centro; al tocarlo baja hacia atrás mientras se abre (Obed 2026-12-25). El regalo avienta la tapa; el cofre pasa de cerrado a abierto
// puntos: total normal (sin doble). sorpresa: null | { t: 'estrella', nota } | { t: 'dia' }. botones: [{ txt, cls, nota, clic }]
export function abrirRegalo({ dif, forma = 'regalo', puntos, mayor, sorpresa, nota = '', botones = [] }) {
  const partes = enPartes(puntos); let suma = 0;
  const premios = [...partes.map((n, i) => { suma += n; return { t: 'puntos', n, suma, mayor: mayor && i === partes.length - 1 }; }), ...(sorpresa ? [sorpresa] : [])];
  const s = document.createElement('div'); s.className = `cofre-anim ab d-${dif} f-${forma}`;
  s.innerHTML = `<div class="ab-luz"></div><div class="ab-luz ab-l2"></div><div class="ab-sale"></div>
    <div class="ab-r"><img class="ab-caja" src="cofre/${forma}-${dif}-${forma === 'cofre' ? 'abierto' : 'caja'}.webp" alt=""><div class="ab-foco"></div>${Array.from({ length: 12 }, (_, i) => `<i style="--x:${(i * 37) % 130 - 65}px;--d:${(i * 0.29) % 2}s;--t:${3 + (i % 4)}px"></i>`).join('')}<img class="ab-tapa" src="cofre/${forma}-${dif}${forma === 'cofre' ? '' : '-tapa'}.webp" alt=""><span class="ab-q">${premios.length}</span></div>
    <div class="ab-fl"></div><p class="ab-p">Toca para abrir</p>`;
  document.body.append(s);
  const sale = s.querySelector('.ab-sale'), q = s.querySelector('.ab-q'), p = s.querySelector('.ab-p'), caja = s.querySelector('.ab-r');
  let k = -1, listo = true, esp = null, calla = () => {};
  const siguiente = () => {
    if (!listo) return; // que alcance a salir antes del siguiente toque
    if (++k === premios.length) return final();
    // Premio grande: antes de salir, el regalo tiembla y su luz cambia de color. El más grande siempre va al final (Obed)
    const x = premios[k], luz = x.t === 'puntos' ? (x.mayor ? 'mayor' : '') : x.t, avisa = luz ? 950 : k ? 320 : 0, ult = k === premios.length - 1, extra = ult ? 600 : 0, vuelo = (luz ? 3450 : 1450) + extra; // el último premio da más vueltas antes de caer (Obed 2026-12-25)
    // El numerito va del color de la dificultad; solo el último (1) alumbra de colores, y solo si trae premio chido (Obed)
    s.classList.add('avisa'); sale.classList.add('va');
    listo = false; const abre = k ? 0 : 900, tarda = abre + avisa; s.classList.add('abierto'); p.textContent = '';
    // Cada premio gira más agudo que el anterior y el último lleva el giro de la estrella, que empieza un poquito antes (Obed 2026-12-25)
    calla(); if (!k) calla = sonar('regalo-abre');
    setTimeout(() => { if (s.isConnected) calla = sonar(ult ? `regalo-ultimo${luz ? (luz === 'mayor' ? '-mayor' : '-especial') : ''}` : luz ? 'regalo-mayor' : `regalo-${Math.min(k + 1, 3)}`); }, tarda - (ult ? 230 : 0));
    if (luz) setTimeout(() => { s.dataset.luz = luz; sale.innerHTML = ''; caja.classList.remove('salta'); s.classList.add('viene'); s.dataset.paso = 'viene'; esp?.quita(); esp = espacio(s, s.querySelector('.ab-sale'), luz); esp.va(0.5, 0.3); }, abre);
    setTimeout(() => {
      const faltan = premios.length - k - 1; s.classList.remove('viene', 'avisa'); s.classList.toggle('ult', ult); sale.classList.remove('va');
      sale.innerHTML = `${x.t !== 'puntos' ? '<div class="ab-tit">¡Premio especial!</div>' : ''}${partes.length > 1 && x.t === 'puntos' ? `<div class="ab-suma">Llevas <b>${mas(x.suma)}</b></div>` : ''}${carta(x)}<div class="ab-es">${BRILLOS}</div>`;
      caja.classList.remove('salta'); void s.offsetWidth; caja.classList.add('salta');
      q.textContent = faltan; q.hidden = !faltan; q.classList.toggle('chido', faltan === 1 && !!(sorpresa || mayor));
    }, tarda);
    // Premio chido: la carta llega tapada con un ?, se ilumina hasta quedar blanca, destella y ahí se ve qué es (idea del video que mandó Obed)
    if (luz) {
      setTimeout(() => { s.dataset.paso = 'tapa'; esp.va(1.1, 0.55); }, tarda);
      setTimeout(() => esp.va(2.6, 1), tarda + 1400 + extra);
      setTimeout(() => { s.dataset.paso = 'ya'; esp.confeti(); esp.va(0.22, 0.5); }, tarda + 2750 + extra);
    }
    setTimeout(() => { listo = true; p.textContent = k < premios.length - 1 ? 'Toca para sacar otro' : 'Toca para seguir'; }, tarda + vuelo);
  };
  const final = () => {
    calla(); calla = sonar('regalo-resumen');
    const todo = [{ t: 'puntos', n: puntos, mayor }, ...(sorpresa ? [{ t: sorpresa.t }] : [])]; q.hidden = true; s.classList.add('fin'); esp?.va(0.12, 0);
    sale.innerHTML = `<h3>${todo.length > 1 ? '¡Todo esto ganaste!' : '¡Ganaste!'}</h3><div class="ab-t n${todo.length}">${todo.map(carta).join('')}</div>${nota ? `<small class="ab-n">${nota}</small>` : ''}`;
    p.outerHTML = `<div class="ab-b">${botones.map((b, i) => `<button data-ab="${i}" class="ab-bt ${b.cls || ''}">${b.txt}</button>${b.nota ? `<small>${b.nota}</small>` : ''}`).join('')}<button data-ab="x" class="ab-bt ab-ok">${sorpresa?.t === 'dia' ? 'Guardar y seguir' : 'Listo'}</button></div>`;
  };
  const abierto = Date.now();
  s.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ab]'); if (b) { calla(); s.remove(); return botones[b.dataset.ab]?.clic(); }
    if (k < premios.length && Date.now() - abierto > 300) siguiente();
  });
  return s;
}
