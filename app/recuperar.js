import { D } from './estado.js';
import { esc, toast } from './utiles.js';
// ---------- Líder: recuperar su perfil si quedó vacío ----------
export const vRecuperar = () => (D.lider && !D.demo ? '<div class="card" style="text-align:center"><b>¿Ya tenías tu perfil?</b><p class="aviso" style="margin:6px 0 12px">No llenes lo de abajo. Búscalo aquí primero.</p><button type="button" class="btn" id="recbuscar">Recuperar mi perfil</button></div>' : '');
document.addEventListener('click', async (e) => {
  const b = e.target.closest('#recbuscar'); if (!b || b.disabled) return;
  b.disabled = true; b.textContent = 'Buscando…';
  const listo = () => { b.disabled = false; b.textContent = 'Recuperar mi perfil'; };
  let p; try { p = await D.buscarPerfil(); } catch (x) { console.error(x); listo(); return toast('No se pudo buscar. Revisa tu internet.'); }
  listo(); if (!p || !p.usuario) return toast(p ? 'Encontré tus puntos, pero no tu nombre único. Mándale captura a quien te ayuda con la app.' : 'No encontré un perfil anterior en esta cuenta.');
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja bv-conf"><b>¿Este es tu perfil?</b>
    <div class="bv-res"><small>Tu nombre único</small><b>@${esc(p.usuario)}</b></div>
    <div class="bv-res"><small>Así te llaman</small><b>${esc(p.nombre || p.usuario)}</b></div>
    <div class="bv-res"><small>Tus puntos</small><b>${p.puntos}</b><small class="bv-nota">Sumados de tus ${p.movs} movimientos</small></div>
    <button class="btn" id="recsi">Sí, recuperarlo</button><button class="np-x">No es el mío</button></div>`;
  v.addEventListener('click', async (z) => {
    if (z.target === v || z.target.closest('.np-x')) return v.remove();
    const s = z.target.closest('#recsi'); if (!s || s.disabled) return; s.disabled = true;
    try { await D.recuperarPerfil(p); v.remove(); toast(`¡Listo, ${p.nombre || p.usuario}! Recuperaste tu perfil`); }
    catch (x) { console.error(x); s.disabled = false; toast('No se pudo recuperar. Revisa tu internet.'); }
  });
  document.body.append(v);
});
