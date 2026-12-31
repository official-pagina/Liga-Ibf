import { S, D } from './estado.js';
import { esc, av, toast } from './utiles.js';
import { confirmar } from './cuenta-lider.js';
// ---------- Poner y quitar líderes: solo el administrador (Obed 2026-12-23) ----------
// Los líderes se guardan en lideres/{uid}; el único fijo en las reglas es el administrador (esAdmin()).
const quien = (uid) => (S.todos || S.users).find((u) => u.uid === uid), us = (u) => (u.usuario ? `@${esc(u.usuario)}` : '');
const activos = () => (S.lideresL || []).filter((l) => l.activo && l.rol === 'lider').map((l) => ({ l, u: quien(l.uid) })).filter((x) => x.u).sort((a, b) => a.l.t - b.l.t);
const dia = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

export function vLideres() {
  if (!D.admin) return '';
  const l = activos();
  return `<details class="misiones" id="rolid"${S.roAb ? ' open' : ''} style="margin:0 0 22px"><summary><span>👑 Administradores</span><small>${l.length ? `${l.length} ${l.length === 1 ? 'administrador' : 'administradores'}` : 'Ninguno'}</small></summary><div class="tareas">
  <div class="card ro-tu"><span class="ro-ico">🛡️</span><span><b>Tú eres el administrador principal</b><small>Tu cuenta está oculta: no sale en el ranking ni en Comunidad.</small></span></div>
  ${l.map(({ l: x, u }) => `<div class="card ro-uno">${av(u)}<span><b>${esc(u.nombre)}</b><small>${us(u)}</small><small>${x.congelado ? '🧊 Congelada' : `Administrador desde el ${dia(x.t)}`}</small></span><button class="cm-btn sec nr-no" data-roquita="${esc(u.uid)}">Quitar</button></div>`).join('') || '<p class="empty">Todavía no hay otros administradores.</p>'}
  <button class="btn" data-roponer="1">＋ Poner un administrador</button>
  <p class="aviso">Solo tú puedes poner y quitar administradores. Ellos juegan como todos, pero no revisan lo suyo.</p></div></details>`;
}
function elegir() {
  const s = document.createElement('div'); s.className = 'sheet cl-hoja ro-hoja';
  s.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Poner un administrador"><button class="x" aria-label="Cerrar">×</button><h2>Poner un administrador</h2><p class="cl-sub">Elige a alguien de confianza</p><input id="robusca" type="search" placeholder="Buscar por nombre o @usuario" aria-label="Buscar" autocomplete="off"><div class="ro-lista"></div></div>';
  const ya = new Set((S.lideresL || []).filter((l) => l.activo).map((l) => l.uid)), gente = S.users.filter((u) => u.acc === 'ok' && u.usuario && !ya.has(u.uid)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const i = s.querySelector('input'), pinta = () => {
    const q = i.value.trim().toLowerCase().replace(/^@/, ''), l = gente.filter((u) => !q || u.nombre.toLowerCase().includes(q) || u.usuario.includes(q));
    s.querySelector('.ro-lista').innerHTML = l.slice(0, 60).map((u) => `<button class="ro-fila" data-ro="${esc(u.uid)}">${av(u)}<span><b>${esc(u.nombre)}</b><small>${us(u)}</small></span><em>Elegir</em></button>`).join('') || '<p class="empty">No encontré a nadie con ese nombre.</p>';
  };
  i.addEventListener('input', pinta); pinta();
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) return s.remove(); const b = e.target.closest('[data-ro]'); if (b) preguntar(quien(b.dataset.ro), true, () => s.remove()); });
  document.body.append(s);
}
async function preguntar(u, si, listo) {
  if (!u) return;
  const v = document.createElement('div'); v.className = 'nivel-pop cl-conf ro-conf';
  v.innerHTML = `<div class="np-caja" role="dialog" aria-modal="true">${av(u, true)}<h3>${si ? `¿Poner a ${esc(u.nombre)} como administrador?` : `¿Quitar a ${esc(u.nombre)} como administrador?`}</h3><div class="ro-menor" hidden></div>
  ${si ? `<ul class="ro-puede"><li>✅ Aprobar cuentas, fotos y misiones</li><li>✅ Revisar chats, alertas y reportes</li><li>✅ Ver la ficha: ciudad e iglesia</li><li>✅ Congelar la cuenta de otro administrador si es urgente</li><li>❌ Revisar lo suyo o darse puntos</li><li>❌ Poner o quitar administradores</li></ul><small>Todo lo que haga queda en el historial. Para usar el panel, su correo de la app tiene que ser de Google.</small>`
    : '<p>Deja de ver el panel al momento. Sigue jugando como miembro y conserva sus puntos.</p>'}
  <button class="btn${si ? '' : ' cl-rojo'}" data-si="1">${si ? 'Sí, poner como administrador' : 'Sí, quitar como administrador'}</button><button class="btn sec" data-no="1">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.dataset.no) return v.remove(); if (!b) return; b.disabled = true;
    try { if (await confirmar(`${si ? 'poner como administrador a' : 'quitar como administrador a'} <b>${esc(u.nombre)}</b>`)) { await D.ponerLider(u, si); v.remove(); listo?.(); toast(si ? `Listo, ${u.nombre} ya es administrador` : `Listo, ${u.nombre} ya no es administrador`); return; } }
    catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
    b.disabled = false;
  });
  document.body.append(v);
  if (si && await D.esMenor(u.uid).catch(() => false)) { const m = v.querySelector('.ro-menor'); m.hidden = false; m.innerHTML = '<b>⚠️ Es menor de edad</b>Un administrador puede leer chats privados y reportes. Te recomiendo poner solo a adultos.'; }
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'rolid') S.roAb = e.target.open; }, true);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-roponer],[data-roquita]'); if (!b || !D?.admin || !D.lider) return;
  if (b.dataset.roponer) elegir(); else preguntar(quien(b.dataset.roquita), false);
});
