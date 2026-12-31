import { S, D } from './estado.js';
import { esc, av, toast, fecha } from './utiles.js';
import { hace } from './publicaciones.js';
import { RIESGOS } from './alertas.js';
import { IGLESIA, accesoDe, ciudadDe, cambiarAcceso } from './acceso.js';
// ---------- Ficha de la cuenta: solo líderes (Obed 2026-12-22). Ciudad e iglesia, nunca la dirección ----------
const quien = (uid) => (S.todos || S.users).find((u) => u.uid === uid);
export const encargadoDe = (iglesia) => (iglesia === IGLESIA ? quien((S.lideresL || []).filter((l) => l.activo).sort((a, b) => (b.rol === 'admin') - (a.rol === 'admin') || a.t - b.t)[0]?.uid) : null); // cuando se sumen iglesias, cada una tendrá el suyo
const men = (m) => (m ? ' <em class="al-men">Menor</em>' : '');
export async function verFicha(uid) {
  const u = quien(uid); if (!u || !D.lider) return;
  document.querySelector('.fi-hoja')?.remove();
  const s = document.createElement('div'); s.className = 'sheet fi-hoja'; let menor = null, f = null; const M = {};
  const pinta = () => {
    const a = accesoDe(uid) || {}, ig = a.iglesia || IGLESIA, en = encargadoDe(ig), esLider = (S.lideresL || []).some((l) => l.uid === uid && l.activo);
    const pasos = f ? [...f.alertas.map((x) => { const o = x.chat.startsWith('local_') || x.chat === 'grupo' ? '' : x.chat.split('_').find((y) => y !== uid), [ico, t] = RIESGOS[x.k] || ['⚠️', 'Mensaje por revisar']; return { t: x.t, h: `<b>${ico} ${esc(t)}</b><q>${esc(x.x)}</q><small>${o ? `A ${esc(quien(o)?.nombre || 'un miembro')}${men(M[o])}` : x.chat === 'grupo' ? 'En el grupo' : 'En el chat local'} · ${hace(x.t)}${x.ok ? ' · ya revisada' : ''}</small>` }; }),
      ...f.reportes.map((x) => ({ t: x.fecha, h: `<b>🚩 Lo reportaron: "${esc(x.motivo)}"</b><small>${hace(x.fecha)}</small>` })), ...(u.acc === 'sus' ? [{ t: a.rev || 0, h: `<b>⛔ ${esc(a.porN || 'Un administrador')} suspendió la cuenta</b><small>${a.rev ? hace(a.rev) : ''}${a.motivo ? ` · ${esc(a.motivo)}` : ''}</small>` }] : [])].sort((x, y) => y.t - x.t) : [];
    const caja = (t, v, c = '') => `<div class="${c}"><small>${t}</small><b>${v}</b></div>`, n = (l) => (f ? l.length : '…');
    s.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Ficha de la cuenta"><button class="x" aria-label="Cerrar">×</button><div class="fi-t"><h2>Ficha de la cuenta</h2><small>Solo administradores</small></div>
      <div class="fi-q">${av(u)}<span><b>${esc(u.nombre)}</b><small>${u.usuario ? `@${esc(u.usuario)}` : 'Sin @usuario'}${menor === null ? '' : ` · ${menor ? '<em class="al-men">Menor</em>' : '18 años o más'}`}</small></span></div>
      <div class="fi-g">${caja('📍 Ciudad', esc(ciudadDe(u)))}${caja('⛪ Iglesia', esc(ig))}${caja('📅 Entró', u.creado ? new Date(u.creado).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')}${caja('✅ La aprobó', u.acc === 'ok' && a.porN ? esc(a.porN) : u.acc === 'nueva' ? 'Falta revisarla' : 'Sin aprobar')}${caja('⚠️ Alertas', n(f?.alertas), f?.alertas.length ? 'mal' : '')}${caja('🚩 Reportes', n(f?.reportes), f?.reportes.length ? 'mal' : '')}</div>
      <div class="fi-en"><span><small>Encargado de su iglesia</small><b>${en ? esc(en.nombre) : 'Sin encargado todavía'}</b></span>${!en ? '' : en.uid === S.yo.uid ? '<em>Eres tú</em>' : '<button class="btn" data-fi="avisar">💬 Avisarle</button>'}</div>
      ${D.demo && en?.uid === S.yo.uid ? '<button class="link fi-demo" data-fi="avisar">(Vista previa) Ver el mensaje al encargado</button>' : ''}
      <h3 class="sec-t">Lo que pasó</h3>${!f ? '<p class="empty">Cargando…</p>' : pasos.length ? pasos.map((x) => `<div class="fi-p">${x.h}</div>`).join('') : '<p class="empty">Nada por ahora. Todo en orden.</p>'}
      ${esLider ? '<p class="aviso">Es cuenta de administrador: si hay un problema, usa "Congelar" en Seguridad de administradores.</p>' : ['sus', 'no', 'nueva'].includes(u.acc) ? `<button class="btn" data-fi="activar">✓ ${u.acc === 'sus' ? 'Quitar la suspensión' : 'Aprobar la cuenta'}</button>` : u.acc === 'ok' ? '<button class="btn cl-rojo" data-fi="suspender">⛔ Suspender la cuenta</button>' : ''}</div>`;
  };
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.x')) return s.remove();
    const b = e.target.closest('[data-fi]'); if (!b) return;
    if (b.dataset.fi === 'avisar') return avisar(u);
    if (b.dataset.fi === 'suspender') return suspender(u, () => { refresca(); });
    b.disabled = true; try { if (await cambiarAcceso(u, 'ok')) { toast('Listo, ya puede entrar'); refresca(); } } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); } b.disabled = false;
  });
  const refresca = () => { Object.assign(u, quien(uid)); pinta(); };
  pinta(); document.body.append(s);
  const [x, m] = await Promise.all([D.ficha(uid).catch((z) => { console.error(z); toast('No se pudieron cargar las alertas'); return { alertas: [], reportes: [] }; }), D.esMenor(uid).catch(() => null)]);
  f = x; menor = m; pinta();
  const o = [...new Set(f.alertas.flatMap((a) => (a.chat.includes('local_') || a.chat === 'grupo' ? [] : a.chat.split('_'))).filter((y) => y !== uid))];
  if (o.length) { await Promise.all(o.map(async (y) => { M[y] = await D.esMenor(y).catch(() => false); })); pinta(); }
}
const RAZ = ['Mensajes inapropiados', 'Se hace pasar por alguien más', 'No es de la iglesia', 'Mientras lo reviso'];
function suspender(u, listo) {
  const v = document.createElement('div'); v.className = 'nivel-pop ft-menu';
  v.innerHTML = `<div class="np-caja"><b>¿Suspender a ${esc(u.nombre)}?</b><small>No podrá entrar ni ver a nadie hasta que le quites la suspensión. No se borran sus puntos ni sus mensajes. Elige por qué:</small>${RAZ.map((r) => `<button class="ft-op" data-raz="${esc(r)}"><span>⛔</span><span><b>${esc(r)}</b></span></button>`).join('')}<button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.classList.contains('np-x')) return v.remove(); if (!b) return; b.disabled = true;
    try { if (await cambiarAcceso(u, 'sus', b.dataset.raz)) { v.remove(); toast('Listo, cuenta suspendida'); listo(); return; } } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); } b.disabled = false;
  });
  document.body.append(v);
}
// El mensaje no lleva detalles delicados: esos se ven en la ficha
function avisar(u) {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>💬 Avisar al encargado</b><small>Puedes cambiar el mensaje. No pongas aquí detalles delicados; mejor platíquenlos.</small><textarea id="fimsj" rows="5" maxlength="500" aria-label="Mensaje">Hola, Dios te bendiga. Necesito platicar contigo sobre la cuenta de ${esc(u.nombre)}${u.usuario ? ` (@${esc(u.usuario)})` : ''} en LIBF. ¿Me avisas cuándo puedes?</textarea><a class="btn" id="fiwa" target="_blank" rel="noopener">Mandar por WhatsApp</a><button class="btn sec" id="ficop">Copiar</button><button class="np-x">Cerrar</button></div>`;
  const t = v.querySelector('textarea'), liga = () => { v.querySelector('#fiwa').href = `https://wa.me/?text=${encodeURIComponent(t.value)}`; }; liga(); t.addEventListener('input', liga);
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    if (e.target.id === 'fiwa') D.anotar('avisar', `avisó al encargado sobre ${u.nombre}`).catch(() => {});
    if (e.target.id === 'ficop') { try { await navigator.clipboard.writeText(t.value); toast('Listo, mensaje copiado'); } catch { t.select(); toast('No se pudo copiar. Mantén el dedo en el texto.'); } }
  });
  document.body.append(v);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ficha]'); if (b && D?.lider) { b.closest('.sheet:not(.ch-hoja)')?.remove(); verFicha(b.dataset.ficha); } });
