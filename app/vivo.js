import { DIFS } from '../juegos/comun.js';
import { preguntasVivo } from '../juegos.js';
import { $, toast, av, esc } from './utiles.js';
import { S, D } from './estado.js';
import { fondoArena } from './arena.js';
import { NIVEL_VIVO, SEG_VIVO, nom1, MEDALLAS, medallasEn, ponerMisPuntos, noEntra, premioReto, botePts, ordenVivo } from './retos.js';
// ---------- Modo en vivo: la misma pregunta a todos al mismo tiempo ----------
// El que creó la sala "conduce": pasa de pregunta cuando todos contestan o se acaba el tiempo.
// Puntos: contestar bien = 1, y el más rápido en contestar bien gana 1 extra.
export let vivoLoc = { id: '', idx: -1, desde: 0, rev: -1, revDesde: 0, mia: null }, vivoTimer = 0;
export const puntosVivo = (r) => {
  const p = Object.fromEntries((r.listos || []).map((u) => [u, 0]));
  Object.values(r.resp || {}).forEach((pr) => { const ok = Object.entries(pr).filter(([, x]) => x.ok).sort((a, b) => a[1].t - b[1].t); ok.forEach(([u], k) => { p[u] = (p[u] || 0) + 1 + (k === 0 ? 1 : 0); }); });
  return p;
};
// Tiempo total de cada quien para desempatar: lo que tardó en cada pregunta; sin contestar cuenta el tiempo completo
const tiempoVivo = (r, u, n, seg) => Array.from({ length: n }, (_, k) => r.resp?.[k]?.[u]?.t ?? seg * 1000).reduce((a, t) => a + t, 0);
export function abrirVivo(id) {
  $('#vivo')?.remove();
  const s = document.createElement('div'); s.className = 'sheet full arcade vivo'; s.id = 'vivo'; s.dataset.id = id; fondoArena(s);
  s.innerHTML = '<div role="dialog" aria-modal="true"><div class="ar-top"><button class="mj-back" id="vvcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Arena</b> › En vivo</span></div><div class="vv-caja"></div></div>';
  vivoLoc = { id, idx: -1, desde: 0, rev: -1, revDesde: 0, mia: null };
  s.addEventListener('click', async (e) => {
    if (e.target.closest('#vvcerrar')) { clearInterval(vivoTimer); return s.remove(); }
    const r = (S.retos || []).find((x) => x.id === id); if (!r) return;
    if (e.target.closest('#vvcancelar')) return D.retoSet(id, { fase: 'rechazado' });
    if (e.target.closest('#vventrar')) { const no = noEntra(r); if (no) return toast(no); await ponerMisPuntos(r, { listos: [...new Set([...(r.listos || []), S.yo.uid])] }); return; }
    if (e.target.closest('#vvempezar')) { if ((r.listos || []).length < 2) return toast('Espera a que entre al menos un amigo.'); await D.retoSet(id, { fase: 'jugando', idx: 0, rev: -1, uids: r.uids }); return; }
    const o = e.target.closest('[data-vop]');
    if (o && !vivoLoc.mia && r.rev !== r.idx && Date.now() >= vivoLoc.desde + 3000) {
      const q = preguntasVivo(r.semilla, 7, NIVEL_VIVO[r.dif], S.trivia)[r.idx], ok = o.dataset.vop === q.ok;
      vivoLoc.mia = { ok, op: o.dataset.vop }; o.classList.add('elegida');
      await D.retoSet(id, { [`resp.${r.idx}.${S.yo.uid}`]: { ok, t: Date.now() - vivoLoc.desde - 3000 } });
    }
  });
  document.body.append(s);
  if (D.demo) simularSala(id);
  clearInterval(vivoTimer); vivoTimer = setInterval(() => { if (!$('#vivo')) return clearInterval(vivoTimer); pintarVivo(true); }, 200);
  pintarVivo();
}
export function pintarVivo(tic) {
  const s = $('#vivo'); if (!s) return;
  const r = (S.retos || []).find((x) => x.id === s.dataset.id); if (!r) return;
  if (r.fase === 'rechazado') { clearInterval(vivoTimer); s.remove(); return toast('La sala se canceló. Se devolvieron las entradas.'); }
  const caja = s.querySelector('.vv-caja'), me = S.yo.uid, conduce = r.creador === me || D.demo, seg = SEG_VIVO[r.dif] || 10;
  const jugadores = `<div class="vv-jugs">${(r.fase === 'sala' ? r.uids : r.listos).map((u) => { const pts = puntosVivo(r)[u] || 0, contesto = r.fase === 'jugando' && r.resp?.[r.idx]?.[u]; return `<div class="vv-jug${(r.listos || []).includes(u) ? ' dentro' : ''}${u === me ? ' yo' : ''}">${av(S.users.find((x) => x.uid === u) || { nombre: '?' })}<b>${nom1(u)}</b><i>${r.fase === 'sala' ? ((r.listos || []).includes(u) ? '✓ listo' : '…') : `${pts} pts`}${contesto ? ' ⚡' : ''}</i></div>`; }).join('')}</div>`;
  if (r.fase === 'sala') {
    if (tic && caja.dataset.k === `sala${(r.listos || []).join()}`) return;
    caja.dataset.k = `sala${(r.listos || []).join()}`;
    const dentro = (r.listos || []).includes(me);
    caja.innerHTML = `<h2 class="ar-tit">⚡ Sala en vivo</h2><p class="ar-sub">Trivia · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')} · 7 preguntas · ${seg} s por pregunta</p>${jugadores}
      <ul class="jreglas"><li>A todos les sale la misma pregunta al mismo tiempo.</li><li>Contestar bien = <b>1 punto</b>. El más rápido en contestar bien gana <b>1 extra</b>. Si empatan al final, gana quien haya contestado más rápido.</li><li>Solo puedes contestar una vez por pregunta.</li>${r.pts ? `<li>🎟️ Entrada: <b>${r.pts} puntos</b> · 🏆 Premio para el primer lugar: <b>${botePts(r)} puntos</b> (crece con cada quien que entra).</li>` : ''}<li>Quien gane también se lleva <b>${MEDALLAS.vivo[0]} medallas 🎖️</b>.</li></ul>
      ${!dentro ? `<button class="btn" id="vventrar">⚡ Entrar al reto${r.pts && !r.puesto?.[me] ? ` (${r.pts} puntos)` : ''}</button>` : r.creador === me ? `<button class="btn" id="vvempezar">▶ Empezar (${(r.listos || []).length} en la sala)</button><button class="btn sec" id="vvcancelar" style="margin-top:8px">Cancelar la sala</button>` : `<p class="vv-espera">Esperando a que ${nom1(r.creador)} empiece…</p>`}`;
    return;
  }
  const qs = preguntasVivo(r.semilla, 7, NIVEL_VIVO[r.dif], S.trivia);
  if (r.fase === 'fin') {
    if (caja.dataset.k === 'fin') return; caja.dataset.k = 'fin';
    const l = ordenVivo(r), m = medallasEn(r, me), px = premioReto(r, me);
    const lugar = (k) => l.findIndex(([, y]) => y.p === l[k][1].p && y.ms === l[k][1].ms); // empatados comparten lugar
    caja.innerHTML = `<h2 class="ar-tit">🏁 ¡Terminó!</h2><div class="vv-podio">${l.map(([u, x], k) => `<div class="vv-pos${u === me ? ' yo' : ''}"><span>${['🥇', '🥈', '🥉'][lugar(k)] || lugar(k) + 1}</span><b>${nom1(u)}</b><i>${x.p} pts${x.ms ? ` · ${(x.ms / 1000).toFixed(1)} s` : ''}</i></div>`).join('')}</div>
      ${px ? `<p class="rt-res">${px.que === 'gano' ? `🏆 ¡Ganaste! Tu premio: ${px.n} puntos` : px.que === 'perdio' ? 'Esta vez no se ganó. ¡Pide la revancha!' : `Empate: te devolvemos tu entrada (${px.n} puntos).`}</p>` : ''}
      <p class="rt-res">${m ? `🏆 ¡Ganaste ${m} medallas 🎖️!` : '¡Buen intento! La próxima es tuya.'}</p>
      <div class="jestudio"><p class="jest-t">📖 Para estudiar</p><ol>${qs.map((q, i) => `<li${r.resp?.[i]?.[me]?.ok ? ' class="ok"' : ''}><span>${esc(q.q)}</span><b class="cita">📖 ${esc(q.cita)}</b></li>`).join('')}</ol></div>
      <button class="btn" id="vvcerrar">Listo</button>`;
    clearInterval(vivoTimer); return;
  }
  // Jugando
  if (vivoLoc.idx !== r.idx) { vivoLoc.idx = r.idx; vivoLoc.desde = Date.now(); vivoLoc.mia = null; caja.dataset.k = ''; if (D.demo) simularRespuestas(r); }
  if (r.rev === r.idx && vivoLoc.rev !== r.idx) { vivoLoc.rev = r.idx; vivoLoc.revDesde = Date.now(); caja.dataset.k = ''; }
  const q = qs[r.idx], leyendo = Date.now() < vivoLoc.desde + 3000, revelado = r.rev === r.idx, quedan = Math.max(0, vivoLoc.desde + 3000 + seg * 1000 - Date.now());
  const k = `j${r.idx}|${leyendo}|${revelado}|${!!vivoLoc.mia}|${Object.keys(r.resp?.[r.idx] || {}).length}`;
  if (caja.dataset.k !== k) {
    caja.dataset.k = k;
    const resp = r.resp?.[r.idx] || {}, ganador = Object.entries(resp).filter(([, x]) => x.ok).sort((a, b) => a[1].t - b[1].t)[0]?.[0];
    caja.innerHTML = `<p class="vv-num">Pregunta ${r.idx + 1} de ${qs.length}</p>${jugadores}<div class="vv-barra"><i></i></div><h3 class="jq vv-q">${esc(q.q)}</h3>
      ${leyendo ? '<p class="vv-lee">¡Prepárate!…</p>' : revelado
        ? `<div class="vv-rev">${(r.listos || []).map((u) => `<div class="${resp[u]?.ok ? 'bien' : 'mal'}">${resp[u]?.ok ? '✓' : '✗'} ${nom1(u)}${u === ganador ? ' ⚡ +2 (el más rápido)' : resp[u]?.ok ? ' +1' : resp[u] ? '' : ' (no contestó)'}</div>`).join('')}</div><p class="vv-cita">📖 Lee: ${esc(q.cita)}</p>`
        : `<div class="vv-ops">${q.ops.map((op) => `<button data-vop="${esc(op)}" class="${vivoLoc.mia?.op === op ? 'elegida' : ''}"${vivoLoc.mia ? ' disabled' : ''}>${esc(op)}</button>`).join('')}</div>${vivoLoc.mia ? '<p class="vv-espera">Ya contestaste. Esperando a los demás…</p>' : ''}`}`;
  }
  const barra = caja.querySelector('.vv-barra i'); if (barra) barra.style.transform = `scaleX(${leyendo ? 1 : revelado ? 0 : quedan / (seg * 1000)})`;
  // Quien conduce pasa de pregunta
  if (conduce) {
    const resp = r.resp?.[r.idx] || {}, todos = (r.listos || []).every((u) => resp[u]);
    if (!revelado && !leyendo && (todos || quedan <= 0) && !vivoLoc.pidio) { vivoLoc.pidio = `rev${r.idx}`; D.retoSet(r.id, { rev: r.idx }).finally(() => { vivoLoc.pidio = null; }); }
    else if (revelado && Date.now() - vivoLoc.revDesde > 3000 && !vivoLoc.pidio) {
      vivoLoc.pidio = `sig${r.idx}`;
      const fin = r.idx + 1 >= qs.length, pts = puntosVivo(r);
      const patch = fin ? { fase: 'fin', res: Object.fromEntries((r.listos || []).map((u) => [u, { p: pts[u] || 0, ms: tiempoVivo(r, u, qs.length, seg), fecha: Date.now() }])) } : { idx: r.idx + 1 };
      D.retoSet(r.id, patch).finally(() => { vivoLoc.pidio = null; });
    }
  }
}
// Vista previa: los amigos entran solos a la sala y contestan solos
export function simularSala(id) {
  const r = (S.retos || []).find((x) => x.id === id); if (!r) return;
  r.uids.filter((u) => u !== S.yo.uid).forEach((u, k) => setTimeout(() => { const x = (S.retos || []).find((y) => y.id === id); if (x && x.fase === 'sala' && !(x.listos || []).includes(u)) { const p = { listos: [...x.listos, u] }; x.pts ? D.ponerReto(id, x.pts, p, u) : D.retoSet(id, p); } }, 1200 + k * 900));
}
export function simularRespuestas(r) {
  const qs = preguntasVivo(r.semilla, 7, NIVEL_VIVO[r.dif], S.trivia), q = qs[r.idx], seg = SEG_VIVO[r.dif] || 10, idx = r.idx;
  (r.listos || []).filter((u) => u !== S.yo.uid).forEach((u) => {
    const t = 1000 + Math.random() * (seg * 1000 - 1500);
    setTimeout(() => { const x = (S.retos || []).find((y) => y.id === r.id); if (!x || x.idx !== idx || x.rev === idx) return; D.retoSet(r.id, { [`resp.${idx}.${u}`]: { ok: Math.random() < 0.6, t } }); }, 3000 + t);
  });
  void q;
}
