import './app/reglas.js';
import { candadoCodigo } from './app/seguridad.js';
import { $ } from './app/utiles.js';
import { crearDemo } from './app/datos-demo.js';
import { crearFirebase } from './app/datos-firebase.js';
import { ponerD, D, S, render } from './app/estado.js';
import './app/minijuegos.js';
import './app/anuncios.js';
import './app/misiones.js';
import './app/ranking.js';
import './app/comunidad.js';
import './app/perfil.js';
import './app/lider.js';
import './app/instalar.js';
import { RETOS_ON } from './app/retos.js';
import './app/vivo.js';
import './app/bienvenida.js';
import './app/login.js';
import './app/eventos.js';
import { configurarReportes, configurarMemoria, cargarMemoria, memoriaLocal } from './juegos/comun.js';
import { hoy } from './juegos.js';
import { firebaseConfig } from './config.js';
// Liga IBF: aquí arranca la app. Cada sección vive en su archivo dentro de app/ (y cada juego en juegos/).
// Aviso de versión beta (Obed): sale una vez al día al abrir la app
export function avisoBeta() {
  const k = 'betaVisto', dia = String(hoy());
  if (avisoBeta.ya) return; avisoBeta.ya = true;
  try { if (localStorage.getItem(k) === dia) return; } catch { /* sin almacenamiento */ }
  const v = document.createElement('div'); v.className = 'nivel-pop beta-pop';
  v.innerHTML = `<div class="np-caja"><span class="beta-ico">🚧</span><b>Versión beta</b>
    <p>Liga IBF está en <b>versión beta</b>: cada semana habrá <b>muchos cambios</b> y cosas nuevas.</p>
    <small>Si algo falla o no se ve bien, avísanos con el botón "Reportar problema". ¡Gracias por ayudarnos a mejorarla! 🙌</small>
    <button class="btn" id="betaok">¡Entendido!</button></div>`;
  v.addEventListener('click', (e) => { if (e.target.closest('#betaok')) { try { localStorage.setItem(k, dia); } catch {} v.remove(); } });
  document.body.append(v);
}


// ---------- Arranque ----------
(async () => {
  if (firebaseConfig) candadoCodigo();
  try { ponerD(firebaseConfig ? await crearFirebase() : crearDemo()); }
  catch (x) { $('#app').innerHTML = '<div class="login"><h1>Liga IBF</h1><p>No se pudo conectar. Revisa tu internet y vuelve a abrir.</p></div>'; return; }
  // Vista previa: empieza con 3 estrellas para poder probarlos
  if (D?.demo && !localStorage.getItem('comodines_v1')) localStorage.setItem('comodines_v1', JSON.stringify({ n: 3 }));
  let unsub = [];
  configurarReportes((r) => D.reportar(r));
  D.onUser((u) => {
    const antes = S.yo; S.yo = u || null;
    if (u && !antes && !D.demo) { configurarMemoria((k, v) => D.guardarMemoria(k, v)); D.leerMemoria().then((m) => (m ? cargarMemoria(m) : Object.entries(memoriaLocal()).forEach(([k, v]) => D.guardarMemoria(k, v)))).catch((x) => console.error(x)); }
    if (u && !antes) { unsub = [D.onUsers((l) => { S.users = l; render(); }), D.onMovs((l) => { S.movs = l; render(); }), D.onMisEnvios((l) => { S.envios = l; render(); }), D.onPendientes((l) => { S.pendientes = l; render(); }), D.onMisJuegos((l, dias) => { S.juegos = l; S.diasJugados = dias; render(); }), D.onPreguntas((l) => { S.preguntas = l; render(); }), D.onTrivia((l) => { S.trivia = l; render(); }), D.onBanco('versos', (l) => { S.versos = l; render(); }), D.onBanco('personajes', (l) => { S.personajes = l; render(); }), D.onReportes((l) => { S.reportes = l; render(); }), D.onAmistades((l) => { S.amistades = l; render(); }), ...(RETOS_ON() ? [D.onRetos((l) => { S.retos = l; render(); })] : []), D.onNombres((l) => { S.nombresRev = l; render(); })]; }
    if (!u && antes && !D.demo) { configurarMemoria(null); cargarMemoria({}); }
    if (!u && antes) { unsub.forEach((f) => typeof f === 'function' && f()); unsub = []; S.users = []; S.movs = []; S.envios = []; S.pendientes = []; S.juegos = {}; S.preguntas = {}; S.trivia = []; S.versos = []; S.personajes = []; S.reportes = []; S.amistades = []; S.retos = []; S.nombresRev = []; }
    render();
  });
  if ('serviceWorker' in navigator && !D.demo) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
})();
