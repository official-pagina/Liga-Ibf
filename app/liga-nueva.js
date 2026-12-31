import { liga, LIGAS, PRUEBA } from './reglas.js';
import { esc } from './utiles.js';
import { S, D } from './estado.js';
import { PORTADAS } from './perfil.js';
import { RETOS_ON } from './retos.js';
import { BETA, ganaInsignia, insigniaAlLlegar } from './beta.js';
import { cofresOn } from './cofre-cartas.js';
import { abrirDeLiga } from './cofre-mes.js';
import { sinAvisoBaja, ventanaBaja } from './temporadas.js';
import { abrirCrear } from './publicaciones.js';
import { escenaLiga } from './escudo-roto.js';
import { botonIr } from './ir-a.js';
import { TACHE } from './deslizar.js';
// ---------- Aviso al llegar a una liga nueva (Obed 2026-12-22) ----------
// Se abre la ventana grande una sola vez por liga. Si toca "Después", queda el aviso chico arriba hasta que vea lo nuevo.
const FONDO = ['Para tus publicaciones', 'Para tus publicaciones', 'Para tus publicaciones', 'Con cortes de gema', 'Con relámpagos', 'Con fuego y chispas', 'Mármol con vetas de oro', 'Con borde de colores que se mueve'];
const leer = (k) => { try { return localStorage.getItem(`${k}_${S.yo.uid}`); } catch { return null; } };
const poner = (k, v) => { try { v === null ? localStorage.removeItem(`${k}_${S.yo.uid}`) : localStorage.setItem(`${k}_${S.yo.uid}`, v); } catch { /* sin almacenamiento */ } };
export function novedades(i) {
  const n = LIGAS[i].n, port = PORTADAS.find((p) => p.liga === i && i > 0), ins = !PRUEBA && (i === 2 || i === 4);
  return [['🎨', `Fondo de ${n}`, FONDO[i]],
    ...(i === 2 && RETOS_ON() ? [['⚔️', 'Se abrió la Arena', 'Ya puedes retar a tus amigos']] : []),
    ...(BETA && [2, 4, 7].includes(i) ? [i === 7 ? ['⚔️', 'Insignia secreta: Beater', 'Escoge su color en tu perfil'] : ['🧭', 'Insignia Beta Tester nueva', 'Escógela en tu perfil']] : []),
    ...(port ? [[ins ? '🏅' : '🖼️', ins ? `Portada e insignia de ${n}` : `Portada ${port.n}`, 'Para tu perfil']] : [])];
}
// de = liga en la que estaba: primero sale su escudo rompiéndose (Obed 2026-12-23) y al final esta ventana
// Con los cofres prendidos (app/cofre-cartas.js): escudo, cofre de esa liga con su insignia al último, esta ventana y la de la insignia ya quieta (Obed 2026-12-25)
export function subirLiga(de, i, sigue = () => {}) { const abre = () => (cofresOn() ? cofreDeLiga(de, i, sigue) : (ventanaLiga(i), sigue(false))); if (de >= 0 && i > de) escenaLiga(de, i, abre); else abre(); }
async function cofreDeLiga(de, i, sigue) {
  poner('cofreLiga', i); // si se cierra la app o no hay internet, el cofre sale la próxima vez
  const ins = insigniaAlLlegar(de, i), si = await abrirDeLiga(i, ins, () => { ventanaLiga(i); sigue(!!ins); });
  if (si || yaAbierto(i)) poner('cofreLiga', null); if (!si) { ventanaLiga(i); sigue(false); }
}
const yaAbierto = (i) => !!S.cofres?.some((c) => !c.mes && c.liga === i);
export function ventanaLiga(i) {
  const L = LIGAS[i], v = document.createElement('div'); document.getElementById('lnaviso')?.remove(); v.className = 'nivel-pop ln-pop';
  v.innerHTML = `<div class="ln lg-${L.img}" role="dialog" aria-label="Llegaste a ${esc(L.n)}"><div class="ln-in"><span class="ln-pre">${i === 0 ? 'Aquí empieza tu camino' : i === 7 ? '¡Llegaste a lo más alto!' : '¡Subiste de liga!'}</span>
    <img class="ln-esc" src="escudos/${L.img}.png" alt=""><h2>${esc(L.n)}</h2><span class="ln-nv">🔓 Nuevo para ti</span>
    ${novedades(i).map(([e, a, b]) => `<div class="ln-it"><span>${e}</span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></div>`).join('')}
    ${i === 2 && RETOS_ON() ? botonIr('arena') : ''}${D.aprobado ? '<button class="btn" data-ln="pub">Publicar con mi fondo nuevo</button>' : ''}<button class="ln-des" data-ln="des">Después</button></div></div>`;
  v.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.ln; if (!a) return; v.remove();
    if (a === 'pub') { poner('ligaAviso', null); abrirCrear('pub'); } else { poner('ligaAviso', i); avisoChico(i); }
  });
  document.body.append(v); return v.querySelector('.ln-esc');
}
// Debajo de los avisos de salvos y retos, para no taparlos
function lugar(b) {
  const y = Math.max(0, ...['slv-aviso', 'rt-aviso', 'nt-chip'].map((id) => document.getElementById(id)).filter(Boolean).map((x) => x.getBoundingClientRect()).filter((r) => r.right > 0).map((r) => r.bottom));
  b.style.top = y ? `${y + 6}px` : '';
}
function avisoChico(i) {
  let b = document.getElementById('lnaviso'); const L = LIGAS[i], n = novedades(i).length;
  if (b && b.dataset.i === String(i)) return lugar(b);
  b?.remove(); b = document.createElement('button'); b.id = 'lnaviso'; b.dataset.i = i; b.className = `lg-${L.img}`;
  b.innerHTML = `<img src="escudos/${L.img}.png" alt=""><span><b>¡Llegaste a ${esc(L.n)}!</b><small>Tienes ${n} ${n === 1 ? 'cosa nueva' : 'cosas nuevas'} · ver</small></span>${TACHE}`;
  b.onclick = () => { poner('ligaAviso', null); ventanaLiga(i); };
  b.addEventListener('deslizado', () => poner('ligaAviso', null)); // lo quitó deslizando: no vuelve a salir
  document.body.append(b); lugar(b);
}
let espera = 0, faltan = 8, pendiente = true;
export function revisarLiga(ya) {
  clearTimeout(espera);
  if (!S.yo) return document.getElementById('lnaviso')?.remove();
  if (!S.yo.usuario) return; // todavía en la bienvenida
  const i = liga(S.yo.puntos).i, vista = leer('ligaVista');
  // Primera vez con esta función: a quien ya estaba en una liga no se le avisa; una cuenta de hoy sí ve su bienvenida a Bronce
  const antes = vista !== null ? +vista : Date.now() - (S.yo.creado || 0) < 864e5 ? -1 : i;
  if (i > antes) {
    // No interrumpe un juego, otra ventana ni el candado que se rompe (sale a los 0.7 s): espera a que terminen
    if (ya !== true || document.querySelector('.tm-pag,.sheet,.nivel-pop,.cofre-anim,.cj-fondo,.db-lk,.eq-pop,.lectura')) { espera = setTimeout(revisarLiga, 1500, true); return; }
    if (cofresOn() && !S.cofres && faltan-- > 0) { espera = setTimeout(revisarLiga, 1000, true); return; } // todavía bajan los cofres ya abiertos
    poner('ligaVista', i); if (cofresOn()) subirLiga(antes, i, (quieta) => ganaInsignia(antes, i, quieta)); else { subirLiga(antes, i); ganaInsignia(antes, i); } return;
  }
  if (vista === null) poner('ligaVista', i);
  const q = cofresOn() && S.cofres && pendiente ? leer('cofreLiga') : null; // un cofre de liga que no alcanzó a salir: se intenta una vez al entrar
  if (q !== null) { if (yaAbierto(+q)) poner('cofreLiga', null); else if (!document.querySelector('.tm-pag,.sheet,.nivel-pop,.cofre-anim,.cj-fondo,.db-lk,.eq-pop,.lectura')) { pendiente = false; abrirDeLiga(+q, null, () => {}).then((si) => { if (si) poner('cofreLiga', null); }); } }
  const p = leer('ligaAviso'); if (p !== null && !document.querySelector('.ln-pop')) avisoChico(+p);
}
// Vista previa: botón para ver cómo se sube a cada liga, una por una
let demo = 1, demoB = LIGAS.length - 1;
document.addEventListener('click', (e) => { if (e.target.id === 'probliga' && D.demo) { { const a = demo - 1, b = demo; subirLiga(a, b, (quieta) => { if (cofresOn()) ganaInsignia(a, b, quieta); }); } demo = (demo + 1) % LIGAS.length; } if (e.target.id === 'probbaja' && D.demo) { ventanaBaja(LIGAS[demoB].min + 40, LIGAS[demoB].min - 60); demoB = demoB > 1 ? demoB - 1 : LIGAS.length - 1; } });
document.addEventListener('click', (e) => { if (e.target.id === 'probligas' && D.demo) { D.verLigas(); sinAvisoBaja(); } });
