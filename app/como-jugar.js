import { DIFS, tope } from '../juegos/comun.js';
import { JUEGOS } from '../juegos.js';
import { esc, av, signo } from './utiles.js';
import { S, D } from './estado.js';
import { hasta } from './dias-dobles.js';
import { difDeHoy, difConfirmada, elegirNivel, jugarJuego, pintarMJ } from './minijuegos.js';
import { RETOS_ON, misRetos, accionReto, aceptarReto, nuevoReto, faltaH, RETO_TXT, jugarReto, verReto, GUERRA_ON, VIVO_ON } from './retos.js';
import { abrirVivo } from './vivo.js';
import { EQUIPO_ON, equipos, invitar, clicEquipo } from './equipo.js';
import { dibujo } from '../arte.js';
import { listaRetos } from './resultados.js';
import { retosAbiertos, ventanaRetos, barraRetos, faltaRetos, LIGA_RETOS, equipoAbierto, ventanaEquipo, ventanaSinAmigos, seccionEquipoAbierta, ventanaSeccionEquipo } from './desbloqueo.js';
import { amigosDe } from './comunidad.js';
// ---------- "¿Cómo quieres jugar?" (Obed 2026-12-22) ----------
// Al tocar la tarjeta de un minijuego sale una ventana con 3 tarjetas de color: Jugar solo, Con un amigo y Reto.
// Si alguien te invitó o te retó en ESE juego, salen sus bolitas y un contador; al tocar la tarjeta se ve la lista
// (cada quien con Aceptar o ✕). Siempre hay un botoncito para invitar o retar a alguien más.
const RECIENTE = 3 * 36e5; // igual que en equipo.js: una invitación dura 3 horas
const usr = (uid) => S.users.find((u) => u.uid === uid) || { nombre: 'Alguien' };
const n1 = (uid) => esc(usr(uid).nombre.split(' ')[0]);
export const conAmigosOn = () => EQUIPO_ON() || RETOS_ON();

// Invitaciones en equipo que esperan mi respuesta en este juego
export const invitacionesDe = (juego) => (EQUIPO_ON() && S.yo ? equipos().filter((r) => (!juego || r.juego === juego) && r.fase === 'sala' && r.creador !== S.yo.uid && r.uids?.includes(S.yo.uid) && !(r.listos || []).includes(S.yo.uid) && Date.now() - r.creado < RECIENTE) : []);
// Retos (duelo o guerra) que esperan que yo los acepte en este juego
// Guerra y En vivo solo salen si están encendidos en retos.js
const otrosModos = () => { const l = [GUERRA_ON && '<button data-cjtipo="3v3">🛡️ Guerra 3 vs 3</button>', VIVO_ON && '<button data-cjtipo="vivo">🎯 En vivo</button>'].filter(Boolean); return l.length ? `<p class="cj-otros">O arma una ${l.join(' · ')}</p>` : ''; };
export const retosDe = (juego) => (RETOS_ON() && S.yo && retosAbiertos() ? misRetos().filter((r) => r.tipo !== 'vivo' && (!juego || r.juego === juego) && accionReto(r) === 'aceptar') : []);

// Botoncitos dentro de la tarjeta del juego
export function avisosTarjeta(juego) {
  if (!conAmigosOn()) return '';
  const inv = invitacionesDe(juego), rt = retosDe(juego);
  const quien = (l, de) => `${n1(de(l[0]))}${l.length > 1 ? ` y ${l.length - 1} más` : ''}`;
  return (inv.length || rt.length) ? `<span class="cj-avisos">${inv.length ? `<button class="cj-aviso eq" data-cj="${juego}">🤝 ${quien(inv, (r) => r.creador)} ${inv.length > 1 ? 'quieren' : 'quiere'} jugar contigo</button>` : ''}${rt.length ? `<button class="cj-aviso rt" data-cj="${juego}">⚔️ ${quien(rt, (r) => r.propone || r.creador)} te ${rt.length > 1 ? 'retaron' : 'retó'}</button>` : ''}</span>` : '';
}

const bolitas = (uids) => `<span class="cj-bols">${uids.slice(0, 2).map((u) => av(usr(u))).join('')}${uids.length > 2 ? `<span class="av cj-mas1">+${uids.length - 2}</span>` : ''}</span>`;

// Lo que está en curso y espera algo de mí (solo en la lista general de los botones de abajo)
function enCurso(eq) {
  const me = S.yo.uid, ahora = Date.now();
  if (eq) return equipos().filter((r) => r.uids?.includes(me) && ((r.fase === 'sala' && r.creador === me && ahora - r.creado < RECIENTE) || (r.fase === 'jugando' && !r.fin?.[me])));
  return misRetos().filter((r) => ['jugar', 'entrar', 'vivo'].includes(accionReto(r)));
}
// id = juego; sin id (botones de abajo) se abre directo la lista de TODOS los juegos (Obed 2026-12-22)
export function comoJugar(id, inicio) {
  const J = JUEGOS.find((x) => x.id === id); if (!J && !inicio) return;
  if (inicio === 'eq' && !seccionEquipoAbierta()) return ventanaSeccionEquipo(); // se abre al jugar los 5 (Obed 2026-12-22)
  if (inicio === 'rt' && !retosAbiertos()) return ventanaRetos(); // la Arena se abre en liga Oro (Obed 2026-12-22)
  let vista = inicio || 'menu';
  const v = document.createElement('div'); v.className = 'cj-fondo';
  const pintar = () => {
    const inv = invitacionesDe(id), rt = retosDe(id), dif = difDeHoy(), h = S.juegos[id] || null, Dn = DIFS.find((d) => d.id === dif)?.n || '';
    const solo = !h || D.demo;
    // Hoja en 3 partes (Obed 2026-12-22): arriba fijo, en medio lo que se mueve y abajo los botones fijos
    let html = `<div class="cj-hoja" role="dialog" aria-modal="true"><div class="cj-asa"></div><div class="cj-cuerpo">`;
    if (vista === 'menu') {
      html += `<div class="cj-tit"><span class="ar-mini">${dibujo(id)}</span><div><b>${esc(J.n)}</b><small>${esc(Dn)} · ${hasta(tope(J, dif))}</small></div></div>
        <p class="cj-p">¿Cómo quieres jugar?</p>
        <button class="cj-op solo" data-cjsolo="1"${solo ? '' : ' disabled'}><span class="cj-i">🎮</span><div><b>Jugar solo</b><small>${solo ? 'Suma a tu liga y a tu premio del día' : `Ya jugaste hoy · ${signo(h.puntos + (h.extra || 0))}`}</small></div><span class="cj-fl">›</span></button>`;
      if (EQUIPO_ON() && !equipoAbierto(id)) html += `<button class="cj-op eq cerrada" data-cjeqcerrada="1"><span class="cj-i">🔒</span><div><b>Con un amigo</b><small>Juégalo una vez solo para jugarlo con un amigo</small></div></button>`;
      else if (EQUIPO_ON() && !amigosDe(S.yo.uid).length && !inv.length) html += `<button class="cj-op eq" data-cjsinamigos="1"><span class="cj-i">🤝</span><div><b>Con un amigo</b><small>Añade a un amigo para jugar con él</small><span class="cj-fila2"><span class="cj-mas">👥 Buscar amigos</span></span></div></button>`;
      else if (EQUIPO_ON()) html += `<div class="cj-op eq" data-cjver="eq" role="button" tabindex="0"><span class="cj-i">🤝</span><div><b>Con un amigo</b>
          <small>${inv.length ? `${inv.length === 1 ? `${n1(inv[0].creador)} te invitó` : inv.length === 2 ? `${n1(inv[0].creador)} y ${n1(inv[1].creador)} te invitaron` : `${n1(inv[0].creador)} y ${inv.length - 1} más te invitaron`}` : 'Juegan en equipo, al mismo tiempo'}</small>
          <span class="cj-fila2">${inv.length ? bolitas(inv.map((r) => r.creador)) : ''}<button class="cj-mas" data-cjinv="1">➕ ${inv.length ? 'Invitar a alguien más' : 'Invitar a un amigo'}</button></span></div>
          ${inv.length ? `<em class="cj-n">${inv.length}</em><span class="cj-fl">›</span>` : ''}</div>`;
      if (RETOS_ON() && !retosAbiertos()) html += `<button class="cj-op rt cerrada" data-cjcerrada="1"><span class="cj-i">🔒</span><div><b>Reto</b><small>Se abre en liga ${esc(LIGA_RETOS.n)} · ${faltaRetos()}</small>${barraRetos()}</div></button>`;
      else if (RETOS_ON()) html += `<div class="cj-op rt" data-cjver="rt" role="button" tabindex="0"><span class="cj-i">⚔️</span><div><b>Reto</b>
          <small>${rt.length ? `${rt.length === 1 ? `${n1(rt[0].propone || rt[0].creador)} te retó` : `${n1(rt[0].propone || rt[0].creador)} y ${rt.length - 1} más te retaron`}` : 'Gana y llévate el doble de tu entrada 🏆'}</small>
          <span class="cj-fila2">${rt.length ? bolitas(rt.map((r) => r.propone || r.creador)) : ''}<button class="cj-mas" data-cjret="1">⚔️ ${rt.length ? 'Retar a alguien más' : 'Retar a alguien'}</button></span></div>
          ${rt.length ? `<em class="cj-n">🔥${rt.length}</em><span class="cj-fl">›</span>` : ''}</div>`;
    } else {
      const eq = vista === 'eq', l = eq ? inv : rt;
      const nomJ = (r) => (J ? '' : `${esc(JUEGOS.find((x) => x.id === r.juego)?.n || '')} · `);
      html += `${J ? `<button class="cj-volver" data-cjver="menu">‹ ${esc(J.n)}</button>` : ''}
        <div class="cj-tit"><span class="cj-ig">${eq ? '🤝' : '⚔️'}</span><div><b>${J ? (eq ? 'Te invitaron' : 'Te retaron') : eq ? 'Con un amigo' : 'Arena'}</b><small>${l.length ? 'Elige cuál aceptar' : eq ? 'Juega en equipo con un amigo' : 'Gana y llévate el premio 🏆'}</small></div></div>
        ${!J && !eq ? listaRetos() : ''}${(!J && !eq ? [] : l).map((r) => { const de = eq ? r.creador : r.propone || r.creador, Rd = DIFS.find((d) => d.id === r.dif)?.n || '';
          return `<div class="cj-it ${eq ? 'eq' : 'rt'}">${av(usr(de))}<div><b>${n1(de)}</b><small>${nomJ(r)}${eq ? `En equipo · ${esc(Rd)}` : `${RETO_TXT[r.tipo][1]} · ${r.pts ? `🎟️ ${r.pts} pts · ` : ''}${r.plazo === 1 ? '⚡ ' : ''}${faltaH(r.vence)}`}</small></div>
            <button class="cj-ok" data-cjok="${r.id}">Aceptar</button><button class="cj-no" data-cjno="${r.id}" aria-label="Rechazar">✕</button></div>`; }).join('') || (J ? `<p class="cj-vacio">${eq ? 'Ya no tienes invitaciones en este juego.' : 'Ya no tienes retos en este juego.'}</p>` : '')}
        ${J || !eq ? '' : enCurso(eq).map((r) => { const o = eq ? r.uids.find((u) => u !== S.yo.uid) : r.creador === S.yo.uid ? r.para || r.uids.find((u) => u !== S.yo.uid) : r.creador, vivo = r.tipo === 'vivo';
          const est = eq ? (r.fase === 'sala' ? 'Esperando que acepte' : '¡Están jugando!') : vivo ? 'Sala en vivo' : `👉 ¡Te toca! Quedan ${faltaH(r.vence)}`;
          return `<div class="cj-it ${eq ? 'eq' : 'rt'}">${av(usr(o))}<div><b>${eq ? `Con ${n1(o)}` : vivo ? `🎯 Sala de ${n1(r.creador)}` : `${RETO_TXT[r.tipo][0]} ${n1(o)}`}</b><small>${vivo ? 'Trivia · ' : nomJ(r)}${est}</small></div>
            <button class="cj-ok" ${eq ? `data-cjabrir="${r.id}">Abrir` : vivo ? `data-cjvivo="${r.id}">Entrar` : `data-cjjugar="${r.id}">Jugar`}</button></div>`; }).join('')}
        ${!J && eq && !(eq ? invitacionesDe() : retosDe()).length && !enCurso(eq).length ? `<p class="cj-vacio">${eq ? 'Nadie te ha invitado todavía.' : 'No tienes retos pendientes.'}</p>` : ''}
        </div><div class="cj-pie"><button class="cj-nuevo ${eq ? 'eq' : 'rt'}" ${eq ? 'data-cjinv="1"' : 'data-cjret="1"'}>${eq ? (J ? '➕ Invitar a alguien más' : '➕ Invitar a un amigo') : J ? '⚔️ Retar a alguien más' : '⚔️ Retar a alguien'}</button>
        ${!J && !eq ? otrosModos() : ''}`;
    }
    if (!html.includes('class="cj-pie"')) html += '</div><div class="cj-pie">';
    v.innerHTML = html.replace('<div class="cj-asa"></div>', '<div class="cj-asa"></div><button class="cj-cerrar" aria-label="Cerrar">✕</button>') + `<button class="cj-x">${J && vista !== 'menu' ? 'Regresar' : 'Cancelar'}</button></div></div>`;
  };
  const cerrar = () => { v.remove(); pintarMJ(); };
  // Ventanas que se abren desde aquí: su ✕ cierra todo y su "Cancelar" regresa a esta ventana (Obed 2026-12-22)
  const sub = (fn) => {
    const vuelve = vista; v.remove();
    const obs = new MutationObserver((ms) => {
      const pop = ms.flatMap((m) => [...m.addedNodes]).find((n) => n.classList?.contains('nivel-pop')); if (!pop) return;
      if (!pop.querySelector('.np-ok')) obs.disconnect(); // tras elegir dificultad sigue la ventana de invitar/retar
      const caja = pop.querySelector('.np-caja'); if (!caja) return;
      caja.style.position = 'relative';
      caja.insertAdjacentHTML('afterbegin', '<button class="cj-cerrar" aria-label="Cerrar">✕</button>');
      caja.querySelector('.cj-cerrar').onclick = (e) => { e.stopPropagation(); pop.remove(); pintarMJ(); };
      pop.querySelector('.np-x')?.addEventListener('click', () => setTimeout(() => comoJugar(id, vuelve === 'menu' ? undefined : vuelve), 0), true);
    });
    obs.observe(document.body, { childList: true }); setTimeout(() => obs.disconnect(), 6e4);
    return fn();
  };
  v.addEventListener('click', (e) => {
    const t = e.target;
    if (t === v || t.closest('.cj-cerrar')) return cerrar();
    if (t.closest('.cj-x')) { if (J && vista !== 'menu') { vista = 'menu'; return pintar(); } return cerrar(); }
    if (t.closest('[data-cjcerrada]')) return ventanaRetos();
    if (t.closest('[data-cjeqcerrada]')) return ventanaEquipo(J);
    if (t.closest('[data-cjsinamigos]')) return ventanaSinAmigos();
    if (t.closest('[data-cjsolo]')) { v.remove(); return difConfirmada() ? jugarJuego(J) : elegirNivel(() => jugarJuego(J)); }
    if (t.closest('[data-cjinv]')) return sub(() => invitar(null, id || undefined));
    if (t.closest('[data-cjret]')) return sub(() => nuevoReto('1v1', null, id || undefined));
    const tp = t.closest('[data-cjtipo]'); if (tp) return sub(() => nuevoReto(tp.dataset.cjtipo));
    const ab = t.closest('[data-cjabrir]'); if (ab) { v.remove(); return clicEquipo({ eqabrir: ab.dataset.cjabrir }); }
    const rs = t.closest('[data-cjres]'); if (rs) { const r = (S.retos || []).find((x) => x.id === rs.dataset.cjres); return r && sub(() => verReto(r)); }
    const vv = t.closest('[data-cjvivo]'); if (vv) { v.remove(); return abrirVivo(vv.dataset.cjvivo); }
    const jg = t.closest('[data-cjjugar]'); if (jg) { const r = (S.retos || []).find((x) => x.id === jg.dataset.cjjugar); v.remove(); return r && jugarReto(r); }
    const ok = t.closest('[data-cjok]'), no = t.closest('[data-cjno]');
    if (ok || no) {
      const rid = (ok || no).dataset[ok ? 'cjok' : 'cjno'];
      if (vista === 'eq') { if (ok) return sub(() => clicEquipo({ eqok: rid })); v.remove(); clicEquipo({ eqno: rid }); return setTimeout(() => comoJugar(id, 'eq'), 300); }
      const r = (S.retos || []).find((x) => x.id === rid); if (!r) return;
      if (ok) return sub(() => aceptarReto(r));
      v.remove(); D.retoSet(r.id, { estado: 'rechazado' }); return setTimeout(() => comoJugar(id, 'rt'), 300);
    }
    const ver = t.closest('[data-cjver]');
    if (ver) {
      const k = ver.dataset.cjver;
      // Sin invitaciones o sin retos, la tarjeta lleva directo a invitar o retar
      if (k === 'eq' && !invitacionesDe(id).length) return sub(() => invitar(null, id));
      if (k === 'rt' && !retosDe(id).length) return sub(() => nuevoReto('1v1', null, id));
      vista = k; return pintar();
    }
  });
  pintar(); document.body.append(v);
}

// Ventanitas (.np-caja) de toda la app: los botones del final (Aceptar, Enviar, Cancelar...) quedan fijos abajo
// y solo se mueve lo de arriba; el cuerpo tiene espacio al final para que nada quede escondido detrás (Obed 2026-12-22)
function fijarBotones(caja) {
  if (caja.querySelector(':scope > .np-pie')) return;
  const fin = []; let n = caja.lastElementChild;
  while (n && (n.matches('button, .btn') || n.matches('.err:empty'))) { fin.unshift(n); n = n.previousElementSibling; }
  if (!fin.some((b) => b.matches('button, .btn')) || fin.length === caja.children.length) return;
  const pie = document.createElement('div'); pie.className = 'np-pie'; fin.forEach((b) => pie.append(b)); caja.append(pie);
}
// En invitar/retar los juegos van uno por renglón, como en el menú pero delgados: dibujo, nombre, rondas y bolita (Obed 2026-12-22)
const RONDAS_TXT = { trivia: '5 preguntas', versiculo: '5 versículos', libros: '5 grupos', memorama: '5 bloques', quien: '5 personajes' };
function juegosEnLista(caja) {
  caja.querySelectorAll('.rt-opc [data-j]:not(.jl)').forEach((b) => {
    const J = JUEGOS.find((x) => x.id === b.dataset.j); if (!J) return;
    const extra = b.querySelector('i')?.outerHTML || '';
    b.classList.add('jl'); b.closest('.rt-opc').classList.add('rt-lista');
    b.innerHTML = `<span class="ar-mini jl-m">${dibujo(J.id)}</span><span class="jl-t"><b>${esc(J.n)}</b><small>${RONDAS_TXT[J.id] || ''}${extra}</small></span><span class="jl-c"></span>`;
  });
}
new MutationObserver(() => document.querySelectorAll('.nivel-pop .np-caja').forEach((c) => { fijarBotones(c); if (c.closest('.rt-pop')) juegosEnLista(c); })).observe(document.body, { childList: true, subtree: true });

document.head.insertAdjacentHTML('beforeend', `<style>
.nivel-pop .np-caja{max-height:calc(100dvh - 40px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;padding-bottom:0}
.np-pie{position:sticky;bottom:0;z-index:2;display:grid;gap:8px;margin:4px -16px 0;padding:10px 16px 14px;background:inherit;background-color:#1d1b2b;border-top:1px solid #ffffff1a;border-radius:0 0 18px 18px}.np-pie .err:empty{display:none}
/* Ventanas de retar, invitar y aceptar con tarjetas de color (Obed 2026-12-22) */
.rt-pop .np-caja{background:#1b1a26}
.rt-pop .rt-amigos{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}
.rt-pop .rt-am{display:flex;align-items:center;gap:8px;border-radius:16px!important;padding:8px 10px!important;border:2px solid #ffffff22!important;color:#fff;font-weight:900}
.rt-pop .rt-am:nth-child(4n+1){background:linear-gradient(90deg,#be185d,#831843)}.rt-pop .rt-am:nth-child(4n+2){background:linear-gradient(90deg,#2563eb,#1e3a8a)}
.rt-pop .rt-am:nth-child(4n+3){background:linear-gradient(90deg,#0d9488,#134e4a)}.rt-pop .rt-am:nth-child(4n+4){background:linear-gradient(90deg,#ea580c,#7c2d12)}
.rt-pop .rt-am.on{border-color:#fff!important;box-shadow:0 0 0 3px #facc15}
.rt-pop .rt-opc{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}
.rt-pop .rt-opc button{border-radius:16px!important;padding:12px 10px!important;color:#fff!important;font-weight:900;border:2px solid #ffffff22!important;text-align:left;min-height:54px}
.rt-pop [data-j=trivia]{background:linear-gradient(135deg,#8b5cf6,#4c1d95)!important}.rt-pop [data-j=versiculo]{background:linear-gradient(135deg,#f59e0b,#9a3412)!important}
.rt-pop [data-j=libros]{background:linear-gradient(135deg,#10b981,#065f46)!important}.rt-pop [data-j=memorama]{background:linear-gradient(135deg,#ec4899,#831843)!important}
.rt-pop [data-j=quien]{background:linear-gradient(135deg,#3b82f6,#1e3a8a)!important;grid-column:span 2}
.rt-pop [data-d]{font-size:12px!important;text-align:center!important;min-height:44px!important;padding:8px 2px!important}
.rt-pop [data-d=facil]{background:linear-gradient(135deg,#22c55e,#14532d)!important}.rt-pop [data-d=medio]{background:linear-gradient(135deg,#eab308,#713f12)!important}
.rt-pop [data-d=dificil]{background:linear-gradient(135deg,#f97316,#7c2d12)!important}.rt-pop [data-d=experto]{background:linear-gradient(135deg,#ef4444,#7f1d1d)!important}
.rt-pop .rt-opc:has([data-d]){grid-template-columns:repeat(4,1fr)}
.rt-pop .rt-opc button.on{border-color:#fff!important;box-shadow:0 0 0 3px #facc15}
.rt-pop .rt-opc.rt-lista{grid-template-columns:1fr!important;gap:6px!important}
.rt-pop .rt-lista .jl{display:flex!important;align-items:center;gap:12px;min-height:0!important;padding:6px 12px 6px 6px!important;grid-column:auto!important}
.rt-pop .jl-m{width:44px;height:44px;flex:none;border-radius:12px;overflow:hidden}
.rt-pop .jl-t{flex:1;min-width:0}.rt-pop .jl-t b{display:block;font-size:15.5px}.rt-pop .jl-t small{display:block;font-size:11.5px;opacity:.85;font-weight:800}.rt-pop .jl-t small i{display:inline;margin-left:6px}
.rt-pop .jl-c{width:22px;height:22px;border-radius:50%;border:2px solid #fff8;flex:none}
.rt-pop .jl.on .jl-c{background:#facc15;border-color:#fff;box-shadow:inset 0 0 0 3px #1b1a26}
/* Mientras no eliges, todas las opciones brillan; al elegir, solo queda iluminada la elegida (Obed 2026-12-22) */
@keyframes rtBrilla{50%{box-shadow:0 0 16px #ffffff66,0 0 0 1px #ffffff55}}
.rt-pop .rt-amigos:not(:has(.on)) .rt-am,.rt-pop .rt-opc:not(:has(.on)) button:not(:disabled){animation:rtBrilla 1.6s ease-in-out infinite;box-shadow:0 0 10px #ffffff40}
.rt-pop .rt-amigos:has(.on) .rt-am:not(.on),.rt-pop .rt-opc:has(.on) button:not(.on){opacity:.5;filter:saturate(.6)}
.rt-pop .rt-plazos:has(.on) .rt-plazo:not(.on){opacity:.5;filter:saturate(.6)}
.rt-pop .rt-plazo{border-radius:16px!important;color:#fff!important;border:2px solid #ffffff22!important}
.rt-pop [data-pl="24"]{background:linear-gradient(90deg,#4f46e5,#312e81)!important}.rt-pop [data-pl="1"]{background:linear-gradient(90deg,#d97706,#78350f)!important}
.rt-pop .rt-plazo.on{border-color:#fff!important;box-shadow:0 0 0 3px #facc15}
.rt-pop .rt-opc button:disabled{opacity:.35!important}
.rt-pop .rt-opc .rt-solo{grid-column:1/-1;pointer-events:none}
.rt-pop .eq-juegos i{display:block;font-style:normal;font-size:11px;font-weight:800;opacity:.9}
.cj-avisos{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
.cj-aviso{max-width:100%;overflow:hidden;text-overflow:ellipsis;min-height:0;line-height:1.2;display:inline-flex;align-items:center;padding:4px 10px;border-radius:99px;font-weight:900;font-size:12px;white-space:nowrap;color:#fff}
.cj-aviso.eq{background:#14b8a6;color:#04201c;box-shadow:0 0 10px #14b8a6aa}.cj-aviso.rt{background:#7c3aed;box-shadow:0 0 10px #7c3aedaa}
.cj-fondo{position:fixed;inset:0;z-index:40;background:#000b;display:flex;align-items:flex-end;justify-content:center}
.cj-hoja{width:100%;max-width:560px;max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;background:#1b1a26;border-radius:26px 26px 0 0;border-top:1px solid #ffffff22;padding:10px 16px calc(18px + env(safe-area-inset-bottom));color:#fff;animation:entra .22s ease-out}
.cj-asa{width:44px;height:5px;border-radius:3px;background:#ffffff44;margin:0 auto 12px}
.cj-tit{display:flex;align-items:center;gap:12px;margin-bottom:4px}.cj-tit .ar-mini{width:52px;height:52px;flex:none}
.cj-tit b{display:block;font:400 24px "Lilita One",sans-serif}.cj-tit small{color:#a9a3c8;font-weight:800;font-size:13px}.cj-ig{font-size:40px}
.cj-p{color:#cfc9ee;font-weight:800;font-size:14px;margin:10px 2px 12px;text-align:left!important}
.cj-op{display:flex;align-items:center;gap:12px;width:100%;border-radius:18px;padding:12px 14px;margin-bottom:10px;text-align:left;color:#fff;border:2px solid;cursor:pointer}
.cj-op>div{flex:1;min-width:0}.cj-i{font-size:28px}.cj-op b{display:block;font-size:17px;font-weight:900}.cj-op small{display:block;font-size:12.5px;font-weight:800;opacity:.88;margin-top:1px}
.cj-op[disabled]{opacity:.5}
.cj-fl{font-size:22px;opacity:.8}.cj-n{font-style:normal;font-weight:900;font-size:13px;border-radius:99px;padding:5px 11px}
.cj-op.solo{background:linear-gradient(90deg,#3f2fa8,#2a2370);border-color:#7c5cff}
.cj-op.eq{background:linear-gradient(90deg,#0f766e,#134e4a);border-color:#14b8a6}.cj-op.eq .cj-n{background:#5eead4;color:#04201c}
.cj-op.rt{background:linear-gradient(90deg,#6d28d9,#3b0764);border-color:#a78bfa}.cj-op.rt .cj-n{background:#ef4444}
.cj-fila2{display:flex;align-items:center;gap:6px;margin-top:6px}
.cj-bols{display:flex}.cj-bols .av{flex:none;width:26px;height:26px;font-size:11px;border:2px solid #1b1a26;margin-right:-8px}.cj-bols .av:last-child{margin-right:4px}.cj-mas1{background:#6b7280}
.cj-mas{min-height:0;line-height:1.2;border:2px solid;border-radius:99px;padding:4px 10px;font-weight:900;font-size:11.5px;background:#0004;white-space:nowrap;color:#fff}
.cj-op.eq .cj-mas{border-color:#5eead4;color:#ccfbf1}.cj-op.rt .cj-mas{border-color:#c4b5fd;color:#ede9fe}
.cj-volver{min-height:0;padding:4px 0;color:#a9a3c8;font-weight:900;font-size:15px;margin-bottom:8px;background:none}
.cj-it{display:flex;align-items:center;gap:10px;padding:11px 12px;margin-bottom:10px;border-radius:18px;border:2px solid}
.cj-it .av{flex:none;width:40px;height:40px;font-size:16px;border:2px solid #fff}.cj-it .av.emo{font-size:22px}.cj-bols .av.emo{font-size:15px}.cj-it>div{flex:1;min-width:0}.cj-it b{display:block;font-size:16px}.cj-it small{font-weight:800;font-size:12.5px;opacity:.9}
.cj-it.eq{background:linear-gradient(90deg,#0f766e,#134e4a);border-color:#14b8a6}.cj-it.rt{background:linear-gradient(90deg,#6d28d9,#3b0764);border-color:#a78bfa}
.cj-ok{min-height:34px;line-height:1.2;border-radius:99px;padding:7px 14px;font-weight:900;font-size:13px;color:#fff}.cj-it.rt .cj-ok{background:#ef4444}.cj-it.eq .cj-ok{background:#5eead4;color:#04201c}
.cj-no{min-height:0;flex:none;padding:0;border-radius:99px;width:32px;height:32px;font-weight:900;font-size:13px;background:#0005;color:#ddd}
.cj-nuevo{display:block;width:100%;margin-top:4px;border-radius:14px;padding:12px;font-weight:900;font-size:15px;text-align:center;border:2px dashed;color:#fff}
.cj-nuevo.rt{border-color:#a78bfa;background:#2e1065}.cj-nuevo.eq{border-color:#5eead4;background:#0f3b37}
.cj-otros{text-align:center!important;color:#a9a3c8;font-weight:800;font-size:13px;margin-top:10px}.cj-otros button{min-height:0;padding:2px 4px;color:#ddd6fe;font-weight:900;text-decoration:underline}
.cj-vacio{color:#a9a3c8;font-weight:800;text-align:center;padding:10px}
.cj-hoja{position:relative}.cj-asa{flex:none}
.cj-cuerpo{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;margin:0 -16px;padding:0 16px 8px}
.cj-pie{flex:none;display:grid;gap:6px;margin:0 -16px;padding:10px 16px 0;border-top:1px solid #ffffff1a;background:#1b1a26}
.cj-pie .cj-nuevo,.cj-pie .cj-otros{margin:0}.cj-pie .cj-x{margin:0 auto}.cj-cerrar{position:absolute;top:10px;right:12px;z-index:3;min-height:0;width:34px;height:34px;padding:0;border-radius:50%;background:#ffffff14;border:1px solid #ffffff2a;color:#fff;font-size:15px;font-weight:900}
.cj-x{display:block;margin:6px auto 0;color:#a9a3c8;font-weight:900;font-size:15px;background:none;padding:8px 20px}
</style>`);
