import { tope, DIFS, comodines } from '../juegos/comun.js';
import { JUEGOS, hoy, abrirJuego } from '../juegos.js';
import { COLORES } from './reglas.js';
import { toast, esc, $, signo } from './utiles.js';
import { S, D } from './estado.js';
import { quedan, vAnuncios, duplicarCofre, otraVez, repetirJuego } from './anuncios.js';
import { retosPorHacer, RETOS_ON, vRetos, nuevoReto, aceptarReto, jugarReto, verReto } from './retos.js';
import { abrirVivo } from './vivo.js';
import { dibujo } from '../arte.js';
// ---------- Minijuegos del día, cofre y nivel ----------
export const ESTILO_J = { trivia: ['❓', '#8b5cf6', '#4c1d95'], versiculo: ['📖', '#f59e0b', '#9a3412'], libros: ['📚', '#10b981', '#065f46'], memorama: ['🃏', '#ec4899', '#831843'], quien: ['🕵️', '#3b82f6', '#1e3a8a'] };
export function vJuegos() {
  const hechos = JUEGOS.filter((j) => S.juegos[j.id]).length;
  const R = racha();
  return `<button class="mj-banner" id="minijuegos"><span class="mj-ico">🎮</span><span class="mj-txt"><b>Minijuegos${R.n ? ` <span class="mj-racha">🔥 ${R.n}</span>` : ''}</b><small>${hechos === JUEGOS.length ? '¡Ya jugaste todos hoy!' : `${JUEGOS.length - hechos} por jugar hoy · gana hasta ${JUEGOS.reduce((a, x) => a + x.max, 0)} pts`}</small>
    <span class="mj-dots">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span>${retosPorHacer() ? `<span class="mj-retos">⚔️ ${retosPorHacer() === 1 ? 'Tienes 1 reto pendiente' : `Tienes ${retosPorHacer()} retos pendientes`}</span>` : ''}</span><span class="mj-go">›</span></button>`;
}

// Pantalla completa de minijuegos
export function faltaReinicio() {
  const ms = 864e5 - ((Date.now() - 6 * 36e5) % 864e5), h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return h ? `${h} h ${m} min` : `${m} min`;
}
// Cofre del día: al jugar los 5 minijuegos se abre y da puntos extra
export const COFRE = { id: 'cofre', n: 'Cofre del día', max: 10 };
// Probabilidad de cada premio (%) según qué tan bien jugó (puntos de los 5 juegos / máximo posible)
export const PREMIOS = [10, 7, 5, 3, 2];
export const NIVELES = [
  { min: 0.9, n: 'Excelente', p: [30, 25, 20, 15, 10] },
  { min: 0.6, n: 'Bien', p: [15, 20, 25, 25, 15] },
  { min: 0, n: 'Normal', p: [5, 10, 20, 30, 35] },
];
// El máximo depende de la dificultad que eligió en cada juego
export const nivelCofre = () => {
  const pts = JUEGOS.reduce((a, x) => a + (S.juegos[x.id]?.puntos || 0), 0), max = JUEGOS.reduce((a, x) => a + tope(x, S.juegos[x.id]?.dif || 'facil'), 0);
  return NIVELES.find((l) => pts / max >= l.min);
};
export function sortearPremio(L) { let r = Math.random() * 100; for (let i = 0; i < PREMIOS.length; i++) { r -= L.p[i]; if (r < 0) return PREMIOS[i]; } return 2; }
export function vCofre(hechos) {
  const c = S.juegos.cofre, listo = hechos === JUEGOS.length;
  if (c) return `<div class="ar-cofre abierto"><span class="cf-ico">🎉</span><div><b>¡Cofre abierto!</b><small>Ganaste +${c.puntos + (c.extra || 0)} pts extra hoy${c.doble ? ' (duplicado 🎬)' : ''}. Mañana hay otro.</small></div>${!c.doble && quedan('doble') ? `<button class="cf-go cf-ad" id="cofredoble">🎬 Duplicar +${c.puntos}</button>` : ''}</div>`;
  return `<${listo ? 'button id="abrircofre"' : 'div'} class="ar-cofre${listo ? ' listo' : ''}"><span class="cf-ico">🎁</span><div><b>${listo ? '¡Tu cofre está listo!' : `Cofre del día: ${hechos} de ${JUEGOS.length}`}</b>
    <small>${listo ? `Tócalo y gana de +2 a +10 pts · Jugaste ${nivelCofre().n.toLowerCase()}: ${nivelCofre().p[0]}% de sacar +10` : `Juega los ${JUEGOS.length} minijuegos y gana de +2 a +10 pts. ¡Si juegas mejor, más probabilidad de +10!`}</small>
    <span class="cf-pips">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span></div>${listo ? '<span class="cf-go">Abrir</span>' : ''}</${listo ? 'button' : 'div'}>`;
}
export async function abrirCofre() {
  const s = document.createElement('div'); s.className = 'cofre-anim';
  s.innerHTML = `<div class="ca-caja">🎁</div><div class="ca-txt"></div>${Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.cos(i) * (90 + (i % 5) * 30)}px;--y:${Math.sin(i * 1.7) * (90 + (i % 4) * 35) - 60}px;--c:${COLORES[i % COLORES.length]};animation-delay:1.4s"></i>`).join('')}`;
  document.body.append(s);
  const L = nivelCofre(), premio = sortearPremio(L), txt = s.querySelector('.ca-txt');
  let k = 0; const ruleta = setInterval(() => { txt.innerHTML = `<b class="ruleta">+${PREMIOS[k++ % PREMIOS.length]}</b>`; }, 90);
  try { await D.jugar(COFRE, premio, `Cofre (${L.n})`); } catch (x) { console.error(x); clearInterval(ruleta); s.remove(); return toast('No se pudo abrir el cofre. Revisa tu internet.'); }
  setTimeout(() => {
    clearInterval(ruleta); s.querySelector('.ca-caja').textContent = premio >= 7 ? '🤩' : '🎉';
    txt.innerHTML = `<b>+${premio} puntos</b><small>${premio === 10 ? '¡PREMIO MAYOR! ' : ''}Jugaste ${L.n.toLowerCase()} hoy · ${L.p[0]}% de sacar +10</small>`; s.classList.add('abierto');
  }, 1400);
  s.addEventListener('click', () => s.remove()); setTimeout(() => s.remove(), 5000);
}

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
  return localStorage.getItem('dif_' + hoy()) || 'facil';
};
// La dificultad queda fija al confirmarla (o al jugar el primero) hasta el reinicio del día (Obed)
export const difConfirmada = () => !!localStorage.getItem('difOk_' + hoy()) || JUEGOS.some((x) => S.juegos[x.id]?.dif);
export const NIVEL_INFO = {
  facil: ['Para aprender: más tiempo para leer y responder.', 'Ves el versículo junto con la pregunta y las ayudas no cuestan.', 'Hasta 4 puntos por juego.'],
  medio: ['Menos tiempo para responder.', 'Tienes ayudas: la primera gratis y la segunda hace que esa pregunta valga la mitad (o usa una 🌟).', 'Hasta 6 puntos por juego.'],
  dificil: ['Poco tiempo y preguntas en dos partes (¿en qué libro está?).', 'Todas las ayudas hacen que la pregunta valga la mitad (o usa una 🌟).', 'Hasta 8 puntos por juego.'],
  experto: ['El mínimo de tiempo, sin ayudas y sin estrellas.', 'Necesitas tener bien al menos el 40% para ganar puntos.', 'Hasta 10 puntos por juego. 🔥'],
};
// Ventanita para elegir el nivel de dificultad del día: primero eliges, lees y confirmas (Obed)
export function elegirNivel(despues) {
  if (difConfirmada() && !D.demo) return toast(`Hoy juegas en ${DIFS.find((d) => d.id === difDeHoy()).n}. Podrás cambiarlo en ${faltaReinicio()}.`);
  let sel = localStorage.getItem('dif_' + hoy()) || 'facil';
  const v = document.createElement('div'); v.className = 'nivel-pop';
  const pintar = () => {
    const D0 = DIFS.find((d) => d.id === sel);
    v.innerHTML = `<div class="np-caja"><b>Nivel de dificultad</b><small>Elige con calma: se usa en <b>todos</b> los minijuegos de hoy y al confirmarlo <b>no se puede cambiar</b> hasta mañana.</small>
      ${DIFS.map((d) => `<button data-nv="${d.id}" class="d-${d.id}${d.id === sel ? ' on' : ''}"><div><b>${d.n}</b><small>${d.d}</small></div></button>`).join('')}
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
    if (b) { sel = b.dataset.nv; return pintar(); }
    if (e.target.closest('.np-ok')) return confirmar();
    if (e.target.closest('.np-volver')) return pintar();
    if (e.target.closest('.np-si')) {
      localStorage.setItem('dif_' + hoy(), sel); localStorage.setItem('difOk_' + hoy(), '1');
      v.remove(); pintarMJ(); toast(`Listo: hoy juegas en ${DIFS.find((d) => d.id === sel).n}`); return despues?.();
    }
    if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}
export function pintarMJ() {
  const s = $('#mj'); if (!s) return;
  const ganados = Object.values(S.juegos).reduce((a, x) => a + (x.puntos || 0) + (x.extra || 0), 0), hechos = JUEGOS.filter((x) => S.juegos[x.id]).length, R = racha();
  const dif = difDeHoy(), fija = !D.demo && difConfirmada();
  const f = S.mjFiltro || 'todos', lista = JUEGOS.filter((x) => f === 'todos' || (f === 'faltan' ? !S.juegos[x.id] : S.juegos[x.id]));
  s.firstElementChild.innerHTML = `<div class="ar-top"><button class="mj-back" id="mjcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Mi liga</b> › Minijuegos</span></div>
    <h2 class="ar-tit">Minijuegos</h2><p class="ar-sub">¿Tienes 5 minutos? Juega y gana puntos para tu liga.</p>
    <div class="ar-stats">
      <div class="ar-racha${R.hoy ? '' : ' apagada'}"><span>🔥</span><b>${R.n}</b><small>${R.n === 1 ? 'día' : 'días'} de racha</small></div>
      <div class="ar-pts"><span>🏆</span><b>+${ganados}</b><small>puntos hoy</small></div>
      <div class="ar-jug"><span>🎮</span><b>${hechos}/${JUEGOS.length}</b><small>jugados</small></div>
      <div class="ar-com"><span>🌟</span><b>${comodines()}</b><small>${comodines() === 1 ? 'estrella' : 'estrellas'}</small></div>
    </div>
    ${R.hoy ? '' : `<p class="ar-aviso">${R.n ? `¡Juega hoy para no perder tu racha de ${R.n} ${R.n === 1 ? 'día' : 'días'}!` : 'Juega hoy y empieza tu racha 🔥'}</p>`}
    ${vCofre(hechos)}
    ${RETOS_ON() ? vRetos() : ''}
    <div class="ar-chips">${[['todos', '🎮 Todos', JUEGOS.length], ['faltan', '⏳ Por jugar', JUEGOS.length - hechos], ['jugados', '✅ Jugados', hechos]].map(([k, t, n]) => `<button data-mjf="${k}" class="ch-${k}${f === k ? ' on' : ''}">${t} <i>${n}</i></button>`).join('')}</div>
    ${(() => { const D0 = DIFS.find((d) => d.id === dif); return `<button class="ar-nivel d-${dif}" id="mjdif"><b>Nivel de dificultad <em>${esc(D0.n)}</em></b><i>${fija ? '🔒' : '›'}</i></button>`; })()}
    <div class="ar-lista d-${dif}${dif === 'experto' ? ' experto' : ''}">
    ${lista.length ? lista.map((x, k) => { const h = S.juegos[x.id]; return `<div class="ar-card${h ? ' hecho' : ''}" ${!h || D.demo ? `data-mj="${x.id}" role="button" tabindex="0"` : ''} style="animation-delay:${k * 60}ms">${!h && k === 0 && f !== 'jugados' ? '<span class="ar-fuego">🔥</span>' : ''}${dibujo(x.id)}
      <div class="ar-pie"><span class="ar-mini">${dibujo(x.id)}</span><div><b>${esc(x.n)}</b><small>hasta +${tope(x, dif)} pts · ${esc(x.d)}</small></div>
      ${h ? `<span class="ar-btns"><button class="ar-jugar ok" ${D.demo ? `data-mj="${x.id}"` : 'disabled'}>✓ ${signo(h.puntos + (h.extra || 0))}</button>${quedan('otra') ? `<button class="ar-jugar ad" data-otra="${x.id}">🎬 Jugar otra vez</button>` : ''}${quedan('repetir') && !h.rep && h.puntos < tope(x, h.dif || dif) ? `<button class="ar-jugar ad rep" data-rep="${x.id}">🎬 Repetir juego</button>` : ''}</span>` : `<button class="ar-jugar" data-mj="${x.id}">Jugar</button>`}</div></div>`; }).join('')
      : `<p class="ar-vacio">${f === 'faltan' ? '¡Ya jugaste todos los de hoy! 🎉 Vuelve mañana.' : 'Todavía no juegas ninguno hoy.'}</p>`}
    </div>
    <p class="ar-pie-txt">⏳ Nuevos juegos en ${faltaReinicio()} · Un intento al día por juego${D.demo ? ' · En la vista previa puedes repetir' : ''}</p>`;
  s.querySelector('.ar-stats').insertAdjacentHTML('afterend', vAnuncios());
}
export function abrirMinijuegos() {
  const s = document.createElement('div'); s.className = 'sheet full arcade'; s.id = 'mj';
  s.innerHTML = '<div role="dialog" aria-modal="true"></div>';
  s.addEventListener('click', (e) => {
    if (e.target.closest('#mjcerrar')) return s.remove();
    const fl = e.target.closest('[data-mjf]'); if (fl) { S.mjFiltro = fl.dataset.mjf; return pintarMJ(); }
    if (e.target.closest('#mjdif')) return elegirNivel();
    if (e.target.closest('#abrircofre')) return abrirCofre();
    if (e.target.closest('#cofredoble')) return duplicarCofre();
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
    const c = e.target.closest('[data-mj]'); if (!c) return;
    const J = JUEGOS.find((x) => x.id === c.dataset.mj);
    if (!difConfirmada()) return elegirNivel(() => jugarJuego(J)); // primero confirmar la dificultad
    jugarJuego(J);
  });
  document.body.append(s); pintarMJ();
}
// Abre un minijuego. modo: undefined = partida normal; 'repetir' / 'otra' = partida extra por anuncio
export function jugarJuego(J, modo) {
  const extraTxt = { repetir: '🎬 <b>Partida repetida por anuncio.</b> Cuenta tu <b>mejor resultado</b> de hoy en este juego (no se suman los dos). No da estrellas.', otra: '🎬 <b>Partida extra por anuncio.</b> Los puntos que ganes <b>se suman</b> a los de hoy. No da estrellas.' }[modo];
  abrirJuego(J.id, (p, r, d) => D.jugar(J, p, r, d, modo || undefined), {
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: difDeHoy(), full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id),
    sinEstrellas: !!modo, aviso: extraTxt,
    // Al terminar la partida normal: ofrecer repetirla viendo un anuncio (2 al día, una vez por juego)
    alFinal: modo ? null : (fin, { p, cerrar }) => {
      if (!quedan('repetir') || p >= tope(J, difDeHoy())) return;
      fin.querySelector('#jcerrar').insertAdjacentHTML('beforebegin', `<button class="btn ad" id="jrepad">🎬 Repetir este juego (te ${quedan('repetir') === 1 ? 'queda 1' : `quedan ${quedan('repetir')}`})</button><small class="jadnota">Ves un anuncio y lo juegas otra vez: cuenta tu mejor resultado.</small>`);
      fin.querySelector('#jrepad').onclick = () => repetirJuego(J, cerrar);
    },
  });
}
