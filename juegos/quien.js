import { mezclar, rng, dondeLeer, esc, puedeComodin, botonComodin, usarComodin, ponerReporte, primeroLeer, reloj } from './comun.js';
import { grupoDe, quienExtra } from '../juegos.js';
// ---------- ¿Quién soy?: personajes y juego ----------
export const QUIEN_EXACTA = {'Moisés':'Éxodo 14:21-22','David':'1 Samuel 17:49-50','Jonás':'Jonás 1:17','Noé':'Génesis 6:14','Pedro':'Mateo 26:69-75','Daniel':'Daniel 6:22','Ester':'Ester 4:16','José':'Génesis 41:41','Zaqueo':'Lucas 19:2-4','Pablo':'Hechos 9:3-8','Sansón':'Jueces 16:17-19','Rut':'Rut 2:2-3','Abraham':'Génesis 21:5','Elías':'2 Reyes 2:11','María':'Lucas 1:30-31','Juan el Bautista':'Mateo 3:13-16','Adán':'Génesis 2:7','Salomón':'1 Reyes 6:14','Josué':'Josué 6:20','Samuel':'1 Samuel 16:13','Lázaro':'Juan 11:39-44','Tomás':'Juan 20:28','Eva':'Génesis 3:20','Jacob':'Génesis 32:28'};
export const QUIEN = [
  ['Moisés', 'De bebé me escondieron en una canasta en el río.', 'Dios me habló desde una zarza que ardía.', 'Guié al pueblo de Israel a través del mar Rojo.', 'Aarón', 'Josué', 'José', 'Éxodo 2 y 3', 1],
  ['David', 'Fui pastor de las ovejas de mi padre.', 'Tocaba el arpa para el rey Saúl.', 'Vencí a un gigante con una honda y una piedra.', 'Salomón', 'Saúl', 'Samuel', '1 Samuel 16 y 17', 1],
  ['Jonás', 'Huí de lo que Dios me mandó hacer.', 'Me subí a un barco que iba a Tarsis.', 'Pasé tres días dentro de un gran pez.', 'Elías', 'Pablo', 'Jeremías', 'Jonás 1', 1],
  ['Noé', 'Mi familia y yo éramos ocho personas.', 'Dios me mandó a meter animales de dos en dos.', 'Construí un arca antes del diluvio.', 'Abraham', 'Moisés', 'Lot', 'Génesis 6 y 7', 1],
  ['Pedro', 'Era pescador junto con mi hermano Andrés.', 'Caminé sobre el agua por un momento.', 'Negué a Jesús tres veces antes de que cantara el gallo.', 'Juan', 'Tomás', 'Santiago', 'Mateo 14 y 26', 1],
  ['Daniel', 'Me llevaron cautivo a Babilonia siendo joven.', 'Interpreté los sueños del rey Nabucodonosor.', 'Dios cerró la boca de los leones para protegerme.', 'José', 'Ezequiel', 'Elías', 'Daniel 1 y 6', 1],
  ['Ester', 'Me crio mi primo Mardoqueo.', 'Llegué a ser reina en Persia.', 'Arriesgué mi vida para salvar a mi pueblo, los judíos.', 'Rut', 'Débora', 'María', 'Ester 2 y 4', 2],
  ['José', 'Mi padre Jacob me regaló una túnica de colores.', 'Mis hermanos me vendieron como esclavo.', 'Llegué a gobernar en Egipto.', 'Benjamín', 'Moisés', 'Daniel', 'Génesis 37 y 41', 1],
  ['Zaqueo', 'Era jefe de los cobradores de impuestos.', 'Era pequeño de estatura.', 'Me subí a un árbol para ver pasar a Jesús.', 'Mateo', 'Nicodemo', 'Bartimeo', 'Lucas 19', 1],
  ['Pablo', 'Antes perseguía a los cristianos.', 'Quedé ciego en el camino a Damasco.', 'Escribí muchas cartas del Nuevo Testamento.', 'Pedro', 'Esteban', 'Bernabé', 'Hechos 9', 1],
  ['Sansón', 'Fui nazareo desde que nací.', 'Maté a un león con mis propias manos.', 'Perdí mi fuerza cuando me cortaron el cabello.', 'Gedeón', 'Goliat', 'David', 'Jueces 14 y 16', 1],
  ['Rut', 'Era moabita.', 'Le dije a mi suegra: "tu Dios será mi Dios".', 'Recogí espigas en el campo de Booz.', 'Ester', 'Noemí', 'Sara', 'Rut 1 y 2', 2],
  ['Abraham', 'Salí de Ur de los caldeos.', 'Dios cambió mi nombre.', 'Fui padre de Isaac a los cien años.', 'Isaac', 'Jacob', 'Noé', 'Génesis 12, 17 y 21', 1],
  ['Elías', 'Me alimentaron cuervos junto a un arroyo.', 'Desafié a los profetas de Baal en el monte Carmelo.', 'Subí al cielo en un torbellino.', 'Eliseo', 'Isaías', 'Moisés', '1 Reyes 17 y 18, 2 Reyes 2', 2],
  ['María', 'Era una joven de Nazaret, desposada con José.', 'El ángel Gabriel me visitó.', 'Fui la madre de Jesús.', 'Elisabet', 'Marta', 'Ana', 'Lucas 1 y 2', 1],
  ['Juan el Bautista', 'Mi padre fue el sacerdote Zacarías.', 'Me vestía de pelo de camello y comía langostas y miel silvestre.', 'Bauticé a Jesús en el río Jordán.', 'Juan el apóstol', 'Elías', 'Pedro', 'Lucas 1 y Mateo 3', 1],
  ['Adán', 'Fui formado del polvo de la tierra.', 'Puse nombre a todos los animales.', 'Fui el primer hombre.', 'Noé', 'Set', 'Caín', 'Génesis 2', 1],
  ['Salomón', 'Mi padre fue el rey David.', 'Pedí a Dios sabiduría en lugar de riquezas.', 'Edifiqué el templo en Jerusalén.', 'David', 'Roboam', 'Saúl', '1 Reyes 3 y 6', 2],
  ['Gedeón', 'Estaba sacudiendo el trigo cuando el ángel de Jehová me habló.', 'Puse un vellón de lana para pedir una señal.', 'Vencí a los madianitas con 300 hombres.', 'Sansón', 'Josué', 'Barac', 'Jueces 6 y 7', 3],
  ['Josué', 'Fui servidor de Moisés.', 'Fui uno de los doce espías y di un buen informe.', 'Guié al pueblo cuando cayeron los muros de Jericó.', 'Caleb', 'Aarón', 'Gedeón', 'Números 14 y Josué 6', 2],
  ['Samuel', 'Mi madre Ana oró mucho por mí.', 'Dios me llamó de noche cuando era niño.', 'Ungí a Saúl y a David como reyes.', 'Elí', 'Natán', 'Eliseo', '1 Samuel 1, 3 y 16', 2],
  ['Nicodemo', 'Era fariseo y principal entre los judíos.', 'Fui a ver a Jesús de noche.', 'Jesús me dijo que era necesario nacer de nuevo.', 'Zaqueo', 'José de Arimatea', 'Gamaliel', 'Juan 3', 3],
  ['Lázaro', 'Mis hermanas eran Marta y María.', 'Vivía en Betania.', 'Jesús me resucitó después de cuatro días.', 'Bartimeo', 'Nicodemo', 'Jairo', 'Juan 11', 2],
  ['Tomás', 'Me decían el Dídimo.', 'No estaba con los discípulos cuando Jesús se les apareció.', 'Dije: "¡Señor mío, y Dios mío!"', 'Felipe', 'Pedro', 'Andrés', 'Juan 20', 2],
  ['Esteban', 'Fui escogido para servir a las mesas.', 'Estaba lleno de fe y del Espíritu Santo.', 'Me apedrearon mientras veía los cielos abiertos.', 'Felipe', 'Pablo', 'Bernabé', 'Hechos 6 y 7', 3],
  ['Eva', 'Fui formada de una costilla.', 'La serpiente me engañó.', 'Soy la madre de todos los vivientes.', 'Sara', 'Rebeca', 'Raquel', 'Génesis 2 y 3', 1],
  ['Jacob', 'Nací agarrado del talón de mi hermano.', 'Soñé con una escalera que llegaba al cielo.', 'Dios cambió mi nombre a Israel.', 'Esaú', 'Isaac', 'José', 'Génesis 25, 28 y 32', 2],
  ['Débora', 'Fui profetisa y juez de Israel.', 'Juzgaba bajo una palmera.', 'Fui a la batalla con Barac contra Sísara.', 'Ester', 'Rut', 'Hulda', 'Jueces 4', 3],
  ['Bartimeo', 'Era ciego y pedía limosna junto al camino.', 'Estaba a la salida de Jericó.', 'Gritaba: "¡Hijo de David, ten misericordia de mí!"', 'Zaqueo', 'Lázaro', 'Nicodemo', 'Marcos 10', 3],
  ['Eliseo', 'Estaba arando con doce yuntas de bueyes cuando me llamaron.', 'Pedí una doble porción del espíritu de mi maestro.', 'Recogí el manto de Elías cuando subió al cielo.', 'Elías', 'Isaías', 'Eliú', '1 Reyes 19 y 2 Reyes 2', 3],
  ['Caleb', 'A los 85 años pedí como herencia el monte de Hebrón.', 'Fui uno de los doce espías que envió Moisés.', 'Junto con Josué di un buen informe de la tierra.', 'Josué', 'Aarón', 'Gedeón', 'Números 13 y 14, Josué 14', 3],
  ['Bernabé', 'Vendí una heredad y traje el dinero a los apóstoles.', 'Mi nombre significa "hijo de consolación".', 'Acompañé a Pablo en su primer viaje misionero.', 'Silas', 'Timoteo', 'Marcos', 'Hechos 4 y 13', 3],
  ['Timoteo', 'Mi abuela Loida y mi madre Eunice me enseñaron la fe.', 'Desde niño supe las Sagradas Escrituras.', 'Pablo me llamaba su verdadero hijo en la fe y me escribió dos cartas.', 'Tito', 'Silas', 'Marcos', '1 Timoteo 1 y 2 Timoteo 1 y 3', 3],
  ['Ana', 'Mi esposo Elcana tenía otra esposa.', 'Oraba en el templo y el sacerdote Elí pensó que estaba ebria.', 'Prometí dedicar a Dios al hijo que me diera.', 'Sara', 'Elisabet', 'Noemí', '1 Samuel 1', 3],
  ['Ezequías', 'Fui rey de Judá e hice lo recto ante los ojos de Jehová.', 'Como señal, la sombra retrocedió diez grados.', 'Dios añadió quince años a mi vida.', 'Josías', 'Salomón', 'Joás', '2 Reyes 18 y 20', 3],
  ['Lidia', 'Era de la ciudad de Tiatira.', 'Vendía púrpura.', 'Escuché a Pablo junto al río en Filipos y fui bautizada con mi familia.', 'Dorcas', 'Priscila', 'Marta', 'Hechos 16', 3],
  ['Abigail', 'Mi esposo Nabal era un hombre duro y de malas obras.', 'Llevé comida a David y a sus hombres para calmar su enojo.', 'Después de la muerte de Nabal me casé con David.', 'Mical', 'Betsabé', 'Rut', '1 Samuel 25', 3],
  ['Jetro', 'Era sacerdote de Madián.', 'Mi hija Séfora se casó con Moisés.', 'Aconsejé a Moisés que pusiera jueces para ayudarle.', 'Labán', 'Aarón', 'Hur', 'Éxodo 2, 3 y 18', 3],
  ['Nehemías', 'Fui copero del rey Artajerjes.', 'Lloré al saber que los muros de Jerusalén estaban derribados.', 'Terminamos de reconstruir el muro en cincuenta y dos días.', 'Esdras', 'Zorobabel', 'Mardoqueo', 'Nehemías 1, 2 y 6', 3],
  ['Jeremías', 'Compré un campo en Anatot mientras Jerusalén estaba sitiada.', 'Cuando Dios me llamó, le dije que no sabía hablar porque era niño.', 'Me echaron en una cisterna llena de lodo.', 'Ezequiel', 'Isaías', 'Amós', 'Jeremías 1, 32 y 38', 3],
  ['Felipe', 'Fui uno de los siete escogidos para servir a las mesas.', 'Prediqué a Cristo en Samaria.', 'Le expliqué Isaías a un eunuco etíope y lo bauticé.', 'Esteban', 'Pedro', 'Silas', 'Hechos 6 y 8', 3],
  ['Rahab', 'Mi casa estaba sobre el muro de la ciudad.', 'Escondí a dos espías entre manojos de lino.', 'Até un cordón de grana a mi ventana.', 'Débora', 'Jael', 'Dalila', 'Josué 2 y 6', 3],
  ['Josías', 'Comencé a reinar a los ocho años.', 'En mi reinado hallaron el libro de la ley en el templo.', 'Celebré una pascua como no se había hecho desde los tiempos de los jueces.', 'Ezequías', 'Joás', 'Uzías', '2 Reyes 22 y 23', 3],
  ['Priscila', 'Llegué de Italia con mi esposo cuando Claudio mandó salir de Roma a los judíos.', 'Mi esposo Aquila y yo hacíamos tiendas, igual que Pablo.', 'Con mi esposo le explicamos más exactamente el camino de Dios a Apolos.', 'Lidia', 'Dorcas', 'Febe', 'Hechos 18', 3],
  ['Elisabet', 'Era descendiente de Aarón.', 'Mi esposo quedó mudo por no creer al ángel.', 'La criatura saltó en mi vientre al oír el saludo de María.', 'Ana', 'Sara', 'María Magdalena', 'Lucas 1', 3],
  ['Isaac', 'Mi padre tenía cien años cuando nací.', 'Mi padre me llevó a un monte para ofrecerme, pero Dios proveyó un carnero.', 'Ya viejo y ciego, bendije a Jacob creyendo que era Esaú.', 'Ismael', 'Jacob', 'José', 'Génesis 21, 22 y 27', 3],
  ['Mardoqueo', 'Descubrí un plan para matar al rey Asuero.', 'Amán preparó una horca para colgarme, pero el rey me honró.', 'Crié como hija a mi prima Ester.', 'Nehemías', 'Daniel', 'Esdras', 'Ester 2, 6 y 7', 3],
  ['Apolos', 'Era judío, natural de Alejandría.', 'Era elocuente y poderoso en las Escrituras.', 'Pablo escribió que él plantó y yo regué, pero Dios dio el crecimiento.', 'Silas', 'Tito', 'Bernabé', 'Hechos 18 y 1 Corintios 3', 3],
];

// Mezclar listas (r = función de números al azar)

export function quien(caja, dif, fin, extra = {}) {
    // Cada pista tiene su tiempo; si se acaba, sale la siguiente pista. En Extremo solo hay 2 pistas.
    const GQ = grupoDe([...QUIEN, ...quienExtra(extra.quien)], (q) => q[8], dif.id, 5, 'quien', (q) => q[0]), rondas = GQ.items, leer = [], maxP = dif.id === 'experto' ? 2 : 3;
    let k = 0, total = 0, n = 1, parar = null, fallosP = 0; const descartadas = new Set();
    // Intermedio (Obed): en cada personaje la primera pista extra es gratis y con cada una después ese personaje vale la mitad.
    // Al fallar la primera vez se abre gratis la siguiente; al fallar otra vez, se pregunta si quiere otra pista (vale la mitad).
    const medio = dif.id === 'medio'; let gratisUsada = false, pagadas = 0, pagoEste = false; const naranjas = new Set(), comIdx = new Set(); // comIdx: pistas abiertas con comodín (no restan)
    // Difícil 5 opciones y Extremo 6 (Obed): las falsas extra se parecen a la buena (misma letra final o inicial,
    // largo parecido) para que no se pueda adivinar por la letra. Se eligen una vez por personaje.
    const nombres = [...new Set([...QUIEN, ...quienExtra(extra.quien)].flatMap((q) => [q[0], q[4], q[5], q[6]]).filter(Boolean))];
    const opsCache = new Map(), extraN = { dificil: 1, experto: 2 }[dif.id] || 0;
    // Pistas de letras (Obed): la 1ª pista siempre es de la historia. Las pistas extra dicen con qué letra empieza
    // o termina el nombre: Difícil: la 2ª es de la historia y la 3ª siempre de letras; Extremo: la 2ª, el 70% de las veces. Las falsas extra encajan con la 2ª.
    const sinAc = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const opsDe = (k, ok, malas) => {
      if (!opsCache.has(k)) {
        const ya = new Set([ok, ...malas].map((x) => x.toLowerCase())), fin = (x) => sinAc(x).slice(-1), ini = (x) => sinAc(x)[0];
        const libres = nombres.filter((x) => !ya.has(x.toLowerCase()));
        const usaLetra = Math.random() < ({ dificil: 1, experto: 0.7 }[dif.id] || 0);
        let extra = [], letras = [];
        if (usaLetra) {
          let props = mezclar([
            [(x) => ini(x) === ini(ok), `Mi nombre empieza con la letra "${sinAc(ok)[0].toUpperCase()}".`],
            [(x) => fin(x) === fin(ok), `Mi nombre termina con la letra "${fin(ok)}".`]], Math.random);
          if (libres.filter(props[0][0]).length < extraN) props = props.reverse();
          extra = mezclar(libres.filter(props[0][0]), Math.random).slice(0, extraN); letras = props.map(([, t]) => t);
        }
        if (extra.length < extraN) {
          const puntaje = (x) => (fin(x) === fin(ok) ? 2 : 0) + (ini(x) === ini(ok) ? 2 : 0) + (Math.abs(x.length - ok.length) <= 2 ? 1 : 0) + Math.random();
          extra = extra.concat(libres.filter((x) => !extra.includes(x)).map((x) => [x, puntaje(x)]).sort((a, b) => b[1] - a[1]).slice(0, extraN - extra.length).map(([x]) => x));
        }
        opsCache.set(k, { ops: mezclar([ok, ...malas.filter(Boolean), ...extra], rng(k * 7 + rondas.length)), letras });
      }
      return opsCache.get(k);
    };
    // Difícil y Extremo: toda pista extra resta, así que sale en naranja (Obed)
    const cobra = dif.id === 'dificil' || dif.id === 'experto';
    // Fácil e Intermedio: si fallan, se abre sola la siguiente pista (Obed)
    const otraOportunidad = dif.id === 'facil' || dif.id === 'medio';
    const sig = () => { k++; n = 1; fallosP = 0; pagoEste = false; gratisUsada = false; naranjas.clear(); comIdx.clear(); descartadas.clear(); if (k < rondas.length) return pintar(); const p = total >= 13 ? 3 : total >= 8 ? 2 : total >= 3 ? 1 : 0; fin(p, `Acertaste ${rondas.length - leer.length} de ${rondas.length} personajes${pagadas ? ` · ${pagadas} ${pagadas > 1 ? 'pistas pagadas' : 'pista pagada'}` : ''}`, leer, total / (3 * rondas.length)); };
    const pintar = () => {
      parar?.();
      const [ok, p1, p2, p3, m1, m2, m3, cap] = rondas[k], cita = dondeLeer(dif.id, QUIEN_EXACTA[ok], cap), { ops, letras } = opsDe(k, ok, [m1, m2, m3]), pistas = !letras.length ? [p1, p2, p3] : dif.id === 'dificil' ? [p1, p2, letras[0]] : [p1, letras[0]];
      caja.innerHTML = `<p class="jprog">Personaje ${k + 1} de ${rondas.length}</p>
        <ol class="jpistas">${pistas.slice(0, n).map((p, i) => `<li${comIdx.has(i) ? ' class="comodin"' : naranjas.has(i) || (cobra && i > 0) ? ' class="paga"' : ''}>${comIdx.has(i) ? '🌟 ' : ''}${esc(p)}</li>`).join('')}</ol>
        ${n < maxP ? `<button class="btn sec${(medio && gratisUsada) || cobra ? ' paga' : ''}" id="jmas">Ver otra pista${medio ? ` (${gratisUsada ? 'vale la mitad' : 'gratis'})` : ''}</button>${((medio && gratisUsada) || dif.id === 'dificil') && puedeComodin(dif) ? botonComodin('jmasc', 'Usa una estrella para guiarte') : ''}` : ''}
        <div class="jops">${ops.map((o) => `<button class="jop${descartadas.has(o) ? ' mal' : ''}" data-o="${esc(o)}"${descartadas.has(o) ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
      const masC = caja.querySelector('#jmasc'); if (masC) masC.onclick = () => { if (usarComodin()) { comIdx.add(n); n++; pintar(); } };
      const mas = caja.querySelector('#jmas'); if (mas) mas.onclick = () => { if (medio) { if (gratisUsada) { pagadas++; pagoEste = true; naranjas.add(n); } else gratisUsada = true; } n++; pintar(); };
      const fallo = (txt, elegida) => {
        caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); caja.querySelector('#jmas')?.setAttribute('disabled', ''); caja.querySelector('#jmasc')?.remove();
        leer.push({ q: pistas.slice(0, maxP).join(' · '), cita });
        caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descúbrelo en <b class="cita">${esc(cita)}</b></p><button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
        caja.querySelector('#jsig').onclick = sig;
        ponerReporte(caja, { juego: '¿Quién soy?', pregunta: pistas.join(' / '), elegida, correcta: ok, cita });
      };
      parar = () => {};
      primeroLeer(caja, 3, () => { parar = reloj(caja, dif.seg, () => {
        if (n >= maxP) return fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)');
        // Intermedio: si se acaba el tiempo, la siguiente pista usa la gratis; si ya la usó, sale en naranja (vale la mitad)
        if (medio) { if (gratisUsada) { pagadas++; pagoEste = true; naranjas.add(n); } else gratisUsada = true; }
        n++; pintar();
      }); }, { etiqueta: '📖 Lee la pista' });
      caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
        parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); mas && (mas.disabled = true); masC && (masC.disabled = true);
        // Fácil: si lo adivina con cualquier pista cuenta completo; solo es mala si falla con las 3 (Obed)
        if (b.dataset.o === ok) { b.classList.add('bien'); const facil = dif.id === 'facil'; total += facil ? 3 : medio ? (pagoEste ? 1.5 : 3) : [3, 2, 1][n - 1 - comIdx.size]; if (facil || !descartadas.size) GQ.pasar(ok); return setTimeout(sig, 900); }
        b.classList.add('mal');
        if (otraOportunidad && n < maxP) {
          descartadas.add(b.dataset.o); fallosP++;
          // Intermedio: una pista extra gratis por personaje (con el botón o al fallar); después, ¿otra pista? (vale la mitad)
          if (!medio || !gratisUsada) { if (medio) gratisUsada = true; return setTimeout(() => { n++; pintar(); }, 900); }
          // Intermedio, segundo error: ¿otra pista (vale la mitad)? Si no, pasa al siguiente
          caja.querySelector('#jmas')?.remove(); caja.querySelector('#jmasc')?.remove(); caja.querySelector('.jreloj')?.remove();
          caja.insertAdjacentHTML('beforeend', `<p class="jleer">¿Quieres usar una pista más? La verás 3 segundos, pero si aciertas, este personaje <b>vale la mitad</b>.</p><div class="jops"><button class="btn paga" id="jsi">Sí, ver pista</button>${puedeComodin(dif) ? botonComodin('jsic', 'Usa una estrella para guiarte') : ''}<button class="btn sec" id="jno">No, siguiente</button></div>`);
          caja.querySelector('#jsi').onclick = () => { pagadas++; pagoEste = true; naranjas.add(n); n++; pintar(); };
          const siC = caja.querySelector('#jsic'); if (siC) siC.onclick = () => { if (usarComodin()) { comIdx.add(n); n++; pintar(); } };
          caja.querySelector('#jno').onclick = () => { caja.querySelector('#jsi').parentElement.remove(); caja.querySelector('.jleer:last-of-type')?.remove(); fallo('No es ese personaje.', b.dataset.o); };
          return;
        }
        fallo('No es ese personaje.', b.dataset.o);
      });
    };
    pintar();
}