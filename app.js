import { PRUEBA } from './app/reglas.js';
import { candadoCodigo } from './app/seguridad.js';
import { $ } from './app/utiles.js';
import { crearDemo } from './app/datos-demo.js';
import { crearFirebase } from './app/datos-firebase.js';
import { ponerD, D, S, render } from './app/estado.js';
import './app/minijuegos.js';
import './app/anuncios.js';
import './app/dobles.js';
import './app/misiones.js';
import './app/ranking.js';
import './app/comunidad.js';
import './app/perfil.js';
import './app/salvos.js';
import './app/lider.js';
import './app/fotos.js';
import { escucharPubs } from './app/publicaciones.js';
import { pagarCofres } from './app/cofre-mes.js';
import { cofresOn } from './app/cofre-cartas.js';
import { escucharChats } from './app/chat.js';
import './app/ciudad.js';
import { revisarLiga } from './app/liga-nueva.js';
import './app/instalar.js';
import { RETOS_ON, EQUIPO_ON, cobrarRetos } from './app/retos.js';
import './app/vivo.js';
import './app/bienvenida.js';
import './app/login.js';
import { ajeno, revisable } from './app/acceso.js';
import { conHistorial } from './app/historial.js';
import './app/eventos.js';
import { configurarReportes, configurarMemoria, cargarMemoria, memoriaLocal } from './juegos/comun.js';
import { hoy } from './juegos.js';
import { faltaAviso } from './app/beta.js';
import { firebaseConfig } from './config.js';
// Liga IBF: aquí arranca la app. Cada sección vive en su archivo dentro de app/ (y cada juego en juegos/).
// Aviso de versión beta (Obed): sale una vez al día al abrir la app
export function avisoBeta() {
  if (!avisoBeta.ya && faltaAviso()) { try { localStorage.setItem('betaVisto', String(hoy())); } catch { /* sin almacenamiento */ } }
  const k = 'betaVisto', dia = String(hoy());
  if (avisoBeta.ya) return; avisoBeta.ya = true;
  try { if (localStorage.getItem(k) === dia) return; } catch { /* sin almacenamiento */ }
  const v = document.createElement('div'); v.className = 'nivel-pop beta-pop';
  v.innerHTML = `<div class="np-caja"><span class="beta-ico">🚧</span><b>${PRUEBA ? 'Beta de la beta' : 'Versión beta'}</b>
    <p>${PRUEBA ? 'Esta es una <b>beta de la versión beta</b>, solo para probar. Se va a reiniciar y habrá <b>muchos cambios</b>.' : 'LIBF está en <b>versión beta</b>: cada semana habrá <b>muchos cambios</b> y cosas nuevas.'}</p>
    <small>${PRUEBA ? 'Si algo falla o no se ve bien, cuéntale a Obed.' : 'Si algo falla o no se ve bien, avísanos con el botón "Reportar problema".'} ¡Gracias por ayudarnos a mejorarla! 🙌</small>
    <button class="btn" id="betaok">¡Entendido!</button></div>`;
  v.addEventListener('click', (e) => { if (e.target.closest('#betaok')) { try { localStorage.setItem(k, dia); } catch {} v.remove(); } });
  document.body.append(v);
}


// ---------- Arranque ----------
(async () => {
  if (firebaseConfig) candadoCodigo();
  try { ponerD(conHistorial(firebaseConfig ? await crearFirebase() : crearDemo())); }
  catch (x) { $('#app').innerHTML = '<div class="login"><h1>LIBF</h1><p>No se pudo conectar. Revisa tu internet y vuelve a abrir.</p></div>'; return; }
  // Vista previa: empieza con 3 estrellas para poder probarlos
  // Vista previa: al abrir, siempre al menos 3 estrellas para probarlas (Obed 2026-12-22)
  if (D?.demo) { let st = {}; try { st = JSON.parse(localStorage.getItem('comodines_v1') || '{}'); } catch { /* vacío */ } if (!(st.n >= 3)) localStorage.setItem('comodines_v1', JSON.stringify({ ...st, n: 3 })); }
  let unsub = [], dentro = false, pleno = [], conTodo = false; // pleno: lo que se abre hasta que un líder aprueba la cuenta
  // Los demás solo ven cuentas que pueden entrar; el líder guarda todas aparte (S.todos) para revisarlas
  const ponerUsers = (l) => { S.todos = l; S.users = l.filter((u) => ['ok', 'nueva'].includes(u.acc) || (u.uid === S.yo?.uid && !D.admin)); render(); }; // la cuenta de administrador nunca sale
  // A cada líder le llega solo lo de los demás: lo suyo lo revisa otro líder o el administrador
  const ajenos = (l) => l.filter((x) => ajeno(x.de ?? x.uid));
  configurarReportes((r) => D.reportar(r));
  D.onUser((u) => {
    const antes = dentro; S.yo = u || null; dentro = !!u && D.dentro; // sin aprobar o suspendido: no se escucha nada de los demás
    if (dentro && !antes && !D.demo) { configurarMemoria((k, v) => D.guardarMemoria(k, v)); D.leerMemoria().then((m) => (m ? cargarMemoria(m) : Object.entries(memoriaLocal()).forEach(([k, v]) => D.guardarMemoria(k, v)))).then(() => { S.memLista = true; pagarCofres(); }).catch((x) => console.error(x)); }
    if (dentro && D.demo) S.memLista = true;
    if (dentro && !antes) { unsub = [D.onEquipos((l) => { S.equipos = l; render(); }), D.onLideres((l) => { S.lideresL = l; render(); }), D.onAccesos((l) => { S.accesos = l; render(); }), D.onUsers(ponerUsers), D.onMovs((l) => { S.movs = l; render(); }), D.onMisEnvios((l) => { S.envios = l; render(); }), D.onPendientes((l) => { S.pendientes = l; render(); }), D.onMisJuegos((l, dias, antes) => { S.juegos = l; S.diasJugados = dias; S.antesHoy = antes || 0; render(); }), D.onExtras((x) => { S.extras = x; render(); }), D.onRepes((l) => { S.repes = l; render(); }), ...(cofresOn() ? [D.onCofres((l) => { S.cofres = l; pagarCofres(); render(); })] : []), D.onPreguntas((l) => { S.preguntas = l; render(); }), D.onTrivia((l) => { S.trivia = l; render(); }), D.onBanco('versos', (l) => { S.versos = l; render(); }), D.onBanco('personajes', (l) => { S.personajes = l; render(); }), D.onReportes((l) => { S.reportes = ajenos(l); render(); }), ...(RETOS_ON() || EQUIPO_ON() ? [D.onRetos((l) => { S.retos = l; render(); cobrarRetos(); }), D.onRecords((l) => { S.records = l; render(); })] : []), D.onNombres((l) => { S.nombresRev = ajenos(l); render(); }), D.onFotos((l) => { S.fotosRev = l.filter((x) => revisable(x.uid)); render(); }), D.onMiPriv((p) => { S.priv = p; render(); }), D.onPrivilegios((l) => { S.privRev = l.filter((x) => revisable(x.uid)); render(); }), D.onEspeciales((l) => { S.especiales = l; render(); }), D.onCancelados((l) => { S.cancelados = l; render(); })]; }
    const antesT = conTodo; conTodo = !!u && D.aprobado;
    if (conTodo && !antesT) pleno = [D.onAmistades((l) => { S.amistades = l; render(); }), escucharPubs(), escucharChats()];
    if (!conTodo && antesT) { pleno.forEach((f) => typeof f === 'function' && f()); pleno = []; S.amistades = []; }
    if (!dentro && antes && !D.demo) { configurarMemoria(null); cargarMemoria({}); }
    if (!dentro && antes) { document.querySelectorAll('.sheet').forEach((x) => x.remove()); unsub.forEach((f) => typeof f === 'function' && f()); unsub = []; S.users = []; S.todos = undefined; S.equipos = S.lideresL = S.accesos = undefined; S.cofres = undefined; S.memLista = false; S.movs = []; S.envios = []; S.pendientes = []; S.juegos = {}; S.repes = {}; S.preguntas = {}; S.trivia = []; S.versos = []; S.personajes = []; S.reportes = []; S.retos = []; S.records = {}; S.nombresRev = []; S.fotosRev = []; S.especiales = []; S.cancelados = []; S.miFotoPend = undefined; }
    render(); revisarLiga();
  });
  if (D.demo) import('./app/demo-ventanas.js');
  if ('serviceWorker' in navigator && !D.demo) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
})();
