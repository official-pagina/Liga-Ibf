import { JUEGOS, abrirJuego } from '../juegos.js';
import { TAREAS } from './reglas.js';
import { toast, $, signo } from './utiles.js';
import { S, render, D } from './estado.js';
import { abrirMinijuegos } from './minijuegos.js';
import { completarMision } from './misiones.js';
import { accionAmistad, vBuscar } from './comunidad.js';
import { verPerfil, verRangos, confirmarSalir, marcarRojo, advertenciaRoja } from './perfil.js';
import { instalar } from './instalar.js';
import { usarFicha, esperaNombre } from './bienvenida.js';
import { ponerModo, MSG } from './login.js';
import { CAPS, clave } from '../capitulos.js';
import { validarNombre, validarUsuario, limpiarUsuario, prohibido } from '../filtro.js';
// ---------- Eventos ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !S.yo || b.closest('.sheet') && !b.dataset.ver) return;
  if (b.dataset.tab) { S.tab = b.dataset.tab; render(); scrollTo(0, 0); }
  else if (b.id === 'rol') { D.toggleLider(); }
  else if (b.id === 'probreg') { ponerModo('registro'); D.salir(); }
  else if (b.id === 'usarficha') { usarFicha(); }
  else if (b.dataset.f) { S.filtro = b.dataset.f; render(); }
  else if (b.dataset.amadd || b.dataset.amok || b.dataset.amno || b.dataset.amcancel || b.dataset.amquitar) { accionAmistad(b); }
  else if (b.dataset.ver) { verPerfil(b.dataset.ver); }
  else if (b.id === 'rangos') { verRangos(); }
  else if (b.id === 'instalar') { instalar(); }
  else if (b.dataset.completar) { completarMision(b.dataset.completar); }
  else if (b.id === 'minijuegos') { abrirMinijuegos(); }
  else if (b.dataset.jugar) { const J = JUEGOS.find((x) => x.id === b.dataset.jugar); abrirJuego(J.id, (p, r, d) => D.jugar(J, p, r, d), { demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes } }); }
  else if (b.dataset.nomok || b.dataset.nomno) { const n = (S.nombresRev || []).find((x) => x.id === (b.dataset.nomok || b.dataset.nomno)); if (n) { try { await D.revisarNombre(n, !!b.dataset.nomok); toast(b.dataset.nomok ? 'Nombre aprobado' : 'Nombre quitado'); } catch { toast('No se pudo guardar'); } } }
  else if (b.dataset.resolver) { try { await D.resolverReporte(b.dataset.resolver); toast('Reporte quitado'); } catch { toast('No se pudo guardar'); } }
  else if (b.dataset.bborrar) { const [col, id] = b.dataset.bborrar.split(':'); try { await D.quitarBanco(col, id); toast('Borrado'); } catch { toast('No se pudo borrar'); } }
  else if (b.dataset.tborrar) { try { await D.quitarTrivia(b.dataset.tborrar); toast('Pregunta borrada'); } catch { toast('No se pudo borrar'); } }
  else if (b.dataset.qborrar) { const [k, i] = JSON.parse(b.dataset.qborrar); try { await D.quitarPregunta(k, i); toast('Pregunta borrada'); } catch { toast('No se pudo borrar'); } }
  else if (b.dataset.oir) {
    const e = S.pendientes.find((x) => x.id === b.dataset.oir); b.disabled = true; b.textContent = 'Cargando…';
    try { e.audios = await D.audiosDe(e); render(); } catch (x) { console.error(x); b.disabled = false; b.textContent = 'Escuchar otra vez'; toast('No se pudo cargar el audio'); }
  }
  else if (b.dataset.quitar) {
    const e = S.pendientes.find((x) => x.id === b.dataset.quitar);
    if (e) { b.disabled = true; try { await D.quitar(e); toast(`Puntos quitados a ${e.nombre}`); } catch (x) { console.error(x); toast('No se pudo guardar'); b.disabled = false; } }
  }
  else if (b.dataset.color && b.closest('#fperfil')) { S.color = b.dataset.color; document.querySelectorAll('#fperfil [data-color]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.dataset.emoji !== undefined && b.closest('#fperfil')) { S.emoji = b.dataset.emoji; document.querySelectorAll('#fperfil [data-emoji]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.id === 'salir') { confirmarSalir(); }
  else if (b.dataset.signo) { S.restar = b.dataset.signo === '-1'; render(); }
  else if (b.dataset.t) { S.tarea = b.dataset.t; render(); }
  else if (b.id === 'todos') { S.sel = S.sel.size === S.users.length ? new Set() : new Set(S.users.map((u) => u.uid)); render(); }
  else if (b.id === 'dar' && b.classList.contains('falta')) {
    const sel = $('.sel'); if (!S.sel.size) { sel.scrollIntoView({ behavior: 'smooth', block: 'center' }); sel.classList.remove('avisa'); void sel.offsetWidth; sel.classList.add('avisa'); toast('Marca a la persona (o personas) en la lista de arriba'); }
    else toast(S.tarea === 'otro' ? 'Escribe cuántos puntos dar' : 'Elige por qué le das los puntos');
  }
  else if (b.id === 'dar') {
    const T = TAREAS.find((t) => t.id === S.tarea);
    const pts = T ? T.p : (S.restar ? -1 : 1) * Math.abs(parseInt(S.extra, 10) || 0), nom = T ? T.n : (S.motivo || 'Puntos extra');
    b.disabled = true;
    try { await D.dar([...S.sel], nom, pts, S.users); toast(`${signo(pts)} a ${S.sel.size} persona${S.sel.size > 1 ? 's' : ''}`); S.sel = new Set(); S.tarea = null; S.extra = ''; S.motivo = ''; S.restar = false; render(); }
    catch (x) { toast('No se pudo guardar. Revisa tu conexión.'); b.disabled = false; }
  } else if (b.dataset.undo) {
    const m = S.movs.find((x) => x.id === b.dataset.undo);
    if (m) { try { await D.deshacer(m); toast('Movimiento deshecho'); } catch { toast('No se pudo deshacer'); } }
  }
});
document.addEventListener('toggle', (e) => { if (e.target.id === 'misiones') S.misiones = e.target.open; if (e.target.id === 'juegos') S.juegosAb = e.target.open; if (e.target.id === 'pregs') S.pregsAb = e.target.open; if (e.target.id === 'trivs') S.trivsAb = e.target.open; if (e.target.id === 'versos') S.versosAb = e.target.open; if (e.target.id === 'perss') S.perssAb = e.target.open; if (e.target.id === 'reps') S.repsAb = e.target.open; if (e.target.id === 'nomrev') S.nomAb = e.target.open; }, true);
document.addEventListener('change', (e) => {
  if (e.target.dataset.sel) { const id = e.target.dataset.sel; e.target.checked ? S.sel.add(id) : S.sel.delete(id); const y = scrollY, q = $('.sel').scrollTop; render(); scrollTo(0, y); $('.sel').scrollTop = q; }
});
export let revisarU = 0;
document.addEventListener('input', (e) => {
  if (['ln', 'pn'].includes(e.target.id)) { const m = $('#' + e.target.id + 'err'); if (m) { const x = validarNombre(e.target.value); m.textContent = x; m.classList.toggle('mal', !!x); } return; }
  if (['lu', 'pu'].includes(e.target.id)) {
    const m = $('#' + e.target.id + 'err'), x = validarUsuario(e.target.value), u = limpiarUsuario(e.target.value); if (!m) return;
    m.textContent = x || (u !== e.target.value.trim() ? `Se guardará como: ${u}` : ''); m.classList.toggle('mal', !!x); m.classList.remove('bien');
    clearTimeout(revisarU);
    if (!x && S.yo && u !== S.yo.usuario) revisarU = setTimeout(async () => { try { const ok = await D.usuarioLibre(u); if (limpiarUsuario(e.target.value) !== u) return; m.textContent = ok ? `✓ ${u} está disponible` : '✗ Ese nombre ya está ocupado'; m.classList.toggle('mal', !ok); m.classList.toggle('bien', ok); } catch {} }, 400);
    return;
  }
  if (e.target.id === 'cmbuscar') { S.buscar = e.target.value; const r = $('#cmres'); if (r) r.innerHTML = vBuscar(); return; }
  if (e.target.id === 'extra' || e.target.id === 'motivo' || e.target.id === 'buscar') {
    S[e.target.id === 'buscar' ? 'q' : e.target.id] = e.target.value;
    if (e.target.id !== 'motivo') { const id = e.target.id, pos = e.target.selectionStart; render(); const el = $('#' + id); el.focus(); try { el.setSelectionRange(pos, pos); } catch {} }
  }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'ftriv') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim();
    try { await D.agregarTrivia({ q: v('tq'), ok: v('tok'), m: [v('tm1'), v('tm2'), v('tm3')].filter(Boolean), cita: v('tcita'), nivel: +v('tniv') }); toast('Pregunta agregada a la trivia'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id === 'fverso') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim(), txt = v('vtxt').replace(/\s+/g, ' '), ok = v('vok');
    if (!new RegExp(`(^|[^\\p{L}])${ok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u').test(txt)) return toast('La palabra que falta debe estar escrita igual dentro del versículo');
    try { await D.agregarBanco('versos', { cita: v('vcita'), txt, ok, m: [v('vm1'), v('vm2'), v('vm3')], nivel: +v('vniv') }); toast('Versículo agregado'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id === 'fquien') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim();
    try { await D.agregarBanco('personajes', { n: v('pn'), p: [v('pp1'), v('pp2'), v('pp3')], m: [v('pm1'), v('pm2'), v('pm3')], cita: v('pcita'), nivel: +v('pniv') }); toast('Personaje agregado'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id === 'fpreg') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim(), cap = parseInt(v('pcap'), 10), lib = CAPS.find(([l]) => l === v('plibro'));
    if (!lib || !(cap >= 1 && cap <= lib[1])) return toast(`${v('plibro') || 'Ese libro'} tiene ${lib ? lib[1] : '?'} capítulos`);
    const q = { q: v('pq'), ok: v('pok'), m: [v('pm1'), v('pm2'), v('pm3')].filter(Boolean) };
    try { await D.agregarPregunta(clave(lib[0], cap), q); toast(`Pregunta agregada a ${lib[0]} ${cap}`); ['pq', 'pok', 'pm1', 'pm2', 'pm3'].forEach((id) => { $('#' + id).value = ''; }); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id !== 'fperfil') return;
  e.preventDefault();
  const pn = prohibido($('#pn').value), pf = prohibido($('#pf').value);
  if (pn || pf) { marcarRojo([pn && 'pn', pf && 'pf'].filter(Boolean)); return advertenciaRoja(pn || pf); }
  const en = validarNombre($('#pn').value);
  if (en) { toast(en); return; }
  try {
    const nombre = $('#pn').value.trim().replace(/\s+/g, ' '), cambia = nombre !== S.yo.nombre && !esperaNombre(S.yo);
    if (cambia) D.nombreNuevo({ nombre, usuario: S.yo.usuario || '', antes: S.yo.nombre }).catch(() => {});
    await D.perfil(S.yo.uid, { ...(cambia ? { nombre, nombreFecha: Date.now(), nombreQuitado: false } : {}), frase: $('#pf').value.trim(), color: S.color || S.yo.color, emoji: S.emoji ?? S.yo.emoji ?? '' });
    toast('Perfil guardado');
  } catch (x) { console.error(x); toast(x?.code === 'usuario-ocupado' ? MSG['usuario-ocupado'] : 'No se pudo guardar'); }
});

// ---------- Bloquear la pantalla de atrás cuando hay una ventana abierta ----------
export let scrollGuardado = 0;
new MutationObserver(() => {
  const abierta = !!document.querySelector('.sheet'), b = document.body;
  if (abierta && !b.classList.contains('lock')) { scrollGuardado = scrollY; b.style.top = `-${scrollGuardado}px`; b.classList.add('lock'); }
  else if (!abierta && b.classList.contains('lock')) { b.classList.remove('lock'); b.style.top = ''; scrollTo(0, scrollGuardado); }
}).observe(document.body, { childList: true });
