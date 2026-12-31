import { tope, DIFS, comodines } from '../juegos/comun.js';
import { JUEGOS, hoy, abrirJuego } from '../juegos.js';
import { COLORES } from './reglas.js';
import { toast, esc, $, signo, dosToques } from './utiles.js';
import { S, D } from './estado.js';
import { quedan, vAnuncios, duplicarCofre, otraVez, repetirJuego } from './anuncios.js';
import { retosPorHacer, RETOS_ON, vRetos, nuevoReto, aceptarReto, jugarReto, verReto } from './retos.js';
import { resultadosNuevos } from './resultados.js';
import { abrirVivo } from './vivo.js';
import { EQUIPO_ON, vEquipo, vRecord, clicEquipo, equipoPorHacer } from './equipo.js';
import { dibujo } from '../arte.js';
import { esDoble, mas, hasta, oro, sinDoble } from './dias-dobles.js';
import { vLetrero, botonRepetir, repetirConEstrellas, repesQuedan } from './dobles.js';
import { avisosTarjeta, comoJugar, conAmigosOn } from './como-jugar.js';
import { CAND, difAbierta, topeAbierta, vSiguiente, ventanaSiguiente, vSello, infoSello, anotarPartida, retosAbiertos, vPruebas, clicPrueba, seccionEquipoAbierta } from './desbloqueo.js';
import { vCofre, abrirCofre } from './cofre.js';
import { vDiaExtra, usarDiaExtra } from './dia-extra.js';
// ---------- Minijuegos del día y nivel ----------
export const ESTILO_J = { trivia: ['❓', '#8b5cf6', '#4c1d95'], versiculo: ['📖', '#f59e0b', '#9a3412'], libros: ['📚', '#10b981', '#065f46'], memorama: ['🃏', '#ec4899', '#831843'], quien: ['🕵️', '#3b82f6', '#1e3a8a'] };
export function vJuegos() {
  const hechos = JUEGOS.filter((j) => S.juegos[j.id]).length;
  const R = racha();
  return `<button class="mj-banner" id="minijuegos"><span class="mj-ico">🎮</span><span class="mj-txt"><b>Minijuegos${R.n ? ` <span class="mj-racha">🔥 ${R.n}</span>` : ''}</b><small>${hechos === JUEGOS.length ? '¡Ya jugaste todos hoy!' : `${JUEGOS.length - hechos} por jugar hoy · ${esDoble() ? 'Días dobles: ' : ''}gana hasta ${esDoble() ? `<b class="dd-n">${JUEGOS.reduce((a, x) => a + x.max, 0) * 2}</b>` : JUEGOS.reduce((a, x) => a + x.max, 0)} pts`}</small>
    <span class="mj-dots">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span>${retosPorHacer() ? `<span class="mj-retos">⚔️ ${retosPorHacer() === 1 ? 'Tienes 1 reto pendiente' : `Tienes ${retosPorHacer()} retos pendientes`}</span>` : ''}</span><span class="mj-go">›</span></button>`;
}

// Pantalla completa de minijuegos
export function faltaReinicio() {
  const ms = 864e5 - ((Date.now() - 6 * 36e5) % 864e5), h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return h ? `${h} h ${m} min` : `${m} min`;
}
// Vuelta del día: 1 normal; 2 o más después de usar un Día extra (la dificultad se escoge otra vez en cada vuelta)
export const vueltaHoy = () => (S.extras?.dia === hoy() ? S.extras.v : 1);
export const claveDia = () => (vueltaHoy() > 1 ? `${hoy()}_${vueltaHoy()}` : hoy());
export function racha() {
  const dias = S.diasJugados || new Set(); let d = hoy(); if (!dias.has(d)) d--;
  let n = 0; while (dias.has(d)) { n++; d--; }
  return { n, hoy: dias.has(hoy()) };
}
// Dificultad del día: la eligen arriba de los minijuegos y vale para todos los de hoy.
// Cuando ya jugaron uno, se queda fija hasta mañana.
export const difDeHoy = () => {
  const jugada = JUEGOS.map((x) => S.juegos[x.id]?.dif).find(Boolean);
  if (jugada && !D.demo) return jugada;
  return topeAbierta(localStorage.getItem('dif_' + claveDia()) || 'facil');
};
// La dificultad queda fija al confirmarla (o al jugar el primero) hasta el reinicio del día (Obed)
export const difConfirmada = () => !!localStorage.getItem('difOk_' + claveDia()) || JUEGOS.some((x) => S.juegos[x.id]?.dif);
export const NIVEL_INFO = {
  facil: ['Para aprender: más tiempo para leer y responder.', 'Ves el versículo junto con la pregunta y las ayudas no cuestan.', 'Hasta 4 puntos por juego.'],
  medio: ['Menos tiempo para responder.', 'Tienes ayudas: la primera gratis y la segunda hace que esa pregunta valga la mitad (o usa una 🌟).', 'Hasta 6 puntos por juego.'],
  dificil: ['Poco tiempo y preguntas en dos partes (¿en qué libro está?).', 'Todas las ayudas hacen que la pregunta valga la mitad (o usa una 🌟).', 'Hasta 8 puntos por juego.'],
  experto: ['El mínimo de tiempo, sin ayudas y sin estrellas.', 'Necesitas tener bien al menos el 40% para ganar puntos.', 'Hasta 10 puntos por juego. 🔥'],
};
// Ventanita para elegir el nivel de dificultad del día: primero eliges, lees y confirmas (Obed)
export function elegirNivel(despues) {
  if (difConfirmada() && !D.demo) return toast(`Hoy juegas en ${DIFS.find((d) => d.id === difDeHoy()).n}. Podrás cambiarlo en ${faltaReinicio()}.`);
  let sel = topeAbierta(localStorage.getItem('dif_' + claveDia()) || 'facil');
  const v = document.createElement('div'); v.className = 'nivel-pop';
  const pintar = () => {
    const D0 = DIFS.find((d) => d.id === sel);
    v.innerHTML = `<div class="np-caja"><b>Nivel de dificultad</b><small>Elige con calma: se usa en <b>todos</b> los minijuegos de hoy y al confirmarlo <b>no se puede cambiar</b> hasta mañana.</small>
      ${DIFS.map((d) => `<button data-nv="${d.id}" class="d-${d.id}${d.id === sel ? ' on' : ''}${difAbierta(d.id) ? '' : ' cerrada'}"><div><b>${d.n}</b><small>${d.d}</small></div>${difAbierta(d.id) ? '' : `<span class="db-cand">${CAND}</span>`}</button>`).join('')}
      <div class="np-info d-${sel}"><b>${esc(D0.n)}</b><ul>${NIVEL_INFO[sel].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <button class="btn np-ok d-${sel}">Confirmar dificultad: ${esc(D0.n)}</button><button class="np-x">Cancelar</button></div>`;
  };
  const confirmar = () => {
    const D0 = DIFS.find((d) => d.id === sel);
    v.innerHTML = `<div class="np-caja np-seguro d-${sel}"><b>¿Seguro que quieres jugar hoy en ${esc(D0.n)}?</b>
      <small>Todos los minijuegos de hoy serán en <b>${esc(D0.n)}</b> y <b>no podrás cambiarla</b> hasta el reinicio del día (en ${faltaReinicio()}).</small>
      <button class="btn np-si">Sí, jugar en ${esc(D0.n)}</button><button class="np-volver np-x">Volver a elegir</button></div>`;
  };
  pintar();
  v.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nv]');
    if (b && !difAbierta(b.dataset.nv)) return ventanaSiguiente(b.dataset.nv); // cerrada: al picarla explica cómo abrirla
    if (b) { sel = b.dataset.nv; return pintar(); }
    if (e.target.closest('.np-ok')) return confirmar();
    if (e.target.closest('.np-volver')) return pintar();
    if (e.target.closest('.np-si')) {
      localStorage.setItem('dif_' + claveDia(), sel); localStorage.setItem('difOk_' + claveDia(), '1');
      v.remove(); pintarMJ(); toast(`Listo: hoy juegas en ${DIFS.find((d) => d.id === sel).n}`); return despues?.();
    }
    if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}
export function pintarMJ() {
  const s = $('#mj'); if (!s) return;
  s.classList.toggle('dd-todo', esDoble()); // marco dorado en Días dobles
  const ganados = Object.values(S.juegos).reduce((a, x) => a + (x.puntos || 0) + (x.extra || 0), S.antesHoy || 0), hechos = JUEGOS.filter((x) => S.juegos[x.id]).length, R = racha();
  const dif = difDeHoy(), fija = !D.demo && difConfirmada();
  const f = S.mjFiltro || 'todos', lista = JUEGOS.filter((x) => f === 'todos' || (f === 'faltan' ? !S.juegos[x.id] : S.juegos[x.id]));
  s.firstElementChild.innerHTML = `<div class="ar-top"><button class="mj-back" id="mjcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Mi liga</b> › Minijuegos</span></div>
    <h2 class="ar-tit">Minijuegos</h2><p class="ar-sub">¿Tienes 5 minutos? Juega y gana puntos para tu liga.</p>${vLetrero()}
    <div class="ar-stats">
      <div class="ar-racha${R.hoy ? '' : ' apagada'}"><span>🔥</span><b>${R.n}</b><small>${R.n === 1 ? 'día' : 'días'} de racha</small></div>
      <div class="ar-pts${esDoble() ? ' dob' : ''}"><span>🏆</span><b>${esDoble() ? oro(`+${ganados}`) : `+${ganados}`}</b><small>puntos hoy</small></div>
      <div class="ar-jug"><span>🎮</span><b>${hechos}/${JUEGOS.length}</b><small>jugados</small></div>
      <div class="ar-com"><span>🌟</span><b>${comodines()}</b><small>${comodines() === 1 ? 'estrella' : 'estrellas'}</small></div>
    </div>
    ${R.hoy ? '' : `<p class="ar-aviso">${R.n ? `¡Juega hoy para no perder tu racha de ${R.n} ${R.n === 1 ? 'día' : 'días'}!` : 'Juega hoy y empieza tu racha 🔥'}</p>`}
    ${vCofre(hechos)}${vDiaExtra()}
    <div class="ar-chips">${[['todos', '🎮 Todos', JUEGOS.length], ['faltan', '⏳ Por jugar', JUEGOS.length - hechos], ['jugados', '✅ Jugados', hechos]].map(([k, t, n]) => `<button data-mjf="${k}" class="ch-${k}${f === k ? ' on' : ''}">${t} <i>${n}</i></button>`).join('')}</div>
    ${(() => { const D0 = DIFS.find((d) => d.id === dif); return `<button class="ar-nivel d-${dif}" id="mjdif"><b>Nivel de dificultad <em>${esc(D0.n)}</em></b>${vSiguiente() || `<i>${fija ? '🔒' : '›'}</i>`}</button>`; })()}
    <div class="ar-lista d-${dif}${dif === 'experto' ? ' experto' : ''}">
    ${lista.length ? lista.map((x, k) => { const h = S.juegos[x.id]; return `<div class="ar-card${h ? ' hecho' : ''}" ${!h || D.demo ? `data-mj="${x.id}" role="button" tabindex="0"` : ''} style="animation-delay:${k * 60}ms">${!h && k === 0 && f !== 'jugados' ? '<span class="ar-fuego">🔥</span>' : ''}${vSello(x.id, dif)}${dibujo(x.id)}
      <div class="ar-pie"><span class="ar-mini">${dibujo(x.id)}</span><div><b>${esc(x.n)}</b><small class="dd-pie">${hasta(tope(x, dif))} · ${esc(x.d)}</small>${vRecord(x.id, dif)}${avisosTarjeta(x.id)}</div>
      ${h ? `<span class="ar-btns"><button class="ar-jugar ok" ${D.demo ? `data-mj="${x.id}"` : 'disabled'}>✓ ${esDoble() && h.puntos + (h.extra || 0) > 0 ? oro(signo(h.puntos + (h.extra || 0))) : signo(h.puntos + (h.extra || 0))}</button>${quedan('otra') ? `<button class="ar-jugar ad" data-otra="${x.id}">🎬 Jugar otra vez</button>` : ''}${quedan('repetir') && !h.rep && sinDoble(h.puntos) < tope(x, h.dif || dif) ? `<button class="ar-jugar ad rep" data-rep="${x.id}">🎬 Repetir juego</button>` : ''}${botonRepetir(x.id)}</span>` : `<button class="ar-jugar" data-mj="${x.id}">Jugar</button>`}</div></div>`; }).join('')
      : `<p class="ar-vacio">${f === 'faltan' ? '¡Ya jugaste todos los de hoy! 🎉 Vuelve mañana.' : 'Todavía no juegas ninguno hoy.'}</p>`}
    </div>
    <p class="ar-pie-txt">⏳ Nuevos juegos en ${faltaReinicio()} · Un intento al día por juego${D.demo ? ' · En la vista previa puedes repetir' : ''}</p>
    ${vPruebas()}
    ${barraAmigos()}`;
  s.querySelector('.ar-stats').insertAdjacentHTML('afterend', vAnuncios());
}
// Barra fija abajo con "Con un amigo" y "Retos" (Obed 2026-12-22): botones chiquitos que abren directo
// la lista de invitaciones o retos (la misma de "¿Cómo quieres jugar?", pero de todos los juegos)
function barraAmigos() {
  const its = [EQUIPO_ON() && ['eq', '🤝', 'Con un amigo', equipoPorHacer()], RETOS_ON() && ['rt', '⚔️', 'Arena', retosPorHacer() + resultadosNuevos()]].filter(Boolean);
  if (!its.length) return '';
  const cerr = (k) => (k === 'rt' && !retosAbiertos()) || (k === 'eq' && !seccionEquipoAbierta());
  return `<div class="mj-dock"><div class="mj-dbar">${its.map(([k, ico, txt, n]) => `<button class="plg plg-${k}${cerr(k) ? ' cerrada' : ''}" data-plg="${k}"><span class="plg-i">${cerr(k) ? '🔒' : ico}</span><b>${txt}</b>${n ? `<em class="plg-n">${k === 'rt' ? '🔥' : ''}${n}</em>` : ''}</button>`).join('')}</div></div>`;
}
export function abrirMinijuegos() {
  const s = document.createElement('div'); s.className = 'sheet full arcade'; s.id = 'mj';
  s.innerHTML = '<div role="dialog" aria-modal="true"></div>';
  s.addEventListener('click', (e) => {
    if (e.target.closest('#mjcerrar')) return s.remove();
    const fl = e.target.closest('[data-mjf]'); if (fl) { S.mjFiltro = fl.dataset.mjf; return pintarMJ(); }
    const pb = e.target.closest('[data-dbp]'); if (pb) { clicPrueba(pb.dataset.dbp); return pintarMJ(); }
    const se = e.target.closest('[data-dbsello]'); if (se) { e.stopPropagation(); return infoSello(se); }
    if (e.target.closest('#mjdif')) return elegirNivel();
    if (e.target.closest('#abrircofre')) return abrirCofre();
    if (e.target.closest('#dxusar')) return usarDiaExtra();
    if (e.target.closest('#cofredoble')) return duplicarCofre();
    const pl = e.target.closest('[data-plg]'); if (pl) { return comoJugar(null, pl.dataset.plg); }
    const eq = e.target.closest('[data-eqnuevo],[data-eqok],[data-eqno],[data-eqabrir]'); if (eq) { e.stopPropagation(); return clicEquipo(eq.dataset); }
    const rt = e.target.closest('[data-rnuevo],[data-racept],[data-rno],[data-rjugar],[data-rver],[data-rvivo]');
    if (rt) {
      e.stopPropagation(); const d = rt.dataset, r = (S.retos || []).find((x) => x.id === (d.racept || d.rno || d.rjugar || d.rver || d.rvivo));
      if (d.rnuevo) return nuevoReto(d.rnuevo);
      if (!r) return;
      if (d.racept) return aceptarReto(r);
      if (d.rno) return D.retoSet(r.id, { estado: 'rechazado' }).then(() => toast('Reto rechazado'));
      if (d.rjugar) return jugarReto(r);
      if (d.rver) return verReto(r);
      if (d.rvivo) return abrirVivo(r.id);
    }
    const o = e.target.closest('[data-otra]'); if (o) { e.stopPropagation(); return otraVez(JUEGOS.find((x) => x.id === o.dataset.otra)); }
    const rp = e.target.closest('[data-rep]'); if (rp) { e.stopPropagation(); return repetirJuego(JUEGOS.find((x) => x.id === rp.dataset.rep)); }
    const cj = e.target.closest('[data-cj]'); if (cj) { e.stopPropagation(); return comoJugar(cj.dataset.cj); }
    const c = e.target.closest('[data-mj]'); if (!c) return;
    const J = JUEGOS.find((x) => x.id === c.dataset.mj);
    if (conAmigosOn()) return comoJugar(J.id); // "¿Cómo quieres jugar?": solo, con un amigo o reto (Obed 2026-12-22)
    if (!difConfirmada()) return elegirNivel(() => jugarJuego(J)); // primero confirmar la dificultad
    jugarJuego(J);
  });
  document.body.append(s); pintarMJ();
}
// Abre un minijuego. modo: undefined = partida normal; 'repetir' / 'otra' = partida extra por anuncio; 'estrella' = repetición pagada con estrellas
export function jugarJuego(J, modo, siFalla) {
  const dia = hoy();
  const extraTxt = { repetir: '🎬 <b>Partida repetida por anuncio.</b> Cuenta tu <b>mejor resultado</b> de hoy en este juego (no se suman los dos). No da estrellas.', otra: '🎬 <b>Partida extra por anuncio.</b> Los puntos que ganes <b>se suman</b> a los de hoy. No da estrellas.' }[modo];
  abrirJuego(J.id, async (p, r, d) => { try { await D.jugar(J, p, r, d, modo || undefined, modo ? dia : undefined); } catch (x) { siFalla?.(); throw x; } }, {
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: difDeHoy(), full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id),
    directo: modo === 'estrella', sinEstrellas: !!modo || vueltaHoy() > 1, aviso: extraTxt, alTerminar: (x) => anotarPartida(J, x.dif, x),
    // Al terminar la partida normal: ofrecer repetirla viendo un anuncio (2 al día, una vez por juego)
    alFinal: modo ? null : (fin, { p, cerrar }) => {
      if (repesQuedan()) {
        fin.querySelector('#jcerrar').insertAdjacentHTML('beforebegin', `${botonRepetir('').replace('ar-jugar dd-star', `btn dd-fin-b${esDoble() ? ' dd-cta' : ''}`).replace('data-estrella=""', 'id="jrepest"')}<small class="jadnota">Te ${repesQuedan() === 1 ? 'queda 1 repetición' : `quedan ${repesQuedan()} repeticiones`}${esDoble() ? '' : ' esta semana'}. Los puntos se suman.</small>`);
        fin.querySelector('#jrepest').onclick = () => repetirConEstrellas(J, cerrar);
      }
      if (!quedan('repetir') || p >= tope(J, difDeHoy())) return;
      fin.querySelector('#jcerrar').insertAdjacentHTML('beforebegin', `<button class="btn ad" id="jrepad">🎬 Repetir este juego (te ${quedan('repetir') === 1 ? 'queda 1' : `quedan ${quedan('repetir')}`})</button><small class="jadnota">Ves un anuncio y lo juegas otra vez: cuenta tu mejor resultado.</small>`);
      fin.querySelector('#jrepad').onclick = () => repetirJuego(J, cerrar);
    },
  });
}
