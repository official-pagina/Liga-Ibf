import { vGruposComun } from './chat.js';
import { vModo } from './modo-lider.js';
import { COLORES, EMOJIS, LIGAS, liga, DIVS, diaMx, PRUEBA } from './reglas.js';
import { av, esc, ini, $, img, toast } from './utiles.js';
import { S, D, render, puesto } from './estado.js';
import { hist } from './ranking.js';
import { relacion, botonAmistad, accionAmistad, amigosDe } from './comunidad.js';
import { racha } from './minijuegos.js';
import { btnInstalar } from './instalar.js';
import { RETOS_ON, medallasDe, nuevoReto } from './retos.js';
import { esperaNombre, fechaCorta } from './bienvenida.js';
import { vEstadoFoto } from './fotos.js';
import { CAPS } from '../capitulos.js';
import { pubsDe, vPub, fotoDe, fondoDe } from './publicaciones.js';
import { vPremios } from './premios.js';
import { vEligeMarco } from './cofre-mes.js';
import { fondoCofre, urlFondo } from './cofre-cartas.js';
import { vBeta } from './beta.js';
import { marcaDeAgua, marcaVisible } from './seguridad.js';
// ---------- Publicaciones en el perfil: cuadrícula de 3 como Insta (Obed 2026-12-22) ----------
function vCuadricula(u, mia) {
  const l = [...new Map([...pubsDe(u.uid), ...((S.pubsUid || {})[u.uid] || [])].map((p) => [p.id, p])).values()].sort((a, b) => b.pub - a.pub);
  if (!l.length && !mia) return `<div class="pf-pubs" data-u="${esc(u.uid)}"></div>`;
  const cel = (p) => { const f = fotoDe(p), L = fondoDe(p, u);
    return `<button type="button" class="pf-cel lg-${L.img}"${fondoCofre(p) && !p.foto ? ` style="background:linear-gradient(#0006,#0006),url(${urlFondo(p.fondoCofre.id)}) center/cover"` : ''} data-pbver="${esc(p.id)}" data-pbu="${esc(u.uid)}">${p.foto ? (f ? `<img src="${esc(f)}" alt="" decoding="async">` : '<i>…</i>') : `<span>${esc(p.texto.slice(0, 70))}</span>`}</button>`; };
  return `<div class="pf-sec pc pc-pub pf-pubs" data-u="${esc(u.uid)}"><h4>Publicaciones <span>${l.length}</span></h4>${l.length ? `<div class="pf-grid">${l.map(cel).join('')}</div>` : '<p class="pf-vacio">Aún no tienes publicaciones. Toca el <b>+</b> de tu foto para subir la primera.</p>'}</div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pbver]'); if (!b) return;
  const p = [...pubsDe(b.dataset.pbu), ...((S.pubsUid || {})[b.dataset.pbu] || [])].find((x) => x.id === b.dataset.pbver); if (p) verPub(p);
});
// Una publicación abierta en grande (también la usan las notificaciones)
export function verPub(p) {
  const v = document.createElement('div'); v.className = 'nivel-pop pf-pubver';
  v.innerHTML = `<div class="pf-pubcaja">${vPub(p, { sinMenu: true })}<button class="np-x">Cerrar</button></div>`;
  v.addEventListener('click', (ev) => { if (ev.target === v || ev.target.closest('.np-x')) v.remove(); });
  document.body.append(v);
}
// Insignia de privilegio en la iglesia (lo confirma el líder en el hilo de misiones; vigente mientras hasta > ahora)
export const vInsignia = (u) => u && u.privilegio && (u.privilegioHasta || 0) > Date.now() ? `<div class="ins-priv"><span>🎖️</span><span><b>Privilegio en la iglesia</b><small>${esc(String(u.privilegio).replace(/^[^\p{L}]+/u, ''))}</small></span></div>` : '';
// ---------- Portadas (fondos de la app; algunas se desbloquean con la liga) ----------
export const PORTADAS = [
  { id: 'liga', n: 'Mi liga', liga: 0, bg: 'linear-gradient(135deg,var(--lb),color-mix(in srgb,var(--lb) 45%,#120d2b))' }, // color y efectos de su liga (los mismos de sus publicaciones)
  { id: 'noche', n: 'Noche', liga: 0, bg: 'linear-gradient(135deg,#334155,#0f172a)' },
  { id: 'bosque', n: 'Bosque', liga: 0, bg: 'linear-gradient(160deg,#064e3b,#0ea5e9)' },
  { id: 'atardecer', n: 'Atardecer', liga: 1, bg: 'linear-gradient(135deg,#9a3412,#f472b6)' },
  { id: 'oro', n: 'Oro', liga: 2, bg: 'linear-gradient(120deg,#78350f,#f59e0b 50%,#fde68a)' },
  { id: 'cristal', n: 'Cristal', liga: 3, bg: 'radial-gradient(circle at 30% 40%,#a855f7,#3b0764 70%)' },
  { id: 'maestro', n: 'Maestro', liga: 4, bg: 'linear-gradient(115deg,#3c4358,#d7dce8 38%,#6b748c 62%,#b9c0d0)' },
  { id: 'titan', n: 'Titán', liga: 6, bg: 'linear-gradient(135deg,#111,#525252 50%,#111)' },
];
// Color del perfil: cualquier liga que ya desbloqueó (miembros.colorLiga = número de liga); si no escogió, la suya
export const colorDe = (u) => { const L = liga(u.puntos || 0).i, k = Number.isInteger(u.colorLiga) && u.colorLiga <= L ? u.colorLiga : L; return LIGAS[k].img; };
export const portadaDe = (u) => { const L = liga(u.puntos || 0).i, p = PORTADAS.find((x) => x.id === u.portada); return p && L >= p.liga ? p : PORTADAS[0]; };
// ---------- Insignias (vitrina) ----------
const privOk = (u) => !!(u.privilegio && (u.privilegioHasta || 0) > Date.now());
export const INSIGNIAS = [
  { id: 'priv', e: '🎖️', n: 'Privilegio en la iglesia', como: 'Sirve en la iglesia y sube 5 fotos en 15 días (en Misiones). Un administrador lo confirma.', tiene: privOk, publica: true },
  { id: 'oro', e: '🥇', n: 'Llegó a Oro', como: 'Llega a la liga Oro (1,200 pts).', tiene: (u) => liga(u.puntos || 0).i >= 2, publica: true },
  { id: 'maestro', e: '🛡️', n: 'Llegó a Maestro', como: 'Llega a la liga Maestro (5,200 pts).', tiene: (u) => liga(u.puntos || 0).i >= 4, publica: true },
  { id: 'racha', e: '🔥', n: 'Racha de 30 días', como: 'Juega los minijuegos 30 días seguidos.', tiene: () => racha().n >= 30 },
  { id: 'mis', e: '✅', n: '50 misiones', como: 'Completa 50 misiones.', tiene: () => (S.envios || []).length >= 50 },
  { id: 'amigos', e: '🤝', n: '5 amigos', como: 'Ten 5 amigos en Comunidad.', tiene: (u) => amigosDe(u.uid).length >= 5 },
];
// Mías: todas (las que no tengo, apagadas). De otros: solo las que se pueden ver y ya ganó.
function vVitrina(u, mia) {
  if (PRUEBA) return '';
  const l = mia ? INSIGNIAS : INSIGNIAS.filter((x) => x.publica && x.tiene(u));
  if (!l.length) return '';
  const n = INSIGNIAS.filter((x) => x.tiene(u)).length;
  return `<div class="pf-sec pc pc-ins"><h4>Insignias${mia ? ` <span>${n} de ${INSIGNIAS.length}</span>` : ''}</h4><div class="pf-ins">${l.map((x) => { const t = x.tiene(u); return `<button type="button" class="${t ? 'on' : 'off'}" data-ins="${x.id}" data-tiene="${t ? 1 : 0}"><span>${x.e}</span><small>${esc(x.n)}</small></button>`; }).join('')}</div></div>`;
}
document.addEventListener('click', async (e) => {
  if (e.target.closest('#pfedit')) { S.editPerfil = !S.editPerfil; render(); if (S.editPerfil) setTimeout(() => document.getElementById('fperfil')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); return; }
  const cl = e.target.closest('[data-colorliga]');
  if (cl && S.yo) {
    const i = +cl.dataset.colorliga;
    if (cl.dataset.ok !== '1') return toast(`Ese color se desbloquea al llegar a ${LIGAS[i].n}`);
    try { await D.perfil(S.yo.uid, { colorLiga: i }); toast(`Listo, tu perfil ahora usa el color de ${LIGAS[i].n}`); } catch { toast('No se pudo guardar'); }
    return;
  }
  const cs = e.target.closest('[data-colorsimple]');
  if (cs && S.yo) {
    const v = cs.dataset.colorsimple === '1';
    try { await D.perfil(S.yo.uid, { colorSimple: v }); toast(v ? 'Listo, tu perfil ahora usa el color simple' : 'Listo, tu perfil ahora lleva los adornos de la liga'); } catch { toast('No se pudo guardar'); }
    return;
  }
  const pt = e.target.closest('[data-portada]');
  if (pt && S.yo) {
    const p = PORTADAS.find((x) => x.id === pt.dataset.portada);
    if (pt.dataset.ok !== '1') return toast(`No puedes usar esa portada: se desbloquea al llegar a ${LIGAS[p.liga].n}`);
    try { await D.perfil(S.yo.uid, { portada: p.id }); toast('Listo, cambiaste tu portada'); } catch { toast('No se pudo guardar'); }
    return;
  }
  const b = e.target.closest('[data-ins]'); if (!b) return;
  const x = INSIGNIAS.find((i) => i.id === b.dataset.ins); if (!x) return;
  document.querySelector('.ins-pop')?.remove();
  const v = document.createElement('div'); v.className = 'nivel-pop ins-pop';
  v.innerHTML = `<div class="np-caja"><span style="font-size:48px">${x.e}</span><b>${esc(x.n)}</b><small>${b.dataset.tiene === '1' ? '¡Ya la tienes!' : esc(x.como)}</small><button class="np-x">Cerrar</button></div>`;
  v.addEventListener('click', (ev) => { if (ev.target === v || ev.target.closest('.np-x')) v.remove(); });
  document.body.append(v);
});
// Perfil de otra persona: pide TODAS sus publicaciones una sola vez (para no gastar lecturas)
function cargarPubs(u, caja) {
  const pinta = () => { const k = caja.querySelector(`.pf-pubs[data-u="${CSS.escape(u.uid)}"]`); if (k) k.outerHTML = vCuadricula(u, false); };
  if ((S.pubsUid ||= {})[u.uid] || !D.pubsDeUid) return;
  D.pubsDeUid(u.uid).then((l) => { S.pubsUid[u.uid] = l || []; pinta(); setTimeout(pinta, 900); }).catch((x) => console.error(x));
}
// ---------- Perfil, rangos y salir ----------
const fechaMes = (t) => new Date(t).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' });
// Lectura de la Biblia compartida: capítulos, versículo del día y días seguidos leyendo (se ve 7 días)
export const vLectura = (u) => {
  const L = u && u.lectura, d = diaMx(); if (!L || !L.dia || d - L.dia > 6) return '';
  const hace = d - L.dia, cuando = hace === 0 ? 'hoy' : hace === 1 ? 'ayer' : `hace ${hace} días`, racha = hace <= 1 ? L.racha || 1 : 0;
  return `<div class="pf-lec"><b>📖 Lectura de ${hace === 0 ? 'hoy' : cuando}</b><span>${(L.caps || []).map(esc).join(' · ')}</span>${L.verso ? `<div class="pf-lec-v"><small>⭐ Versículo del día</small><b>${esc(L.verso)}</b>${L.txt ? `<i>"${esc(L.txt)}"</i>` : ''}</div>` : ''}${racha > 1 ? `<em>🔥 ${racha} días seguidos leyendo</em>` : ''}</div>`;
};
// Versículo favorito (se escoge en Editar perfil o desde Leer la Biblia)
export const vFav = (u) => (u && u.versoFav && u.versoFav.ref ? `<div class="pf-fav"><small>⭐ Versículo favorito</small><b>${esc(u.versoFav.ref)}</b>${u.versoFav.txt ? `<i>"${esc(u.versoFav.txt)}"</i>` : ''}</div>` : '');
// En Editar perfil: al escoger libro se llenan sus capítulos
document.addEventListener('change', (e) => {
  if (e.target.id !== 'pfl') return;
  const c = CAPS.find(([l]) => l === e.target.value), sel = document.getElementById('pfc');
  sel.innerHTML = `<option value="">Cap.</option>${c ? Array.from({ length: c[1] }, (_, i) => `<option>${i + 1}</option>`).join('') : ''}`; sel.disabled = !c;
});
const vEditarFav = (u) => {
  const F = u.versoFav || {}, c = CAPS.find(([l]) => l === F.libro);
  return `<label>⭐ Mi versículo favorito</label><div class="pf-favsel"><select id="pfl"><option value="">Libro</option>${CAPS.map(([l]) => `<option${l === F.libro ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select><select id="pfc"${c ? '' : ' disabled'}><option value="">Cap.</option>${c ? Array.from({ length: c[1] }, (_, i) => `<option${i + 1 === F.cap ? ' selected' : ''}>${i + 1}</option>`).join('') : ''}</select><input id="pfv" type="number" min="1" inputmode="numeric" placeholder="Vers." value="${F.v || ''}"></div>
    <textarea id="pft" maxlength="140" rows="2" placeholder="Escribe el versículo (opcional)">${esc(F.txt || '')}</textarea>`;
};
export function vPerfil() {
  const u = S.yo;
  return `<div class="top"><h1>Mi perfil</h1></div>
  ${vModo()}
  ${D.admin ? `<div class="card ro-tu"><button type="button" class="ft-circ" id="ftmenu" aria-label="Foto de perfil">${av(u, true)}<i class="ft-mas">+</i></button><span><b>${esc(u.nombre)}</b><small>@${esc(u.usuario || '')}</small><small>🛡️ Administrador principal · cuenta oculta</small></span></div>
  <p class="aviso">Con esta cuenta solo administras. Para jugar, publicar y chatear usa tu cuenta normal.</p><button type="button" class="btn sec" id="pfedit" style="margin-bottom:12px">✏️ ${S.editPerfil ? 'Cerrar' : 'Editar perfil'}</button>` : `<div class="card pf pf-fino pf-color lg-${colorDe(u)}${u.colorSimple ? ' pf-simple' : ''}"><div class="pf-port" style="background:${portadaDe(u).bg}"></div>
    <div class="pf-top"><button type="button" class="ft-circ" id="ftmenu" aria-label="Foto de perfil">${av(u, true)}<i class="ft-mas">+</i></button><button type="button" class="pf-edit${S.editPerfil ? ' on' : ''}" id="pfedit">✏️ ${S.editPerfil ? 'Cerrar' : 'Editar perfil'}</button></div>
    <div class="pf-info"><h2>${esc(u.nombre)}</h2>${u.usuario ? `<p class="cm-us">@${esc(u.usuario)}</p>` : ''}<p class="pf-frase">${esc(u.frase || 'Sin frase todavía')}</p><p class="pf-liga">${esc(liga(u.puntos).nombre)} · #${puesto(u.uid)}</p>${vInsignia(u)}${vEstadoFoto()}${vFav(u)}${vLectura(u)}</div>
    <div class="pf-stats"><div><b>${u.puntos || 0}</b><small>puntos</small></div><div><b>${racha().n}</b><small>días de racha</small></div><div><b>${(S.envios || []).length}</b><small>misiones</small></div><div><b>${amigosDe(u.uid).length}</b><small>amigos</small></div><div data-salvos="${esc(u.uid)}" style="cursor:pointer"><b>🙏 ${(u.salvos && u.salvos.nt) || 0}</b><small>salvos</small></div>${RETOS_ON() ? `<div><b>${medallasDe(u.uid)}</b><small>medallas</small></div>` : ''}<div><b>${u.creado ? fechaMes(u.creado) : '—'}</b><small>miembro desde</small></div></div>
    ${vBeta(u, true)}${vPremios(u, true)}${vVitrina(u, true)}
    ${vCuadricula(u, true)}
    ${vEligeMarco(u)}<div class="pf-sec pc pc-col"><h4>Color del perfil</h4><div class="pf-estilo"><button type="button" data-colorsimple="0"${u.colorSimple ? '' : ' class="sel"'}>✨ Con adornos</button><button type="button" data-colorsimple="1"${u.colorSimple ? ' class="sel"' : ''}>◼️ Simple</button></div><div class="pf-fondos">${LIGAS.map((x, i) => { const mi = liga(u.puntos || 0).i, ok = i <= mi; if (i === LIGAS.length - 1 && !ok) return ''; return `<button type="button" class="lg-${x.img}${colorDe(u) === x.img ? ' sel' : ''}${ok ? '' : ' lock'}" data-colorliga="${i}" data-ok="${ok ? 1 : 0}" style="background:var(--lf)" aria-label="Color ${esc(x.n)}"><small>${ok ? '' : '🔒 '}${esc(x.n)}</small></button>`; }).join('')}</div></div>
    <div class="pf-sec pc pc-port"><h4>Portada</h4><div class="pf-fondos">${PORTADAS.map((p) => { const ok = liga(u.puntos || 0).i >= p.liga; return `<button type="button" class="${portadaDe(u).id === p.id ? 'sel' : ''}${ok ? '' : ' lock'}" data-portada="${p.id}" data-ok="${ok ? 1 : 0}" style="background:${p.bg}" aria-label="Portada ${esc(p.n)}"><small>${ok ? esc(p.n) : '🔒 ' + esc(LIGAS[p.liga].n)}</small></button>`; }).join('')}</div></div>
    <button type="button" class="cm-btn sec ft-ver" data-ver="${esc(u.uid)}">👁️ Ver cómo me ven los demás</button></div>`}
  ${S.editPerfil ? `<form id="fperfil" class="card pf-fino"><b class="pf-et">Editar perfil</b>
    <button type="button" class="ciu-btn" data-ciudad="1">📍 ${S.yo.ciudad ? `Mi ciudad: <b>${esc(S.yo.ciudad.n)}</b>` : 'Poner mi ciudad'}<span>›</span></button>
    <label for="pn">Cómo te llaman (lo ven todos, puede llevar emojis)</label><input id="pn" maxlength="60" required value="${esc(u.nombre)}"${esperaNombre(u) ? ' disabled' : ''}><small class="verr" id="pnerr"></small>
    <small class="bv-mini">${esperaNombre(u) ? `🗓️ Podrás cambiarlo otra vez el <b>${fechaCorta(esperaNombre(u))}</b>.` : '🗓️ Lo puedes cambiar 1 vez al mes.'}</small>
    <label>Tu nombre único</label><div class="bv-lock"><b>@${esc(u.usuario || '')}</b><span>🔒</span></div>
    ${u.fichaUsada ? '<small class="bv-mini">Ya usaste tu ficha: este nombre ya no se puede cambiar.</small>' : '<button type="button" class="bv-ficha" id="usarficha">🎟️ Usar mi ficha para cambiarlo (te queda 1)</button>'}
    <label for="pf">Mi frase o versículo</label><input id="pf" maxlength="80" value="${esc(u.frase || '')}" placeholder="Ej. Fiel en lo poco">
    ${vEditarFav(u)}
    <label>Color</label><div class="colors">${COLORES.map((c) => `<button type="button" data-color="${c}" class="${c === u.color ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
    <label>Avatar (emoji o tus iniciales)${u.foto ? ' · se usa si no tienes foto' : ''}</label><div class="emojis">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}" class="${e === (S.emoji ?? u.emoji ?? '') ? 'on' : ''}">${e || esc(ini(u.nombre))}</button>`).join('')}</div>
    <button class="btn">Guardar</button>
  </form>` : ''}
  <button class="btn sec" id="salir">Cerrar sesión</button>
  <div style="margin-top:12px">${btnInstalar()}</div>
  <p class="tm-pie"><button class="link" data-tmleer="terminos">Términos y privacidad</button></p>`;
}

// Advertencia roja cuando intentan mandar algo prohibido (Obed)
export function advertenciaRoja(motivo) {
  document.querySelector('.adv-roja')?.remove();
  const v = document.createElement('div'); v.className = 'nivel-pop adv-roja';
  v.innerHTML = `<div class="np-caja"><span class="adv-ico">⚠️</span><b>Está estrictamente prohibido usar esta clase de lenguaje</b>
    ${motivo ? `<p class="adv-mot">${esc(motivo)}</p>` : ''}<small>Los administradores revisarán cualquier comportamiento inadecuado.</small>
    <button class="btn" id="advok">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target.closest('#advok')) v.remove(); });
  document.body.append(v);
}
export const marcarRojo = (ids) => ids.forEach((id) => { const el = $('#' + id); if (!el) return; el.classList.add('prohib'); el.addEventListener('input', () => el.classList.remove('prohib'), { once: true }); });

// Cerrar sesión: antes, una ventana que confirma y explica que todo está guardado en su cuenta (Obed)
export function confirmarSalir() {
  const correo = D.correo?.() || '';
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>¿Seguro que quieres cerrar sesión?</b>
    <p class="cs-ok">✅ Tu cuenta está guardada: tus puntos, liga, estrellas y avance en los juegos no se pierden.</p>
    <small>Para volver a entrar necesitas tu correo${correo ? ` <b>${esc(correo)}</b>` : ''} y tu contraseña. Si olvidas la contraseña, en la pantalla de entrar toca <b>"Olvidé mi contraseña"</b> y te llega un correo para cambiarla.</small>
    <button class="btn" id="cssi" style="background:#ef4444;color:#fff">Sí, cerrar sesión</button><button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target.closest('#cssi')) { v.remove(); return D.salir(); }
    if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}

export const leyendaVisible = () => S.demoLey !== undefined ? S.demoLey : (S.yo?.puntos || 0) >= LIGAS[7].min;

export function verRangos() {
  const yo = liga(S.yo.puntos);
  const divs = (i) => { const L = LIGAS[i]; if (i === LIGAS.length - 1) return `Desde ${L.min} pts`; const span = (LIGAS[i + 1].min - L.min) / 3; return DIVS.map((d, k) => `${d} ${Math.round(L.min + span * k)}`).join(' · ') + ' pts'; };
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">Rangos</h2><p style="color:var(--mute);margin:6px 0 0">${leyendaVisible() ? 'Sube desde Bronce hasta Leyenda.' : 'Sube desde Bronce hasta Titán.'}</p>
    ${D.demo ? `<button class="link" id="demoley" style="display:block;margin:4px auto 0;font-size:13px">(Vista previa) ${leyendaVisible() ? 'Ver como si no fueras Leyenda' : 'Ver como si ya fueras Leyenda'}</button>` : ''}
    <div class="escalera">${LIGAS.map((x, i) => i).reverse().map((i) => { const x = LIGAS[i], on = i === yo.i;
      if (i === 7 && !leyendaVisible()) return '';
      return `<div class="esc${on ? ' on' : ''}${i % 2 ? ' der' : ''} lg-${x.img}" style="--lc:${x.c}">${img(x)}<span>${on ? '<i class="tag">Estás aquí</i>' : ''}<b>${esc(x.n)}</b><small>${divs(i)}</small></span></div>`; }).join('')}</div></div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); if (e.target.id === 'demoley') { S.demoLey = !leyendaVisible(); s.remove(); render(); verRangos(); } });
  document.body.append(s);
  const on = s.querySelector('.esc.on'); if (on) on.scrollIntoView({ block: 'center' });
}

export function verPerfil(uid) {
  const u = S.users.find((x) => x.uid === uid); if (!u) return;
  const L = liga(u.puntos);
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button>
    <section class="hero pf-fino ml-c lg-${L.img}"><i class="ml-luz"></i>${img(L)}<div class="pf-nom pf-color lg-${colorDe(u)}${u.colorSimple ? ' pf-simple' : ''}"><div class="pf-nom-port" style="background:${portadaDe(u).bg}"></div><div class="pf-nom-av">${av(u, true)}</div><h2 style="font-size:28px;margin:6px 0 0">${esc(u.nombre)}</h2>${u.usuario ? `<p class="cm-us">@${esc(u.usuario)}</p>` : ''}<p style="color:${L.c};margin:4px 0">${esc(L.nombre)} · #${puesto(uid)}</p><p style="color:var(--mute);margin:0">${esc(u.frase || '')}</p>${vInsignia(u)}</div></section>
    <div class="stats"><div><b>${u.puntos || 0}</b><span>puntos</span></div><div><b>#${puesto(uid)}</b><span>ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div><div data-salvos="${esc(uid)}" style="cursor:pointer"><b>🙏 ${(u.salvos && u.salvos.nt) || 0}</b><span>salvos</span></div></div>
    ${uid !== S.yo.uid ? `<div class="pf-am">${relacion(uid) === 'amigo' ? `<span class="cm-est ok">✓ Son amigos</span><button class="cm-btn ch-mandar" data-chat="${esc(uid)}">💬 Mandar mensaje</button>${RETOS_ON() ? `<button class="cm-btn rt-retar" data-retar="${esc(uid)}">⚔️ Retar a duelo</button>` : ''}<button class="cm-btn sec" data-amquitar="${esc(uid)}">Quitar amigo</button>` : botonAmistad(uid)}</div>` : ''}
    ${RETOS_ON() ? `<div class="stats"><div><b>🎖️ ${medallasDe(uid)}</b><span>medallas</span></div></div>` : ''}
    ${D.lider && uid !== S.yo.uid ? `<button class="cm-btn sec" data-ficha="${esc(uid)}" style="margin:10px auto 0;display:block">🛡️ Ficha de la cuenta</button>` : ''}
    ${D.lider && u.foto && uid !== S.yo.uid ? `<button class="cm-btn sec nr-no" data-fotquitar="${esc(uid)}" style="margin:10px auto 0;display:block">🗑️ Quitar su foto</button>` : ''}
    ${vGruposComun(uid)}${vFav(u)}${vLectura(u)}${vBeta(u, false)}${vPremios(u, false)}${vVitrina(u, false)}
    ${vCuadricula(u, false)}
    <h3 class="sec-t">Últimos puntos</h3>${hist(S.movs.filter((m) => m.uid === uid).slice(0, 8))}</div>`;
  s.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-amadd],[data-amok],[data-amno],[data-amcancel],[data-amquitar]');
    if (b) { if ((await accionAmistad(b)) === false) return; s.remove(); return verPerfil(uid); }
    if (e.target.closest('[data-retar]')) { s.remove(); return nuevoReto('1v1', uid); }
    if (e.target === s || e.target.closest('.x')) s.remove();
  });
  if (uid !== S.yo.uid) { s.append(marcaDeAgua(S.yo.usuario, true)); s.firstElementChild.prepend(marcaVisible(S.yo.usuario)); }
  document.body.append(s);
  cargarPubs(u, s);
}
