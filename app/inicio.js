// ---------- Imagen inicial (Obed 2026-12-24) ----------
// LIBF se abre a LIGA IBF mientras carga. Este archivo es lo primero que corre: arranca la animación y DESPUÉS prende la app,
// porque prenderla ocupa todo el celular y atoraba la animación. Mientras se mueve, solo se van bajando los archivos.
const BAJAR = ['app.js', 'app/sonidos.js', 'app/reglas.js', 'app/seguridad.js', 'app/utiles.js', 'app/datos-demo.js', 'juegos.js', 'juegos/comun.js', 'juegos/trivia.js', 'juegos/versiculo.js', 'capitulos.js', 'app/dias-dobles.js', 'juegos/libros.js', 'juegos/memorama.js', 'juegos/quien.js', 'app/anuncios.js', 'app/estado.js', 'app/minijuegos.js', 'app/cofre.js', 'app/abrir-regalo.js', 'app/espacio.js', 'app/dia-extra.js', 'app/retos.js', 'app/comunidad.js', 'app/seguro.js', 'app/cuenta-lider.js', 'app/datos-lider.js', 'app/acceso.js', 'app/ciudad.js', 'app/chat.js', 'app/probar.js', 'app/perfil.js', 'app/modo-lider.js', 'app/ranking.js', 'app/misiones.js', 'app/terminos.js', 'app/login.js', 'app/publicaciones.js', 'app/premios.js', 'app/ir-a.js', 'app/como-jugar.js', 'app/vivo.js', 'app/arena.js', 'app/equipo.js', 'app/desbloqueo.js', 'arte.js', 'filtro.js', 'app/resultados.js', 'app/deslizar.js', 'app/notificaciones.js', 'app/temporadas.js', 'app/escudo-roto.js', 'app/dobles.js', 'app/salon.js', 'app/podio.js', 'app/ganar-puntos.js', 'app/fotos.js', 'app/lectura.js', 'app/privilegios.js', 'app/especiales.js', 'app/info-ranking.js', 'app/instalar.js', 'app/bienvenida.js', 'app/beta.js', 'app/logros.js', 'app/beta-escena.js', 'app/alertas.js', 'app/ciudades.js', 'app/lider.js', 'app/correos.js', 'app/roles.js', 'app/ficha.js', 'app/salvos.js', 'app/demo-publicaciones.js', 'app/datos-chat.js', 'app/historial.js', 'app/datos-firebase.js', 'app/datos-correos.js', 'config.js', 'app/liga-nueva.js', 'app/eventos.js'];
const ABRE = 2050, PAUSA = 350, MAXIMO = 9000; // ms: cuándo prender la app, cuánto se queda completa y lo más que puede durar
const caja = document.getElementById('inicio'), app = document.getElementById('app'), letras = document.getElementById('letras');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const cuadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const lista = () => app.childElementCount > 0 && ![...app.querySelectorAll('.login > p')].some((p) => p.textContent === 'Cargando…');
if (letras) letras.media = 'all';

let ido = false;
function quitar() {
  if (ido) return; ido = true; caja.classList.add('lista');
  setTimeout(() => caja.classList.add('fuera'), 220); setTimeout(() => caja.remove(), 620);
}
async function arrancar() {
  // Letra y escudos listos antes de moverse (si tardan mucho, se sigue)
  await Promise.race([espera(1200), Promise.allSettled([document.fonts?.load('40px "Lilita Inicio"', 'LIGABF'), ...[...caja.querySelectorAll('img')].map((i) => i.decode())])]);
  if (!document.hidden) await cuadro();
  caja.classList.add('va');
  for (const f of BAJAR) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = f; document.head.append(l); }
  // Se salta con DOS toques (regla de Obed), igual que dosToques de utiles.js; aquí no se importa para no prender la app antes
  const saltar = new Promise((r) => { let toco = false; caja.addEventListener('click', () => { if (toco) return r(); toco = true; caja.insertAdjacentHTML('beforeend', '<div class="dos-t">Toca otra vez para saltar</div>'); }); });
  await Promise.race([espera(ABRE), saltar]);
  await import('../app.js');
  setTimeout(quitar, MAXIMO);
  const pausa = Promise.race([espera(PAUSA), saltar]);
  if (!lista()) await new Promise((r) => { const ojo = new MutationObserver(() => { if (lista()) { ojo.disconnect(); r(); } }); ojo.observe(app, { childList: true }); });
  await pausa; await cuadro(); quitar();
}
if (caja) arrancar().catch((x) => { console.error(x); quitar(); });
else import('../app.js');
