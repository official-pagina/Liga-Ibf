import { TACHE } from './deslizar.js';
import { tope, DIFS } from '../juegos/comun.js';
import { JUEGOS } from '../juegos.js';
import { esc, av } from './utiles.js';
import { D, S } from './estado.js';
import { RETOS_ON, RETO_TXT, misRetos, estadoReto, premioReto, accionReto, primerosVivo, ordenVivo, nuevoReto, nom1, faltaH, botePts, faltanEntrar } from './retos.js';
import { comoJugar } from './como-jugar.js';
import { relacion } from './comunidad.js';
import { abrirNotis } from './notificaciones.js';
// ---------- Resultados de los retos (Obed 2026-12-22) ----------
// 1) Pantalla final "Tú vs Ana" al terminar tu partida (se actualiza sola si el rival juega en ese momento).
// 2) Aviso arriba con color: verde ganaste, rojo perdiste, gris empate (Obed 2026-12-22). La ventana con los puntos solo sale al tocarlo. Nunca a media partida.
// 3) Lista de Retos en tres partes: Te toca, Esperando y Terminados.
// r.visto.{uid} = ya vio el resultado (si no, dice "Nuevo" en la lista).
const DOS_DIAS = 2 * 864e5;
const usr = (u) => S.users.find((x) => x.uid === u) || { nombre: '?' };
const seg = (ms) => `${((ms || 0) / 1000).toFixed(1)} s`;
const nomJ = (r) => esc(JUEGOS.find((x) => x.id === r.juego)?.n || 'Trivia');
const rival = (r) => (r.creador === S.yo.uid ? r.para || r.uids.find((u) => u !== S.yo.uid) : r.creador);
const contra = (r) => (r.tipo === '3v3' ? r.equipos.A.includes(S.yo.uid) ? r.para : r.creador : rival(r));

// gano | perdio | empate | nadie. null = todavía no termina
export function quePaso(r) {
  const me = S.yo.uid;
  if (r.tipo === 'vivo') { if (r.fase !== 'fin') return null; const g = primerosVivo(r); return !g.length || (g.length > 1 && g.includes(me)) ? 'empate' : g.includes(me) ? 'gano' : 'perdio'; }
  const e = estadoReto(r); if (e.fase !== 'terminado') return null;
  return ['nadie', 'empate'].includes(e.gana) ? e.gana : e[e.gana].includes(me) ? 'gano' : 'perdio';
}
const terminado = (r) => { const q = quePaso(r); return q && q !== 'nadie' && !!(r.res?.[S.yo.uid] || r.puesto?.[S.yo.uid]) && Date.now() - (r.vence || r.creado) < DOS_DIAS; };
const sinVer = (r) => terminado(r) && !r.visto?.[S.yo.uid];
export const resultadosNuevos = () => (S.yo && RETOS_ON() ? misRetos().filter(sinVer).length : 0);
const marcarVisto = (r) => { if (terminado(r) && !r.visto?.[S.yo.uid]) D.retoSet(r.id, { [`visto.${S.yo.uid}`]: true }); };

// El resultado dibujado: lo usan la pantalla final y la ventana
function tarjeta(r) {
  const me = S.yo.uid, q = quePaso(r), eq = r.tipo === '3v3', J = JUEGOS.find((x) => x.id === r.juego), px = premioReto(r, me), junta = eq && ['pendiente', 'juntando'].includes(estadoReto(r).fase);
  const pts = (x) => { const t = J ? tope(J, r.dif) : 0; return r.tipo !== 'vivo' && x.p <= t ? `${x.p} de ${t}` : `${x.p} pts`; };
  const tit = q === 'gano' ? `🏆 ¡${eq ? 'Ganaron' : 'Ganaste'}!` : q === 'perdio' ? `Ganó ${r.tipo === 'vivo' ? nom1(primerosVivo(r)[0]) : eq ? `el equipo de ${nom1(contra(r))}` : nom1(contra(r))}` : q === 'empate' ? '🤝 ¡Empate!' : q === 'nadie' ? 'Nadie jugó' : junta ? `⏳ Van ${6 - faltanEntrar(r)} de 6` : '✓ ¡Ya jugaste!';
  let cuerpo, nota = '';
  if (r.tipo === 'vivo') cuerpo = `<div class="rf-lista">${ordenVivo(r).map(([u, x], k) => `<div class="rf-m${u === me ? ' yo' : ''}"><span>${['🥇', '🥈', '🥉'][k] || k + 1}</span><b>${nom1(u)}</b><i>${x.p} pts · ${seg(x.ms)}</i></div>`).join('')}</div>`;
  else {
    const e = estadoReto(r), mio = e.A.includes(me) ? 'A' : 'B', otro = mio === 'A' ? 'B' : 'A';
    const lado = (k) => {
      const l = e[k].length ? e[k] : [r.para], gana = q && e.gana === k, uno = l[0], x = r.res?.[uno];
      const cls = `rf-l${gana ? ' g' : ''}${!q && l.length === (eq ? 3 : 1) && l.every((u) => (junta ? r.puesto : r.res)?.[u]) ? ' ok' : ''}${!q && !l.some((u) => (junta ? r.puesto : r.res)?.[u]) ? ' falta' : ''}`, cor = gana ? '<span class="rf-co">👑</span>' : '';
      if (!eq) return `<div class="${cls}">${cor}${av(usr(uno))}<b>${nom1(uno)}</b>${x ? (q || uno === me ? `<i>${pts(x)}</i><small>⏱️ ${seg(x.ms)}</small>` : '<i>✓</i><small>Ya jugó</small>') : q ? '<i>–</i><small>No jugó</small>' : `<i>⏳</i><small>${e.fase === 'pendiente' ? 'Falta que acepte' : 'Falta que juegue'}</small>`}</div>`;
      return `<div class="${cls}">${cor}<b>${k === mio ? 'Tu equipo' : `Equipo de ${nom1(uno)}`}</b>${q ? `<i>${k === 'A' ? e.a : e.b} pts</i>${e.porTiempo ? `<small>⏱️ ${seg(l.reduce((a, u) => a + (r.res?.[u]?.ms || 0), 0))}</small>` : ''}` : ''}<div class="rf-ms">${l.map((u) => `<div>${av(usr(u))}<span>${nom1(u)}</span><em>${junta ? (r.puesto?.[u] ? '✓' : '⏳') : r.res?.[u] ? (q || u === me ? r.res[u].p : '✓') : q ? '–' : '⏳'}</em></div>`).join('')}</div></div>`;
    };
    cuerpo = `<div class="rf-vs">${lado(mio)}<span class="rf-x">VS</span>${lado(otro)}</div>`;
    if (q && e.porTiempo) nota = `<p class="rf-nota">Empataron en respuestas: ${q === 'gano' ? `${eq ? 'ganaron' : 'ganaste'} por hacerlo en menos tiempo` : 'ganó quien lo hizo en menos tiempo'}.</p>`;
    if (!q) {
      const f = e.faltan.filter((u) => u !== me), quien = f.length === 1 ? nom1(f[0]) : `${f.length} jugadores`;
      nota = junta ? `<p class="rf-nota">La guerra empieza cuando los 6 hayan entrado y pagado.${r.estado === 'pendiente' ? ' El capitán rival todavía no completa su equipo.' : ''}<br>Quedan <b>${faltaH(r.vence)}</b>. Si no se completa, se te devuelve la entrada.</p>` : `<p class="rf-nota">${e.fase === 'pendiente' ? `${nom1(r.propone && r.propone !== r.creador ? r.creador : r.para)} tiene <b>${faltaH(r.vence)}</b> para aceptar. Si no acepta, el reto se quita solo y se te devuelve la entrada.` : f.length ? `${f.length === 1 ? `A ${quien} le quedan` : `Faltan ${quien}. Quedan`} <b>${faltaH(r.vence)}</b>.` : ''}<br>Te avisamos aquí cuando termine.</p>`;
    }
  }
  const caja = (a, n, c = '') => `<div class="rf-pr"><span>${a}</span><strong>${n}</strong>${c ? `<span>${c}</span>` : ''}</div>`;
  const premio = !r.pts ? '' : !q ? caja(eq ? 'Si tu equipo gana, tu premio es de' : 'Si ganas, tu premio es de', `${r.tipo === 'vivo' ? botePts(r) : r.pts * 2} puntos`)
    : px?.que === 'gano' ? caja('Tu premio', `+${px.n} puntos`, 'Ya están en tu liga') : px?.que === 'perdio' ? `<p class="rf-nota">La entrada fue de ${r.puesto[me]} puntos. ¡Pide la revancha!</p>` : px ? `<p class="rf-nota">Te devolvemos tu entrada: <b>${px.n} puntos</b>.</p>` : '';
  return `<div class="rf"><small class="rf-s">${RETO_TXT[r.tipo][0]} ${RETO_TXT[r.tipo][1]} · ${nomJ(r)} · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')}</small><div class="rf-t">${tit}</div>${cuerpo}${nota}${premio}</div>`;
}
const puedeRevancha = (r) => r.tipo === '1v1' && !!quePaso(r) && relacion(rival(r)) === 'amigo';

// 1) Pantalla final del reto, dentro de la pantalla del juego. fin = .jfin que dibuja juegos.js
export function pantallaFinal(id, fin, cerrar) {
  fin.classList.add('rt-fin');
  fin.insertAdjacentHTML('afterbegin', `<div id="rt-final" data-id="${id}"><p class="rf-nota">Guardando tu resultado…</p></div>`);
  fin.insertAdjacentHTML('beforeend', '<div class="rf-bots"></div>');
  fin.querySelector('.rf-bots').addEventListener('click', (e) => {
    const r = (S.retos || []).find((x) => x.id === id);
    if (e.target.closest('[data-rfl]')) { cerrar(); return comoJugar(null, 'rt'); }
    if (e.target.closest('[data-rfr]')) { cerrar(); return nuevoReto('1v1', rival(r), r.juego); }
    if (e.target.closest('[data-rfx]')) cerrar();
  });
}
function pintarFinal() {
  const c = document.querySelector('#rt-final'); if (!c) return;
  const r = (S.retos || []).find((x) => x.id === c.dataset.id); if (!r?.res?.[S.yo.uid]) return;
  const h = tarjeta(r); if (c.dataset.h === h) return;
  c.dataset.h = h; c.innerHTML = h;
  c.parentElement.querySelector('.rf-bots').innerHTML = `${puedeRevancha(r) ? '<button class="btn rf-m2" data-rfr="1">⚔️ Revancha</button>' : quePaso(r) ? '' : '<button class="btn rf-m2" data-rfl="1">Ver mis retos</button>'}<button class="btn" data-rfx="1">Listo</button>`;
}

// 2) Ventana con el resultado (o con cómo va, si todavía no termina)
export function verReto(r, arriba = '') {
  const v = document.createElement('div'); v.className = 'nivel-pop rf-pop'; const mas = arriba ? misRetos().filter(sinVer).length - 1 : 0;
  v.innerHTML = `<div class="np-caja">${arriba ? `<small class="rf-s">${arriba}</small>` : ''}${tarjeta(r)}
    ${mas > 0 ? `<button class="btn rf-m3" data-rfl="1">Ver ${mas === 1 ? '1 resultado más' : `${mas} resultados más`}</button>` : ''}${puedeRevancha(r) ? '<button class="btn rf-m2" data-rfr="1">⚔️ Revancha</button>' : ''}<button class="btn" id="rtcerrar">Listo</button></div>`;
  v.addEventListener('click', (e) => {
    if (e.target.closest('[data-rfl]')) { v.remove(); return comoJugar(null, 'rt'); }
    if (e.target.closest('[data-rfr]')) { v.remove(); return nuevoReto('1v1', rival(r), r.juego); }
    if (e.target === v || e.target.closest('#rtcerrar')) v.remove();
  });
  document.body.append(v); marcarVisto(r);
}
function aviso(r, empezo) {
  document.querySelector('#rt-aviso')?.remove();
  const q = quePaso(r), a = document.createElement('button'); a.id = 'rt-aviso'; a.type = 'button'; a.className = q || 'inicio';
  const eq = r.tipo === '3v3';
  a.innerHTML = `<span>${{ gano: '🏆', perdio: '⚔️', empate: '🤝' }[q]}</span><b>Reto: ${{ gano: eq ? 'ganaron' : 'ganaste', perdio: eq ? 'perdieron' : 'perdiste', empate: 'empate' }[q]}</b><small>· ver</small>${TACHE}`;
  if (empezo) { a.innerHTML = `<span>🛡️</span><b>Guerra: ${empezo}</b><small>· jugar</small>${TACHE}`; }
  a.onclick = () => { if (empezo) { a.remove(); return comoJugar(null, 'rt'); } a.remove(); abrirNotis(`fin-${r.id}`); }; // abre Notificaciones; ahí, al tocarlo, sale el resultado (Obed 2026-12-22)
  document.body.append(a); setTimeout(() => a.classList.add('on'), 60); setTimeout(() => a.classList.remove('on'), 9000); setTimeout(() => a.remove(), 9700);
}
// Revisa si hay resultados que la persona no ha visto. Si está jugando o tiene otra ventana abierta, espera.
const avisados = new Set();
export function revisarResultados() {
  if (!S.yo || !D || !RETOS_ON() || !S.retos || !S.users.length) return;
  pintarFinal();
  const enPantalla = document.querySelector('#rt-final')?.dataset.id, vivo = document.querySelector('#vivo')?.dataset.id;
  const l = misRetos().filter(sinVer).sort((a, b) => b.creado - a.creado);
  const ya = l.find((r) => r.id === enPantalla || r.id === vivo); if (ya) return marcarVisto(ya);
  // También avisa cuando ya entraron los 6 y te toca jugar la guerra
  const r = l.find((x) => !avisados.has(x.id)) || misRetos().find((x) => x.tipo === '3v3' && accionReto(x) === 'jugar' && !avisados.has(x.id + 'ini')); if (!r) return;
  if (document.querySelector('.tm-pag, .nivel-pop, .cj-fondo, #vivo, .sheet:not(#mj), #rt-aviso, #nt-chip')) return;
  if (!quePaso(r)) { avisados.add(`${r.id}ini`); return aviso(r, '¡ya empezó!'); }
  avisados.add(r.id);
  aviso(r);
}
setInterval(revisarResultados, 1500);

// 3) Lista de Retos en tres partes
export function listaRetos() {
  const me = S.yo.uid, l = misRetos().sort((a, b) => b.creado - a.creado);
  const viva = (r) => r.tipo === 'vivo' ? ['sala', 'jugando'].includes(r.fase) && Date.now() - r.creado < 2 * 36e5 : ['pendiente', 'juntando', 'jugando'].includes(estadoReto(r).fase);
  const toca = l.filter((r) => viva(r) && accionReto(r)), espera = l.filter((r) => viva(r) && !accionReto(r)), fin = l.filter(terminado).slice(0, 8);
  const fila = (cls, r, t, s, b) => `<div class="cj-it ${cls}">${av(usr(contra(r)))}<div><b>${t}</b><small>${s}</small></div>${b}</div>`;
  const n = (r) => nom1(contra(r)), ent = (r) => (r.pts ? ` · 🎟️ ${r.pts}` : ''), pre = (r) => (r.pts ? ` · Premio: ${r.pts * 2}` : '');
  const parte = (t, xs, f) => (xs.length ? `<p class="rl-h">${t} <em>${xs.length}</em></p>${xs.map(f).join('')}` : '');
  const h = parte('👉 Te toca', toca, (r) => {
    const a = accionReto(r);
    if (a === 'aceptar') return fila('rt', r, r.propone !== r.creador ? `${nom1(r.propone)} propone otro plazo` : `${n(r)} te retó`, `${r.tipo === '3v3' ? 'Guerra 3 vs 3 · ' : ''}${nomJ(r)}${ent(r)} · quedan ${faltaH(r.vence)}`, `<button class="cj-ok" data-cjok="${r.id}">Aceptar</button><button class="cj-no" data-cjno="${r.id}" aria-label="Rechazar">✕</button>`);
    if (a === 'pagar') return fila('rt', r, `Guerra contra ${n(r)}`, `${nomJ(r)}${ent(r)} · van ${6 - faltanEntrar(r)} de 6`, `<button class="cj-ok" data-cjjugar="${r.id}">Entrar</button><button class="cj-no" data-cjno="${r.id}" aria-label="Rechazar">✕</button>`);
    if (r.tipo === 'vivo') return fila('rt', r, `Sala de ${nom1(r.creador)}`, `En vivo · Trivia${ent(r)}`, `<button class="cj-ok" data-cjvivo="${r.id}">Entrar</button>`);
    return fila('rt', r, r.tipo === '3v3' ? `Guerra contra ${n(r)}` : `Duelo contra ${n(r)}`, `${nomJ(r)}${pre(r)} · quedan ${faltaH(r.vence)}`, `<button class="cj-ok" data-cjjugar="${r.id}">Jugar</button>`);
  }) + parte('⏳ Esperando', espera, (r) => {
    if (r.tipo === 'vivo') return fila('rl-e', r, 'Tu sala en vivo', `${(r.listos || []).length} de ${r.uids.length} adentro`, `<button class="cj-ok" data-cjvivo="${r.id}">Volver</button>`);
    const e = estadoReto(r), f = e.faltan.length;
    return fila('rl-e', r, r.tipo === '1v1' ? `Tú ${r.res?.[me] ? '✓' : '⏳'} · ${n(r)} ⏳` : `Guerra contra ${n(r)}`, r.tipo === '3v3' && e.fase !== 'jugando' ? `${nomJ(r)} · van ${6 - faltanEntrar(r)} de 6 · quedan ${faltaH(r.vence)}` : e.fase === 'pendiente' ? `${nomJ(r)} · falta que acepte (${faltaH(r.vence)})` : `${nomJ(r)} · ${r.tipo === '3v3' ? `faltan ${f}, ` : ''}quedan ${faltaH(r.vence)}`, `<button class="cj-ok" data-cjres="${r.id}">Ver</button>`);
  }) + parte('🏁 Terminados', fin, (r) => {
    const q = quePaso(r), px = premioReto(r, me), e = r.tipo === 'vivo' ? null : estadoReto(r), mio = e && (e.A.includes(me) ? [e.a, e.b] : [e.b, e.a]);
    const t = q === 'gano' ? (r.tipo === '1v1' ? `Ganaste a ${n(r)}` : r.tipo === '3v3' ? 'Tu equipo ganó' : 'Ganaste en vivo') : q === 'empate' ? `Empate con ${n(r)}` : `Ganó ${r.tipo === '3v3' ? `el equipo de ${n(r)}` : r.tipo === 'vivo' ? nom1(primerosVivo(r)[0]) : n(r)}`;
    return `<div class="cj-it rl-${q}" data-cjres="${r.id}" role="button" tabindex="0">${av(usr(contra(r)))}<div><b>${t}${sinVer(r) ? '<span class="rl-nu">Nuevo</span>' : ''}</b><small>${nomJ(r)}${mio ? ` · ${mio[0]} contra ${mio[1]}` : ''}${q === 'empate' && px ? ' · entrada devuelta' : ''}</small></div><strong class="rl-p">${!px ? '' : q === 'gano' ? `+${px.n}` : q === 'perdio' ? `−${r.puesto[me]}` : '0'}</strong><span class="cj-fl">›</span></div>`;
  });
  return h || '<p class="cj-vacio">No tienes retos. ¡Reta a un amigo!</p>';
}

document.head.insertAdjacentHTML('beforeend', `<style>
.rt-fin>:not(#rt-final):not(.jestudio):not(.jleer):not(.rf-bots){display:none!important}
.rf{text-align:center;color:#fff}.rf-s{display:block;padding:0 34px;text-align:center!important;color:#b9b2dc!important;font-weight:800;font-size:13px}
.rf-t{font:400 32px/1.1 "Lilita One",sans-serif;margin:6px 0 30px;color:#fff}
.rf-vs{display:grid;grid-template-columns:minmax(0,1fr) 38px minmax(0,1fr);align-items:center;margin-bottom:12px}
.rf-x{font:400 23px "Lilita One",sans-serif;color:#f87171;text-align:center}
.rf-l{position:relative;border-radius:20px;border:2px solid #ffffff22;background:#ffffff0d;padding:16px 8px 12px;align-self:stretch}
.rf-l.g{border-color:#facc15;background:linear-gradient(180deg,#854d0e99,#42200699);box-shadow:0 0 22px #facc1555}.rf-l.ok{border-color:#22c55e}.rf-l.falta{border-style:dashed;opacity:.8}
.rf-co{position:absolute!important;top:-21px;left:0;right:0;font-size:28px;line-height:1}
.rf-l>.av{width:62px;height:62px;font-size:23px;margin:0 auto 8px;border:3px solid #fff}
.rf-l>b{display:block;font-size:17px;font-weight:900;overflow-wrap:anywhere;color:#fff}.rf-l>i{display:block;font-style:normal;font-weight:900;font-size:22px;color:#fde047;margin-top:3px}.rf-l>small{color:#cfc9ee;font-weight:800;font-size:12.5px}
.rf-ms{margin-top:8px;display:grid;gap:6px}.rf-ms>div{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:800;text-align:left}.rf-ms .av{width:26px;height:26px;font-size:11px;flex:none}.rf-ms span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rf-ms em{font-style:normal;font-weight:900;color:#fde047}
.rf-pr{border-radius:20px;border:2px solid #facc15;background:linear-gradient(135deg,#a16207,#422006);padding:12px;margin:0 0 12px}.rf-pr strong{display:block;font:400 38px/1.1 "Lilita One",sans-serif;color:#fde047}.rf-pr span{display:block;font-weight:800;font-size:13.5px;color:#fde9c8}
.rf-nota{border-radius:16px;background:#ffffff10;border:1px solid #ffffff22;padding:11px 13px;margin:0 0 12px;font-weight:800;font-size:14px;line-height:1.45;color:#fff;text-align:center}.rf-nota b{display:inline!important;color:#fde047;font-size:inherit!important}
.rf-lista{display:grid;gap:7px;margin-bottom:12px}.rf-m{display:flex;align-items:center;gap:10px;border-radius:14px;background:#ffffff0d;border:2px solid #ffffff1a;padding:9px 12px;text-align:left}.rf-m.yo{border-color:#facc15}.rf-m b{flex:1}.rf-m i{font-style:normal;font-weight:800;color:#fde047;font-size:13.5px}
.rf-bots{display:grid;gap:10px;margin-top:14px;width:100%}.btn.rf-m2{background:linear-gradient(90deg,#6d28d9,#4c1d95);color:#fff}.btn.rf-m3{background:#ffffff14;color:#fff}
#rt-final{width:100%}
/* Chiquito, medio transparente y siempre debajo del aviso de salvos, para no taparlo (Obed 2026-12-22, opción B) */
#rt-aviso{position:fixed;top:calc(52px + env(safe-area-inset-top));left:0;z-index:9001;min-height:0;display:flex;align-items:center;gap:6px;padding:5px 11px;border:1px solid;border-left:0;border-radius:0 99px 99px 0;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;font-size:13px;line-height:1.3;white-space:nowrap;transform:translateX(-110%);transition:transform .5s ease}
#rt-aviso::after{content:"";position:absolute;inset:-4px -8px -12px 0}
#rt-aviso b{font-weight:800}#rt-aviso small{font-size:12px;font-weight:700;opacity:.75}
#rt-aviso.gano{background:linear-gradient(90deg,rgba(21,128,61,.55),rgba(22,101,52,.45));border-color:#4ade8066}#rt-aviso.perdio{background:linear-gradient(90deg,rgba(185,28,28,.55),rgba(127,29,29,.45));border-color:#f8717166}#rt-aviso.empate{background:linear-gradient(90deg,rgba(75,85,99,.6),rgba(55,65,81,.5));border-color:#9ca3af66}
#rt-aviso.inicio{background:linear-gradient(90deg,rgba(109,40,217,.6),rgba(76,29,149,.5));border-color:#c4b5fd66}
#rt-aviso.on{transform:none}
.rl-h{display:flex;align-items:center;gap:8px;margin:14px 2px 8px;font-weight:900;font-size:15.5px;color:#fff;text-align:left!important}.rl-h em{font-style:normal;background:#ffffff22;border-radius:99px;font-size:12px;padding:2px 9px}
.cj-it.rl-e{background:#26243a;border-color:#4b4870}.cj-it.rl-gano{background:linear-gradient(90deg,#166534,#052e16);border-color:#22c55e;cursor:pointer}.cj-it.rl-perdio{background:linear-gradient(90deg,#7f1d1d,#2b0a0a);border-color:#ef4444;cursor:pointer}.cj-it.rl-empate{background:#2a2a33;border-color:#6b7280;cursor:pointer}
.rl-p{font-size:18px;font-weight:900;white-space:nowrap}.rl-gano .rl-p{color:#86efac}.rl-perdio .rl-p{color:#fca5a5}.rl-nu{background:#facc15;color:#1b1a26;border-radius:99px;font-size:10.5px;padding:2px 7px;margin-left:6px;vertical-align:2px}
@media (prefers-reduced-motion:reduce){#rt-aviso{transition:none}}
</style>`);
