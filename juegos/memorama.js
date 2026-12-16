import { mezclar, dondeLeer, pausaToques, esc, botonYa } from './comun.js';
// ---------- Memorama bíblico: parejas y juego ----------
export const PAREJAS = [['Noé', 'El arca', 'Génesis 6:14'], ['David', 'Goliat', '1 Samuel 17:49-50'], ['Moisés', 'El mar Rojo', 'Éxodo 14:21-22'], ['Daniel', 'Los leones', 'Daniel 6:22'], ['Jonás', 'El gran pez', 'Jonás 1:17'], ['Pedro', 'Pescador', 'Mateo 4:18'], ['José', 'Túnica de colores', 'Génesis 37:3'], ['Sansón', 'Su gran fuerza', 'Jueces 16:17'], ['Zaqueo', 'El sicómoro', 'Lucas 19:4'], ['Ester', 'La reina', 'Ester 2:17'], ['Elías', 'Carro de fuego', '2 Reyes 2:11'], ['Pablo', 'Camino a Damasco', 'Hechos 9:3-4'],
  ['Adán', 'El primer hombre', 'Génesis 2:7'], ['Eva', 'La primera mujer', 'Génesis 2:22'], ['Abraham', 'Ofreció a Isaac', 'Génesis 22:9-10'], ['Rut', 'Espigaba en el campo', 'Rut 2:3'], ['Samuel', 'Dios lo llamó siendo niño', '1 Samuel 3:10'], ['Lázaro', 'Resucitó al cuarto día', 'Juan 11:39-44'], ['Tomás', 'Quiso ver las heridas', 'Juan 20:25'], ['Judas', '30 piezas de plata', 'Mateo 26:15'], ['Mateo', 'Cobrador de impuestos', 'Mateo 9:9'], ['Caín', 'Mató a su hermano', 'Génesis 4:8'], ['Josué', 'Los muros de Jericó', 'Josué 6:20'], ['Nicodemo', 'Visitó a Jesús de noche', 'Juan 3:1-2'], ['Bartimeo', 'El ciego de Jericó', 'Marcos 10:46']];
// Parejas para Difícil y Extremo
export const PAREJAS_DIF = [['Aarón', 'La vara que floreció', 'Números 17:8'], ['Rahab', 'El cordón de grana', 'Josué 2:18'], ['Gedeón', 'El vellón de lana', 'Jueces 6:37'], ['Nehemías', 'Los muros de Jerusalén', 'Nehemías 6:15'], ['Ezequiel', 'Los huesos secos', 'Ezequiel 37:1-4'], ['Enoc', 'Caminó con Dios', 'Génesis 5:24'], ['Naamán', 'Sanado de lepra', '2 Reyes 5:14'], ['Balaam', 'Una asna que habló', 'Números 22:28'], ['Matusalén', '969 años', 'Génesis 5:27'], ['Juan el Bautista', 'Langostas y miel', 'Mateo 3:4'], ['Jacob', 'La escalera al cielo', 'Génesis 28:12'], ['Salomón', 'Pidió sabiduría', '1 Reyes 3:9'],
  ['Ananías y Safira', 'Mintieron sobre el precio', 'Hechos 5:1-3'], ['Eutico', 'Se cayó de una ventana', 'Hechos 20:9'], ['Dorcas', 'Hacía túnicas y vestidos', 'Hechos 9:36-39'], ['Jael', 'Una estaca en la sien', 'Jueces 4:21'], ['Mardoqueo', 'Crió a Ester', 'Ester 2:7'], ['Ezequías', '15 años más de vida', '2 Reyes 20:6'], ['Josías', 'Rey a los 8 años', '2 Reyes 22:1'], ['Elí', 'Sacerdote en Silo', '1 Samuel 1:9'], ['Esteban', 'El primer mártir', 'Hechos 7:59-60'], ['Lidia', 'Vendedora de púrpura', 'Hechos 16:14'], ['Absalón', 'Atorado en una encina', '2 Samuel 18:9'], ['Jetro', 'Suegro de Moisés', 'Éxodo 3:1']];

export function memorama(caja, dif, fin) {
    // 3 bloques (tableros), cada uno con otras parejas y su propio contador.
    // Cada pareja encontrada suma tiempo: +5 s (Fácil, Intermedio), +4 s (Difícil) y +3 s (Extremo). Los puntos van por pareja encontrada.
    const [n, segs, lista] = { facil: [4, 45, PAREJAS], medio: [6, 30, PAREJAS], dificil: [6, 15, [...PAREJAS, ...PAREJAS_DIF]], experto: [8, 15, [...PAREJAS_DIF, ...PAREJAS]] }[dif.id];
    const premio = { facil: 5, medio: 5, dificil: 4, experto: 3 }[dif.id] || 0, BLOQUES = 3, notas = [];
    // Extremo usa primero las difíciles; si no alcanzan, completa con las demás
    const todas = dif.id === 'experto' ? [...mezclar(PAREJAS_DIF, Math.random), ...mezclar(PAREJAS, Math.random)] : mezclar(lista, Math.random);
    let encontradas = 0, intentosTot = 0; const historias = [];
    const bloque = (num) => {
      const pares = todas.slice((num - 1) * n, num * n), cartas = mezclar(pares.flatMap((p, i) => [{ t: p[0], p: i }, { t: p[1], p: i }]), Math.random);
      let abiertas = [], hechas = new Set(), intentos = 0, espera = false, acabado = false, nueva = -1;
      // Fácil 5 s e Intermedio 3 s: al empezar, todas las cartas boca arriba para memorizarlas (Obed)
      const verSegs = { facil: 5, medio: 3, dificil: 3 }[dif.id] || 0; let mirando = verSegs > 0;
      // Difícil: solo se ve la primera fila (Obed)
      const cols = n > 6 ? 4 : 3, seVe = (i) => dif.id !== 'dificil' || i < cols;
      caja.innerHTML = `<p class="jprog">Bloque ${num} de ${BLOQUES}</p>${mirando ? `<p class="jetq">👀 Memoriza ${dif.id === 'dificil' ? 'la primera fila' : 'las cartas'}</p>` : ''}<div class="jmrel"></div><div class="jmcuerpo"></div><p class="jleer jmcita" hidden></p>`;
      const cuerpo = caja.querySelector('.jmcuerpo');
      caja.querySelector('.jmrel').innerHTML = `<div class="jreloj"><i style="animation:none"></i><span><b class="jn">${segs}</b></span><em class="jmas1"></em></div>`;
      const barra = caja.querySelector('.jreloj i'), numEl = caja.querySelector('.jreloj .jn');
      let fin0 = Date.now() + segs * 1000, idT = 0, idV = 0;
      const terminar = (seAcabo) => {
        if (acabado) return; acabado = true; clearInterval(idT);
        encontradas += hechas.size; intentosTot += intentos;
        pares.forEach((x, i) => historias.push({ q: x[0], cita: dondeLeer(dif.id, x[2]), ok: hechas.has(i) }));
        notas.push(`Bloque ${num}: ${hechas.size} de ${pares.length}`);
        cuerpo.insertAdjacentHTML('beforeend', `<p class="jleer">${seAcabo ? `⏱ ¡Se acabó el tiempo! Encontraste ${hechas.size} de ${pares.length}.` : `✅ ¡Encontraste las ${pares.length} parejas!`}</p>`);
        setTimeout(() => {
          if (num < BLOQUES) return bloque(num + 1);
          const total = n * BLOQUES;
          fin(Math.round((encontradas / total) * 4), `${encontradas} de ${total} parejas · ${notas.join(' · ')}`, historias, encontradas / total);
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
        pausaToques(caja); fin0 = Date.now() + 700 + segs * 1000; idT = setInterval(tic, 100); tic(); pintar();
      };
      const sumar = () => {
        if (!premio) return; fin0 += premio * 1000; tic();
        const m = caja.querySelector('.jmas1'); m.textContent = `+${premio} s`; m.classList.remove('ver'); void m.offsetWidth; m.classList.add('ver');
      };
      const pintar = () => {
        cuerpo.innerHTML = `<p class="jprog">Intentos: ${intentos}</p><div class="jmemo${n > 6 ? ' n8' : ''}">${cartas.map((c, i) => `<button class="carta${hechas.has(c.p) ? ` hecha${c.p === nueva ? ' nueva' : ''}` : ((mirando && seVe(i)) || abiertas.includes(i)) ? ' abierta' : ''}" data-i="${i}">${hechas.has(c.p) || (mirando && seVe(i)) || abiertas.includes(i) ? esc(c.t) : '?'}</button>`).join('')}</div>`;
        nueva = -1;
        cuerpo.querySelectorAll('.carta').forEach((b) => b.onclick = () => {
          const i = +b.dataset.i; if (mirando || acabado || espera || hechas.has(cartas[i].p) || abiertas.includes(i)) return;
          abiertas.push(i);
          if (abiertas.length === 2) {
            intentos++; const [a, c] = abiertas;
            if (cartas[a].p === cartas[c].p) {
              hechas.add(cartas[a].p); abiertas = []; nueva = cartas[a].p;
              // Fácil e Intermedio: al encontrar una pareja, sale su cita para irla aprendiendo (Obed)
              if (dif.id === 'facil' || dif.id === 'medio') { const pc = pares[cartas[a].p], el = caja.querySelector('.jmcita'); el.innerHTML = `📖 ${esc(pc[0])} — <b class="cita">${esc(pc[2] || '')}</b>`; el.hidden = !pc[2]; }
              if (hechas.size === pares.length) { pintar(); return terminar(false); }
              sumar();
            } else { espera = true; setTimeout(() => { abiertas = []; espera = false; if (!acabado) pintar(); }, 900); }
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