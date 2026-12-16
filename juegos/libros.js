import { LIBROS, mezclar, esc, pausaToques, reloj, botonYa } from './comun.js';
// ---------- Ordena los libros ----------
export function libros(caja, dif, fin) {
    // 3 grupos (rondas), cada uno con otros libros. En cada ronda: 5 s para mirar los libros y luego un solo
    // contador para ordenarlos todos; cada libro bien puesto le suma tiempo.
    // Más fácil = libros más lejanos entre sí y más tiempo.
    const [n, ventana, total, premio] = { facil: [4, 66, 15, 2], medio: [5, 66, 12, 2], dificil: [6, 22, 8, 1], experto: [7, 12, 6, 1] }[dif.id];
    const verOrden = dif.id === 'facil', mirar = verOrden ? 10 : 5, RONDAS = 3, notas = [], usados = new Set();
    let buenosTot = 0, errTot = 0; const repasar = [];
    const ronda = (num) => {
      const libres = LIBROS.map((_, i) => i).filter((i) => !usados.has(i));
      let sel;
      if (dif.id === 'facil') {
        // Fácil: libros consecutivos de la Biblia, para irlos memorizando por partes
        const inis = LIBROS.map((_, i) => i).filter((i) => i + n <= LIBROS.length && [...Array(n)].every((_, j) => !usados.has(i + j)));
        const i0 = inis[Math.floor(Math.random() * inis.length)];
        sel = [...Array(n)].map((_, j) => i0 + j);
      } else if (dif.id === 'medio') {
        // Intermedio: libros bien separados (uno de cada tramo de la Biblia) para que sea fácil saber cuál va primero
        const tramo = libres.length / n;
        sel = [...Array(n)].map((_, j) => libres[Math.floor(j * tramo + Math.random() * tramo)]);
      } else {
        const ini = Math.floor(Math.random() * Math.max(1, libres.length - ventana + 1));
        sel = mezclar(libres.slice(ini, ini + ventana), Math.random).slice(0, n);
      }
      const orden = [...sel].sort((a, b) => a - b), botones = mezclar(sel, Math.random);
      sel.forEach((i) => usados.add(i));
      let k = 0, err = 0, acabado = false, fin0 = 0, idT = 0;
      const lista = () => `<ol class="jorden chips">${orden.map((i, j) => `<li class="${j < k ? 'ok' : ''}">${j < k ? esc(LIBROS[i]) : '?'}</li>`).join('')}</ol>`;
      caja.innerHTML = `<p class="jprog">Grupo ${num} de ${RONDAS}</p><p class="jetq">${verOrden ? '👀 Mira el orden' : '👀 Mira los libros'}</p>${verOrden ? `<ol class="jorden jinst">${orden.map((i) => `<li class="ok">${esc(LIBROS[i])}</li>`).join('')}</ol>` : '<p class="jprog jinst"></p>'}
        <div class="jops"${verOrden ? ' hidden' : ''}>${botones.map((i) => `<button class="jop" data-i="${i}" disabled>${esc(LIBROS[i])}</button>`).join('')}</div><p class="jprog" id="jerr"></p>`;
      const terminar = (seAcabo) => {
        if (acabado) return; acabado = true; clearInterval(idT);
        caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
        buenosTot += Math.max(0, k - err); errTot += err;
        // Todos los libros desde el primero hasta el último del grupo; en verde los que se preguntaron (Obed)
        if (seAcabo || err) {
          const todos = LIBROS.slice(orden[0], orden[orden.length - 1] + 1).map((l, j) => (sel.includes(orden[0] + j) ? `<b>${esc(l)}</b>` : `<i>${esc(l)}</i>`)).join(' · ');
          // Si son muchos (más de 12), primero solo los del juego y un botón "Ver orden completo" (Obed)
          const largo = orden[orden.length - 1] - orden[0] + 1 > 12;
          repasar.push({ html: `<span class="jlibs"><em>Grupo ${num}:</em> ${largo ? orden.map((i) => `<b>${esc(LIBROS[i])}</b>`).join(' → ') : todos}</span>${largo ? `<details class="jlibs"><summary>Ver orden completo</summary>${todos}</details>` : ''}`, cita: '' });
        }
        notas.push(seAcabo ? `Grupo ${num}: ${k} de ${n} (se acabó el tiempo)` : `Grupo ${num}: ${err ? `${err} error${err > 1 ? 'es' : ''}` : 'perfecta'}`);
        const mal = seAcabo || err;
        caja.insertAdjacentHTML('beforeend', `<p class="jleer">${seAcabo ? `⏱ ¡Se acabó el tiempo! Pusiste ${k} de ${n}.` : err ? `✅ ¡Los ordenaste! Con ${err} error${err > 1 ? 'es' : ''}.` : '✅ ¡Perfecto, sin errores!'}</p>`);
        const seguir = () => {
          if (num < RONDAS) return ronda(num + 1);
          const r = buenosTot / (n * RONDAS);
          fin(Math.round(r * 5), `${notas.join(' · ')}`, repasar, r);
        };
        if (!mal) return setTimeout(seguir, 1400);
        // Si no los ordenó bien, le enseñamos el orden correcto de esos libros
        caja.querySelector('.jops').hidden = true;
        caja.querySelector('.jorden').outerHTML = `<ol class="jorden chips">${orden.map((i) => `<li class="ok">${esc(LIBROS[i])}</li>`).join('')}</ol>`;
        caja.querySelector('.jetq').textContent = '📖 Este es el orden correcto';
        caja.querySelector('.jreloj')?.remove();
        caja.insertAdjacentHTML('beforeend', `<button class="btn" id="jsig">${num < RONDAS ? 'Siguiente ➜' : 'Ver resultado'}</button>`);
        caja.querySelector('#jsig').onclick = seguir;
      };
      const empezar = () => {
        caja.querySelector('.jetq').textContent = '⏱ ¡Ordénalos!';
        caja.querySelector('.jreloj')?.remove();
        caja.querySelector('.jetq').insertAdjacentHTML('afterend', `<div class="jreloj"><i style="animation:none"></i><span><b class="jn">${total}</b></span><em class="jmas1"></em></div>`);
        caja.querySelector('.jinst').outerHTML = lista();
        caja.querySelector('.jops').hidden = false;
        caja.querySelectorAll('.jop').forEach((b) => { b.disabled = false; });
        const barra = caja.querySelector('.jreloj i'), numEl = caja.querySelector('.jreloj .jn');
        fin0 = Math.max(Date.now(), caja._bloqHasta || 0) + total * 1000; // empieza al terminar el seguro de toque
        const tic = () => {
          if (!barra.isConnected) return clearInterval(idT);
          const q = Math.max(0, fin0 - Date.now());
          barra.style.transform = `scaleX(${Math.min(1, q / (total * 1000))})`; numEl.textContent = Math.min(total, Math.ceil(q / 1000));
          if (q <= 0) terminar(true);
        };
        idT = setInterval(tic, 100); tic();
        caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
          if (acabado) return;
          if (+b.dataset.i === orden[k]) {
            k++; b.hidden = true; caja.querySelector('.jorden').outerHTML = lista();
            if (k === orden.length) return terminar(false);
            fin0 += premio * 1000; tic();
            const m = caja.querySelector('.jmas1'); m.textContent = `+${premio} s`; m.classList.remove('ver'); void m.offsetWidth; m.classList.add('ver');
          } else {
            err++; b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 500);
            caja.querySelector('#jerr').textContent = `Errores: ${err}`;
          }
        });
      };
      let mirando = true;
      const yaMire = () => { if (!mirando || acabado) return; mirando = false; pararMirar(); caja.querySelector('#jya')?.remove(); pausaToques(caja); empezar(); };
      const pararMirar = reloj(caja, mirar, yaMire);
      caja.querySelector('.jreloj').classList.add('jleyendo');
      botonYa(caja, mirar, yaMire, 'Ordenar');
    };
    ronda(1);
}