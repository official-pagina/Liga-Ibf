import { liga, LIGAS, TAREAS, PRUEBA } from './reglas.js';
import { $, esc, av, img, signo } from './utiles.js';
import { pintarMJ, vJuegos } from './minijuegos.js';
import { vMisiones } from './misiones.js';
import { vRanking, hist } from './ranking.js';
import { vJovenes } from './comunidad.js';
import { vPerfil, leyendaVisible } from './perfil.js';
import { vLider } from './lider.js';
import { instalada } from './instalar.js';
import { pintarVivo } from './vivo.js';
import { vBienvenida } from './bienvenida.js';
import { vLogin, bindLogin } from './login.js';
import { puertaTerminos, cerroSesion } from './terminos.js';
import { avisoBeta } from '../app.js';
import { puertaAcceso, vSuspendida, ROLES_ON, avisoNueva } from './acceso.js';
import './ficha.js';
import { botonSalvos } from './salvos.js';
import './ganar-puntos.js';
import { revisarTemporada } from './temporadas.js';
import { revisarBeta } from './beta.js';
import { campana, revisarNotis } from './notificaciones.js';
import { vPub } from './publicaciones.js';
import { sinLeer, globito } from './chat.js';
import { vBolita, vBarra } from './cofre-mes.js';
import { cofresOn } from './cofre-cartas.js';
import { barraModo, pintarModo } from './modo-lider.js';
// ---------- Estado y vistas ----------
export const S = { yo: null, records: {}, users: [], movs: [], envios: [], pendientes: [], juegos: {}, preguntas: {}, trivia: [], versos: [], personajes: [], reportes: [], tab: 'liga', filtro: 'todos', rkMes: true, sel: new Set(), tarea: null, extra: '' };
export let D;
export const ponerD = (x) => { D = x; }; // el arranque lo llena (vista previa o Firebase)

export const ICON = {
  liga: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  ranking: '<path d="M8 21V10M16 21V4M12 21v-7M4 21h16"/>',
  miembros: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.3 0 4 1.6 4.5 4.5"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/>',
  lider: '<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="10"/>',
};
export const NOMBRES = { liga: 'Mi liga', ranking: 'Ranking', miembros: 'Comunidad', perfil: 'Perfil', lider: 'Admin' };

export const ordenados = () => [...S.users].sort((a, b) => (b.puntos || 0) - (a.puntos || 0));
export const puesto = (uid) => ordenados().findIndex((u) => u.uid === uid) + 1;

export function render() {
  setTimeout(pintarMJ); setTimeout(pintarVivo); setTimeout(pintarModo); revisarNotis(); setTimeout(revisarTemporada); setTimeout(revisarBeta);
  const app = $('#app');
  if (!S.yo) { cerroSesion(); render.ultimo = ''; app.innerHTML = (D.demo ? '<div class="demo">Vista previa: escribe cualquier correo y contraseña</div>' : '') + vLogin(); return bindLogin(); }
  const tm = puertaTerminos(); if (tm) { if (tm !== render.ultimo || !app.querySelector('.tm-pag')) { render.ultimo = tm; app.innerHTML = tm; } return; }
  avisoBeta();
  if (!S.yo.usuario) { const h = vBienvenida(); if (h === render.ultimo && app.querySelector('#fbienv')) return; render.ultimo = h; app.innerHTML = h; return; }
  const pa = S.verSus ? '<div class="demo">Vista previa: así lo ve una cuenta suspendida <button id="probsus">Volver</button></div>' + vSuspendida() : puertaAcceso();
  if (pa) { if (pa !== render.ultimo || !app.querySelector('.ac-pag')) { render.ultimo = pa; app.innerHTML = pa; } return; }
  const tabs = [...(D.admin ? [] : ['liga']), 'ranking', 'miembros', 'perfil', ...(D.lider || D.candidato ? ['lider'] : [])];
  if (!tabs.includes(S.tab)) S.tab = D.admin ? 'lider' : 'liga';
  const demo = D.demo ? `<div class="demo"><span class="dm-liga"><button id="probliga">⬆️ Subir de liga</button><button id="probbaja">⬇️ Bajar de liga</button></span>Vista previa con datos de ejemplo <button id="rol">${D.lider && !(ROLES_ON && D.admin) ? 'Ver como miembro' : ROLES_ON && !D.admin ? 'Ver como administrador principal' : 'Ver como administrador'}</button><button id="probreg">Probar registro nuevo</button><button id="probligas">${D.todasLigas ? 'Volver a mi liga' : 'Abrir todas las ligas'}</button><button id="probvent">Ver ventanas de novedades</button><button id="probtemp">Probar temporadas</button><button id="probdobles">Probar Días dobles</button>${cofresOn() ? '<button id="probcofre">Cofre del mes: cambiar estado</button><button id="probcofrel">Cofre del mes: otra liga</button>' : ''}${PRUEBA ? '' : '<button id="probbeta">Probar insignias beta</button>'}<button id="probavisos">Probar avisos chiquitos</button><button id="probtm">Ver términos otra vez</button></div>` : '';
  const V = { liga: vLiga, ranking: vRanking, miembros: vJovenes, perfil: vPerfil, lider: vLider }[S.tab];
  const html = `${demo}${barraModo()}<main>${V()}</main><nav>${tabs.map((t) => `<button data-tab="${t}" class="${t === S.tab ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICON[t]}</svg>${NOMBRES[t]}${t === 'miembros' && S.yo.acc !== 'nueva' ? globito(sinLeer()) : ''}</button>`).join('')}</nav>`;
  // Si nada cambió, no se vuelve a dibujar (evita parpadeos)
  if (html === render.ultimo && app.querySelector('main')) return;
  // Las filas que se deslizan de lado se quedan donde iban al volver a dibujar
  const filas = [...app.querySelectorAll('[data-fila]')].map((x) => [x.dataset.fila, x.scrollLeft]);
  render.ultimo = html; app.innerHTML = html;
  filas.forEach(([k, x]) => { const f = x && app.querySelector(`[data-fila="${k}"]`); if (f) f.scrollLeft = x; });
}

export function vLiga() {
  const u = S.yo, L = liga(u.puntos), pos = puesto(u.uid);
  const mios = S.movs.filter((m) => m.uid === u.uid).slice(0, 10);
  return `
  <div class="top"><div><h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1><small>LIBF <span class="beta">BETA</span></small></div><div class="nt-der">${campana()}<button data-tab="perfil" aria-label="Ir a mi perfil" style="padding:0;border-radius:50%">${av(u)}</button></div></div>
  ${avisoNueva()}${instalada() ? '' : '<button class="instalar-mini" id="instalar">Instalar la app en tu celular</button>'}
  <section class="ml ml-c lg-${L.img}"><div class="ml-in"><i class="ml-luz"></i>${img(L)}<h2>${esc(L.nombre)}</h2><div class="pts"><b>${u.puntos || 0}</b> puntos</div>
    <div class="ml-av">${L.sig ? `<div class="bar"><i style="width:${L.pct}%"></i></div><div class="prog"><span>${esc(L.nombre)}</span><span>Faltan <b>${L.falta}</b> ${L.sig === 'Leyenda' && !leyendaVisible() ? 'para seguir subiendo' : 'para ' + esc(L.sig)}</span></div>` : '<b class="ml-fin">🏆 ¡Llegaste a la liga más alta!</b>'}</div></div>${vBolita()}</section>
  ${botonSalvos()}<div class="stats ml-st lg-${L.img}"><div><b>#${pos}</b><span>en el ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div><div><b>${S.movs.filter((m) => m.uid === u.uid && m.puntos > 0).length}</b><span>actividades</span></div></div>
  <h3 class="sec-t">Camino de ligas</h3>
  <div class="ladder ml-la" id="ladder">${[L.i - 1, L.i, L.i + 1].map((i) => { const x = LIGAS[i]; if (!x) return '<div></div>'; if (i === 7 && i !== L.i && !leyendaVisible()) return '<div></div>'; return i === L.i ? `<div class="on lg-${x.img}" style="--lc:${x.c}"><span class="tag">Estás aquí</span>${img(x)}<b>${esc(L.nombre)}</b>${x.min} pts</div>` : `<div class="lg-${x.img}"><small>${i < L.i ? 'Anterior' : 'Siguiente'}</small>${img(x)}${esc(x.n)}<br>${x.min} pts</div>`; }).join('')}</div>
  <button class="btn sec" id="rangos" style="margin-top:10px">Ver todos los rangos</button>

  ${vMisiones()}
  ${vJuegos()}
  ${vBarra()}
  ${(S.pubs || []).length ? `<div class="pr-h"><h3>Publicaciones más recientes</h3></div><div class="pr-l">${S.pubs.slice(0, 3).map((p) => vPub(p, { sinMenu: true })).join('')}</div><button class="btn sec" data-vermas="pub">Ver más</button>` : ''}
  <section class="up"><div class="up-h"><span>⭐</span><b>Mis últimos puntos</b></div>${hist(mios)}<button class="up-b" id="comoganar">💡 ¿Cómo ganar puntos?</button></section>`;
}
