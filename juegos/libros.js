import { LIBROS, mezclar, esc, pausaToques, reloj, botonYa, ronda as avisarRonda, puedeComodin, botonComodin, usarComodin, usoAyuda, alLlegarRegalo, TU_PISTA, BOTON_PISTA } from './comun.js';
import { tocaEstrella, estrellaSorpresa, avisoEstrella, quitarDorado } from './estrella-sorpresa.js';
import { sonar } from '../app/sonidos.js';
// ---------- Ordena los libros ----------
export function libros(caja, dif, fin) {
    // 5 grupos (rondas, Obed 2026-12-21), cada uno con otros libros. En cada ronda: 5 s para mirar los libros y luego un solo
    // contador para ordenarlos todos; cada libro bien puesto le suma tiempo.
    // Más fácil = libros más lejanos entre sí y más tiempo.
    const [n, ventana, total, premio] = { facil: [4, 66, 15, 2], medio: [5, 66, 12, 2], dificil: [6, 22, 8, 1], experto: [7, 12, 6, 1] }[dif.id];
    // Fácil: el orden correcto es la pista, no sale al principio (Obed 2026-12-27)
    const facil = dif.id === 'facil', mirar = 5, SEG_ORDEN = 10, RONDAS = 5, notas = [], usados = new Set();
    let buenosTot = 0, errTot = 0, pistasUsadas = 0; const repasar = [];
    // Pista "¿Cuál sigue?" (Obed 2026-12-21): ilumina el libro que va después. Máximo por grupo: Fácil 2 (gratis),
    // Intermedio 2 (las 2 primeras de la partida gratis, luego ese libro vale la mitad), Difícil 1 (siempre la mitad,
    // salvo estrella), Extremo sin pistas.
    const maxPistas = { facil: 2, medio: 2, dificil: 1, experto: 0 }[dif.id], conPistas = maxPistas > 0;
    const pistaPaga = () => dif.id === 'dificil' || (dif.id === 'medio' && pistasUsadas >= 2);
    const ronda = (num) => {
      quitarDorado(caja);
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
      let k = 0, err = 0, acabado = false, fin0 = 0, idT = 0, pistaK = -1, mitadPend = false, pistasGrupo = 0, vioOrden = false;
      const aMedias = new Set(); // libros que valen la mitad por pista pagada
      const valen = () => Math.max(0, k - err - aMedias.size / 2);
      const lista = () => `<ol class="jorden chips">${orden.map((i, j) => `<li class="${j < k ? 'ok' : ''}">${j < k ? esc(LIBROS[i]) : '?'}</li>`).join('')}</ol>`;
      const inst = '<p class="jprog jinst"></p>';
      caja.innerHTML = `<p class="jprog">Grupo ${num} de ${RONDAS}</p><p class="jetq">👀 Mira los libros</p>${inst}
        <div class="jops">${botones.map((i) => `<button class="jop" data-i="${i}" disabled>${esc(LIBROS[i])}</button>`).join('')}</div><p class="jprog" id="jerr"></p><div id="jpbox"></div>`;
      const terminar = (seAcabo) => {
        if (acabado) return; clearInterval(idT);
        if (seAcabo && facil && !vioOrden) return abrirOrden();
        // Estrella sorpresa: repite el mismo grupo desde el principio: otra vez los segundos para mirar y luego el primer libro iluminado
        if ((seAcabo || err) && tocaEstrella()) return estrellaSorpresa(() => {
          if (!caja.isConnected) return;
          if (mitadPend) { aMedias.add(k + 1); mitadPend = false; }
          k = 0; err = 0; pistaK = 0; caja.querySelector('#jerr').textContent = '';
          caja.querySelector('.jorden').outerHTML = inst; caja.querySelector('.jreloj')?.remove(); caja.querySelector('#jpbox').innerHTML = '';
          caja.querySelector('.jops').hidden = false;
          caja.querySelectorAll('.jop').forEach((b) => { b.hidden = false; b.disabled = true; b.classList.remove('mal', 'jpista', 'paga'); });
          avisoEstrella(caja, `¡Otra oportunidad! Mira los libros`);
          mirarlos(() => { avisoEstrella(caja, '¡Otra oportunidad!'); caja.querySelector(`.jop[data-i="${orden[0]}"]`).classList.add('jpista'); });
        });
        acabado = true;
        caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
        caja.querySelector('#jpbox')?.remove();
        buenosTot += valen(); errTot += err; avisarRonda(num - 1, valen(), n); // modo equipo
        // Todos los libros desde el primero hasta el último del grupo; en verde los que se preguntaron (Obed)
        if (seAcabo || err) {
          const todos = LIBROS.slice(orden[0], orden[orden.length - 1] + 1).map((l, j) => (sel.includes(orden[0] + j) ? `<b>${esc(l)}</b>` : `<i>${esc(l)}</i>`)).join(' · ');
          // Si son muchos (más de 12), primero solo los del juego y un botón "Ver orden completo" (Obed)
          const largo = orden[orden.length - 1] - orden[0] + 1 > 12;
          repasar.push({ html: `<span class="jlibs"><em>Grupo ${num}:</em> ${largo ? orden.map((i) => `<b>${esc(LIBROS[i])}</b>`).join(' → ') : todos}</span>${largo ? `<details class="jlibs"><summary>Ver orden completo</summary>${todos}</details>` : ''}`, cita: '' });
        }
        notas.push((seAcabo ? `Grupo ${num}: ${k} de ${n} (se acabó el tiempo)` : `Grupo ${num}: ${err ? `${err} error${err > 1 ? 'es' : ''}` : 'perfecta'}`) + (aMedias.size ? ` (${aMedias.size} a la mitad por pista)` : ''));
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
      // Pista de Fácil: el orden correcto en verde; al volver, el reloj empieza de nuevo y siguen puestos los que ya llevaba
      const abrirOrden = () => {
        if (acabado || vioOrden) return; vioOrden = true; usoAyuda(); clearInterval(idT);
        caja.querySelector('.jetq').textContent = TU_PISTA; caja.querySelector('.jreloj')?.remove(); caja.querySelector('#jpbox').innerHTML = '';
        caja.querySelector('.jops').hidden = true;
        caja.querySelector('.jorden').outerHTML = `<ol class="jorden jinst">${orden.map((i) => `<li class="ok">${esc(LIBROS[i])}</li>`).join('')}</ol>`;
        mirarlos(null, SEG_ORDEN, 'Volver a ordenar');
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
        const pintarPista = () => {
          const box = caja.querySelector('#jpbox'); if (!box || !conPistas || acabado) return;
          const bOrden = facil && !vioOrden ? `<button class="btn sec" id="jorden">${BOTON_PISTA}</button>` : '', ponOrden = () => { const o = box.querySelector('#jorden'); if (o) o.onclick = abrirOrden; };
          if (pistasGrupo >= maxPistas) { box.innerHTML = bOrden; ponOrden(); return; }
          const paga = pistaPaga(), ya = pistaK === k;
          box.innerHTML = `${bOrden}<button class="btn sec${paga ? ' paga' : ''}" id="jpista"${ya ? ' disabled' : ''}>💡 ¿Cuál sigue? (${paga ? 'vale la mitad' : 'gratis'} · te quedan ${maxPistas - pistasGrupo})</button>${paga && !ya && puedeComodin(dif) ? botonComodin('jpistac', 'Usa una estrella para guiarte') : ''}`;
          ponOrden();
          const usar = (porCom) => {
            if (acabado || pistaK === k) return;
            const cobra = pistaPaga() && !porCom; pistaK = k; pistasUsadas++; usoAyuda(); pistasGrupo++; mitadPend = cobra;
            const b = caja.querySelector(`.jop[data-i="${orden[k]}"]`); b?.classList.add('jpista'); b?.classList.toggle('paga', cobra);
            pintarPista();
          };
          box.querySelector('#jpista').onclick = () => usar(false);
          const c = box.querySelector('#jpistac'); if (c) c.onclick = () => { if (usarComodin()) usar(true); };
        };
        pintarPista(); alLlegarRegalo(pintarPista); // si llega una estrella regalada a medio grupo, sale su botón
        caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
          if (acabado) return;
          if (+b.dataset.i === orden[k]) {
            k++; sonar(k === orden.length ? 'correcta' : `libro-${Math.min(6, k)}`); b.hidden = true; caja.querySelector('.jorden').outerHTML = lista();
            if (mitadPend) { aMedias.add(k); mitadPend = false; }
            if (k < orden.length) pintarPista();
            if (k === orden.length) return terminar(false);
            fin0 += premio * 1000; tic();
            const m = caja.querySelector('.jmas1'); m.textContent = `+${premio} s`; m.classList.remove('ver'); void m.offsetWidth; m.classList.add('ver');
          } else {
            err++; sonar('mal'); b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 500);
            caja.querySelector('#jerr').textContent = `Errores: ${err}`;
          }
        });
      };
      const mirarlos = (luego, segs = mirar, boton = 'Ordenar') => {
        let mirando = true;
        const yaMire = () => { if (!mirando || acabado) return; mirando = false; pararMirar(); caja.querySelector('#jya')?.remove(); pausaToques(caja); empezar(); luego?.(); };
        const pararMirar = reloj(caja, segs, yaMire);
        caja.querySelector('.jreloj').classList.add('jleyendo');
        botonYa(caja, segs, yaMire, boton);
      };
      mirarlos();
    };
    ronda(1);
}