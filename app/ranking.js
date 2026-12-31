import { TAREAS, liga, LIGAS } from './reglas.js';
import { esc, fecha, signo, av, img } from './utiles.js';
import { S, D, ordenados } from './estado.js';
import { ajeno } from './acceso.js';
import { parecidaA, nomInvitado } from './misiones.js';
import { segmento, vMes } from './temporadas.js';
import { botonInfo } from './info-ranking.js';
import { botonHistorial } from './salon.js';
import { podioGala, metal, cuadro } from './podio.js';
import { RETOS_ON, medallasDe } from './retos.js';
// ---------- Ranking e historial ----------
export function vRevisar() {
  if (!S.pendientes.length) return '<p class="empty">Todavía nadie ha completado misiones.</p>';
  const dudas = S.pendientes.filter((e) => e.estado !== 'rechazado' && (e.repetida || parecidaA(e, S.pendientes))).length;
  return (dudas ? `<p class="duda-res">⚠ Hay ${dudas} prueba${dudas > 1 ? 's' : ''} con duda: la foto se repite. Revísala${dudas > 1 ? 's' : ''} abajo.</p>` : '') + S.pendientes.map((e) => { const T = TAREAS.find((x) => x.id === e.tarea) || { n: e.tarea }, q = e.estado === 'rechazado', o = parecidaA(e, S.pendientes), dup = !q && (o || e.repetida), ni = e.tarea === 'amigo' && nomInvitado(e.nota), yaVino = !q && ni && S.pendientes.find((x) => x !== e && x.tarea === 'amigo' && x.estado !== 'rechazado' && x.fecha < e.fecha && nomInvitado(x.nota) === ni); return `<div class="card revisar${q ? ' quitada' : ''}${dup || yaVino ? ' duda' : ''}">
    ${yaVino ? `<span class="duda-tag">⚠ Invitado repetido · ${yaVino.uid === e.uid ? 'ya lo había traído antes' : `ya lo trajo ${esc(yaVino.nombre)}`} (${fecha(yaVino.fecha)}). Solo cuenta la primera vez.</span>` : ''}
    ${dup ? `<span class="duda-tag">⚠ Foto repetida · ${o ? `se parece a ${o.uid === e.uid ? 'otra que ya había mandado' : `la de ${esc(o.nombre)}`} (${esc((TAREAS.find((t) => t.id === o.tarea) || {}).n || '')}, ${fecha(o.fecha)})` : 'ya la había usado antes'}</span>` : ''}
    ${e.audios ? e.audios.map((a, k) => `${e.audios.length > 1 ? `<small>Parte ${k + 1}</small>` : ''}<audio controls src="${esc(a)}"></audio>`).join('') : e.partes ? `<button class="btn sec" data-oir="${esc(e.id)}">Escuchar ${e.partes > 1 ? `los ${e.partes} audios` : 'el audio'}</button>` : e.audio ? `<audio controls src="${esc(e.audio)}"></audio>` : e.foto ? `<img src="${esc(e.foto)}" alt="Prueba de ${esc(e.nombre)}">` : `<div class="sinfoto">${T.tipo === 'audio' ? 'Audio' : 'Foto'} de ejemplo</div>`}
    <b>${esc(e.nombre)}</b><span>${esc(T.n)} · <span class="${q ? 'neg' : 'pos'}">${T.cofre ? (q ? 'quitada' : 'cuenta para su cofre') : q ? 'quitados' : signo(e.puntos)}</span></span>${e.nota ? `<small>"${esc(e.nota)}"</small>` : ''}${e.quiz ? `<small>Quiz: ${e.quiz.bien} de ${e.quiz.total} correctas</small>` : ''}<small>${fecha(e.fecha)}</small>
    ${q ? '' : !ajeno(e.uid) ? '<small class="ro-otro">Es tuya: la revisa otro administrador</small>' : `<button class="btn sec" data-quitar="${esc(e.id)}" style="margin-top:8px">${T.cofre ? 'No cuenta, quitarla' : 'Quitar estos puntos'}</button>`}</div>`; }).join('');
}

export function hist(ms, conNombre) {
  if (!ms.length) return '<p class="empty">Todavía no hay movimientos.</p>';
  return `<ul class="hist">${ms.map((m) => `<li><span>${conNombre ? `<b>${esc(m.nombre)}</b> · ` : ''}${esc(m.tarea)}<small>${fecha(m.fecha)}</small></span><span style="display:flex;gap:8px;align-items:center"><span class="${m.puntos > 0 ? 'pos' : 'neg'}">${signo(m.puntos)}</span>${conNombre && ajeno(m.uid) ? `<button class="undo" data-undo="${esc(m.id)}">Deshacer</button>` : ''}</span></li>`).join('')}</ul>`;
}

export function vRanking() {
  const miL = liga(S.yo.puntos).i;
  if (S.filtro === 'guerreros' && RETOS_ON()) {
    const g = S.users.map((u) => ({ ...u, med: medallasDe(u.uid) })).filter((u) => u.med > 0).sort((a, b) => b.med - a.med);
    return `<div class="gala"><div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
    <div class="chips"><button data-f="todos">Todos</button>${D.admin ? '' : `<button data-f="liga">Mi liga: ${esc(LIGAS[miL].n)}</button>`}<button data-f="guerreros" class="on">🎖️ Guerreros</button></div>
    <p class="rt-nota" style="margin:0 0 10px">Medallas ganadas en los duelos de la Arena.</p>
    ${g.map((u, k) => `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}${metal(k + 1, u)}" data-ver="${esc(u.uid)}"><span class="num">${k + 1}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(liga(u.puntos).nombre)}</small></span><span class="p">🎖️ ${u.med}</span></button>`).join('') || '<p class="empty">Nadie tiene medallas todavía. ¡Reta a un amigo!</p>'}</div>`;
  }
  let lista = ordenados().map((u, k) => ({ ...u, k: k + 1 }));
  if (S.filtro === 'liga') lista = lista.filter((u) => liga(u.puntos).i === miL);
  const mes = S.rkMes, top = mes ? [] : lista.slice(0, 3);
  return `<div class="gala"><div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
  ${segmento()}${botonInfo()}<div class="chips"><button data-f="todos" class="${S.filtro === 'todos' ? 'on' : ''}">Todos</button>${D.admin ? '' : `<button data-f="liga" class="${S.filtro === 'liga' ? 'on' : ''}">Mi liga: ${esc(LIGAS[miL].n)}</button>`}${RETOS_ON() ? '<button data-f="guerreros">🎖️ Guerreros</button>' : ''}</div>
  ${mes ? vMes((u) => S.filtro !== 'liga' || liga(u.puntos).i === miL) : `${lista.length >= 3 ? podioGala(top, (u) => `${u.puntos} pts`) : ''}${botonHistorial()}
  ${lista.map((u) => fila(u)).join('') || '<p class="empty">Nadie en esta liga todavía.</p>'}`}</div>`;
}

export function fila(u) {
  const L = liga(u.puntos);
  return `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}${metal(u.k, u)}" data-ver="${esc(u.uid)}"><span class="num">${u.k}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(L.nombre)}</small></span>${cuadro(L)}<span class="p">${u.puntos || 0}</span></button>`;
}
