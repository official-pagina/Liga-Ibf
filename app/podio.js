import { liga } from './reglas.js';
import { esc, av, img } from './utiles.js';
// ---------- Podio de gala: los tres primeros sobre su pedestal, con el escudo y el fondo de su liga detrás ----------
export const podioGala = (top, pts) => `<div class="pg">${[1, 0, 2].map((k) => { const u = top[k], L = liga(u.puntos);
  return `<button class="pg-${k + 1} lg-${L.img}" data-ver="${esc(u.uid)}" aria-label="${k + 1}.º lugar: ${esc(u.nombre)}, ${esc(L.nombre)}"><span class="pg-e">${img(L)}${av(u)}</span><b>${esc(u.nombre.split(' ')[0])}</b><small>${pts(u)}</small></button>`; }).join('')}</div>`;
// Tarjeta de la lista: oro, plata y bronce combinados con su liga para los tres primeros; los demás, el color de su liga
export const metal = (k, u) => { const L = liga(u.puntos); return ` lg-${L.img}${k <= 3 ? ` m${k}" style="` : `" style="--c:${L.c}`}`; };
// Escudo encuadrado con el fondo de su liga
export const cuadro = (L) => `<span class="esq">${img(L, 'e')}</span>`;
