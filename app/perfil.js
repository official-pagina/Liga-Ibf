import { COLORES, EMOJIS, LIGAS, liga, DIVS } from './reglas.js';
import { av, esc, ini, $, img } from './utiles.js';
import { S, D, render, puesto } from './estado.js';
import { hist } from './ranking.js';
import { relacion, botonAmistad, accionAmistad } from './comunidad.js';
import { btnInstalar } from './instalar.js';
import { RETOS_ON, medallasDe, nuevoReto } from './retos.js';
import { esperaNombre, fechaCorta } from './bienvenida.js';
// ---------- Perfil, rangos y salir ----------
export function vPerfil() {
  const u = S.yo;
  return `<div class="top"><h1>Mi perfil</h1></div>
  <div class="card" style="text-align:center"><div style="display:flex;justify-content:center;margin-bottom:8px">${av(u, true)}</div><h2>${esc(u.nombre)}</h2>${u.usuario ? `<p class="cm-us big">@${esc(u.usuario)}</p>` : ''}<p style="color:var(--mute);margin:6px 0 0">${esc(u.frase || 'Sin frase todavía')}</p></div>
  <form id="fperfil" class="card">
    <label for="pn">Cómo te llaman (lo ven todos, puede llevar emojis)</label><input id="pn" maxlength="60" required value="${esc(u.nombre)}"${esperaNombre(u) ? ' disabled' : ''}><small class="verr" id="pnerr"></small>
    <small class="bv-mini">${esperaNombre(u) ? `🗓️ Podrás cambiarlo otra vez el <b>${fechaCorta(esperaNombre(u))}</b>.` : '🗓️ Lo puedes cambiar 1 vez al mes.'}</small>
    <label>Tu nombre único</label><div class="bv-lock"><b>@${esc(u.usuario || '')}</b><span>🔒</span></div>
    ${u.fichaUsada ? '<small class="bv-mini">Ya usaste tu ficha: este nombre ya no se puede cambiar.</small>' : '<button type="button" class="bv-ficha" id="usarficha">🎟️ Usar mi ficha para cambiarlo (te queda 1)</button>'}
    <label for="pf">Mi frase o versículo</label><input id="pf" maxlength="80" value="${esc(u.frase || '')}" placeholder="Ej. Filipenses 4:13">
    <label>Color</label><div class="colors">${COLORES.map((c) => `<button type="button" data-color="${c}" class="${c === u.color ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
    <label>Avatar (emoji o tus iniciales)</label><div class="emojis">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}" class="${e === (S.emoji ?? u.emoji ?? '') ? 'on' : ''}">${e || esc(ini(u.nombre))}</button>`).join('')}</div>
    <button class="btn">Guardar</button>
  </form>
  <button class="btn sec" id="salir">Cerrar sesión</button>
  <div style="margin-top:12px">${btnInstalar()}</div>`;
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
      return `<div class="esc${on ? ' on' : ''}${i % 2 ? ' der' : ''}" style="--lc:${x.c}">${img(x)}<span>${on ? '<i class="tag">Estás aquí</i>' : ''}<b>${esc(x.n)}</b><small>${divs(i)}</small></span></div>`; }).join('')}</div></div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); if (e.target.id === 'demoley') { S.demoLey = !leyendaVisible(); s.remove(); render(); verRangos(); } });
  document.body.append(s);
  const on = s.querySelector('.esc.on'); if (on) on.scrollIntoView({ block: 'center' });
}

export function verPerfil(uid) {
  const u = S.users.find((x) => x.uid === uid); if (!u) return;
  const L = liga(u.puntos);
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button>
    <section class="hero${L.img === 'leyenda' ? ' ley' : ''}">${L.img === 'leyenda' ? '<div class="rayos"></div>' : ''}<div class="glow" style="background:${L.c}"></div>${img(L)}<div style="display:flex;justify-content:center;margin-top:-30px;position:relative">${av(u, true)}</div><h2 style="font-size:30px;margin-top:8px">${esc(u.nombre)}</h2>${u.usuario ? `<p class="cm-us big">@${esc(u.usuario)}</p>` : ''}<p style="color:${L.c};font-weight:800;margin:4px 0">${esc(L.nombre)} · #${puesto(uid)}</p><p style="color:var(--mute);margin:0">${esc(u.frase || '')}</p></section>
    <div class="stats"><div><b>${u.puntos || 0}</b><span>puntos</span></div><div><b>#${puesto(uid)}</b><span>ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div></div>
    ${uid !== S.yo.uid ? `<div class="pf-am">${relacion(uid) === 'amigo' ? `<span class="cm-est ok">✓ Son amigos</span>${RETOS_ON() ? `<button class="cm-btn rt-retar" data-retar="${esc(uid)}">⚔️ Retar a duelo</button>` : ''}<button class="cm-btn sec" data-amquitar="${esc(uid)}">Quitar amigo</button>` : botonAmistad(uid)}</div>` : ''}
    ${RETOS_ON() ? `<div class="stats"><div><b>🎖️ ${medallasDe(uid)}</b><span>medallas</span></div></div>` : ''}
    <h3 class="sec-t">Últimos puntos</h3>${hist(S.movs.filter((m) => m.uid === uid).slice(0, 8))}</div>`;
  s.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-amadd],[data-amok],[data-amno],[data-amcancel],[data-amquitar]');
    if (b) { await accionAmistad(b); s.remove(); return verPerfil(uid); }
    if (e.target.closest('[data-retar]')) { s.remove(); return nuevoReto('1v1', uid); }
    if (e.target === s || e.target.closest('.x')) s.remove();
  });
  document.body.append(s);
}
