import { seguro } from './seguro.js';
import { esc, toast } from './utiles.js';
import { horaCulto } from './reglas.js';
import { S, D } from './estado.js';
import { revisable } from './acceso.js';
import { reducirFoto, botonCerrado } from './misiones.js';
import { diaHoy } from './privilegios.js';
// ---------- Eventos especiales (conferencias, campamentos, escuelita de verano…) ----------
// Dos formas de crear un evento (Obed 2026-12-17):
//  1) El líder lo crea con sus días y horario: queda activo al momento.
//  2) Un miembro sin líder lo propone con pruebas (foto de su iglesia, red social del pastor o iglesia y la publicación del evento);
//     queda "pendiente" hasta que un líder o administrador lo acepta.
// Mientras el evento está activo: 1 foto por día (tomada en el horario del evento), siempre +20 por día.
export const TIPOS = ['Campamento', 'Conferencia', 'Escuelita de verano', 'Congreso o retiro', 'Otro evento'];
export const MAX_DIAS = 10, SUBIR_EXTRA = 120, FOTO_EXTRA = 60; // minutos después de que termina: para subir (2 h) y para la foto (1 h)
const dia = (d) => d.toLocaleDateString('en-CA');
const ahoraMin = (f = new Date()) => f.getHours() * 60 + f.getMinutes();
export const horario = (e) => (e.ini === 0 && e.fin >= 1440 ? 'todo el día' : `de ${horaCulto(e.ini)} a ${horaCulto(e.fin % 1440)}`);
const fechaDia = (d) => new Date(d + 'T12:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
export const diasTxt = (e) => (e.dias.length === 1 ? fechaDia(e.dias[0]) : `${fechaDia(e.dias[0])} al ${fechaDia(e.dias.at(-1))} (${e.dias.length} días)`);
const activos = () => (S.especiales || []).filter((e) => e.estado === 'activo');
// Eventos en los que HOY se puede subir la foto (desde que empieza hasta 2 h después de que termina)
export const eventosHoy = (f = new Date()) => activos().filter((e) => e.dias.includes(dia(f)) && ahoraMin(f) >= e.ini && ahoraMin(f) < e.fin + SUBIR_EXTRA);
export const proximo = () => activos().filter((e) => e.dias.at(-1) >= diaHoy()).sort((a, b) => (a.dias.find((d) => d >= diaHoy()) || '').localeCompare(b.dias.find((d) => d >= diaHoy()) || '') || a.ini - b.ini)[0];
// La foto debe haberse tomado HOY, en el horario del evento o hasta 1 hora después
export function fotoEvento(t, e) {
  const F = new Date(t), m = ahoraMin(F), cuando = `${F.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' })} a las ${F.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`;
  if (dia(F) !== diaHoy() || !e.dias.includes(dia(F)) || m < e.ini || m >= e.fin + FOTO_EXTRA) return `Esa foto se tomó el ${cuando}, y tiene que ser de hoy, tomada durante ${e.nombre} (${horario(e)}) o hasta 1 hora después.`;
  return '';
}
export const EV_INFO = 'Sube <b>una foto por cada día</b> que asistas a una conferencia, campamento, escuelita de verano u otro evento especial. Vale <b>+20 por día</b>. La foto se puede subir desde el inicio del evento hasta 2 horas después de que termina, y tiene que haberse <b>tomado durante el evento o hasta 1 hora después</b> (la app lo revisa). Que se vea <b>tu cara y el lugar donde están reunidos</b> (el auditorio, el campamento, el salón de la escuelita…). Si tu iglesia tiene un evento y no aparece, pídele a un administrador que lo cree, o agrégalo tú con las pruebas. <b>Si se descubre alguna trampa, serás sancionado.</b>';

// Botón de la tarjeta de la misión
export function botonEvento(hoyEv) {
  const h = eventosHoy(), p = proximo(), mios = (S.especiales || []).filter((e) => e.estado === 'pendiente' && e.creador === S.yo?.uid), no = (S.especiales || []).find((e) => e.estado === 'no' && e.creador === S.yo?.uid && !e.porLider && (e.revisado || 0) > Date.now() - 7 * 864e5);
  const agregar = `<button class="link ev-agregar" data-evnuevo="1">${D.directo ? 'Crear un evento' : '¿Tu iglesia tiene un evento? Agrégalo'}</button>${mios.length ? `<small class="ev-nota">Tu evento "${esc(mios[0].nombre)}" está en revisión.</small>` : no ? `<small class="ev-nota no">Tu evento "${esc(no.nombre)}" no se aceptó: ${esc(no.motivo || '')}.</small>` : ''}`;
  if (hoyEv) return `<button class="mis-go" disabled>✓ Ya subiste la de hoy</button>${agregar}`;
  if (h.length) return `<button class="mis-go" data-completar="evento">📸 Subir foto del evento</button>${agregar}`;
  return `${botonCerrado('evento', 'Subir foto del evento', p ? `Se abrirá cuando empiece ${p.nombre}: ${p.dias.includes(diaHoy()) ? `hoy ${horario(p)}` : fechaDia(p.dias.find((d) => d >= diaHoy()))}, y hasta 2 horas después de que termine.` : 'Por ahora no hay eventos. Cuando un administrador cree uno (o se acepte el que propongas), aquí se abrirá en su horario.')}${agregar}`;
}

// Formulario para crear (líder) o proponer (miembro) un evento
function formEvento() {
  const lider = D.directo; let fotoIgl = '', captura = '';
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 class="ev-tit">${lider ? 'Crear evento' : 'Agregar un evento'}</h2>
    ${lider ? '<p class="aviso" style="text-align:left;margin-top:18px">Queda activo al momento para todos.</p>' : '<p class="aviso" style="text-align:left;margin-top:18px">Como no lo crea un administrador, hay que comprobar que el evento es real. Un administrador lo revisa y, si todo está bien, se activa.</p>'}
    <section class="lb-paso ev-paso"><h3><i>1</i>El evento</h3>
      <label for="evtipo">Tipo</label><select id="evtipo">${TIPOS.map((t) => `<option>${esc(t)}</option>`).join('')}</select>
      <label for="evnom">Nombre</label><input id="evnom" maxlength="60" placeholder="Ej. Campamento de jóvenes 2027">
      <label for="evlugar">Lugar <small>(opcional)</small></label><input id="evlugar" maxlength="60" placeholder="Ej. Rancho El Encino">
      <div class="dos"><div><label for="evini">Primer día</label><input id="evini" type="date" value="${diaHoy()}"></div><div><label for="evn">¿Cuántos días?</label><select id="evn">${Array.from({ length: MAX_DIAS }, (_, k) => `<option value="${k + 1}">${k + 1} día${k ? 's' : ''}</option>`).join('')}</select></div></div>
      <label class="ev-chk" for="evtodo"><input type="checkbox" id="evtodo"><span><b>Todo el día</b><small>Por ejemplo, un campamento</small></span></label>
      <div class="dos" id="evhoras"><div><label for="evh1">Empieza</label><input id="evh1" type="time" value="10:00"></div><div><label for="evh2">Termina</label><input id="evh2" type="time" value="14:00"></div></div>
    </section>
    ${lider ? '' : `<section class="lb-paso ev-paso"><h3><i>2</i>Foto de tu iglesia</h3><p class="lb-sub">Una foto de tu iglesia (el edificio o un culto).</p><label class="foto" for="evfoto"><span id="evfprev">Toca para tomar o elegir la foto</span></label><input id="evfoto" type="file" accept="image/*" hidden></section>
    <section class="lb-paso ev-paso"><h3><i>3</i>Red social de tu pastor o iglesia</h3><input id="evred" type="url" inputmode="url" maxlength="300" placeholder="https://facebook.com/…"></section>
    <section class="lb-paso ev-paso"><h3><i>4</i>Publicación que anuncia el evento</h3><p class="lb-sub">Pega el link de la publicación, o sube una captura de pantalla.</p><input id="evpost" type="url" inputmode="url" maxlength="300" placeholder="https://…"><label class="foto ev-cap" for="evcap"><span id="evcprev">Subir captura (opcional si pusiste el link)</span></label><input id="evcap" type="file" accept="image/*" hidden></section>
    <p class="ev-sancion">Si se descubre que el evento no es real, o cualquier otra trampa, serás sancionado.</p>`}
    <button class="btn" id="evcrear">${lider ? 'Crear evento' : 'Mandar a revisión'}</button></div>`;
  const q = (x) => s.querySelector(x);
  q('#evtodo').addEventListener('change', (e) => { q('#evhoras').style.display = e.target.checked ? 'none' : ''; });
  const foto = (inp, prev, set) => q(inp)?.addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { const src = await reducirFoto(f); set(src); q(prev).innerHTML = `<img src="${src}" alt="Foto">`; } catch { toast('No se pudo leer la foto'); } });
  foto('#evfoto', '#evfprev', (x) => { fotoIgl = x; }); foto('#evcap', '#evcprev', (x) => { captura = x; });
  const link = (v) => /^https:\/\/[^\s/]+\.[^\s/]+/i.test(v);
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.x')) return s.remove();
    if (e.target.id !== 'evcrear') return;
    const nombre = q('#evnom').value.trim(), ini0 = q('#evini').value, n = +q('#evn').value, todo = q('#evtodo').checked;
    const min = (v) => { const [h, m] = v.split(':').map(Number); return h * 60 + m; };
    const ini = todo ? 0 : min(q('#evh1').value || '0:00'), fin = todo ? 1440 : min(q('#evh2').value || '0:00');
    if (nombre.length < 4) { q('#evnom').focus(); return toast('Escribe el nombre del evento'); }
    if (!ini0) return toast('Elige el primer día');
    if (!todo && fin <= ini) return toast('La hora en que termina debe ser después de la que empieza');
    const [y, m, d] = ini0.split('-').map(Number), dias = Array.from({ length: n }, (_, k) => dia(new Date(y, m - 1, d + k)));
    if (dias.at(-1) < diaHoy()) return toast('Ese evento ya pasó');
    const ev = { nombre, tipo: q('#evtipo').value, lugar: q('#evlugar').value.trim(), dias, ini, fin };
    if (!lider) {
      const red = q('#evred').value.trim(), post = q('#evpost').value.trim();
      if (!fotoIgl) return toast('Falta la foto de tu iglesia (paso 2)');
      if (!link(red)) { q('#evred').focus(); return toast('Pega el link de la red social de tu pastor o iglesia (paso 3)'); }
      if (post && !link(post)) { q('#evpost').focus(); return toast('Ese link de la publicación no es válido'); }
      if (!post && !captura) return toast('Falta la publicación del evento: pega el link o sube una captura (paso 4)');
      if ((S.especiales || []).filter((x) => x.estado === 'pendiente' && x.creador === S.yo.uid).length >= 2) return toast('Ya tienes 2 eventos en revisión. Espera a que los revisen.');
      Object.assign(ev, { prueba: { foto: fotoIgl, red, post, captura } });
    }
    const b = e.target; b.disabled = true; b.textContent = 'Guardando…';
    try { await D.crearEspecial(ev); s.remove(); toast(lider ? `Evento creado: ${nombre}` : 'Mandaste tu evento a revisión. Te avisaremos cuando se active.'); }
    catch (x) { console.error(x); b.disabled = false; b.textContent = lider ? 'Crear evento' : 'Mandar a revisión'; toast('No se pudo guardar. Intenta otra vez.'); }
  });
  document.body.append(s);
}

// Sección del líder: eventos por aprobar, crear evento y lista de eventos
export function vEventosLider() {
  const l = S.especiales || [], pend = l.filter((e) => e.estado === 'pendiente' && revisable(e.creador)), act = l.filter((e) => e.estado === 'activo' && e.dias.at(-1) >= diaHoy());
  const dom = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  return `<details class="misiones${pend.length ? ' alerta' : ''}" id="evrev"${S.evAb ? ' open' : ''} style="margin-top:22px"><summary><span>Eventos especiales</span><small>${pend.length ? `🆕 ${pend.length} por aprobar` : `${act.length} activos`}</small></summary><div class="tareas">
  <button class="btn" data-evnuevo="1" style="margin:4px 0 10px">${D.directo ? 'Crear evento' : 'Proponer un evento'}</button>
  ${pend.length ? `<h3 class="sec-t" style="margin:4px 0">Propuestos</h3>${pend.map((e) => `<div class="card priv-rev"><b>${esc(e.nombre)}</b><small>${esc(e.tipo || '')} · ${esc(diasTxt(e))} · ${horario(e)}${e.lugar ? ` · ${esc(e.lugar)}` : ''}<br>Lo propuso <b>${esc(e.creadorNombre || '')}</b></small>
    <div class="priv-fotos">${e.prueba?.foto ? `<figure><img src="${esc(e.prueba.foto)}" alt="Su iglesia"><figcaption>Su iglesia</figcaption></figure>` : ''}${e.prueba?.captura ? `<figure><img src="${esc(e.prueba.captura)}" alt="Publicación"><figcaption>Publicación</figcaption></figure>` : ''}</div>
    <p class="ev-links">${/^https?:/i.test(e.prueba?.red) ? `Red social: <a href="${esc(e.prueba.red)}" target="_blank" rel="noopener noreferrer">${esc(dom(e.prueba.red))}</a>` : ''}${/^https?:/i.test(e.prueba?.post) ? `<br>Publicación: <a href="${esc(e.prueba.post)}" target="_blank" rel="noopener noreferrer">${esc(dom(e.prueba.post))}</a>` : ''}</p>
    ${S.evNo === e.id ? `<div class="ft-mot"><small>¿Por qué no se acepta?</small>${['No se pudo comprobar que el evento es real', 'La publicación no es de ese evento', 'Faltan pruebas'].map((m) => `<button class="cm-btn sec" data-evno="${esc(e.id)}" data-mot="${esc(m)}">${esc(m)}</button>`).join('')}<button class="link" data-evcancel="1">Cancelar</button></div>`
      : `<div class="nr-btns"><button class="btn sec" data-evok="${esc(e.id)}">✓ Aceptar evento</button><button class="btn sec nr-no" data-evask="${esc(e.id)}">✕ No aceptar</button></div>`}</div>`).join('')}` : ''}
  ${act.length ? `<h3 class="sec-t" style="margin:8px 0 0">Activos y próximos</h3>${act.map((e) => `<div class="tarea"><span><b>${esc(e.nombre)}</b><small style="display:block;color:var(--mute)">${esc(diasTxt(e))} · ${horario(e)}${e.creadorNombre && !e.porLider ? ` · propuesto por ${esc(e.creadorNombre)}` : ''}</small></span>${revisable(e.creador) ? `<button class="link" data-evquitar="${esc(e.id)}">Quitar</button>` : ''}</div>`).join('')}` : '<p class="empty">No hay eventos activos.</p>'}
  <p class="aviso">Mientras un evento está activo, cada quien puede subir 1 foto por día (+20), tomada en el horario del evento. Los eventos que propone un miembro necesitan tu aprobación: revisa la red social y la publicación antes de aceptarlo.</p></div></details>`;
}

document.addEventListener('toggle', (e) => { if (e.target.id === 'evrev') S.evAb = e.target.open; }, true);
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-evnuevo],[data-evok],[data-evask],[data-evno],[data-evcancel],[data-evquitar]'); if (!b) return;
  const { render } = await import('./estado.js');
  if (b.dataset.evnuevo) return formEvento();
  if (b.dataset.evask) { S.evNo = b.dataset.evask; return render(); }
  if (b.dataset.evcancel) { S.evNo = null; return render(); }
  const id = b.dataset.evok || b.dataset.evno || b.dataset.evquitar, ev = (S.especiales || []).find((x) => x.id === id); if (!ev) return;
  if (b.dataset.evquitar && !(await seguro({ ico: '📅', tit: `¿Quitar el evento ${esc(ev.nombre)}?`, txt: 'Ya nadie podrá subir su foto ni ganar puntos por este evento. Para regresarlo, habría que crearlo de nuevo.', si: 'Sí, quitar evento' }))) return;
  b.disabled = true;
  try {
    if (b.dataset.evok) { await D.revisarEspecial(ev, true); toast(`Evento aceptado: ${ev.nombre}`); }
    else if (b.dataset.evno) { S.evNo = null; await D.revisarEspecial(ev, false, b.dataset.mot); toast('Evento no aceptado'); }
    else { await D.revisarEspecial(ev, false, 'Un administrador quitó el evento'); toast('Evento quitado'); }
  } catch (x) { console.error(x); b.disabled = false; toast('No se pudo guardar'); }
});
