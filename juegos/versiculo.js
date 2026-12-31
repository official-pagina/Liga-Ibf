import { mezclar, leerMem, guardarMem, parecida, opcionesCita, esc, dondeLeer, ponerReporte, primeroLeer, reloj, puedeComodin, botonComodin, usarComodin, ronda, usoAyuda, alLlegarRegalo, TU_PISTA, BOTON_PISTA, SEG_PISTA } from './comun.js';
import { tocaEstrella, estrellaSorpresa, OTRA, quitarMalas, quitarDorado } from './estrella-sorpresa.js';
import { sonar } from '../app/sonidos.js';
import { grupoVersos, versosExtra } from '../juegos.js';
// ---------- Completa el versículo: versículos y juego ----------
export const VERSOS = [
  ['Juan 3:16', 'Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.', 'unigénito', 'primogénito', 'amado', 'escogido', 1],
  ['Filipenses 4:13', 'Todo lo puedo en Cristo que me fortalece.', 'fortalece', 'ayuda', 'guía', 'sostiene', 1],
  ['Salmos 23:1', 'Jehová es mi pastor; nada me faltará.', 'pastor', 'rey', 'amigo', 'guía', 1],
  ['Romanos 6:23', 'Porque la paga del pecado es muerte, mas la dádiva de Dios es vida eterna en Cristo Jesús Señor nuestro.', 'dádiva', 'promesa', 'corona', 'palabra', 2],
  ['Josué 1:9', 'Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.', 'valiente', 'fuerte', 'fiel', 'prudente', 2],
  ['Proverbios 3:5', 'Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia.', 'prudencia', 'sabiduría', 'fuerza', 'opinión', 2],
  ['Salmos 119:105', 'Lámpara es a mis pies tu palabra, y lumbrera a mi camino.', 'Lámpara', 'Luz', 'Guía', 'Espada', 2],
  ['Efesios 2:8', 'Porque por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios;', 'gracia', 'obras', 'amor', 'ley', 2],
  ['Juan 14:6', 'Jesús le dijo: Yo soy el camino, y la verdad, y la vida; nadie viene al Padre, sino por mí.', 'camino', 'pastor', 'pan', 'rey', 1],
  ['Génesis 1:1', 'En el principio creó Dios los cielos y la tierra.', 'principio', 'comienzo', 'inicio', 'tiempo', 1],
  ['Mateo 6:33', 'Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.', 'primeramente', 'siempre', 'diariamente', 'también', 2],
  ['Isaías 40:31', 'pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.', 'águilas', 'palomas', 'aves', 'ángeles', 3],
  ['Hebreos 11:1', 'Es, pues, la fe la certeza de lo que se espera, la convicción de lo que no se ve.', 'certeza', 'esperanza', 'promesa', 'prueba', 3],
  ['Salmos 46:1', 'Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.', 'amparo', 'escudo', 'castillo', 'consuelo', 3],
  ['Romanos 10:13', 'porque todo aquel que invocare el nombre del Señor, será salvo.', 'invocare', 'buscare', 'amare', 'conociere', 2],
  ['Mateo 5:14', 'Vosotros sois la luz del mundo; una ciudad asentada sobre un monte no se puede esconder.', 'luz', 'sal', 'esperanza', 'voz', 1],
  ['1 Juan 1:9', 'Si confesamos nuestros pecados, él es fiel y justo para perdonar nuestros pecados, y limpiarnos de toda maldad.', 'confesamos', 'reconocemos', 'lloramos', 'olvidamos', 2],
  ['Hechos 16:31', 'Ellos dijeron: Cree en el Señor Jesucristo, y serás salvo, tú y tu casa.', 'Cree', 'Confía', 'Ora', 'Clama', 1],
  ['Romanos 8:28', 'Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados.', 'propósito', 'voluntad', 'llamado', 'plan', 3],
  ['2 Timoteo 3:16', 'Toda la Escritura es inspirada por Dios, y útil para enseñar, para redargüir, para corregir, para instruir en justicia,', 'redargüir', 'exhortar', 'reprender', 'consolar', 3],
  ['Romanos 12:2', 'No os conforméis a este siglo, sino transformaos por medio de la renovación de vuestro entendimiento, para que comprobéis cuál sea la buena voluntad de Dios, agradable y perfecta.', 'renovación', 'limpieza', 'santificación', 'purificación', 3],
  ['Proverbios 22:6', 'Instruye al niño en su camino, y aun cuando fuere viejo no se apartará de él.', 'Instruye', 'Enseña', 'Corrige', 'Guía', 3],
  ['Isaías 53:5', 'Mas él herido fue por nuestras rebeliones, molido por nuestros pecados; el castigo de nuestra paz fue sobre él, y por su llaga fuimos nosotros curados.', 'llaga', 'sangre', 'cruz', 'muerte', 3],
  ['Salmos 1:1', 'Bienaventurado el varón que no anduvo en consejo de malos, ni estuvo en camino de pecadores, ni en silla de escarnecedores se ha sentado;', 'escarnecedores', 'burladores', 'impíos', 'soberbios', 3],
  ['Gálatas 2:20', 'Con Cristo estoy juntamente crucificado, y ya no vivo yo, mas vive Cristo en mí; y lo que ahora vivo en la carne, lo vivo en la fe del Hijo de Dios, el cual me amó y se entregó a sí mismo por mí.', 'crucificado', 'sepultado', 'resucitado', 'unido', 3],
  ['2 Corintios 5:17', 'De modo que si alguno está en Cristo, nueva criatura es; las cosas viejas pasaron; he aquí todas son hechas nuevas.', 'criatura', 'persona', 'vida', 'creación', 3],
  ['Jeremías 33:3', 'Clama a mí, y yo te responderé, y te enseñaré cosas grandes y ocultas que tú no conoces.', 'ocultas', 'nuevas', 'maravillosas', 'eternas', 3],
  ['Santiago 1:5', 'Y si alguno de vosotros tiene falta de sabiduría, pídala a Dios, el cual da a todos abundantemente y sin reproche, y le será dada.', 'reproche', 'medida', 'condición', 'demora', 3],
  ['1 Pedro 5:7', 'echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros.', 'ansiedad', 'carga', 'tristeza', 'preocupación', 3],
  ['Hebreos 4:12', 'Porque la palabra de Dios es viva y eficaz, y más cortante que toda espada de dos filos; y penetra hasta partir el alma y el espíritu, las coyunturas y los tuétanos, y discierne los pensamientos y las intenciones del corazón.', 'eficaz', 'poderosa', 'verdadera', 'santa', 3],
  ['Miqueas 6:8', 'Oh hombre, él te ha declarado lo que es bueno, y qué pide Jehová de ti: solamente hacer justicia, y amar misericordia, y humillarte ante tu Dios.', 'misericordia', 'verdad', 'bondad', 'paz', 3],
  ['Salmos 37:4', 'Deléitate asimismo en Jehová, y él te concederá las peticiones de tu corazón.', 'Deléitate', 'Confía', 'Espera', 'Descansa', 3],
  ['Lamentaciones 3:22-23', 'Por la misericordia de Jehová no hemos sido consumidos, porque nunca decayeron sus misericordias. Nuevas son cada mañana; grande es tu fidelidad.', 'fidelidad', 'bondad', 'verdad', 'gracia', 3],
  ['Salmos 119:11', 'En mi corazón he guardado tus dichos, para no pecar contra ti.', 'guardado', 'escondido', 'atesorado', 'escrito', 3],
  ['1 Corintios 10:13', 'No os ha sobrevenido ninguna tentación que no sea humana; pero fiel es Dios, que no os dejará ser tentados más de lo que podéis resistir, sino que dará también juntamente con la tentación la salida, para que podáis soportar.', 'salida', 'fuerza', 'victoria', 'respuesta', 3],
  ['Mateo 11:28', 'Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.', 'descansar', 'triunfar', 'sanar', 'olvidar', 3],
  ['Juan 8:32', 'y conoceréis la verdad, y la verdad os hará libres.', 'libres', 'fuertes', 'sabios', 'salvos', 3],
  ['Isaías 41:10', 'No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo; siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.', 'diestra', 'mano', 'fuerza', 'gloria', 3],
  ['Efesios 6:11', 'Vestíos de toda la armadura de Dios, para que podáis estar firmes contra las asechanzas del diablo.', 'asechanzas', 'tentaciones', 'mentiras', 'ataques', 3],
  ['Proverbios 4:23', 'Sobre toda cosa guardada, guarda tu corazón; porque de él mana la vida.', 'mana', 'nace', 'brota', 'viene', 3],
  ['Mateo 28:19', 'Por tanto, id, y haced discípulos a todas las naciones, bautizándolos en el nombre del Padre, y del Hijo, y del Espíritu Santo;', 'discípulos', 'creyentes', 'hermanos', 'siervos', 3],
  ['Romanos 5:8', 'Mas Dios muestra su amor para con nosotros, en que siendo aún pecadores, Cristo murió por nosotros.', 'pecadores', 'enemigos', 'débiles', 'perdidos', 3],
  ['Juan 15:5', 'Yo soy la vid, vosotros los pámpanos; el que permanece en mí, y yo en él, éste lleva mucho fruto; porque separados de mí nada podéis hacer.', 'pámpanos', 'ramas', 'frutos', 'labradores', 3],
  ['Mateo 22:39', 'Y el segundo es semejante: Amarás a tu prójimo como a ti mismo.', 'prójimo', 'hermano', 'amigo', 'vecino', 1],
  ['1 Juan 4:8', 'El que no ama, no ha conocido a Dios; porque Dios es amor.', 'amor', 'luz', 'bueno', 'santo', 1],
  ['Salmos 118:24', 'Este es el día que hizo Jehová; nos gozaremos y alegraremos en él.', 'gozaremos', 'cantaremos', 'descansaremos', 'oraremos', 1],
  ['Mateo 19:26', 'Y mirándolos Jesús, les dijo: Para los hombres esto es imposible; mas para Dios todo es posible.', 'posible', 'fácil', 'bueno', 'santo', 1],
  ['Juan 10:11', 'Yo soy el buen pastor; el buen pastor su vida da por las ovejas.', 'pastor', 'maestro', 'rey', 'amigo', 1],
  ['Juan 8:12', 'Otra vez Jesús les habló, diciendo: Yo soy la luz del mundo; el que me sigue, no andará en tinieblas, sino que tendrá la luz de la vida.', 'tinieblas', 'pecado', 'peligro', 'soledad', 1],
  ['Salmos 133:1', '¡Mirad cuán bueno y cuán delicioso es habitar los hermanos juntos en armonía!', 'armonía', 'paz', 'amor', 'unidad', 1],
  ['Efesios 6:1', 'Hijos, obedeced en el Señor a vuestros padres, porque esto es justo.', 'obedeced', 'honrad', 'amad', 'escuchad', 1],
  ['Salmos 56:3', 'En el día que temo, yo en ti confío.', 'confío', 'espero', 'canto', 'descanso', 1],
  ['Juan 13:34', 'Un mandamiento nuevo os doy: Que os améis unos a otros; como yo os he amado, que también os améis unos a otros.', 'mandamiento', 'consejo', 'regalo', 'camino', 1],
  ['Romanos 3:23', 'por cuanto todos pecaron, y están destituidos de la gloria de Dios,', 'destituidos', 'alejados', 'apartados', 'separados', 2],
  ['Juan 1:12', 'Mas a todos los que le recibieron, a los que creen en su nombre, les dio potestad de ser hechos hijos de Dios;', 'potestad', 'permiso', 'poder', 'gracia', 2],
  ['Gálatas 5:22-23', 'Mas el fruto del Espíritu es amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre, templanza; contra tales cosas no hay ley.', 'templanza', 'humildad', 'pureza', 'sabiduría', 2],
  ['Filipenses 4:6', 'Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias.', 'afanosos', 'tristes', 'temerosos', 'cansados', 2],
  ['Proverbios 1:7', 'El principio de la sabiduría es el temor de Jehová; los insensatos desprecian la sabiduría y la enseñanza.', 'temor', 'amor', 'conocimiento', 'palabra', 2],
  ['Salmos 27:1', 'Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme?', 'salvación', 'esperanza', 'alegría', 'canción', 2],
  ['Mateo 4:4', 'Él respondió y dijo: Escrito está: No sólo de pan vivirá el hombre, sino de toda palabra que sale de la boca de Dios.', 'pan', 'agua', 'oro', 'fuerza', 2],
  ['Juan 14:1', 'No se turbe vuestro corazón; creéis en Dios, creed también en mí.', 'turbe', 'canse', 'aflija', 'pierda', 2],
  ['1 Corintios 13:4', 'El amor es sufrido, es benigno; el amor no tiene envidia, el amor no es jactancioso, no se envanece;', 'sufrido', 'paciente', 'fuerte', 'dulce', 2],
];


export function versiculo(caja, dif, fin, extra = {}) {
    // 5 versículos. Faltan 1, 2, 3 o 4 palabras según el nivel (Fácil a Extremo). Se llenan en orden tocando las palabras de abajo.
    // Si un versículo vuelve a salir, se quitan otras palabras distintas a la vez anterior.
    // Fases de cada versículo (cuántas palabras faltan en cada una). Fácil es para aprender: el MISMO versículo
    // en 5 fases, con una palabra más cada vez. Intermedio: 5 versículos diferentes con 2 huecos cada uno (Obed).
    const PLAN = { facil: [[1, 2, 3, 4, 5]], medio: [[2], [2], [2], [2], [2]], dificil: [[3], [3], [3], [3], [3]], experto: [[4], [4], [4], [4], [4]] }[dif.id];
    const aprender = PLAN.length < 5;
    // Intermedio: 5 s para leer el versículo ya con sus huecos (sin verlo completo); puede usar «Ver versículo» (Obed)
    const leerSegs = { facil: 10, medio: 10 }[dif.id] || 7, facil = dif.id === 'facil';
    // En todos los niveles se lee ya con sus huecos. Fácil: el versículo completo es la pista (Obed 2026-12-27).
    const NO = new Set(['para', 'porque', 'como', 'sino', 'todo', 'toda', 'todos', 'todas', 'este', 'esta', 'estas', 'estos', 'ellos', 'ella', 'sobre', 'hasta', 'cuando', 'pues', 'también', 'aquí', 'entre', 'será', 'sean', 'esto', 'dijo', 'cual', 'cuales', 'nuestro', 'nuestra', 'nuestros', 'nuestras', 'vuestro', 'vuestra', 'vuestros', 'vuestras', 'aquel', 'aunque', 'nada', 'mismo', 'sí']);
    const otras = VERSOS.map((v) => v[2]);
    const G = grupoVersos([...VERSOS, ...versosExtra(extra.versos)], dif.id, 5);
    const rondas = G.versos.slice(0, PLAN.length).flatMap(([cita, txt, ok, m1, m2, m3], vi) => {
      const fases = PLAN[vi], n = Math.max(...fases);
      const partes = txt.split(/(\p{L}+)/u); // palabras en posiciones impares
      const iOk = partes.findIndex((w, i) => i % 2 && w === ok);
      const vistas = new Set([ok.toLowerCase()]);
      const cand = mezclar(partes.map((w, i) => [w, i]).filter(([w, i]) => i % 2 && i !== iOk && w.length >= 4 && !NO.has(w.toLowerCase())), Math.random)
        .filter(([w]) => !vistas.has(w.toLowerCase()) && vistas.add(w.toLowerCase()));
      // Si el versículo es corto y no alcanzan las palabras, se completan con otras (así Extremo siempre tiene 4)
      if (cand.length < n - 1) mezclar(partes.map((w, i) => [w, i]).filter(([w, i]) => i % 2 && i !== iOk && w.length >= 2), Math.random)
        .forEach(([w, i]) => { if (cand.length < n - 1 && !vistas.has(w.toLowerCase())) { vistas.add(w.toLowerCase()); cand.push([w, i]); } });
      // Elige las palabras; si salen las mismas que la última vez, vuelve a mezclar
      const clave = `huecos_${cita}`; const antes = leerMem(clave) || '';
      let huecos, firma;
      for (let t = 0; t < 15; t++) {
        // Con 3 o más huecos siempre va la palabra clave; con 1 o 2 puede tocar cualquiera, para que cambie al repetirse
        huecos = (n >= 3 ? [[ok, iOk], ...mezclar(cand, Math.random).slice(0, n - 1)] : mezclar([[ok, iOk], ...cand], Math.random).slice(0, n)).sort((x, y) => x[1] - y[1]);
        firma = huecos.map(([, i]) => i).join(',');
        if (firma !== antes) break;
      }
      guardarMem(clave, firma);
      // El orden en que se van quitando: una palabra más en cada fase
      const orden = fases.length > 1 ? mezclar(huecos, Math.random) : huecos;
      return fases.map((f, fi) => ({ ...armar(cita, txt, partes, orden.slice(0, f).sort((x, y) => x[1] - y[1]), [m1, m2, m3]), v: vi + 1, fase: fi + 1, fases: fases.length }));
    });
    function armar(cita, txt, partes, huecos, mal) {
      const correctas = huecos.map(([w]) => w.toLowerCase());
      // Extremo: menos palabras malas (2 normales en vez de 5) pero 2 tramposas, muy parecidas a una buena ("salvos" → "salvo") (Obed)
      let falsas = mezclar(mal.filter(Boolean), Math.random).slice(0, dif.id === 'experto' ? 2 : 3);
      const nTrampa = dif.id === 'experto' ? 2 : 0;
      // Difícil: 2 palabras malas más, sacadas de otros versículos (no tramposas) (Obed)
      if (dif.id === 'dificil') falsas = falsas.concat(mezclar(otras.filter((w) => w && !correctas.includes(w.toLowerCase()) && !falsas.includes(w)), Math.random).slice(0, 2));
      if (nTrampa) falsas = falsas.concat(mezclar(huecos.map(([w]) => parecida(w)).filter(Boolean), Math.random).slice(0, nTrampa));
      falsas = falsas.filter((w) => !correctas.includes(w.toLowerCase()));
      return { cita, txt, partes, huecos, banco: mezclar([...huecos.map(([w]) => w), ...falsas], Math.random) };
    }
    let k = 0, bien = 0, palabras = 0, vistos = 0, rep = 0, antes = 0; const leer = [], totalPal = rondas.reduce((a, x) => a + x.huecos.length, 0);
    const paso = () => {
      quitarDorado(caja);
      if (k > rep) { ronda(k - 1, palabras - antes, rondas[k - 1].huecos.length); antes = palabras; rep = k; } // modo equipo
      if (k >= rondas.length) return fin([0, 1, 2, 3, 3, 4][bien], `${palabras} de ${totalPal} palabras${vistos ? ` · viste ${facil ? 'la pista' : 'el versículo'} ${vistos} ${vistos > 1 ? 'veces' : 'vez'}` : ''} · ${bien} de ${rondas.length} ${aprender ? 'fases completas' : 'versículos completos'} · ${G.estado()}`, [...new Map(leer.map((x) => [x.clave, x])).values()], palabras / totalPal);
      const R = rondas[k], pos = R.huecos.map(([, i]) => i); let cur = 0, parar = () => {}, pend = 0;
      // Extremo: las palabras del versículo completo solo cuentan si también acierta la cita (Obed)
      const conCita = dif.id === 'experto' && opcionesCita(R.cita);
      const verso = () => R.partes.map((w, i) => { const h = pos.indexOf(i); return h < 0 ? esc(w) : h < cur ? `<span class="hueco lleno">${esc(w)}</span>` : `<span class="hueco${h === cur ? ' actual' : ''}">${h + 1}·____</span>`; }).join('');
      // El versículo completo, con las palabras que faltaban en verde (en las pistas y al fallar)
      const enVerde = () => R.partes.map((w, i) => (pos.includes(i) ? `<span class="hueco lleno">${esc(w)}</span>` : esc(w))).join('');
      caja.innerHTML = `<p class="jprog">${aprender ? `${PLAN.length > 1 ? `Versículo ${R.v} de ${PLAN.length} · ` : ''}Fase ${R.fase} de ${R.fases} · faltan ${R.huecos.length}` : `Versículo ${k + 1} de ${rondas.length}`}</p>
        <blockquote class="jverso"><span class="jvtxt">${verso()}</span><cite>${dif.id === 'experto' ? '¿?' : esc(R.cita)}</cite></blockquote>
        <div class="jops jbanco">${R.banco.map((w, i) => `<button class="jop" data-i="${i}">${esc(w)}</button>`).join('')}</div>`;
      const fallo = (txt, elegida, citaMal = false) => {
        parar();
        // Estrella sorpresa: vuelve a dar los segundos para leer y sigue en el mismo versículo con la palabra que va iluminada (o, en la cita, con 2 malas menos)
        if (tocaEstrella()) return estrellaSorpresa(() => {
          if (!caja.isConnected) return; caja.querySelectorAll(':scope > .jetq, .jreloj, #jvver, #jvverc').forEach((x) => x.remove());
          if (citaMal) { quitarMalas(caja, R.cita, elegida); return leerCita(true); }
          const va = [...caja.querySelectorAll('.jbanco .jop:not(.bien)')]; va.forEach((x) => { x.disabled = false; x.classList.remove('mal'); });
          va.find((x) => x.textContent.toLowerCase() === R.huecos[cur][0].toLowerCase())?.classList.add('jpista');
          leerlo(true);
        });
        caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); caja.querySelector('#jvver')?.remove(); caja.querySelector('#jvverc')?.remove();
        palabras += citaMal ? pend / 2 : pend; pend = 0; // Segunda parte mal: vale la mitad (Obed)
        const donde = dif.id === 'dificil' ? R.cita : dondeLeer(dif.id, R.cita); // Difícil: capítulo y versículo, para memorizar la cita (Obed)
        leer.push({ q: R.partes.map((w, i) => (pos.includes(i) ? '____' : w)).join(''), cita: donde, clave: R.cita });
        // Intermedio: al fallar se muestra el versículo completo, con las palabras que faltaban marcadas (Obed)
        if (dif.id === 'medio') caja.querySelector('.jvtxt').innerHTML = enVerde();
        caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descubre las palabras en <b class="cita">${esc(donde)}</b></p><button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
        caja.querySelector('#jsig').onclick = () => { k++; paso(); };
        ponerReporte(caja, { juego: 'Completa el versículo', pregunta: R.txt, elegida, correcta: R.huecos.map(([w]) => w).join(', '), cita: R.cita });
      };
      // Extremo, segunda parte: "¿Cuál es la cita exacta?" — 3 s para leer y 4 s para responder
      const P2 = '¿Cuál es la cita exacta de este versículo?';
      const contestarCita = () => { parar = reloj(caja, 4, () => fallo('¡Se acabó el tiempo! No elegiste la cita. Las palabras valen la mitad.', '(cita: se acabó el tiempo)', true), P2); };
      const leerCita = (otra) => primeroLeer(caja, 3, contestarCita, { texto: P2, etiqueta: otra ? OTRA + ' Lee la pregunta' : '🔥 Segunda parte', despues: otra ? OTRA : '⏱ ¡Responde!' });
      const preguntaCita = () => {
        caja.querySelector('.jbanco').outerHTML = `<div class="jops">${conCita.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
        caja.querySelector('.jprog').textContent = `Versículo ${k + 1} de ${rondas.length} · 🔥 Segunda parte`;
        caja.querySelector('.jreloj')?.remove();
        leerCita();
        caja.querySelectorAll('.jops .jop').forEach((b) => b.onclick = () => {
          parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
          if (b.dataset.o === R.cita) { sonar('correcta'); b.classList.add('bien'); caja.querySelector('cite').textContent = R.cita; palabras += pend; pend = 0; bien++; if (R.fase === R.fases) G.pasar(R.cita); return setTimeout(() => { k++; paso(); }, 1300); }
          sonar('mal'); b.classList.add('mal'); fallo('Completaste las palabras, pero no es esa cita. Valen la mitad.', `(cita) ${b.dataset.o}`, true);
        });
      };
      // Intermedio: botón "Ver versículo": 3 s (Obed 2026-12-17) para verlo completo, una vez por fase; el primero es gratis y con cada uno después ese versículo vale la mitad (Obed)
      // Intermedio: si vio el versículo pagado (después del gratis), las palabras de ese versículo valen la mitad (Obed)
      // Difícil: también tiene «Ver versículo» (1 por versículo), pero SIEMPRE vale la mitad, salvo que pague con una estrella (Obed 2026-12-17)
      let usado = dif.id !== 'medio' && dif.id !== 'dificil', pagoV = false, porCom = false, vioPista = false;
      const abrirPista = () => {
        vioPista = true; vistos++; usoAyuda(); parar(); caja.querySelectorAll(':scope > .jetq, .jreloj, #jvver').forEach((x) => x.remove());
        caja.querySelector('.jvtxt').innerHTML = enVerde();
        primeroLeer(caja, SEG_PISTA, () => { caja.querySelector('.jvtxt').innerHTML = verso(); reloj1(); }, { etiqueta: TU_PISTA, boton: 'Volver a responder' });
      };
      const paga = () => dif.id === 'dificil' || vistos >= 2;
      // Botón de la estrella (al leer y al responder). Se vuelve a pintar si llega una estrella regalada a medio versículo (modo equipo)
      const pintarCom = () => {
        caja.querySelectorAll('#jvverc, #jvverc0').forEach((x) => x.remove());
        const leyendo = caja.querySelector('#jvver0'), ver = caja.querySelector('#jvver');
        if (!(leyendo || ver) || !paga() || !puedeComodin(dif)) return;
        caja.insertAdjacentHTML('beforeend', botonComodin(ver ? 'jvverc' : 'jvverc0', 'Usa una estrella para guiarte'));
        if (ver) caja.querySelector('#jvverc').onclick = () => { if (usarComodin()) { porCom = true; ver.click(); } };
        else caja.querySelector('#jvverc0').onclick = () => { leyendo.remove(); caja.querySelector('#jvverc0')?.remove(); caja.querySelector('#jya')?.click(); caja.querySelector('#jvverc')?.click(); };
      };
      alLlegarRegalo(pintarCom);
      const reloj1 = () => {
        parar(); caja.querySelector('.jreloj')?.remove(); parar = reloj(caja, dif.seg, () => (facil && !vioPista ? abrirPista() : fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)')));
        if (facil && !vioPista && !caja.querySelector('#jvver')) { caja.insertAdjacentHTML('beforeend', `<button class="btn sec" id="jvver">${BOTON_PISTA}</button>`); caja.querySelector('#jvver').onclick = abrirPista; }
        if (usado || caja.querySelector('#jvver')) return;
        caja.insertAdjacentHTML('beforeend', `<button class="btn sec${paga() ? ' paga' : ''}" id="jvver">📖 Ver versículo (${paga() ? 'vale la mitad' : 'gratis'})</button>`);
        pintarCom();
        caja.querySelector('#jvver').onclick = () => {
          usado = true; pagoV = paga() && !porCom; vistos++; usoAyuda(); parar(); caja.querySelector('#jvver').remove(); caja.querySelector('#jvverc')?.remove(); caja.querySelector('.jreloj')?.remove();
          const banco = caja.querySelector('.jbanco'); banco.hidden = true; caja.querySelector('.jvtxt').innerHTML = enVerde(); caja.querySelector('.jvtxt').closest('.jverso')?.classList.toggle('paga', pagoV);
          reloj(caja, 3, () => { caja.querySelector('.jreloj')?.remove(); banco.hidden = false; caja.querySelector('.jvtxt').closest('.jverso')?.classList.remove('paga'); caja.querySelector('.jvtxt').innerHTML = verso(); reloj1(); });
          caja.querySelector('.jreloj').classList.add('jleyendo');
        };
      };
      const leerlo = (otra) => {
        primeroLeer(caja, leerSegs, () => { caja.querySelector('#jvver0')?.remove(); caja.querySelector('#jvverc0')?.remove(); caja.querySelector('.jvtxt').innerHTML = verso(); reloj1(); }, { despues: otra ? OTRA : '', etiqueta: otra ? OTRA + ' Lee el versículo' : '📖 Lee el versículo' });
        // Intermedio: «Ver versículo» también está disponible desde que empieza a leer (Obed)
        if (usado) return;
        caja.insertAdjacentHTML('beforeend', `<button class="btn sec${paga() ? ' paga' : ''}" id="jvver0">📖 Ver versículo (${paga() ? 'vale la mitad' : 'gratis'})</button>`);
        caja.querySelector('#jvver0').onclick = () => { caja.querySelector('#jvver0')?.remove(); caja.querySelector('#jya')?.click(); caja.querySelector('#jvver')?.click(); };
        pintarCom();
      };
      leerlo();
      caja.querySelectorAll('.jbanco .jop').forEach((b) => b.onclick = () => {
        if (b.textContent.toLowerCase() === R.huecos[cur][0].toLowerCase()) {
          b.disabled = true; b.classList.remove('jpista'); b.classList.add('bien'); cur++; if (conCita) pend++; else palabras += pagoV ? 0.5 : 1;
          if (cur < R.huecos.length || conCita) sonar(`libro-${Math.min(6, cur)}`); // cada palabra sube un tono; al completar suena "correcta"
          caja.querySelector('.jvtxt').innerHTML = verso();
          if (cur < R.huecos.length) return reloj1();
          parar(); caja.querySelector('#jvver')?.remove(); caja.querySelector('#jvverc')?.remove(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
          if (conCita) return setTimeout(preguntaCita, 900);
          bien++; sonar('correcta'); if (R.fase === R.fases) G.pasar(R.cita);
          return setTimeout(() => { k++; paso(); }, 1600);
        }
        sonar('mal'); b.classList.add('mal'); fallo('No es esa palabra.', b.textContent);
      });
    };
    paso();
}