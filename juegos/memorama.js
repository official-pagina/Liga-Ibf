import { mezclar, dondeLeer, pausaToques, esc, botonYa, ronda, conRegalos, puedeComodin, usarComodin, botonComodin, alLlegarRegalo, usoAyuda, TU_PISTA, BOTON_PISTA } from './comun.js';
import { tocaEstrella, estrellaSorpresa, quitarDorado } from './estrella-sorpresa.js';
import { enReto } from '../juegos.js';
import { sonar } from '../app/sonidos.js';
// ---------- Memorama bíblico: parejas y juego ----------
export const PAREJAS = [['Noé', 'El arca', 'Génesis 6:14'], ['David', 'Goliat', '1 Samuel 17:49-50'], ['Moisés', 'El mar Rojo', 'Éxodo 14:21-22'], ['Daniel', 'Los leones', 'Daniel 6:22'], ['Jonás', 'El gran pez', 'Jonás 1:17'], ['Pedro', 'Pescador', 'Mateo 4:18'], ['José', 'Túnica de colores', 'Génesis 37:3'], ['Sansón', 'Su gran fuerza', 'Jueces 16:17'], ['Zaqueo', 'El sicómoro', 'Lucas 19:4'], ['Ester', 'La reina', 'Ester 2:17'], ['Elías', 'Carro de fuego', '2 Reyes 2:11'], ['Pablo', 'Camino a Damasco', 'Hechos 9:3-4'],
  ['Adán', 'El primer hombre', 'Génesis 2:7'], ['Eva', 'La primera mujer', 'Génesis 2:22'], ['Abraham', 'Ofreció a Isaac', 'Génesis 22:9-10'], ['Rut', 'Espigaba en el campo', 'Rut 2:3'], ['Samuel', 'Dios lo llamó siendo niño', '1 Samuel 3:10'], ['Lázaro', 'Resucitó al cuarto día', 'Juan 11:39-44'], ['Tomás', 'Quiso ver las heridas', 'Juan 20:25'], ['Judas', '30 piezas de plata', 'Mateo 26:15'], ['Mateo', 'Cobrador de impuestos', 'Mateo 9:9'], ['Caín', 'Mató a su hermano', 'Génesis 4:8'], ['Josué', 'Los muros de Jericó', 'Josué 6:20'], ['Nicodemo', 'Visitó a Jesús de noche', 'Juan 3:1-2'], ['Bartimeo', 'El ciego de Jericó', 'Marcos 10:46']];
// Parejas para Difícil y Extremo
export const PAREJAS_DIF = [['Aarón', 'La vara que floreció', 'Números 17:8'], ['Rahab', 'El cordón de grana', 'Josué 2:18'], ['Gedeón', 'El vellón de lana', 'Jueces 6:37'], ['Nehemías', 'Los muros de Jerusalén', 'Nehemías 6:15'], ['Ezequiel', 'Los huesos secos', 'Ezequiel 37:1-4'], ['Enoc', 'Caminó con Dios', 'Génesis 5:24'], ['Naamán', 'Sanado de lepra', '2 Reyes 5:14'], ['Balaam', 'Una asna que habló', 'Números 22:28'], ['Matusalén', '969 años', 'Génesis 5:27'], ['Juan el Bautista', 'Langostas y miel', 'Mateo 3:4'], ['Jacob', 'La escalera al cielo', 'Génesis 28:12'], ['Salomón', 'Pidió sabiduría', '1 Reyes 3:9'],
  ['Ananías y Safira', 'Mintieron sobre el precio', 'Hechos 5:1-3'], ['Eutico', 'Se cayó de una ventana', 'Hechos 20:9'], ['Dorcas', 'Hacía túnicas y vestidos', 'Hechos 9:36-39'], ['Jael', 'Una estaca en la sien', 'Jueces 4:21'], ['Mardoqueo', 'Crió a Ester', 'Ester 2:7'], ['Ezequías', '15 años más de vida', '2 Reyes 20:6'], ['Josías', 'Rey a los 8 años', '2 Reyes 22:1'], ['Elí', 'Sacerdote en Silo', '1 Samuel 1:9'], ['Esteban', 'El primer mártir', 'Hechos 7:59-60'], ['Lidia', 'Vendedora de púrpura', 'Hechos 16:14'], ['Absalón', 'Atorado en una encina', '2 Samuel 18:9'], ['Jetro', 'Suegro de Moisés', 'Éxodo 3:1']];

export function memorama(caja, dif, fin) {
    // 5 bloques (tableros), cada uno con su propio contador. Desde el bloque 2 se repiten parejas del bloque anterior (Obed 2026-12-21).
    // Cada pareja encontrada suma tiempo: +5 s (Fácil, Intermedio), +4 s (Difícil) y +3 s (Extremo). Los puntos van por pareja encontrada.
    const [n, segs, lista] = { facil: [4, 30, PAREJAS], medio: [6, 30, PAREJAS], dificil: [6, 15, [...PAREJAS, ...PAREJAS_DIF]], experto: [8, 15, [...PAREJAS_DIF, ...PAREJAS]] }[dif.id];
    const premio = { facil: 5, medio: 5, dificil: 4, experto: 3 }[dif.id] || 0, BLOQUES = 5, notas = [];
    // Extremo usa primero las difíciles; si no alcanzan, completa con las demás
    const todas = dif.id === 'experto' ? [...mezclar(PAREJAS_DIF, Math.random), ...mezclar(PAREJAS, Math.random)] : mezclar(lista, Math.random);
    let puntos = 0, vistas = 0, encontradas = 0, intentosTot = 0, erroresTot = 0, sig = 0, antes = null; const historias = new Map(), usadas = new Set();
    const nuevas = (k) => { const out = []; while (out.length < k && sig < todas.length) { const p = todas[sig++]; if (!usadas.has(p[0])) out.push(p); } return out; };
    // Qué parejas se repiten del bloque anterior (Obed 2026-12-21):
    // Fácil, Intermedio y Difícil: bloque 2 = 30% de las que SÍ encontró, y del resto, la mitad de las que no encontró y lo demás nuevas.
    // Bloques 3 a 5 (y en Extremo desde el bloque 2): 50% de las que NO encontró y 50% nuevas.
    // Si no alcanzan, se completa con las otras del bloque anterior. En retos y en equipo se repiten al azar (todos ven el mismo tablero).
    const elegir = (num) => {
      if (num === 1) return nuevas(n);
      const si = mezclar(antes.pares.filter((p, i) => antes.hechas.has(i)), Math.random), no = mezclar(antes.pares.filter((p, i) => !antes.hechas.has(i)), Math.random);
      const ini = num === 2 && dif.id !== 'experto', k = ini ? Math.round(n * 0.3) : n / 2;
      let rep;
      if (enReto) rep = mezclar(antes.pares, Math.random).slice(0, k);
      else if (ini) { rep = [...si, ...no].slice(0, k); const quedan = no.filter((p) => !rep.includes(p)); rep.push(...quedan.slice(0, Math.floor((n - k) / 2))); }
      else rep = [...no, ...si].slice(0, k);
      const nv = nuevas(n - rep.length); if (rep.length + nv.length < n) rep.push(...antes.pares.filter((p) => !rep.includes(p)).slice(0, n - rep.length - nv.length));
      return mezclar([...rep, ...nv], Math.random);
    };
    const bloque = (num) => {
      quitarDorado(caja);
      const pares = elegir(num); pares.forEach((p) => usadas.add(p[0]));
      const cartas = mezclar(pares.flatMap((p, i) => [{ t: p[0], p: i }, { t: p[1], p: i }]), Math.random);
      let abiertas = [], hechas = new Set(), intentos = 0, espera = false, acabado = false, nueva = -1, verTodo = false, mitad = false, yaVio = false, verPar = -1;
      // Fácil: además de verlas al empezar, tiene la pista gratis de verlas otra vez 5 s (Obed 2026-12-30)
      const facil = dif.id === 'facil', SEG_VER = 5;
      // Fácil 5 s e Intermedio 3 s: al empezar, todas las cartas boca arriba para memorizarlas (Obed)
      const verSegs = { facil: 5, medio: 3, dificil: 3 }[dif.id] || 0; let mirando = verSegs > 0;
      // Difícil: solo se ve la primera fila (Obed)
      const cols = n > 6 ? 4 : 3, seVe = (i) => verTodo || dif.id !== 'dificil' || i < cols;
      caja.innerHTML = `<p class="jprog">Bloque ${num} de ${BLOQUES}</p>${mirando ? `<p class="jetq">👀 Memoriza ${dif.id === 'dificil' ? 'la primera fila' : 'las cartas'}</p>` : ''}<div class="jmrel"></div><div class="jmcuerpo"></div>${conRegalos() || facil ? '<div class="jmayuda"></div>' : ''}<p class="jleer jmcita" hidden></p>`;
      const cuerpo = caja.querySelector('.jmcuerpo');
      caja.querySelector('.jmrel').innerHTML = `<div class="jreloj"><i style="animation:none"></i><span><b class="jn">${segs}</b></span><em class="jmas1"></em></div>`;
      const barra = caja.querySelector('.jreloj i'), numEl = caja.querySelector('.jreloj .jn');
      let fin0 = Date.now() + segs * 1000, idT = 0, idV = 0;
      const terminar = (seAcabo) => {
        if (acabado) return; clearInterval(idT);
        if (seAcabo && facil && !yaVio) return abrirPista();
        // Estrella sorpresa: sigue en el mismo bloque con sus parejas, ve todas las cartas 3 s y el reloj empieza de nuevo
        if (seAcabo && tocaEstrella()) return estrellaSorpresa(() => { if (!caja.isConnected) return; abiertas = []; espera = false; mostrar(segs * 1000, '🌟 ¡Otra oportunidad! Memoriza las cartas'); });
        acabado = true; const ay = caja.querySelector('.jmayuda'); if (ay) ay.innerHTML = '';
        const vale = hechas.size * (mitad ? 0.5 : 1); puntos += vale;
        encontradas += hechas.size; intentosTot += intentos; erroresTot += intentos - hechas.size; ronda(num - 1, vale, pares.length); // modo equipo
        antes = { pares, hechas };
        // Para estudiar: cada pareja una sola vez; si la falló en algún bloque, sale como pendiente
        pares.forEach((x, i) => { const h = historias.get(x[0]); historias.set(x[0], { q: x[0], cita: dondeLeer(dif.id, x[2]), ok: (h ? h.ok : true) && hechas.has(i) }); });
        notas.push(`Bloque ${num}: ${hechas.size} de ${pares.length}`);
        cuerpo.insertAdjacentHTML('beforeend', `<p class="jleer">${seAcabo ? `⏱ ¡Se acabó el tiempo! Encontraste ${hechas.size} de ${pares.length}.` : `✅ ¡Encontraste las ${pares.length} parejas!`}</p>`);
        setTimeout(() => {
          if (num < BLOQUES) return bloque(num + 1);
          const total = n * BLOQUES;
          // Bono de memoria, solo Difícil y Extremo (Obed 2026-12-22): si encontró TODAS las parejas de los 5 bloques,
          // con menos de 5 errores por bloque en promedio +2, con menos de 10 +1. Error = voltear 2 cartas que no son pareja.
          const prom = erroresTot / BLOQUES, nB = (dif.id === 'dificil' || dif.id === 'experto') && encontradas === total ? (prom < 5 ? 2 : prom < 10 ? 1 : 0) : 0;
          const bono = nB ? { n: nB, txt: `🧠 +${nB} de bono por pocos intentos (${String(Math.round(prom * 10) / 10).replace('.', ',')} intentos fallidos por bloque en promedio)` } : null;
          fin(Math.round((puntos / total) * 4), `${encontradas} de ${total} parejas · ${notas.join(' · ')}`, [...historias.values()], puntos / total, 0, bono);
        }, 1400);
      };
      const tic = () => {
        if (!barra.isConnected || acabado) return clearInterval(idT);
        const q = Math.max(0, fin0 - Date.now());
        barra.style.transform = `scaleX(${Math.min(1, q / (segs * 1000))})`; numEl.textContent = Math.min(segs, Math.ceil(q / 1000));
        if (q <= 0) terminar(true);
      };
      const empezar = () => {
        if (acabado) return; mirando = false; clearInterval(idV);
        caja.querySelector('#jya')?.remove(); caja.querySelector(':scope > .jetq')?.remove(); caja.querySelector('.jreloj').classList.remove('jleyendo');
        pausaToques(caja); fin0 = Date.now() + 700 + segs * 1000; idT = setInterval(tic, 100); tic(); pintar(); pintarAyuda();
      };
      // Solo en equipo (Obed 2026-12-23): ver todas las cartas 3 s con el reloj detenido, una vez por bloque. Intermedio: la 1ª de la
      // partida es gratis; las demás (y todas en Difícil) hacen que el bloque valga la mitad, salvo que se pague con una estrella.
      const pintarAyuda = () => {
        const el = caja.querySelector('.jmayuda'); if (!el) return;
        if (yaVio || mirando || acabado) { el.innerHTML = ''; return; }
        if (facil) { el.innerHTML = `<button class="btn sec" id="jver">${BOTON_PISTA}</button>`; el.querySelector('#jver').onclick = abrirPista; return; }
        const paga = dif.id !== 'medio' || vistas > 0;
        el.innerHTML = `<button class="btn sec${paga ? ' paga' : ''}" id="jver">👀 Ver las cartas (${paga ? 'este bloque vale la mitad' : 'gratis'})</button>${paga && puedeComodin(dif) ? botonComodin('jverc', 'Usa una estrella para guiarte') : ''}`;
        el.querySelector('#jver').onclick = () => verCartas(paga);
        const c = el.querySelector('#jverc'); if (c) c.onclick = () => { if (!yaVio && !acabado && usarComodin()) verCartas(false); };
      };
      // En verde: la pareja de la carta que tiene abierta o, si no hay ninguna, una pareja que le falta
      const parVerde = () => (!espera && abiertas.length === 1 ? cartas[abiertas[0]].p : pares.findIndex((x, i) => !hechas.has(i)));
      const abrirPista = () => {
        if (yaVio || mirando || acabado) return;
        yaVio = true; vistas++; usoAyuda(); clearInterval(idT); verPar = parVerde();
        mostrar(segs * 1000, TU_PISTA, SEG_VER, 'Volver a jugar');
      };
      const verCartas = (paga) => {
        if (yaVio || mirando || acabado) return;
        yaVio = true; vistas++; mitad = paga; usoAyuda(); clearInterval(idT); verPar = parVerde();
        mostrar(Math.max(0, fin0 - Date.now()), '👀 Memoriza las cartas');
      };
      // Voltea todas las cartas 3 s con el reloj detenido y luego sigue con el tiempo que queda
      const mostrar = (queda, txt, seg = 3, boton = '') => {
        const rel = caja.querySelector('.jreloj'); let hasta = Date.now() + seg * 1000;
        if (espera) { abiertas = []; espera = false; } // las dos que no eran pareja se cierran al terminar de ver
        mirando = verTodo = true; rel.classList.add('jleyendo'); pintar(); pintarAyuda();
        caja.querySelector('.jmrel').insertAdjacentHTML('beforebegin', `<p class="jetq">${txt}</p>`);
        const ticM = () => {
          if (!barra.isConnected) return clearInterval(idV);
          const q = Math.max(0, hasta - Date.now()); barra.style.transform = `scaleX(${q / (seg * 1000)})`; numEl.textContent = Math.ceil(q / 1000);
          if (q > 0) return;
          clearInterval(idV); mirando = verTodo = false; verPar = -1; caja.querySelector('#jya')?.remove(); rel.classList.remove('jleyendo'); caja.querySelector(':scope > .jetq')?.remove();
          pausaToques(caja); fin0 = Date.now() + 700 + queda; idT = setInterval(tic, 100); tic(); pintar();
        };
        idV = setInterval(ticM, 100); ticM();
        if (boton) botonYa(caja, seg, () => { hasta = 0; ticM(); }, boton);
      };
      alLlegarRegalo(() => pintarAyuda()); // si a medio bloque llega una estrella regalada, sale su botón
      const sumar = () => {
        if (!premio) return; fin0 += premio * 1000; tic();
        const m = caja.querySelector('.jmas1'); m.textContent = `+${premio} s`; m.classList.remove('ver'); void m.offsetWidth; m.classList.add('ver');
      };
      const pintar = () => {
        cuerpo.innerHTML = `<p class="jprog">Intentos: ${intentos}</p><div class="jmemo${n > 6 ? ' n8' : ''}">${cartas.map((c, i) => `<button class="carta${hechas.has(c.p) ? ` hecha${c.p === nueva ? ' nueva' : ''}` : ((mirando && seVe(i)) || abiertas.includes(i)) ? ` abierta${mirando && c.p === verPar ? ' par' : ''}` : ''}" data-i="${i}">${hechas.has(c.p) || (mirando && seVe(i)) || abiertas.includes(i) ? esc(c.t) : '?'}</button>`).join('')}</div>`;
        nueva = -1;
        cuerpo.querySelectorAll('.carta').forEach((b) => b.onclick = () => {
          const i = +b.dataset.i; if (mirando || acabado || espera || hechas.has(cartas[i].p) || abiertas.includes(i)) return;
          abiertas.push(i);
          if (abiertas.length === 2) {
            intentos++; const [a, c] = abiertas;
            if (cartas[a].p === cartas[c].p) {
              hechas.add(cartas[a].p); if (hechas.size === pares.length) sonar('correcta'); else sonar('pareja'); abiertas = []; nueva = cartas[a].p;
              // Fácil e Intermedio: al encontrar una pareja, sale su cita para irla aprendiendo (Obed)
              if (dif.id === 'facil' || dif.id === 'medio') { const pc = pares[cartas[a].p], el = caja.querySelector('.jmcita'); el.innerHTML = `📖 ${esc(pc[0])} — <b class="cita">${esc(pc[2] || '')}</b>`; el.hidden = !pc[2]; }
              if (hechas.size === pares.length) { pintar(); return terminar(false); }
              sumar();
            } else { sonar('mal'); espera = true; setTimeout(() => { abiertas = []; espera = false; if (!acabado) pintar(); }, 900); }
          }
          pintar();
        });
      };
      pintar();
      if (!mirando) { idT = setInterval(tic, 100); return; }
      // Cuenta de la vista previa, con la barra en verde
      const rel = caja.querySelector('.jreloj'); rel.classList.add('jleyendo');
      const finV = Date.now() + verSegs * 1000;
      const ticV = () => { const q = Math.max(0, finV - Date.now()); barra.style.transform = `scaleX(${q / (verSegs * 1000)})`; numEl.textContent = Math.ceil(q / 1000); if (q <= 0) empezar(); };
      idV = setInterval(ticV, 100); ticV();
      botonYa(caja, verSegs, empezar, 'Jugar');
    };
    bloque(1);
}