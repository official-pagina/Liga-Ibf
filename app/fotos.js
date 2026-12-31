import { seguro } from './seguro.js';
import { esc, toast, fecha } from './utiles.js';
import { S, D, render } from './estado.js';
import { avisado } from './terminos.js';
// ---------- Fotos de perfil (Obed 2026-12-16) ----------
// La foto se recorta en cuadro y se achica (~10-15 KB) para guardarla en Firestore, sin Storage.
// Queda "en revisión" hasta que el líder la aprueba. Rechazada = 1 falta; cada 3 faltas, 3 días sin poder subir foto.
export const MOTIVOS = ['Desnudo o poca ropa', 'Sin playera', 'Alcohol, bar o antro', 'Besos', 'Otro'];
export const DIA = 864e5, BLOQUEO_DIAS = 3, FALTAS_BLOQUEO = 3;

export function recortarFoto(file, lado = 192) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const m = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = lado;
      c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, lado, lado); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.75));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('foto')); };
    im.src = url;
  });
}

const bloqueada = (u) => (u.bloqueoFoto || 0) > Date.now();
const esperaDia = (u) => (u.fotoFecha || 0) + DIA > Date.now();

// Debajo del círculo en "Mi perfil": solo un aviso corto si la foto está en revisión, rechazada o bloqueada
export function vEstadoFoto() {
  const u = S.yo;
  if (u.fotoPend && S.miFotoPend === undefined && D.miFoto) { S.miFotoPend = null; D.miFoto().then((x) => { S.miFotoPend = x || null; render(); }).catch(() => {}); }
  const inp = '<input type="file" accept="image/*" id="ftfile" hidden>';
  if (u.fotoPend) return `${inp}<div class="ft-est pend">${S.miFotoPend ? `<img src="${esc(S.miFotoPend)}" alt="">` : ''}<span>⏳ <b>Tu foto nueva está en revisión.</b> Los demás la verán cuando un administrador la apruebe.</span></div>`;
  if (bloqueada(u)) return `${inp}<div class="ft-est no">🚫 <span>Juntaste ${u.faltas || 0} faltas. No puedes subir foto hasta el <b>${fecha(u.bloqueoFoto)}</b>.</span></div>`;
  if (u.fotoMotivo) return `${inp}<div class="ft-est no">❌ <span>Tu última foto no se aprobó: <b>${esc(u.fotoMotivo)}</b>.</span></div>`;
  return inp;
}

// Al tocar el círculo (o el +): menú tipo Instagram
function menuFoto() {
  const u = S.yo, f = u.faltas || 0;
  const motivo = u.fotoPend ? 'Ya tienes una foto en revisión.' : bloqueada(u) ? `Bloqueado hasta el ${fecha(u.bloqueoFoto)} por ${f} faltas.` : esperaDia(u) ? 'Solo puedes cambiarla 1 vez al día. Vuelve mañana.' : '';
  const v = document.createElement('div'); v.className = 'nivel-pop ft-menu';
  v.innerHTML = `<div class="np-caja"><b>Agregar</b>
    <button class="ft-op" id="ftsubir"${motivo ? ' disabled' : ''}><span>📷</span><span><b>${u.foto ? 'Cambiar' : 'Subir'} foto de perfil</b><small>${motivo || 'Un administrador la revisa antes de que se vea.'}</small></span></button>
    <button class="ft-op" id="ftpub"><span>🖼️</span><span><b>Subir publicación</b><small>Foto o texto. La ve toda la comunidad.</small></span></button>
    <button class="ft-op" id="ftestado"><span>⭕</span><span><b>Subir estado</b><small>Solo tus amigos, dura 24 horas.</small></span></button>
    ${u.foto ? '<button class="ft-op" id="ftquitar"><span>🗑️</span><span><b>Quitar mi foto</b></span></button>' : ''}
    <small class="bv-mini">Prohibido en fotos: desnudos o poca ropa, sin playera, alcohol, bares o antros, besos. Cada foto rechazada es una falta${f ? ` (llevas <b>${f}</b>)` : ''}; con ${FALTAS_BLOQUEO} faltas no podrás subir foto por ${BLOQUEO_DIAS} días.</small>
    <button class="np-x">Cerrar</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x') || e.target.closest('#ftsubir,#ftquitar,#ftpub,#ftestado')) setTimeout(() => v.remove()); });
  document.body.append(v);
}

// Sección del líder
export function vFotos() {
  const l = S.fotosRev || [];
  return `<details class="misiones${l.length ? ' alerta' : ''}" id="fotrev"${S.fotAb ? ' open' : ''} style="margin-top:22px"><summary><span>Fotos por revisar</span><small>${l.length ? `🆕 ${l.length} ${l.length === 1 ? 'nueva' : 'nuevas'}` : 'Ninguna'}</small></summary><div class="tareas">
  ${l.length ? l.map((f) => { const u = S.users.find((x) => x.uid === f.uid) || {}; return `<div class="card reporte ft-rev"><img src="${esc(f.foto)}" alt="Foto de ${esc(f.nombre)}"><div><b>${esc(u.nombre || f.nombre)}</b><small>${u.usuario ? `@${esc(u.usuario)} · ` : ''}${fecha(f.fecha)} · faltas: ${u.faltas || 0}</small>
    ${S.fotoNo === f.uid ? `<div class="ft-mot"><small>¿Por qué la rechazas?</small>${MOTIVOS.map((m) => `<button class="cm-btn sec" data-fotno="${esc(f.uid)}" data-mot="${esc(m)}">${esc(m)}</button>`).join('')}<button class="link" data-fotcancel="1">Cancelar</button></div>`
      : `<div class="nr-btns"><button class="btn sec" data-fotok="${esc(f.uid)}">✓ Aprobar</button><button class="btn sec nr-no" data-fotask="${esc(f.uid)}">✕ Rechazar</button></div>`}</div></div>`; }).join('') : '<p class="empty">No hay fotos nuevas.</p>'}
  <p class="aviso">Ninguna foto se ve hasta que la apruebes. Rechazar cuenta como falta: a las ${FALTAS_BLOQUEO} faltas no puede subir foto por ${BLOQUEO_DIAS} días. Si alguien reincide, puedes borrar su cuenta.</p></div></details>`;
}

document.addEventListener('toggle', (e) => { if (e.target.id === 'fotrev') S.fotAb = e.target.open; }, true);
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'ftfile' || !e.target.files[0]) return;
  try { confirmarFoto(await recortarFoto(e.target.files[0])); } catch { toast('No se pudo abrir esa foto'); }
  e.target.value = '';
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !S.yo) return;
  if (b.id === 'ftmenu') menuFoto();
  else if (b.id === 'ftpub' || b.id === 'ftestado') import('./publicaciones.js').then((m) => m.abrirCrear(b.id === 'ftpub' ? 'pub' : 'estado'));
  else if (b.id === 'ftsubir') { const elegir = () => document.getElementById('ftfile')?.click(); if (avisado('perfil', elegir)) elegir(); }
  else if (b.id === 'ftquitar') { if (!(await seguro({ ico: '🖼️', tit: '¿Quitar tu foto de perfil?', txt: 'La foto se borra. Si quieres otra, tendrás que subirla y esperar a que un administrador la apruebe.', si: 'Sí, quitar mi foto' }))) return; try { await D.quitarFoto(S.yo.uid); toast('Listo, quitaste tu foto'); } catch { toast('No se pudo guardar'); } }
  else if (b.dataset.fotask) { S.fotoNo = b.dataset.fotask; render(); }
  else if (b.dataset.fotcancel) { S.fotoNo = null; render(); }
  else if (b.dataset.fotok || b.dataset.fotno) {
    const f = (S.fotosRev || []).find((x) => x.uid === (b.dataset.fotok || b.dataset.fotno)); if (!f) return;
    const u = S.users.find((x) => x.uid === f.uid) || {}; S.fotoNo = null;
    try { await D.revisarFoto(f, !!b.dataset.fotok, b.dataset.mot || '', u.faltas || 0); toast(b.dataset.fotok ? 'Foto aprobada' : 'Foto rechazada'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
  } else if (b.dataset.fotquitar) {
    if (!(await seguro({ ico: '🖼️', tit: `¿Quitar la foto de ${esc(S.users.find((x) => x.uid === b.dataset.fotquitar)?.nombre || 'esta persona')}?`, txt: 'La foto se borra. Tendrá que subir otra y esperar a que la aprueben.', si: 'Sí, quitar su foto' }))) return;
    try { await D.quitarFoto(b.dataset.fotquitar); toast('Foto quitada'); b.closest('.sheet')?.remove(); } catch { toast('No se pudo guardar'); }
  }
});

function confirmarFoto(src) {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>¿Usar esta foto?</b><img class="ft-prev" src="${esc(src)}" alt="">
    <small>Un administrador la revisará antes de que los demás la vean. Recuerda: nada de poca ropa, sin playera, alcohol, antros ni besos.</small>
    <button class="btn" id="ftsi">Sí, mandarla a revisión</button><button class="np-x">Elegir otra</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target.closest('#ftsi')) { v.remove(); try { await D.subirFoto(src); S.miFotoPend = src; toast('¡Listo! Tu foto está en revisión'); } catch (x) { console.error(x); toast('No se pudo subir la foto'); } }
    else if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}
