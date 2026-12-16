import { TAREAS, liga, LIGAS } from './reglas.js';
import { esc, fecha, signo, av, img } from './utiles.js';
import { S, ordenados } from './estado.js';
import { parecidaA } from './misiones.js';
import { RETOS_ON, medallasDe } from './retos.js';
// ---------- Ranking e historial ----------
export function vRevisar() {
  if (!S.pendientes.length) return '<p class="empty">Todavía nadie ha completado misiones.</p>';
  const dudas = S.pendientes.filter((e) => e.estado !== 'rechazado' && (e.repetida || parecidaA(e, S.pendientes))).length;
  return (dudas ? `<p class="duda-res">⚠ Hay ${dudas} prueba${dudas > 1 ? 's' : ''} con duda: la foto se repite. Revísala${dudas > 1 ? 's' : ''} abajo.</p>` : '') + S.pendientes.map((e) => { const T = TAREAS.find((x) => x.id === e.tarea) || { n: e.tarea }, q = e.estado === 'rechazado', o = parecidaA(e, S.pendientes), dup = !q && (o || e.repetida); return `<div class="card revisar${q ? ' quitada' : ''}${dup ? ' duda' : ''}">
    ${dup ? `<span class="duda-tag">⚠ Foto repetida · ${o ? `se parece a ${o.uid === e.uid ? 'otra que ya había mandado' : `la de ${esc(o.nombre)}`} (${esc((TAREAS.find((t) => t.id === o.tarea) || {}).n || '')}, ${fecha(o.fecha)})` : 'ya la había usado antes'}</span>` : ''}
    ${e.audios ? e.audios.map((a, k) => `${e.audios.length > 1 ? `<small>Parte ${k + 1}</small>` : ''}<audio controls src="${esc(a)}"></audio>`).join('') : e.partes ? `<button class="btn sec" data-oir="${esc(e.id)}">Escuchar ${e.partes > 1 ? `los ${e.partes} audios` : 'el audio'}</button>` : e.audio ? `<audio controls src="${esc(e.audio)}"></audio>` : e.foto ? `<img src="${esc(e.foto)}" alt="Prueba de ${esc(e.nombre)}">` : `<div class="sinfoto">${T.tipo === 'audio' ? 'Audio' : 'Foto'} de ejemplo</div>`}
    <b>${esc(e.nombre)}</b><span>${esc(T.n)} · <span class="${q ? 'neg' : 'pos'}">${q ? 'quitados' : signo(e.puntos)}</span></span>${e.nota ? `<small>"${esc(e.nota)}"</small>` : ''}${e.quiz ? `<small>Quiz: ${e.quiz.bien} de ${e.quiz.total} correctas</small>` : ''}<small>${fecha(e.fecha)}</small>
    ${q ? '' : `<button class="btn sec" data-quitar="${esc(e.id)}" style="margin-top:8px">Quitar estos puntos</button>`}</div>`; }).join('');
}

export function hist(ms, conNombre) {
  if (!ms.length) return '<p class="empty">Todavía no hay movimientos.</p>';
  return `<ul class="hist">${ms.map((m) => `<li><span>${conNombre ? `<b>${esc(m.nombre)}</b> · ` : ''}${esc(m.tarea)}<small>${fecha(m.fecha)}</small></span><span style="display:flex;gap:8px;align-items:center"><span class="${m.puntos > 0 ? 'pos' : 'neg'}">${signo(m.puntos)}</span>${conNombre ? `<button class="undo" data-undo="${esc(m.id)}">Deshacer</button>` : ''}</span></li>`).join('')}</ul>`;
}

export function vRanking() {
  const miL = liga(S.yo.puntos).i;
  if (S.filtro === 'guerreros' && RETOS_ON()) {
    const g = S.users.map((u) => ({ ...u, med: medallasDe(u.uid) })).filter((u) => u.med > 0).sort((a, b) => b.med - a.med);
    return `<div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
    <div class="chips"><button data-f="todos">Todos</button><button data-f="liga">Mi liga: ${esc(LIGAS[miL].n)}</button><button data-f="guerreros" class="on">🎖️ Guerreros</button></div>
    <p class="rt-nota" style="margin:0 0 10px">Medallas ganadas en duelos, guerras y partidas en vivo.</p>
    ${g.map((u, k) => `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}" data-ver="${esc(u.uid)}"><span class="num">${k + 1}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(liga(u.puntos).nombre)}</small></span><span class="p">🎖️ ${u.med}</span></button>`).join('') || '<p class="empty">Nadie tiene medallas todavía. ¡Reta a un amigo!</p>'}`;
  }
  let lista = ordenados().map((u, k) => ({ ...u, k: k + 1 }));
  if (S.filtro === 'liga') lista = lista.filter((u) => liga(u.puntos).i === miL);
  const top = lista.slice(0, 3);
  const pod = [top[1], top[0], top[2]].map((u, j) => u ? `<div class="p${[2, 1, 3][j]}">${av(u)}<div class="n">${esc(u.nombre.split(' ')[0])}</div><small>${u.puntos} pts</small><div class="base">${[2, 1, 3][j]}</div></div>` : '<div></div>').join('');
  return `<div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
  <div class="chips"><button data-f="todos" class="${S.filtro === 'todos' ? 'on' : ''}">Todos</button><button data-f="liga" class="${S.filtro === 'liga' ? 'on' : ''}">Mi liga: ${esc(LIGAS[miL].n)}</button>${RETOS_ON() ? '<button data-f="guerreros">🎖️ Guerreros</button>' : ''}</div>
  ${lista.length >= 3 ? `<div class="podio">${pod}</div>` : ''}
  ${lista.map((u) => fila(u)).join('') || '<p class="empty">Nadie en esta liga todavía.</p>'}`;
}

export function fila(u) {
  const L = liga(u.puntos);
  return `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}" data-ver="${esc(u.uid)}"><span class="num">${u.k}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(L.nombre)}</small></span>${img(L, 'e')}<span class="p">${u.puntos || 0}</span></button>`;
}
