import { S, render } from './estado.js';
import { abrirMinijuegos } from './minijuegos.js';
import { comoJugar } from './como-jugar.js';
import { irMisiones } from './temporadas.js';
import { comoGanar } from './ganar-puntos.js';
// ---------- Botón para ir a la sección, en las ventanas de novedades (Obed 2026-12-24) ----------
// Lleva el color de la tarjeta de esa sección. Uso: botonIr('mj') o botonIr('mis', 'Ver mis misiones'). Al tocarlo cierra la ventana y lleva ahí.
// Toda ventana de novedades debe tener además "Entendido" o una tachita.
const tab = (t, sel) => () => { S.tab = t; render(); const el = sel && document.querySelector(sel); if (el) el.scrollIntoView({ block: 'center' }); else scrollTo(0, 0); };
const com = (t) => () => { S.cmTab = t; tab('miembros')(); };
const mj = () => { if (!document.querySelector('#mj')) abrirMinijuegos(); };
const LUGAR = {
  mj: ['🎮', 'Ir a Minijuegos', mj], arena: ['⚔️', 'Ir a la Arena', () => { mj(); comoJugar(null, 'rt'); }], mis: ['🎯', 'Ir a mis misiones', irMisiones],
  ranking: ['🏆', 'Ver el ranking', tab('ranking')], perfil: ['🏅', 'Ver mi perfil', tab('perfil', '.pf-sec')], ganar: ['⭐', '¿Cómo ganar puntos?', comoGanar],
  pub: ['📸', 'Ir a Publicaciones', com('pub')], amigos: ['🤝', 'Ir a Amigos', com('amigos')], chats: ['💬', 'Ir a Chats', com('chats')],
};
export const botonIr = (k, txt = LUGAR[k][1]) => `<button type="button" class="ir-a ir-${k}" data-ira="${k}"><span aria-hidden="true">${LUGAR[k][0]}</span><b>${txt}</b><i aria-hidden="true">›</i></button>`;
document.addEventListener('click', (e) => {
  const k = e.target.closest('[data-ira]')?.dataset.ira; if (!k) return;
  document.querySelectorAll(k === 'mj' || k === 'arena' ? '.nivel-pop' : '.nivel-pop,.sheet').forEach((x) => x.remove());
  LUGAR[k][2]();
});
