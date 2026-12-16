import { liga, LIGAS, TAREAS } from './reglas.js';
import { $, esc, av, img, signo } from './utiles.js';
import { pintarMJ, vJuegos } from './minijuegos.js';
import { vEnvios } from './misiones.js';
import { vRanking, hist } from './ranking.js';
import { vJovenes } from './comunidad.js';
import { vPerfil, leyendaVisible } from './perfil.js';
import { vLider } from './lider.js';
import { instalada } from './instalar.js';
import { pintarVivo } from './vivo.js';
import { vBienvenida } from './bienvenida.js';
import { vLogin, bindLogin } from './login.js';
import { avisoBeta } from '../app.js';
// ---------- Estado y vistas ----------
export const S = { yo: null, users: [], movs: [], envios: [], pendientes: [], juegos: {}, preguntas: {}, trivia: [], versos: [], personajes: [], reportes: [], tab: 'liga', filtro: 'todos', sel: new Set(), tarea: null, extra: '' };
export let D;
export const ponerD = (x) => { D = x; }; // el arranque lo llena (vista previa o Firebase)

export const ICON = {
  liga: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  ranking: '<path d="M8 21V10M16 21V4M12 21v-7M4 21h16"/>',
  miembros: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.3 0 4 1.6 4.5 4.5"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/>',
  lider: '<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="10"/>',
};
export const NOMBRES = { liga: 'Mi liga', ranking: 'Ranking', miembros: 'Comunidad', perfil: 'Perfil', lider: 'Líder' };

export const ordenados = () => [...S.users].sort((a, b) => (b.puntos || 0) - (a.puntos || 0));
export const puesto = (uid) => ordenados().findIndex((u) => u.uid === uid) + 1;

export function render() {
  setTimeout(pintarMJ); setTimeout(pintarVivo);
  const app = $('#app');
  if (!S.yo) { render.ultimo = ''; app.innerHTML = (D.demo ? '<div class="demo">Vista previa: escribe cualquier correo y contraseña</div>' : '') + vLogin(); return bindLogin(); }
  avisoBeta();
  if (!S.yo.usuario) { const h = vBienvenida(); if (h === render.ultimo && app.querySelector('#fbienv')) return; render.ultimo = h; app.innerHTML = h; return; }
  const tabs = ['liga', 'ranking', 'miembros', 'perfil', ...(D.lider ? ['lider'] : [])];
  if (!tabs.includes(S.tab)) S.tab = 'liga';
  const demo = D.demo ? `<div class="demo">Vista previa con datos de ejemplo <button id="rol">${D.lider ? 'Ver como miembro' : 'Ver como líder'}</button><button id="probreg">Probar registro nuevo</button></div>` : '';
  const V = { liga: vLiga, ranking: vRanking, miembros: vJovenes, perfil: vPerfil, lider: vLider }[S.tab];
  const html = `${demo}<main>${V()}</main><nav>${tabs.map((t) => `<button data-tab="${t}" class="${t === S.tab ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICON[t]}</svg>${NOMBRES[t]}</button>`).join('')}</nav>`;
  // Si nada cambió, no se vuelve a dibujar (evita parpadeos)
  if (html === render.ultimo && app.querySelector('main')) return;
  render.ultimo = html; app.innerHTML = html;
}

export function vLiga() {
  const u = S.yo, L = liga(u.puntos), pos = puesto(u.uid);
  const mios = S.movs.filter((m) => m.uid === u.uid).slice(0, 10);
  return `
  <div class="top"><div><h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1><small>Liga IBF <span class="beta">BETA</span></small></div>${av(u)}</div>
  ${instalada() ? '' : '<button class="instalar-mini" id="instalar">Instalar la app en tu celular</button>'}
  <section class="hero${L.img === 'leyenda' ? ' ley' : ''}">${L.img === 'leyenda' ? '<div class="rayos"></div>' : ''}<div class="glow" style="background:${L.c}"></div>${img(L)}<h2 style="color:${L.c}">${esc(L.nombre)}</h2><div class="pts"><b>${u.puntos || 0}</b> puntos</div></section>
  <div class="card">${L.sig ? `<div class="bar"><i style="width:${L.pct}%;background:${L.c}"></i></div><div class="prog"><span>${esc(L.nombre)}</span><span>Faltan <b>${L.falta}</b> ${L.sig === 'Leyenda' && !leyendaVisible() ? 'para seguir subiendo' : 'para ' + esc(L.sig)}</span></div>` : '<b>¡Llegaste a la liga más alta!</b>'}</div>
  <div class="stats"><div><b>#${pos}</b><span>en el ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div><div><b>${S.movs.filter((m) => m.uid === u.uid && m.puntos > 0).length}</b><span>actividades</span></div></div>
  <h3 class="sec-t">Camino de ligas</h3>
  <div class="ladder" id="ladder">${[L.i - 1, L.i, L.i + 1].map((i) => { const x = LIGAS[i]; if (!x) return '<div></div>'; if (i === 7 && i !== L.i && !leyendaVisible()) return '<div></div>'; return i === L.i ? `<div class="on" style="--lc:${x.c}"><span class="tag">Estás aquí</span>${img(x)}<b>${esc(L.nombre)}</b>${x.min} pts</div>` : `<div><small>${i < L.i ? 'Anterior' : 'Siguiente'}</small>${img(x)}${esc(x.n)}<br>${x.min} pts</div>`; }).join('')}</div>
  <button class="btn sec" id="rangos" style="margin-top:10px">Ver todos los rangos</button>

  <details class="misiones" id="misiones"${S.misiones ? ' open' : ''}><summary><span>Misiones semanales</span><small>${TAREAS.filter((t) => !t.soloLider).length} misiones</small></summary>
  <div class="tareas">${TAREAS.filter((t) => !t.soloLider).map((t) => `<div class="tarea mision"><span><b>${esc(t.n)}</b><small>${esc(t.prueba)}</small></span><span class="pos">${signo(t.p)}</span><button class="completar" data-completar="${t.id}">Completar</button></div>`).join('')}
  <p class="aviso">Los puntos se suman al momento. Tu líder revisa las fotos y puede quitarlos si la prueba no cuenta. Faltar sin avisar: −5.</p></div></details>
  ${vJuegos()}
  <h3 class="sec-t">Misiones completadas</h3>${vEnvios(S.envios.slice(0, 10))}
  <h3 class="sec-t">Mis últimos puntos</h3>${hist(mios)}`;
}
