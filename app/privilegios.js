import { seguro } from './seguro.js';
import { esc, fecha, toast } from './utiles.js';
import { S, D } from './estado.js';
import { avisado } from './terminos.js';
import { reducirFoto, huellaFoto, distancia, PARECIDA } from './misiones.js';
// ---------- Privilegios en la iglesia: 5 fotos en días diferentes cada 15 días; el líder confirma y da +5 en cada misión ----------
export const MINIS = ['🎸 Tocar un instrumento o alabanza', '🚐 Recoger la ruta', '🚌 Manejar el transporte de la ruta', '🧒 Dar clases a niños', '📖 Predicar o enseñar', '🍲 Dar comida', '✋ Otro servicio en la iglesia'];
export const NFOTOS = 5, DIAS = 15, BONO = 5;
const VENTANA = DIAS * 864e5;
export const diaHoy = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD en la hora del celular
export const privActivo = () => ((S.priv && S.priv.hasta) || 0) > Date.now();
export const bono = () => (privActivo() ? BONO : 0);
const vigentes = () => ((S.priv && S.priv.fotos) || []).filter((f) => f.fecha > Date.now() - VENTANA).sort((a, b) => a.fecha - b.fecha);

export const PRIV_INFO = `¿Sirves en la iglesia (música, ruta, transporte, clases, predicar, comida…)? Sube <b>${NFOTOS} fotos</b> sirviendo en <b>días diferentes</b> y, cuando un administrador lo confirme, durante <b>${DIAS} días</b> ganarás <b>+${BONO} puntos de bonus</b> en todas tus misiones. Después de esos ${DIAS} días tendrás que subir <b>otras ${NFOTOS} fotos nuevas</b>.`;
// Tarjeta del miembro (arriba de las misiones)
export function vPrivCard() {
  const p = S.priv || {}, f = vigentes(), act = privActivo(), hoyYa = f.some((x) => x.dia === diaHoy()), pend = p.estado === 'pendiente';
  const dots = Array.from({ length: NFOTOS }, (_, k) => `<i${k < f.length ? ' class="on"' : ''}></i>`).join('');
  const titulo = act ? `🎖️ Privilegio activo` : pend ? '⏳ Un administrador está revisando' : '🎖️ Privilegio en la iglesia';
  const texto = act
    ? `<b>${esc(p.ministerio || '')}</b> · <b>+${BONO}</b> en cada misión hasta el <b>${fecha(p.hasta)}</b>.${pend ? ' Tu renovación está en revisión.' : ` Para renovarlo, sube ${NFOTOS} fotos sirviendo en días diferentes.`}`
    : pend ? `Mandaste tus ${NFOTOS} fotos de <b>${esc(p.ministerio || '')}</b>. Cuando un administrador confirme, ganarás <b>+${BONO}</b> en cada misión.`
    : p.estado === 'no' && p.motivo ? `Un administrador no confirmó el privilegio: ${esc(p.motivo)}. Puedes volver a intentarlo.`
    : `Gana <b>+${BONO} puntos por misión</b> si sirves en la iglesia.`;
  const boton = pend ? '' : hoyYa ? `<button class="mis-go" disabled>✓ Ya subiste la foto de hoy</button>` : `<button class="mis-go priv-go" data-priv="foto">📷 Subir foto de hoy sirviendo</button>`;
  return `<div class="mis-card priv${act ? ' hecha' : ''}" style="--c1:#ffc83d;--c2:#8a5a00"><span class="mis-em">🎖️</span><span class="mis-info"><b>${titulo}</b><small>${texto}</small><button class="mis-mas" data-info="priv">Cómo funciona</button></span><span class="mis-xp">+${BONO}<small>bono</small></span>
    ${pend ? '' : `<div class="priv-prog"><span class="mis-dots">${dots}</span><small>${f.length} de ${NFOTOS} fotos${f.length ? ` · la más vieja vence el ${fecha(f[0].fecha + VENTANA)}` : ''}</small></div>`}${boton}</div>`;
}

function subirFoto() {
  if (!avisado('mision', subirFoto)) return;
  const p = S.priv || {}, f = vigentes(); let foto = '', huella = '';
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:26px">🎖️ Privilegio en la iglesia</h2>
    <p class="aviso" style="text-align:left">Foto ${f.length + 1} de ${NFOTOS}. Solo cuenta <b>una foto por día</b>. Tómala mientras sirves (tocando, en la ruta, dando la clase…).</p>
    <label for="pmin">¿En qué sirves?</label><select id="pmin"><option value="">Elige tu privilegio</option>${MINIS.map((m) => `<option${m === p.ministerio ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>
    <label class="foto" for="pfoto"><span id="pprev">Toca para tomar o elegir la foto</span></label><input id="pfoto" type="file" accept="image/*" hidden>
    <button class="btn" id="penviar" disabled>Subir foto ${f.length + 1} de ${NFOTOS}</button></div>`;
  const revisar = () => { s.querySelector('#penviar').disabled = !foto || !s.querySelector('#pmin').value; };
  s.querySelector('#pmin').addEventListener('change', revisar);
  s.querySelector('#pfoto').addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      foto = await reducirFoto(file); huella = await huellaFoto(foto);
      s.querySelector('#pprev').innerHTML = `<img src="${foto}" alt="Tu foto">`;
      s.querySelector('.foto + .aviso')?.remove();
      const todas = [...f, ...S.envios, ...((p.huellas || []).map((h) => ({ huella: h })))];
      if (todas.some((o) => o.huella && distancia(o.huella, huella) <= PARECIDA)) s.querySelector('.foto').insertAdjacentHTML('afterend', '<p class="aviso" style="color:var(--red)">Esta foto se parece mucho a una que ya mandaste. Un administrador la va a revisar.</p>');
      revisar();
    } catch { toast('No se pudo leer la foto'); }
  });
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.x')) return s.remove();
    if (e.target.id !== 'penviar') return;
    const b = e.target; b.disabled = true; b.textContent = 'Subiendo…';
    const ministerio = s.querySelector('#pmin').value, completo = f.length + 1 >= NFOTOS;
    try {
      await D.privFoto({ ministerio, dia: diaHoy(), foto, huella, completo });
      s.remove(); toast(completo ? `¡Listo! Mandaste tus ${NFOTOS} fotos. Un administrador las va a revisar.` : `Foto ${f.length + 1} de ${NFOTOS} guardada. Sube otra otro día que sirvas.`);
    } catch (x) { console.error(x); b.disabled = false; b.textContent = 'Subir foto'; toast('No se pudo subir. Intenta otra vez.'); }
  });
  document.body.append(s);
}

// Sección del líder: confirmar privilegios
const rep = (x, fs, p) => x.huella && ((p.huellas || []).some((h) => distancia(h, x.huella) <= PARECIDA) || fs.some((o) => o !== x && o.huella && distancia(o.huella, x.huella) <= PARECIDA));
export function vPrivLider() {
  const l = S.privRev || [], pend = l.filter((p) => p.estado === 'pendiente'), act = l.filter((p) => (p.hasta || 0) > Date.now());
  return `<details class="misiones${pend.length ? ' alerta' : ''}" id="privrev"${S.privAb ? ' open' : ''} style="margin-top:22px"><summary><span>Privilegios por confirmar</span><small>${pend.length ? `🆕 ${pend.length} por revisar` : `${act.length} activos`}</small></summary><div class="tareas">
  ${pend.length ? pend.map((p) => { const fs = (p.fotos || []).sort((a, b) => a.fecha - b.fecha), dias = new Set(fs.map((x) => x.dia)).size; return `<div class="card priv-rev"><b>${esc(p.nombre)}</b><small>${esc(p.ministerio || '')} · ${fs.length} fotos en ${dias} días diferentes${fs.some((x) => rep(x, fs, p)) ? ' · <b style="color:var(--red)">⚠ hay fotos repetidas</b>' : ''}${(p.hasta || 0) > Date.now() ? ` · renovación (activo hasta el ${fecha(p.hasta)})` : ''}</small>
    <div class="priv-fotos">${fs.map((x) => `<figure${rep(x, fs, p) ? ' class="rep"' : ''}><img src="${esc(x.foto)}" alt="Foto de ${esc(p.nombre)}"><figcaption>${rep(x, fs, p) ? '⚠ Repetida · ' : ''}${fecha(x.fecha)}</figcaption></figure>`).join('')}</div>
    ${S.privNo === p.uid ? `<div class="ft-mot"><small>¿Por qué no cuenta?</small>${['No se ve que esté sirviendo', 'Fotos repetidas o de otro día', 'No tiene ese privilegio'].map((m) => `<button class="cm-btn sec" data-privno="${esc(p.uid)}" data-mot="${esc(m)}">${esc(m)}</button>`).join('')}<button class="link" data-privcancel="1">Cancelar</button></div>`
      : `<div class="nr-btns"><button class="btn sec" data-privok="${esc(p.uid)}">✓ Sí ministra (${DIAS} días)</button><button class="btn sec nr-no" data-privask="${esc(p.uid)}">✕ No cuenta</button></div>`}</div>`; }).join('') : '<p class="empty">No hay privilegios por confirmar.</p>'}
  ${act.length ? `<h3 class="sec-t" style="margin:8px 0 0">Activos</h3>${act.map((p) => `<div class="tarea"><span><b>${esc(p.nombre)}</b><small style="display:block;color:var(--mute)">${esc(p.ministerio || '')} · hasta el ${fecha(p.hasta)}</small></span><button class="link" data-privquitar="${esc(p.uid)}">Quitar</button></div>`).join('')}` : ''}
  <p class="aviso">Al confirmar, la persona gana +${BONO} en cada misión por ${DIAS} días. Para renovarlo debe volver a subir ${NFOTOS} fotos en días diferentes. Las fotos se borran al revisarlas, pero la app guarda su huella: si alguien vuelve a mandar la misma foto, te sale marcada como ⚠ Repetida.</p></div></details>`;
}

document.addEventListener('toggle', (e) => { if (e.target.id === 'privrev') S.privAb = e.target.open; }, true);
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-priv],[data-privok],[data-privask],[data-privno],[data-privcancel],[data-privquitar]'); if (!b) return;
  const { render } = await import('./estado.js');
  if (b.dataset.priv) return subirFoto();
  if (b.dataset.privask) { S.privNo = b.dataset.privask; return render(); }
  if (b.dataset.privcancel) { S.privNo = null; return render(); }
  const uid = b.dataset.privok || b.dataset.privno || b.dataset.privquitar, p = (S.privRev || []).find((x) => x.uid === uid); if (!p) return;
  if (b.dataset.privquitar && !(await seguro({ ico: '🎖️', tit: `¿Quitar el privilegio de ${esc(p.nombre)}?`, txt: `Deja de ganar +${BONO} en sus misiones. Para recuperarlo tendrá que subir otra vez ${NFOTOS} fotos.`, si: 'Sí, quitar privilegio' }))) return;
  b.disabled = true;
  try {
    if (b.dataset.privok) { await D.revisarPriv(p, true); toast(`Privilegio confirmado para ${p.nombre}`); }
    else if (b.dataset.privno) { S.privNo = null; await D.revisarPriv(p, false, b.dataset.mot); toast('Privilegio no confirmado'); }
    else { await D.quitarPriv(p); toast('Privilegio quitado'); }
  } catch (x) { console.error(x); b.disabled = false; toast('No se pudo guardar'); }
});
