import { S, D, render } from './estado.js';
import { avisoInicio, avisoReinicio } from './beta.js';
import { ventanaAviso, ventanaCastigo, ventanaBaja, ventanaLeyenda } from './temporadas.js';
import { ventanaAntes, ventanaInicio } from './dobles.js';
import { ponerPrueba, inicioDe, diaD } from './dias-dobles.js';
import { ventanaGanador } from './premios.js';
import { ventanaLiga } from './liga-nueva.js';
import { mesAntes } from './reglas.js';
// ---------- SOLO vista previa: las ventanas de novedades salen solas, una tras otra (Obed 2026-12-24) ----------
// Al cerrar una sale la siguiente. Si toca su botón, la siguiente espera a que regrese a Mi liga. Recuerda en cuál va; al terminar ya no salen
// solas y se repiten con el botón "Ver ventanas de novedades". En las pruebas automáticas no salen solas.
const enDia = (n, f) => () => { ponerPrueba(0); ponerPrueba(inicioDe() + n - diaD()); f(); ponerPrueba(0); };
const LISTA = [avisoInicio, () => avisoReinicio(30, 2), () => avisoReinicio(1, 7), ventanaAviso, () => ventanaCastigo(980, 100), () => ventanaBaja(1410, 1390),
  () => ventanaLeyenda(12300), enDia(-7, ventanaAntes), enDia(0, ventanaInicio), () => ventanaGanador(mesAntes(), 1, 5), () => ventanaLiga(2)];
const OCUPADO = '.tm-pag,.sheet,.nivel-pop,.cofre-anim,.cj-fondo,.db-lk,.eq-pop,.lectura', K = 'demoVentanas';
let va = 0, libre = 0, reloj = 0, pasar = true; // pasar: cambia a la cuenta de miembro, porque el administrador no juega ni recibe estas ventanas
const guardar = () => { try { localStorage.setItem(K, String(va)); } catch { /* sin almacenamiento */ } };
function paso() {
  if (va >= LISTA.length) { clearInterval(reloj); reloj = 0; return; }
  if (pasar && S.yo) { if (D.lider) return D.toggleLider(); pasar = false; S.tab = 'liga'; render(); }
  if (!S.yo?.usuario || S.tab !== 'liga' || !document.querySelector('nav') || document.querySelector(OCUPADO)) { libre = 0; return; }
  libre += 1; if (libre < espera) return; // un momento para ver la pantalla antes de la siguiente
  libre = 0; espera = 3; const f = LISTA[va]; va += 1; guardar(); f();
}
let espera = 3;
const empezar = () => { reloj ||= setInterval(paso, 400); };
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ira]')) espera = 12; // fue a la sección: le da tiempo de verla
  if (e.target.id === 'probvent') { va = 0; espera = 1; libre = 0; pasar = true; empezar(); }
}, true);
try { va = +localStorage.getItem(K) || 0; } catch { /* sin almacenamiento */ }
if (D.demo && !navigator.webdriver) empezar();
