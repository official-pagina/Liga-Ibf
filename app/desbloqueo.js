import { DIFS, leerMem, guardarMem, tope } from '../juegos/comun.js';
import { JUEGOS } from '../juegos.js';
import { LIGAS } from './reglas.js';
import { esc, dosToques } from './utiles.js';
import { S, D } from './estado.js';
import { sonar } from './sonidos.js';
import { dibujo } from '../arte.js';
import { difDeHoy, pintarMJ } from './minijuegos.js';
// ---------- Desbloquear dificultades y retos (idea de Obed, 2026-12-22) ----------
// Todos empiezan en Fácil. La siguiente dificultad se abre con partidas PERFECTAS jugadas SOLO, sin ninguna ayuda
// (ni las gratis) ni estrellas, en los PIDE juegos de la dificultad anterior, aunque sea en días distintos.
// Lo jugado en equipo o en reto no cuenta. La Arena (retos) se abre al llegar a liga Oro y ya no se cierra (Obed 2026-12-22, antes Cristal).
// Jugar con un amigo: cada minijuego se abre al jugarlo SOLO una vez (y hay que tener al menos un amigo).
export const PIDE = 5; // Obed eligió los 5 juegos (2026-12-22)
export const LIGA_RETOS = LIGAS.find((l) => l.n === 'Oro');
const K = 'desbloqueo_v1', IDS = DIFS.map((d) => d.id), nomDif = (i) => DIFS[i].n;
const leer = () => { try { return { nivel: 0, ok: {}, ...JSON.parse(leerMem(K) || '{}') }; } catch { return { nivel: 0, ok: {} }; } };
const guardar = (st) => guardarMem(K, JSON.stringify(st));

// Administradores (líderes): todas las dificultades abiertas. En la vista previa no, para poder ver los candados.
const esAdmin = () => !!D && !D.demo && !!D.admin;
// La dificultad más alta que tiene abierta (0 = Fácil). Todos empiezan en Fácil, aunque antes ya jugaran una más alta (Obed 2026-12-22).
export const nivelAbierto = () => (esAdmin() ? IDS.length - 1 : leer().nivel || 0);
export const difAbierta = (id) => IDS.indexOf(id) <= nivelAbierto();
// La dificultad pedida o, si todavía no la abre, la más alta que sí tiene
export const topeAbierta = (id) => IDS[Math.min(Math.max(0, IDS.indexOf(id)), nivelAbierto())];
const perfectosDe = (i, st = leer()) => (st.ok[IDS[i]] || []).filter((id) => JUEGOS.some((j) => j.id === id));

// Al terminar una partida normal (solo): guarda el avance y regresa qué se muestra (Obed 2026-12-22):
//  fiesta = ventana de felicidades, SOLO si fue perfecto y sin ayudas; nota = si no, un consejo chiquito al final de cómo hacerlo perfecto
export function anotarPartida(J, dif, { perfecto, ayudas }) {
  const st = leer(), i = IDS.indexOf(dif), admin = esAdmin();
  if (!admin) st.nivel = Math.max(st.nivel, i);
  const sig = i + 1, falta = !admin && sig < IDS.length && st.nivel < sig, logro = perfecto && !ayudas;
  const eqAntes = equipoAbierto(J.id), secAntes = seccionEquipoAbierta();
  st.solo = { ...(st.solo || {}), [J.id]: 1 }; // ya lo jugó solo: puede jugarlo con un amigo
  if (logro) st.ok[dif] = [...new Set([...(st.ok[dif] || []), J.id])];
  const ok = perfectosDe(i, st), abrio = falta && ok.length >= PIDE;
  if (abrio) st.nivel = sig;
  // Animación del candado cada vez que se abre uno (Obed 2026-12-22)
  if (abrio) romperCandado({ color: COL_NIV[IDS[sig]], titulo: `Desbloqueaste ${nomDif(sig)}`, sub: 'Ya puedes elegirlo como tu dificultad del día' });
  guardar(st);
  // Con un amigo: al jugar los 5 se abre la sección de abajo; antes, solo ese juego
  if (!secAntes && seccionEquipoAbierta()) romperCandado({ color: '#14b8a6', titulo: '¡Desbloqueaste Con un amigo!', sub: '🤝 Ya puedes jugar en equipo los 5 minijuegos' });
  else if (!eqAntes) romperCandado({ color: '#14b8a6', titulo: `Ya puedes jugar ${J.n} con un amigo`, sub: `🤝 Juega los 5 para abrir la sección Con un amigo (${JUEGOS.filter((j) => equipoAbierto(j.id)).length}/5)` });
  if (!logro) return { nota: `<div class="db-tip"><span>💡</span><div><b>${perfecto ? 'Acertaste todo, pero usaste ayuda' : 'Cómo hacerlo perfecto'}</b><p>${perfecto ? 'Hazlo sin ayudas ni estrellas' : `Acierta todo${i < IDS.length - 1 ? ', sin ayudas ni estrellas' : ''}`}${falta ? ` y contará para pasar al nivel ${esc(nomDif(sig))}` : ''}.</p></div></div>` };
  const col = ['#facc15', '#22c55e', '#60a5fa', '#f472b6', '#fb923c'];
  return { fiesta: (puntos, extra) => `<div class="db-conf" aria-hidden="true">${Array.from({ length: 60 }, (_, k) => `<i style="left:${(k * 37) % 98}%;background:${col[k % 5]};--g:${360 + (k * 83) % 540}deg;--x:${((k * 29) % 90) - 45}px;animation-duration:${2600 + (k * 131) % 1500}ms;animation-delay:${(k * 47) % 2300}ms"></i>`).join('')}</div>
    <div class="jfin db-fin d-${IDS[Math.min(sig, IDS.length - 1)]}"><div class="db-pal">${PALO}</div><b>¡Felicidades!</b><p>Has completado el juego perfecto</p><strong>+${puntos} puntos</strong>${extra}
    ${abrio ? `<div class="db-abrio">🔓 Desbloqueaste nivel <b>${esc(nomDif(sig))}</b></div>` : ''}${falta ? `${dibujos(ok)}<small>${abrio ? 'Ya puedes elegirlo como tu dificultad del día' : `${ok.length} de ${PIDE} para pasar al nivel ${esc(nomDif(sig))}`}</small>` : '<small>Vuelve mañana para jugar otra vez.</small>'}
    <button class="btn" id="jcerrar">Listo</button></div>` };
}

// Los 5 juegos con ✓ en los que ya logró perfecto
const dibujos = (ok) => `<span class="db-js">${JUEGOS.map((j) => `<span class="db-j${ok.includes(j.id) ? ' ok' : ''}" title="${esc(j.n)}">${dibujo(j.id)}</span>`).join('')}</span>`;
// Diseño minimalista (Obed 2026-12-22): en el renglón de dificultad "🔒 Intermedio 2/5" y en cada juego un botoncito en la esquina
export const CAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>';
const PALO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2L18.5 8"/></svg>';
export function vSiguiente() {
  const i = nivelAbierto(), sig = i + 1; if (sig >= IDS.length) return '';
  return `<span class="db-sig d-${IDS[sig]}">${CAND}${esc(nomDif(sig))} <u>${Math.min(perfectosDe(i).length, PIDE)}/${PIDE}</u></span>`;
}
// Al picar una dificultad cerrada (Obed 2026-12-22): si es la que sigue, cómo pasar; si se saltó una, cuál desbloquear primero
export function ventanaSiguiente(id) {
  const i = nivelAbierto(), sig = i + 1, k = id ? IDS.indexOf(id) : sig; if (sig >= IDS.length) return;
  const antes = IDS.slice(sig, k).map((_, n) => `<b>${esc(nomDif(sig + n))}</b>`).join(' y ');
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = k > sig ? `<div class="np-caja db-sv d-${IDS[sig]}"><b>Desbloquea primero ${esc(nomDif(sig))}</b><small>Para jugar en ${esc(nomDif(k))} antes tienes que desbloquear ${antes}.</small><button class="btn np-x2">Entendido</button></div>`
    : `<div class="np-caja db-sv d-${IDS[sig]}"><b>Pasa a ${esc(nomDif(sig))}</b><small>Haz perfectos los ${PIDE} juegos en ${esc(nomDif(i))}, jugando solo y sin ayudas ni estrellas. Puede ser en días distintos.</small>${dibujos(perfectosDe(i))}<button class="btn np-x2">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x2')) v.remove(); });
  document.body.append(v);
}
// Botoncito con letras (Obed las eligió en vez de iconos): "Falta" en rojo, "Completado" con el color del siguiente nivel = ya lo hizo perfecto. Solo sale si hoy juega en su nivel más alto (en uno más bajo no suma)
export function vSello(juego, dif) {
  const i = nivelAbierto(), sig = i + 1; if (sig >= IDS.length || IDS[i] !== dif) return '';
  const ok = perfectosDe(i).includes(juego);
  return `<button class="db-sello d-${IDS[sig]}${ok ? ' ok' : ''}" data-dbsello="${juego}" ><span>${ok ? 'Completado' : 'Falta'}</span></button>`;
}
// Mensajito junto al iconito; se quita solo o al tocar otra cosa
export function infoSello(b) {
  const ya = document.querySelector('.db-globo'), mismo = ya?.parentElement === b.parentElement; ya?.remove(); if (mismo) return;
  const sig = nomDif(nivelAbierto() + 1), g = document.createElement('div'), ok = b.classList.contains('ok');
  g.className = `db-globo${ok ? ' ok' : ''}`; g.innerHTML = ok ? `<b>Completado</b> Este juego ya cuenta para pasar a ${esc(sig)}.` : `<b>Falta</b> Juega perfecto y sin ayudas para desbloquear ${esc(sig)}.`;
  b.parentElement.append(g);
  const quitar = (e) => { if (e?.target.closest?.('[data-dbsello]')) return; g.remove(); document.removeEventListener('pointerdown', quitar, true); };
  document.addEventListener('pointerdown', quitar, true); setTimeout(quitar, 4500);
}

// ---------- Retos (Arena): se abren en liga Oro ----------
// Si ya llegó una vez, se queda abierto aunque baje de puntos (las entradas de los retos restan puntos)
export function puedeRetos(u) {
  if (!u) return false;
  if ((u.puntos || 0) >= LIGA_RETOS.min || u.arena || u.cristal) return true;
  return u.uid === S.yo?.uid && !!leer().retos;
}
export function retosAbiertos() {
  if (D?.demo && localStorage.getItem('dbSinRetos')) return false; // botón de prueba
  const si = puedeRetos(S.yo);
  if (si) { const st = leer(); if (!st.retos) { st.retos = 1; guardar(st); romperCandado({ color: '#fbbf24', titulo: '¡La Arena está abierta!', sub: '⚔️ Ya puedes retar a tus amigos' }); } }
  return si;
}
export const ptsRetos = () => (D?.demo && localStorage.getItem('dbSinRetos') ? 540 : S.yo?.puntos || 0);
export const barraRetos = () => `<span class="db-barra"><i style="width:${Math.min(100, Math.round((ptsRetos() / LIGA_RETOS.min) * 100))}%"></i></span>`;
const num = (n) => n.toLocaleString('es-MX');
export const faltaRetos = () => `Te faltan ${num(Math.max(0, LIGA_RETOS.min - ptsRetos()))} puntos`;
export function ventanaRetos() {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja db-ret"><img src="escudos/${LIGA_RETOS.img}.png" alt=""><b>🔒 La Arena se abre en liga ${esc(LIGA_RETOS.n)}</b>
    <small>Cuando llegues a ${num(LIGA_RETOS.min)} puntos podrás retar a tus amigos y ganar premios. Ya no se vuelve a cerrar.</small>
    ${barraRetos()}<div class="db-cta"><span>${num(ptsRetos())} de ${num(LIGA_RETOS.min)}</span><span>${faltaRetos()}</span></div>
    <button class="btn np-x2">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x2')) v.remove(); });
  document.body.append(v);
}

// ---------- Jugar con un amigo (Obed 2026-12-22): ese minijuego se abre al jugarlo solo una vez ----------
// En la vista previa queda abierto, salvo con el botón de prueba (para no estorbar al probar el modo en equipo)
export const equipoAbierto = (id) => esAdmin() || (D?.demo && !localStorage.getItem('dbEqCerrado')) || !!leer().solo?.[id];
export function ventanaEquipo(J) {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja db-sv db-eqv"><span class="db-eqi">${dibujo(J.id)}<i>${CAND}</i></span><b>Juega ${esc(J.n)} una vez solo</b>
    <small>Así conoces las reglas antes de jugarlo con un amigo. En cuanto lo termines, se abre para jugar en equipo.</small>
    <button class="btn np-x2">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x2')) v.remove(); });
  document.body.append(v);
}
// La sección "Con un amigo" (botón de abajo) se abre al jugar solo los 5 minijuegos al menos una vez (Obed 2026-12-22)
export const seccionEquipoAbierta = () => JUEGOS.every((j) => equipoAbierto(j.id));
export function ventanaSeccionEquipo() {
  const ok = JUEGOS.filter((j) => equipoAbierto(j.id)).map((j) => j.id);
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja db-sv db-eqv" style="--nc:#14b8a6"><span class="db-eqi db-eqa">🔒</span><b>Juega los 5 minijuegos para desbloquear Con un amigo</b>
    <small>Juega cada minijuego solo al menos una vez. Cada juego que ya jugaste se puede jugar con un amigo desde su tarjeta.</small>
    ${dibujos(ok)}<small><b>${ok.length} de ${JUEGOS.length}</b> jugados</small><button class="btn np-x2">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x2')) v.remove(); });
  document.body.append(v);
}
// Sin amigos todavía: aviso con botón que lleva a Comunidad
export function ventanaSinAmigos() {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja db-sv db-eqv"><span class="db-eqi db-eqa">🤝</span><b>Añade a un amigo para jugar con él</b>
    <small>Busca a tus amigos en Comunidad y mándales solicitud. Cuando te acepten, podrán jugar en equipo.</small>
    <button class="btn" data-dbamigos="1">👥 Ir a Comunidad</button><button class="btn sec np-x2">Ahora no</button></div>`;
  v.addEventListener('click', (e) => {
    if (e.target.closest('[data-dbamigos]')) { document.querySelectorAll('.nivel-pop,.cj-fondo,.sheet').forEach((x) => x.remove()); S.tab = 'miembros'; document.body.classList.remove('eq-con-tira'); import('./estado.js').then((m) => m.render()); scrollTo(0, 0); return; }
    if (e.target === v || e.target.closest('.np-x2')) v.remove();
  });
  document.body.append(v);
}

// ---------- Animación al abrir un candado (Obed 2026-12-22): brilla, se abre, se rompe en pedazos y desaparece ----------
const COL_NIV = { intermedio: '#facc15', dificil: '#fb923c', experto: '#ef4444' };
let colaCand = Promise.resolve();
export function romperCandado({ color = '#facc15', titulo = '', sub = '' } = {}) {
  const libre = () => new Promise((si) => { const ver = () => (document.querySelector('.tm-pag') ? setTimeout(ver, 500) : si()); ver(); }); // espera a que acepte los términos
  colaCand = colaCand.then(libre).then(() => new Promise((listo) => setTimeout(() => {
    const v = document.createElement('div'); v.className = 'db-lk'; v.style.setProperty('--lc', color);
    const piezas = Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * Math.PI * 2 + 0.3; return `<i style="--dx:${Math.round(Math.cos(a) * (90 + (k % 3) * 30))}px;--dy:${Math.round(Math.sin(a) * (80 + (k % 2) * 40))}px;--r:${(k % 2 ? 1 : -1) * (120 + k * 40)}deg;--d:${(k % 3) * 0.04}s"></i>`; }).join('');
    v.innerHTML = `<div class="db-lk-c"><div class="db-lk-luz"></div><svg class="db-lk-g" viewBox="0 0 100 100"><path class="db-lk-arco" d="M32 48V32a18 18 0 0 1 36 0v16" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><rect class="db-lk-cuerpo" x="20" y="46" width="60" height="44" rx="11" fill="currentColor"/><circle cx="50" cy="66" r="6" fill="#0008"/><rect x="47" y="68" width="6" height="11" rx="3" fill="#0008"/></svg><div class="db-lk-pz">${piezas}</div></div>
      <div class="db-lk-t"><b>🔓 ${esc(titulo)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
    const fin = () => { if (!v.isConnected) return; v.classList.add('fuera'); setTimeout(() => { v.remove(); listo(); }, 400); };
    document.body.append(v); const calla = sonar('candado'); dosToques(v, () => { calla(); fin(); }); setTimeout(fin, 3600);
  }, 700)));
}

// ---------- Solo en la vista previa: botones para probar los candados ----------
export function vPruebas() {
  if (!D?.demo) return '';
  return `<div class="db-prueba"><b>🧪 Probar candados (solo en esta vista previa)</b><div><button data-dbp="perf">+1 juego perfecto</button><button data-dbp="todo">Abrir todo</button><button data-dbp="cero">Empezar de cero</button><button data-dbp="retos">${localStorage.getItem('dbSinRetos') ? 'Abrir Arena' : 'Cerrar Arena'}</button><button data-dbp="anim">Ver animación de candado</button><button data-dbp="eq">${localStorage.getItem('dbEqCerrado') ? 'Abrir con un amigo' : 'Cerrar con un amigo'}</button></div></div>
    <div class="db-prueba"><b>🧪 Probar la estrella sorpresa (solo en esta vista previa)</b><div><button data-dbp="es">${localStorage.getItem('estrellaProx') ? '✓ Lista: falla en un minijuego' : 'Que salga en mi próxima falla'}</button></div></div>
    <div class="db-prueba"><b>🧪 Probar el regalo (solo en esta vista previa)</b><div><button data-dbp="rg">Regalo listo para abrir</button><button data-dbp="rgd">Que salga Día extra</button><button data-dbp="rge">Que salga estrella</button></div></div>`;
}
// Vista previa: deja los 5 juegos hechos y el regalo sin abrir, con la sorpresa que se quiera ver
async function regaloPrueba(sale) {
  D.limpiarHoy(); sale ? localStorage.setItem('dxProx', sale) : localStorage.removeItem('dxProx');
  for (const j of JUEGOS) await D.jugar(j, tope(j, difDeHoy()), 'Prueba', difDeHoy());
  pintarMJ(); document.querySelector('#abrircofre')?.scrollIntoView({ block: 'center' });
}
export function clicPrueba(que) {
  if (que === 'anim') return romperCandado({ color: COL_NIV.intermedio, titulo: 'Desbloqueaste Intermedio', sub: 'Así se ve al abrir cualquier candado' });
  if (['rg', 'rgd', 'rge'].includes(que)) return regaloPrueba({ rgd: 'dia', rge: 'estrella' }[que]);
  if (que === 'es') localStorage.getItem('estrellaProx') ? localStorage.removeItem('estrellaProx') : localStorage.setItem('estrellaProx', '1');
  if (que === 'todo') guardar({ ...leer(), nivel: IDS.length - 1 });
  if (que === 'cero') { guardar({ nivel: 0, ok: {} }); Object.keys(localStorage).filter((k) => /^dif(Ok)?_/.test(k)).forEach((k) => localStorage.removeItem(k)); }
  if (que === 'eq') localStorage.getItem('dbEqCerrado') ? localStorage.removeItem('dbEqCerrado') : localStorage.setItem('dbEqCerrado', '1');
  if (que === 'retos') localStorage.getItem('dbSinRetos') ? localStorage.removeItem('dbSinRetos') : localStorage.setItem('dbSinRetos', '1');
  if (que === 'perf') { const i = nivelAbierto(), J = JUEGOS.find((j) => !perfectosDe(i).includes(j.id)); if (J) anotarPartida(J, IDS[i], { perfecto: true, ayudas: 0 }); }
}

document.head.insertAdjacentHTML('beforeend', `<style>
.db-sig,.db-sv,.db-sello{--nc:#facc15}.db-sig.d-dificil,.db-sv.d-dificil,.db-sello.d-dificil{--nc:#fb923c}.db-sig.d-experto,.db-sv.d-experto,.db-sello.d-experto{--nc:#ef4444}
.ar-nivel:has(.db-sig) b{font-size:15px;white-space:nowrap}.ar-nivel .db-sig{flex:none;display:flex;align-items:center;gap:5px;margin:-12px -14px;padding:12px 14px 12px 8px;font-size:13px;font-weight:800;color:#b9b5d0;white-space:nowrap}.db-sig svg{width:14px;height:14px;color:var(--nc)}.db-sig u{text-decoration:none;color:var(--nc)}
.db-sv{text-align:center}.db-js{display:flex;justify-content:space-between;gap:8px;margin:10px 0 6px}.db-j{position:relative;width:52px;height:52px}.db-j svg,.db-j img{display:block;width:100%;height:100%;border-radius:14px;opacity:.35;filter:grayscale(1)}
.db-j.ok svg,.db-j.ok img{opacity:1;filter:none}.db-j.ok::after{content:"✓";position:absolute;right:-5px;bottom:-5px;width:20px;height:20px;border-radius:50%;background:var(--nc,#facc15);color:#2b2000;font:900 13px/20px sans-serif;text-align:center}
.ar-card{position:relative}.db-sello{position:absolute;top:0;right:0;z-index:5;min-height:44px;padding:10px 12px;display:grid;place-items:center;background:none}
.db-sello span{padding:5px 11px;border-radius:99px;background:#dc2626;color:#fff;font-weight:900;font-size:12.5px;line-height:1.2}.db-sello.ok span{background:var(--nc);color:#2b2000}
.db-globo{position:absolute;top:46px;right:10px;z-index:6;max-width:230px;padding:9px 12px;border-radius:12px;background:#1d1b2bf5;border:1px solid #ffffff2e;color:#dde;font-size:13px;font-weight:700;line-height:1.35;text-align:left;box-shadow:0 6px 18px #0008}.db-globo b{display:block;color:#f87171;font-size:13.5px}.db-globo.ok b{color:#4ade80}
.np-caja [data-nv].cerrada{border-style:dashed;opacity:.75}.np-caja [data-nv].cerrada>div{flex:1}.np-caja [data-nv]>.db-cand{flex:none;display:grid;color:#facc15}.d-dificil>.db-cand{color:#fb923c!important}.d-experto>.db-cand{color:#ef4444!important}.db-cand svg{width:24px;height:24px}
.db-fin{--nc:#facc15;position:relative;z-index:1;gap:12px!important;padding-top:56px!important}.db-fin.d-dificil{--nc:#fb923c}.db-fin.d-experto{--nc:#ef4444}
.db-fin>b{font:400 40px/1.05 "Lilita One",sans-serif!important}.db-fin p{margin:0;font-size:18px;font-weight:800;color:#e8e6f5}.db-fin small{font-size:14px;font-weight:700;color:#a9a3c8;margin-bottom:12px}.db-fin .db-js{width:100%;max-width:310px;margin-top:18px}
.db-pal{width:92px;height:92px;border-radius:50%;background:var(--nc);color:#2b2000;box-shadow:0 0 44px color-mix(in srgb,var(--nc) 50%,transparent);display:grid;place-items:center;animation:dbPop .5s ease-out}.db-pal svg{width:58px}
.db-abrio{padding:12px 18px;border-radius:16px;border:2px solid var(--nc);background:color-mix(in srgb,var(--nc) 14%,transparent);font-size:18px;font-weight:800;color:#fff;animation:dbPop .5s .25s ease-out both}.db-abrio b{color:var(--nc)}
.juego:has(.db-conf){position:relative}/* El confeti cruza toda la pantalla y sale por abajo; dos vueltas y termina (Obed 2026-12-22) */.db-conf{position:fixed;inset:0;pointer-events:none;overflow:hidden}.db-conf i{position:absolute;top:-24px;width:8px;height:14px;border-radius:2px;opacity:.9;animation:dbCae 3s linear 2 both}
@keyframes dbPop{0%{transform:scale(.7);opacity:0}70%{transform:scale(1.05)}}@keyframes dbCae{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(var(--x),52vh) rotate(calc(var(--g)/2))}100%{transform:translate(0,calc(100vh + 60px)) rotate(var(--g))}}@media(prefers-reduced-motion:reduce){.db-abrio,.db-pal{animation:none}.db-conf{display:none}}
.db-nor{gap:12px!important}.db-res{width:100%;display:grid;gap:6px;justify-items:center;padding:20px 16px;border-radius:22px;background:linear-gradient(135deg,var(--c1,#8b5cf6),var(--c2,#4c1d95));border:2px solid #ffffff38;box-shadow:0 10px 26px #0007;color:#fff}
.db-res>b{font:400 34px/1.1 "Lilita One",sans-serif}.db-res>span{font-weight:800;font-size:15px;color:#fffd}.db-res>strong{font:400 32px/1.2 "Lilita One",sans-serif;color:#fff;background:#0004;border-radius:99px;padding:6px 22px;margin:4px 0}.db-res .jbono,.db-res .jbono.no{color:#fff!important;font-size:13px}
.db-tip{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:14px 16px;border-radius:18px;background:linear-gradient(90deg,#0f766e,#134e4a);border:2px solid #14b8a6;color:#fff}.db-tip>span{flex:none;width:34px;font-size:28px;text-align:center}.db-tip>div{flex:1;min-width:0}.db-tip b{display:block;font-size:16px;font-weight:900}.db-tip p{margin:2px 0 0;font-size:13.5px;font-weight:700;color:#d5fbf4;line-height:1.35}
.db-ret{text-align:center;justify-items:center}.db-ret img{width:92px}.db-ret .btn{width:100%}
.db-barra{display:block;width:100%;height:9px;border-radius:9px;background:#ffffff1f;overflow:hidden}.db-barra i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#a78bfa,#67e8f9)}
.db-cta{display:flex;justify-content:space-between;width:100%;font-weight:800;font-size:13px;color:#cfc9ee}
.cj-op.rt.cerrada{background:#1f1d2e;border:2px dashed #6d5fa8;color:#cfc9ee}.cj-op.rt.cerrada .db-barra{margin-top:8px}
.plg.cerrada{opacity:.6}.rt-am.cerrada{opacity:.45;filter:grayscale(1);cursor:default}
.db-eqv{text-align:center;justify-items:center}.db-eqi{position:relative;width:76px;height:76px;margin:0 auto 4px;display:block}.db-eqi>svg,.db-eqi>img{width:100%;height:100%;border-radius:20px;filter:grayscale(.6);opacity:.7}.db-eqi i{position:absolute;right:-6px;bottom:-6px;width:30px;height:30px;border-radius:50%;background:#14b8a6;color:#04201d;display:grid;place-items:center}.db-eqi i svg{width:16px}.db-eqa{display:grid;place-items:center;font-size:46px;border-radius:22px;background:#0f766e55;border:2px solid #14b8a6}.db-eqv .btn{width:100%}
.cj-op.eq.cerrada{background:#13201f;border:2px dashed #14b8a6aa;color:#cfe}.cj-op.eq.cerrada .cj-i{filter:none}
.eq-juegos button.bloq{opacity:.5;border-style:dashed}
.db-lk{position:fixed;inset:0;z-index:2000;display:grid;place-content:center;justify-items:center;gap:18px;background:#07051acc;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:dbLkIn .3s ease-out;cursor:pointer}.db-lk.fuera{opacity:0;transition:opacity .4s}
.db-lk-c{position:relative;width:150px;height:150px;color:var(--lc)}.db-lk-g{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 10px var(--lc));animation:dbLkSacude .5s .5s ease-in-out,dbLkBrilla .9s ease-in-out forwards,dbLkAdios .25s 1.45s ease-in forwards}
.db-lk-arco{transform-box:view-box;transform-origin:68px 48px;animation:dbLkAbre .35s 1.05s cubic-bezier(.3,1.6,.6,1) forwards}
.db-lk-luz{position:absolute;inset:-40px;border-radius:50%;background:radial-gradient(circle,var(--lc) 0,transparent 62%);opacity:0;animation:dbLkLuz 1.7s ease-out forwards}
.db-lk-pz i{position:absolute;left:50%;top:60%;width:22px;height:18px;margin:-9px -11px;background:var(--lc);border-radius:4px;clip-path:polygon(0 0,100% 20%,70% 100%,10% 80%);opacity:0;box-shadow:0 0 8px var(--lc);animation:dbLkPieza .9s calc(1.45s + var(--d)) cubic-bezier(.2,.7,.4,1) forwards}
.db-lk-t{display:grid;gap:6px;text-align:center;opacity:0;animation:dbLkTxt .45s 1.6s ease-out forwards;max-width:300px}.db-lk-t b{font:400 26px/1.15 "Lilita One",sans-serif;color:#fff;text-shadow:0 0 18px var(--lc)}.db-lk-t small{font-size:15px;font-weight:700;color:#e5e1ff}
@keyframes dbLkIn{from{opacity:0}}
@keyframes dbLkBrilla{0%{transform:scale(.5);opacity:0}40%{transform:scale(1.08);opacity:1}100%{transform:scale(1);filter:drop-shadow(0 0 28px var(--lc)) brightness(1.35)}}
@keyframes dbLkSacude{20%,60%{rotate:-9deg}40%,80%{rotate:9deg}}
@keyframes dbLkAbre{to{transform:translateY(-14px) rotate(32deg)}}
@keyframes dbLkAdios{to{transform:scale(1.25);opacity:0}}
@keyframes dbLkLuz{0%{opacity:0;transform:scale(.4)}55%{opacity:.25}85%{opacity:.7;transform:scale(1.15)}100%{opacity:0;transform:scale(1.5)}}
@keyframes dbLkPieza{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.6)}}
@keyframes dbLkTxt{from{opacity:0;transform:translateY(12px) scale(.9)}to{opacity:1;transform:none}}
.db-prueba{margin:14px 0;padding:10px 12px;border-radius:14px;border:1px dashed #ffffff40;color:#cfc9ee;font-size:13px}.db-prueba div{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.db-prueba button{min-height:36px;padding:6px 12px;border-radius:99px;background:#ffffff14;border:1px solid #ffffff33;color:#fff;font-weight:800;font-size:12.5px}
</style>`);
