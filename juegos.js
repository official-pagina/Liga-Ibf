import { CAPS } from './capitulos.js';
// ---------- Juegos del día ----------
// Cada juego se juega una vez al día. El día cambia a las 12:00 a.m. (hora del centro de México, UTC-6).
export const hoy = () => Math.floor((Date.now() - 6 * 36e5) / 864e5);

export const JUEGOS = [
  { id: 'trivia', n: 'Trivia bíblica', d: '5 preguntas sobre la Biblia', max: 3, pts: '1 a 3',
    // Extremo (Obed): 0-1 buenas = 0, 2 = 4, 3 = 6, 4 = 8, 5 = 10
    exp: (r) => { const b = Math.round(r * 10) / 2; return b >= 2 ? Math.round(b * 2) : 0; }, topExp: 10 },
  { id: 'versiculo', n: 'Completa el versículo', d: 'Completa las palabras que faltan en 5 versículos', max: 4, pts: '1 a 4',
    // Extremo (Obed): se cuenta por palabras (20 en total). 20 = 10, 19 = 9, 16-18 = 8, 14-15 = 7, y baja 1 punto cada 2 palabras hasta 0
    exp: (r) => { const b = Math.round(r * 20); return b >= 20 ? 10 : b === 19 ? 9 : b >= 16 ? 8 : Math.floor(b / 2); }, topExp: 10 },
  { id: 'libros', n: 'Ordena los libros', d: '3 grupos: toca los libros en el orden de la Biblia', max: 5, pts: '1 a 5' },
  { id: 'memorama', n: 'Memorama bíblico', d: '3 bloques: encuentra las parejas', max: 4, pts: '2 a 4' },
  { id: 'quien', n: '¿Quién soy?', d: 'Adivina 5 personajes con pistas', max: 3, pts: '1 a 3' },
];

const LIBROS = ['Génesis', 'Éxodo', 'Levítico', 'Números', 'Deuteronomio', 'Josué', 'Jueces', 'Rut', '1 Samuel', '2 Samuel', '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas', 'Esdras', 'Nehemías', 'Ester', 'Job', 'Salmos', 'Proverbios', 'Eclesiastés', 'Cantares', 'Isaías', 'Jeremías', 'Lamentaciones', 'Ezequiel', 'Daniel', 'Oseas', 'Joel', 'Amós', 'Abdías', 'Jonás', 'Miqueas', 'Nahúm', 'Habacuc', 'Sofonías', 'Hageo', 'Zacarías', 'Malaquías',
  'Mateo', 'Marcos', 'Lucas', 'Juan', 'Hechos', 'Romanos', '1 Corintios', '2 Corintios', 'Gálatas', 'Efesios', 'Filipenses', 'Colosenses', '1 Tesalonicenses', '2 Tesalonicenses', '1 Timoteo', '2 Timoteo', 'Tito', 'Filemón', 'Hebreos', 'Santiago', '1 Pedro', '2 Pedro', '1 Juan', '2 Juan', '3 Juan', 'Judas', 'Apocalipsis'];

// [pregunta, correcta, incorrecta, incorrecta, incorrecta, dónde leerlo, nivel 1 fácil · 2 intermedio · 3 difícil]
const TRIVIA = [
  ['¿Cuántos libros tiene la Biblia?', '66', '72', '60', '39', 'el índice de tu Biblia', 1],
  ['¿Cuál es el primer libro del Nuevo Testamento?', 'Mateo', 'Hechos', 'Juan', 'Génesis', 'el índice de tu Biblia', 1],
  ['¿Cuál es el último libro de la Biblia?', 'Apocalipsis', 'Judas', 'Malaquías', 'Hechos', 'el índice de tu Biblia', 1],
  ['¿Quién construyó el arca?', 'Noé', 'Abraham', 'Moisés', 'Jonás', 'Génesis 6', 1, 'Génesis 6:13-14'],
  ['¿Quién venció al gigante Goliat?', 'David', 'Saúl', 'Sansón', 'Josué', '1 Samuel 17', 1, '1 Samuel 17:50'],
  ['¿En qué pueblo nació Jesús?', 'Belén', 'Nazaret', 'Jerusalén', 'Capernaum', 'Mateo 2', 1, 'Mateo 2:1'],
  ['¿Quién fue tragado por un gran pez?', 'Jonás', 'Elías', 'Pedro', 'Daniel', 'Jonás 1', 1, 'Jonás 1:17'],
  ['¿Quién negó a Jesús tres veces?', 'Pedro', 'Judas', 'Tomás', 'Juan', 'Lucas 22', 1, 'Lucas 22:61'],
  ['¿Quién fue el primer rey de Israel?', 'Saúl', 'David', 'Salomón', 'Samuel', '1 Samuel 10', 2, '1 Samuel 11:15'],
  ['¿A quién llamó Dios desde una zarza que ardía?', 'Moisés', 'Josué', 'Aarón', 'José', 'Éxodo 3', 1, 'Éxodo 3:4'],
  ['¿Cuántos días y noches llovió en el diluvio?', '40', '7', '12', '100', 'Génesis 7', 2, 'Génesis 7:12'],
  ['¿A quién echaron al foso de los leones?', 'Daniel', 'José', 'Jeremías', 'Elías', 'Daniel 6', 1, 'Daniel 6:16'],
  ['¿Cuál fue el primer milagro de Jesús?', 'Convertir el agua en vino', 'Caminar sobre el agua', 'Sanar a un ciego', 'Multiplicar los panes', 'Juan 2', 2, 'Juan 2:9-11'],
  ['¿En qué lugar fue la boda donde Jesús hizo su primer milagro?', 'Caná de Galilea', 'Betania', 'Jericó', 'Nazaret', 'Juan 2', 2, 'Juan 2:1'],
  ['¿Por cuántas piezas de plata entregó Judas a Jesús?', '30', '10', '50', '100', 'Mateo 26', 2, 'Mateo 26:15'],
  ['¿Quién fue la madre del profeta Samuel?', 'Ana', 'Sara', 'Rebeca', 'Raquel', '1 Samuel 1', 2, '1 Samuel 1:20'],
  ['¿A quién apedrearon mientras veía los cielos abiertos?', 'Esteban', 'Pablo', 'Santiago', 'Pedro', 'Hechos 7', 2, 'Hechos 7:59'],
  ['¿Quién guió al pueblo cuando cayeron los muros de Jericó?', 'Josué', 'Moisés', 'Gedeón', 'David', 'Josué 6', 3, 'Josué 6:16'],
  ['¿Cómo se llamaba el hermano de Moisés?', 'Aarón', 'Caleb', 'Josué', 'Leví', 'Éxodo 4', 2, 'Éxodo 4:14'],
  ['¿Quién fue el padre de Juan el Bautista?', 'Zacarías', 'José', 'Simeón', 'Elí', 'Lucas 1', 2, 'Lucas 1:13'],
  ['¿Quién se subió a un árbol para ver a Jesús?', 'Zaqueo', 'Nicodemo', 'Bartimeo', 'Mateo', 'Lucas 19', 1, 'Lucas 19:2-4'],
  ['¿En qué monte descendió Dios ante el pueblo para dar su ley?', 'Sinaí', 'Carmelo', 'Monte de los Olivos', 'Ararat', 'Éxodo 19', 2, 'Éxodo 19:20'],
  ['¿Qué nombre le puso Dios a Sarai, esposa de Abraham?', 'Sara', 'Rebeca', 'Lea', 'Rut', 'Génesis 17', 2, 'Génesis 17:15'],
  ['¿Qué discípulo dijo que no creería hasta ver las heridas de Jesús?', 'Tomás', 'Felipe', 'Andrés', 'Pedro', 'Juan 20', 2, 'Juan 20:24-25'],
  ['¿Qué rey pidió a Dios sabiduría para gobernar?', 'Salomón', 'Roboam', 'Ezequías', 'Josías', '1 Reyes 3', 2, '1 Reyes 3:5-9'],
  ['¿Con cuántos panes y peces alimentó Jesús a los cinco mil?', '5 panes y 2 peces', '7 panes y 3 peces', '12 panes y 1 pez', '2 panes y 5 peces', 'Juan 6', 1, 'Juan 6:9'],
  ['¿Cuántos apóstoles escogió Jesús?', '12', '7', '10', '70', 'Lucas 6', 1, 'Lucas 6:13'],
  ['¿Qué profeta subió al cielo en un torbellino, con un carro de fuego?', 'Elías', 'Eliseo', 'Isaías', 'Enoc', '2 Reyes 2', 2, '2 Reyes 2:11'],
  ['¿A quién le dijo Dios: "Vete de tu tierra y de tu parentela"?', 'Abram', 'Isaac', 'Jacob', 'Lot', 'Génesis 12', 2, 'Génesis 12:1'],
  ['¿Cómo se llamaba el hijo que Abraham tuvo con Sara?', 'Isaac', 'Ismael', 'Jacob', 'José', 'Génesis 21', 1, 'Génesis 21:3'],
  ['¿Quién vendió su primogenitura por un guiso?', 'Esaú', 'Jacob', 'Rubén', 'Caín', 'Génesis 25', 2, 'Génesis 25:34'],
  ['¿Quién soñó con una escalera que llegaba al cielo?', 'Jacob', 'José', 'Daniel', 'Abraham', 'Génesis 28', 2, 'Génesis 28:10-12'],
  ['¿Qué hizo Dios el séptimo día?', 'Reposó', 'Creó al hombre', 'Creó la luz', 'Creó los animales', 'Génesis 2', 1, 'Génesis 2:2'],
  ['¿Quién mató a su hermano Abel?', 'Caín', 'Set', 'Esaú', 'Lamec', 'Génesis 4', 1, 'Génesis 4:8'],
  ['¿En qué se convirtió la mujer de Lot cuando miró atrás?', 'En estatua de sal', 'En piedra', 'En polvo', 'En ceniza', 'Génesis 19', 2, 'Génesis 19:26'],
  ['¿Cómo se llamaba el pan que Dios daba a Israel en el desierto?', 'Maná', 'Pan de vida', 'Ázimo', 'Codorniz', 'Éxodo 16', 2, 'Éxodo 16:31'],
  ['¿Qué mujer escondió a los espías en Jericó?', 'Rahab', 'Débora', 'Rut', 'Jezabel', 'Josué 2', 3, 'Josué 2:1-4'],
  ['¿Con cuántos hombres venció Gedeón a los madianitas?', '300', '1000', '12', '40', 'Jueces 7', 3, 'Jueces 7:7'],
  ['¿Qué profetisa juzgaba a Israel debajo de una palmera?', 'Débora', 'Ana', 'Hulda', 'Ester', 'Jueces 4', 3, 'Jueces 4:4-5'],
  ['¿Quién dijo: "tu pueblo será mi pueblo, y tu Dios mi Dios"?', 'Rut', 'Noemí', 'Ester', 'Orfa', 'Rut 1', 2, 'Rut 1:16'],
  ['¿Quién ungió a David como rey?', 'Samuel', 'Natán', 'Elí', 'Saúl', '1 Samuel 16', 2, '1 Samuel 16:13'],
  ['¿Cómo se llamaba el hijo de Saúl, gran amigo de David?', 'Jonatán', 'Absalón', 'Abner', 'Salomón', '1 Samuel 18', 2, '1 Samuel 18:1'],
  ['¿Qué rey edificó el templo de Jehová en Jerusalén?', 'Salomón', 'David', 'Saúl', 'Ezequías', '1 Reyes 6', 2, '1 Reyes 6:14'],
  ['¿Qué profeta era alimentado por cuervos junto a un arroyo?', 'Elías', 'Eliseo', 'Jonás', 'Jeremías', '1 Reyes 17', 3, '1 Reyes 17:1-6'],
  ['¿En qué monte desafió Elías a los profetas de Baal?', 'Carmelo', 'Sinaí', 'Sion', 'Ararat', '1 Reyes 18', 3, '1 Reyes 18:19'],
  ['¿Qué general sirio fue sanado de lepra en el río Jordán?', 'Naamán', 'Goliat', 'Sísara', 'Abner', '2 Reyes 5', 3, '2 Reyes 5:1'],
  ['¿Cuántas veces se zambulló Naamán en el Jordán?', '7', '3', '1', '12', '2 Reyes 5', 3, '2 Reyes 5:14'],
  ['¿A quiénes echaron al horno de fuego por no adorar la estatua?', 'Sadrac, Mesac y Abed-nego', 'Pedro, Jacobo y Juan', 'Daniel y sus padres', 'Moisés, Aarón y Hur', 'Daniel 3', 2, 'Daniel 3:20'],
  ['¿Quién pidió permiso al rey para reconstruir los muros de Jerusalén?', 'Nehemías', 'Esdras', 'Daniel', 'Zorobabel', 'Nehemías 2', 3, 'Nehemías 1:1; 2:5'],
  ['¿Qué hombre perdió casi todo y aun así no pecó contra Dios?', 'Job', 'Jonás', 'Lot', 'Saúl', 'Job 1', 2, 'Job 1:22'],
  ['¿Quién bautizó a Jesús?', 'Juan el Bautista', 'Pedro', 'Juan el apóstol', 'Andrés', 'Mateo 3', 1, 'Mateo 3:13'],
  ['¿En qué río fue bautizado Jesús?', 'Jordán', 'Nilo', 'Éufrates', 'Jaboc', 'Mateo 3', 1, 'Mateo 3:13'],
  ['¿Cuántos días ayunó Jesús en el desierto?', '40', '7', '3', '12', 'Mateo 4', 2, 'Mateo 4:2'],
  ['¿Cómo empieza la oración que Jesús enseñó a sus discípulos?', 'Padre nuestro que estás en los cielos', 'Señor mío y Dios mío', 'Jehová es mi pastor', 'Bendice, alma mía', 'Mateo 6', 1, 'Mateo 6:9'],
  ['¿Qué trabajo tenía Mateo cuando Jesús lo llamó?', 'Cobrador de impuestos', 'Pescador', 'Carpintero', 'Pastor', 'Mateo 9', 2, 'Mateo 9:9'],
  ['En la parábola, ¿quién ayudó al hombre herido en el camino?', 'Un samaritano', 'Un sacerdote', 'Un levita', 'Un soldado', 'Lucas 10', 2, 'Lucas 10:33'],
  ['¿Quién lavó los pies de los discípulos?', 'Jesús', 'Pedro', 'María', 'Juan', 'Juan 13', 1, 'Juan 13:3-5'],
  ['¿Qué hermana se sentó a los pies de Jesús a escuchar su palabra?', 'María', 'Marta', 'Ana', 'Salomé', 'Lucas 10', 2, 'Lucas 10:39'],
  ['¿A quién obligaron a llevar la cruz de Jesús?', 'Simón de Cirene', 'Pedro', 'José de Arimatea', 'Barrabás', 'Lucas 23', 2, 'Lucas 23:26'],
  ['¿Qué gobernador romano entregó a Jesús para ser crucificado?', 'Poncio Pilato', 'Herodes', 'César', 'Félix', 'Mateo 27', 2, 'Mateo 27:24-26'],
  ['¿A qué preso soltaron en lugar de Jesús?', 'Barrabás', 'Pablo', 'Pedro', 'Silas', 'Mateo 27', 2, 'Mateo 27:24-26'],
  ['¿Quién estaba en la cárcel de Filipos con Pablo cuando cantaban a Dios?', 'Silas', 'Bernabé', 'Pedro', 'Timoteo', 'Hechos 16', 3, 'Hechos 16:25'],
  ['¿Cómo se llamaba el apóstol Pablo antes?', 'Saulo', 'Simón', 'Bernabé', 'Silas', 'Hechos 9', 2, 'Hechos 13:9'],
  ['¿Cuál es el primer fruto del Espíritu que menciona Gálatas?', 'Amor', 'Gozo', 'Paz', 'Fe', 'Gálatas 5', 3, 'Gálatas 5:22'],
  ['En la armadura de Dios, ¿qué es la espada del Espíritu?', 'La palabra de Dios', 'La fe', 'La oración', 'La verdad', 'Efesios 6', 3, 'Efesios 6:17'],
  ['¿Quién caminó con Dios y desapareció porque Dios se lo llevó?', 'Enoc', 'Elías', 'Matusalén', 'Noé', 'Génesis 5', 3, 'Génesis 5:24'],
  ['¿Cuántos años vivió Matusalén?', '969', '930', '777', '950', 'Génesis 5', 3, 'Génesis 5:27'],
  ['¿Quién era el sacerdote en Silo cuando Samuel era niño?', 'Elí', 'Finees', 'Ofni', 'Aarón', '1 Samuel 1 y 3', 3, '1 Samuel 3:1'],
  ['¿Cómo se llamaba el padre de David?', 'Isaí', 'Booz', 'Obed', 'Jonatán', '1 Samuel 16', 3, '1 Samuel 16:19'],
  ['¿Quién fue el abuelo de David?', 'Obed', 'Booz', 'Isaí', 'Salmón', 'Rut 4', 3, 'Rut 4:17'],
  ['¿Cuántos años reinó David en total?', '40', '33', '7', '50', '2 Samuel 5', 3, '2 Samuel 5:4'],
  ['¿Qué rey vio una mano escribir en la pared?', 'Belsasar', 'Nabucodonosor', 'Darío', 'Ciro', 'Daniel 5', 3, 'Daniel 5:1-5'],
  ['¿Qué rey de Persia mandó reedificar el templo en Jerusalén?', 'Ciro', 'Darío', 'Asuero', 'Artajerjes', 'Esdras 1', 3, 'Esdras 1:2'],
  ['¿Quién quiso destruir a todos los judíos en tiempos de Ester?', 'Amán', 'Mardoqueo', 'Asuero', 'Hegai', 'Ester 3', 3, 'Ester 3:6'],
  ['¿Cómo se llamaba la esposa de Isaac?', 'Rebeca', 'Raquel', 'Lea', 'Sara', 'Génesis 24', 3, 'Génesis 24:67'],
  ['¿Cuántos hijos varones tuvo Jacob?', '12', '10', '7', '13', 'Génesis 35', 3, 'Génesis 35:22'],
  ['¿Qué oficio tenía Pablo para ganarse la vida?', 'Hacía tiendas', 'Pescador', 'Carpintero', 'Médico', 'Hechos 18', 3, 'Hechos 18:3'],
  ['¿Qué profesión tenía Lucas?', 'Médico', 'Cobrador de impuestos', 'Pescador', 'Escriba', 'Colosenses 4', 3, 'Colosenses 4:14'],
  ['¿En qué isla estaba Juan cuando recibió el Apocalipsis?', 'Patmos', 'Malta', 'Chipre', 'Creta', 'Apocalipsis 1', 3, 'Apocalipsis 1:9'],
  ['¿En qué isla llegó Pablo después del naufragio?', 'Malta', 'Patmos', 'Chipre', 'Creta', 'Hechos 28', 3, 'Hechos 28:1'],
  ['¿Quién resucitó a Dorcas (Tabita)?', 'Pedro', 'Pablo', 'Juan', 'Felipe', 'Hechos 9', 3, 'Hechos 9:40'],
  ['¿Qué joven se durmió y cayó de una ventana mientras Pablo predicaba?', 'Eutico', 'Timoteo', 'Tíquico', 'Onésimo', 'Hechos 20', 3, 'Hechos 20:9'],
  ['¿Quién fue escogido para ocupar el lugar de Judas?', 'Matías', 'José Barsabás', 'Bernabé', 'Silas', 'Hechos 1', 3, 'Hechos 1:26'],
  ['¿A quién le explicó Felipe el libro de Isaías en el camino a Gaza?', 'A un eunuco etíope', 'A un centurión romano', 'A un carcelero', 'A un fariseo', 'Hechos 8', 3, 'Hechos 8:27-28'],
  ['¿Cómo se llamaba el centurión de Cesarea que mandó llamar a Pedro?', 'Cornelio', 'Julio', 'Claudio Lisias', 'Félix', 'Hechos 10', 3, 'Hechos 10:1'],
  ['¿Cuál es el capítulo más largo de la Biblia?', 'Salmos 119', 'Salmos 23', 'Isaías 53', 'Génesis 1', 'Salmos 119', 3],
  ['¿Cuál es el libro más corto del Antiguo Testamento?', 'Abdías', 'Rut', 'Hageo', 'Joel', 'Abdías 1', 3],
  ['¿De qué tribu era el apóstol Pablo?', 'Benjamín', 'Judá', 'Leví', 'Efraín', 'Filipenses 3', 3, 'Filipenses 3:5'],
  ['¿Qué profeta vio un valle lleno de huesos secos?', 'Ezequiel', 'Isaías', 'Jeremías', 'Daniel', 'Ezequiel 37', 3, 'Ezequiel 37:1'],
  ['¿Qué profeta se casó con Gomer?', 'Oseas', 'Amós', 'Joel', 'Miqueas', 'Oseas 1', 3, 'Oseas 1:2-3'],
  ['¿Qué profeta anunció que el Mesías nacería en Belén?', 'Miqueas', 'Isaías', 'Malaquías', 'Zacarías', 'Miqueas 5', 3, 'Miqueas 5:2'],
  ['¿Cuántos años añadió Dios a la vida del rey Ezequías?', '15', '10', '20', '7', '2 Reyes 20', 3, '2 Reyes 20:6'],
  ['¿Cuál fue la primera plaga de Egipto?', 'El agua se convirtió en sangre', 'Las ranas', 'Los piojos', 'El granizo', 'Éxodo 7', 3, 'Éxodo 7:20'],
  ['¿Quién sostuvo los brazos de Moisés junto con Aarón?', 'Hur', 'Josué', 'Caleb', 'Jetro', 'Éxodo 17', 3, 'Éxodo 17:12'],
  ['¿Cómo se llamaba el suegro de Moisés?', 'Jetro', 'Labán', 'Hur', 'Aarón', 'Éxodo 3', 3, 'Éxodo 3:1'],
  ['¿Cómo se llamaba la esposa de Moisés?', 'Séfora', 'María', 'Débora', 'Raquel', 'Éxodo 2', 3, 'Éxodo 2:21'],
  ['¿Cómo se llamaba el padre de Abraham?', 'Taré', 'Nacor', 'Harán', 'Sem', 'Génesis 11', 3, 'Génesis 11:26'],
  ['¿Cuántos años tenía Abraham cuando nació Isaac?', '100', '90', '75', '120', 'Génesis 21', 3, 'Génesis 21:5'],
  ['¿Cuántos salmos tiene el libro de los Salmos?', '150', '120', '100', '176', 'el índice de tu Biblia', 3],
  ['¿Qué espía dio buen informe junto con Josué?', 'Caleb', 'Aarón', 'Hur', 'Finees', 'Números 14', 3, 'Números 14:6'],
  ['¿Qué animal le habló al profeta Balaam?', 'Una asna', 'Una serpiente', 'Un cuervo', 'Un camello', 'Números 22', 3, 'Números 22:28'],
  ['¿Qué señal pidió Gedeón a Dios con un vellón de lana?', 'Que se mojara solo el vellón', 'Que se quemara el vellón', 'Que cayera fuego del cielo', 'Que lloviera tres días', 'Jueces 6', 3, 'Jueces 6:37'],
  ['¿Cuántas plagas envió Dios sobre Egipto?', '10', '7', '12', '3', 'Éxodo 7 al 12', 2],
  ['¿Cómo se llamaba la hermana de Moisés?', 'María', 'Séfora', 'Débora', 'Ana', 'Éxodo 15', 2, 'Éxodo 15:20'],
  ['¿Cuántos años anduvo Israel por el desierto?', '40', '12', '7', '70', 'Números 14', 2, 'Números 14:33'],
  ['¿Quién pidió que el sol se detuviera en Gabaón?', 'Josué', 'Elías', 'Moisés', 'Ezequías', 'Josué 10', 2, 'Josué 10:12'],
  ['¿Cuántos años tenía Josías cuando comenzó a reinar?', '8', '12', '16', '7', '2 Reyes 22', 3, '2 Reyes 22:1'],
  ['¿Qué rey de Judá fue herido de lepra por querer quemar incienso en el templo?', 'Uzías', 'Ezequías', 'Josafat', 'Acaz', '2 Crónicas 26', 3, '2 Crónicas 26:19'],
  ['¿Qué apóstol mató Herodes a espada?', 'Jacobo, hermano de Juan', 'Pedro', 'Andrés', 'Felipe', 'Hechos 12', 3, 'Hechos 12:2'],
  ['¿Qué profetisa anciana servía en el templo cuando presentaron al niño Jesús?', 'Ana', 'Elisabet', 'Débora', 'Hulda', 'Lucas 2', 3, 'Lucas 2:36-37'],
  ['¿Qué hombre justo tomó al niño Jesús en sus brazos en el templo?', 'Simeón', 'Zacarías', 'Elí', 'Nicodemo', 'Lucas 2', 3, 'Lucas 2:25-28'],
  ['¿Qué mujer clavó una estaca en la sien de Sísara?', 'Jael', 'Débora', 'Rahab', 'Dalila', 'Jueces 4', 3, 'Jueces 4:21'],
  ['¿Quién fue el padre de Matusalén?', 'Enoc', 'Lamec', 'Set', 'Noé', 'Génesis 5', 3, 'Génesis 5:21'],
  ['¿Cómo se llamaban los dos hijos del sacerdote Elí?', 'Ofni y Finees', 'Nadab y Abiú', 'Joel y Abías', 'Mahlón y Quelión', '1 Samuel 1 y 2', 3, '1 Samuel 1:3'],
  ['¿Cómo se llamaban los dos hijos de Noemí?', 'Mahlón y Quelión', 'Ofni y Finees', 'Nadab y Abiú', 'Efraín y Manasés', 'Rut 1', 3, 'Rut 1:2'],
  ['¿Cómo se llamaban los dos hijos de José en Egipto?', 'Manasés y Efraín', 'Rubén y Simeón', 'Nadab y Abiú', 'Isacar y Zabulón', 'Génesis 41', 3, 'Génesis 41:51-52'],
  ['¿Qué hijos de Aarón ofrecieron fuego extraño delante de Jehová?', 'Nadab y Abiú', 'Eleazar e Itamar', 'Ofni y Finees', 'Coré y Datán', 'Levítico 10', 3, 'Levítico 10:1'],
  ['¿Cuántos capítulos tiene el libro de Isaías?', '66', '50', '40', '52', 'el índice de tu Biblia', 3],
  ['¿En qué ciudad llamaron "cristianos" a los discípulos por primera vez?', 'Antioquía', 'Jerusalén', 'Roma', 'Éfeso', 'Hechos 11', 3, 'Hechos 11:26'],
  ['¿Qué pareja mintió sobre el precio de su heredad y cayó muerta?', 'Ananías y Safira', 'Aquila y Priscila', 'Zacarías y Elisabet', 'Elcana y Ana', 'Hechos 5', 3, 'Hechos 5:1'],
  ['¿Qué mago quiso comprar con dinero el don del Espíritu Santo?', 'Simón', 'Elimas', 'Demetrio', 'Alejandro', 'Hechos 8', 3, 'Hechos 8:18'],
  ['¿Qué platero de Éfeso alborotó la ciudad contra Pablo?', 'Demetrio', 'Alejandro', 'Simón', 'Erasto', 'Hechos 19', 3, 'Hechos 19:24'],
  ['¿Qué esclavo es el tema de la carta a Filemón?', 'Onésimo', 'Tíquico', 'Epafras', 'Tito', 'Filemón 1', 3, 'Filemón 1:10'],
  ['¿A cuántas iglesias de Asia se escriben cartas en Apocalipsis?', '7', '12', '5', '3', 'Apocalipsis 1 al 3', 3, 'Apocalipsis 1:11'],
  ['¿Cuántos años duraría el cautiverio en Babilonia según Jeremías?', '70', '40', '400', '7', 'Jeremías 25 y 29', 3, 'Jeremías 29:10'],
  ['¿Qué rey de Babilonia llevó cautivo a Daniel?', 'Nabucodonosor', 'Belsasar', 'Ciro', 'Darío', 'Daniel 1', 3, 'Daniel 1:1'],
  ['¿Qué nombre babilonio le pusieron a Daniel?', 'Beltsasar', 'Sadrac', 'Abed-nego', 'Belsasar', 'Daniel 1', 3, 'Daniel 1:7'],
  ['¿Qué profeta fue echado en una cisterna llena de lodo?', 'Jeremías', 'Ezequiel', 'Isaías', 'Amós', 'Jeremías 38', 3, 'Jeremías 38:6'],
  ['¿Qué profeta era boyero y recogía higos silvestres?', 'Amós', 'Oseas', 'Miqueas', 'Joel', 'Amós 7', 3, 'Amós 7:14'],
  ['¿Cuánto medía de alto Goliat?', 'Seis codos y un palmo', 'Cuatro codos', 'Diez codos', 'Ocho codos y un palmo', '1 Samuel 17', 3, '1 Samuel 17:4'],
  ['¿Qué hijo de David quedó colgado de una encina por la cabeza?', 'Absalón', 'Amnón', 'Adonías', 'Salomón', '2 Samuel 18', 3, '2 Samuel 18:9'],
  ['¿Qué profeta confrontó a David por su pecado con Betsabé?', 'Natán', 'Gad', 'Samuel', 'Elías', '2 Samuel 12', 3, '2 Samuel 12:7'],
  ['¿Cuántos años tenía Jesús cuando lo hallaron en el templo con los doctores?', '12', '13', '10', '30', 'Lucas 2', 3, 'Lucas 2:42'],
  ['¿Qué rey puso becerros de oro en Bet-el y en Dan?', 'Jeroboam', 'Roboam', 'Acab', 'Omri', '1 Reyes 12', 3, '1 Reyes 12:26-29'],
  ['¿Qué reina amenazó de muerte a Elías?', 'Jezabel', 'Atalía', 'Vasti', 'Mical', '1 Reyes 19', 3, '1 Reyes 19:2'],
  ['¿Cuántos en Israel no se habían arrodillado ante Baal, según Dios le dijo a Elías?', '7000', '700', '70', '300', '1 Reyes 19', 3, '1 Reyes 19:18'],
  ['¿A qué apóstol llamaban "el Zelote"?', 'Simón', 'Judas Tadeo', 'Bartolomé', 'Mateo', 'Lucas 6', 3, 'Lucas 6:15'],
];

// [cita, texto, palabra que falta, incorrecta, incorrecta, incorrecta, nivel]
const VERSOS = [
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

const PAREJAS = [['Noé', 'El arca', 'Génesis 6:14'], ['David', 'Goliat', '1 Samuel 17:49-50'], ['Moisés', 'El mar Rojo', 'Éxodo 14:21-22'], ['Daniel', 'Los leones', 'Daniel 6:22'], ['Jonás', 'El gran pez', 'Jonás 1:17'], ['Pedro', 'Pescador', 'Mateo 4:18'], ['José', 'Túnica de colores', 'Génesis 37:3'], ['Sansón', 'Su gran fuerza', 'Jueces 16:17'], ['Zaqueo', 'El sicómoro', 'Lucas 19:4'], ['Ester', 'La reina', 'Ester 2:17'], ['Elías', 'Carro de fuego', '2 Reyes 2:11'], ['Pablo', 'Camino a Damasco', 'Hechos 9:3-4'],
  ['Adán', 'El primer hombre', 'Génesis 2:7'], ['Eva', 'La primera mujer', 'Génesis 2:22'], ['Abraham', 'Ofreció a Isaac', 'Génesis 22:9-10'], ['Rut', 'Espigaba en el campo', 'Rut 2:3'], ['Samuel', 'Dios lo llamó siendo niño', '1 Samuel 3:10'], ['Lázaro', 'Resucitó al cuarto día', 'Juan 11:39-44'], ['Tomás', 'Quiso ver las heridas', 'Juan 20:25'], ['Judas', '30 piezas de plata', 'Mateo 26:15'], ['Mateo', 'Cobrador de impuestos', 'Mateo 9:9'], ['Caín', 'Mató a su hermano', 'Génesis 4:8'], ['Josué', 'Los muros de Jericó', 'Josué 6:20'], ['Nicodemo', 'Visitó a Jesús de noche', 'Juan 3:1-2'], ['Bartimeo', 'El ciego de Jericó', 'Marcos 10:46']];
// Parejas para Difícil y Extremo
const PAREJAS_DIF = [['Aarón', 'La vara que floreció', 'Números 17:8'], ['Rahab', 'El cordón de grana', 'Josué 2:18'], ['Gedeón', 'El vellón de lana', 'Jueces 6:37'], ['Nehemías', 'Los muros de Jerusalén', 'Nehemías 6:15'], ['Ezequiel', 'Los huesos secos', 'Ezequiel 37:1-4'], ['Enoc', 'Caminó con Dios', 'Génesis 5:24'], ['Naamán', 'Sanado de lepra', '2 Reyes 5:14'], ['Balaam', 'Una asna que habló', 'Números 22:28'], ['Matusalén', '969 años', 'Génesis 5:27'], ['Juan el Bautista', 'Langostas y miel', 'Mateo 3:4'], ['Jacob', 'La escalera al cielo', 'Génesis 28:12'], ['Salomón', 'Pidió sabiduría', '1 Reyes 3:9'],
  ['Ananías y Safira', 'Mintieron sobre el precio', 'Hechos 5:1-3'], ['Eutico', 'Se cayó de una ventana', 'Hechos 20:9'], ['Dorcas', 'Hacía túnicas y vestidos', 'Hechos 9:36-39'], ['Jael', 'Una estaca en la sien', 'Jueces 4:21'], ['Mardoqueo', 'Crió a Ester', 'Ester 2:7'], ['Ezequías', '15 años más de vida', '2 Reyes 20:6'], ['Josías', 'Rey a los 8 años', '2 Reyes 22:1'], ['Elí', 'Sacerdote en Silo', '1 Samuel 1:9'], ['Esteban', 'El primer mártir', 'Hechos 7:59-60'], ['Lidia', 'Vendedora de púrpura', 'Hechos 16:14'], ['Absalón', 'Atorado en una encina', '2 Samuel 18:9'], ['Jetro', 'Suegro de Moisés', 'Éxodo 3:1']];

// Texto (Reina-Valera 1960) del versículo de cada pregunta: Fácil lo ve antes, Intermedio al fallar, Difícil con «Ver cita» (Obed)
const TEXTO_TRIVIA = {
  "Josué 6:16": "Y cuando los sacerdotes tocaron las bocinas la séptima vez, Josué dijo al pueblo: Gritad, porque Jehová os ha entregado la ciudad.",
  "Josué 2:1-4": "…entraron en casa de una ramera que se llamaba Rahab, y posaron allí… Pero la mujer había tomado a los dos hombres y los había escondido.",
  "Jueces 7:7": "Entonces Jehová dijo a Gedeón: Con estos trescientos hombres que lamieron el agua os salvaré, y entregaré a los madianitas en tus manos.",
  "Jueces 4:4-5": "Gobernaba en aquel tiempo a Israel una mujer, Débora, profetisa… y acostumbraba sentarse bajo la palmera de Débora.",
  "1 Reyes 17:1-6": "Entonces Elías tisbita… Y los cuervos le traían pan y carne por la mañana, y pan y carne por la tarde; y bebía del arroyo.",
  "1 Reyes 18:19": "Envía, pues, ahora y congrégame a todo Israel en el monte Carmelo, y los cuatrocientos cincuenta profetas de Baal…",
  "2 Reyes 5:1": "Naamán, general del ejército del rey de Siria, era varón grande… Era este hombre valeroso en extremo, pero leproso.",
  "2 Reyes 5:14": "Él entonces descendió, y se zambulló siete veces en el Jordán, conforme a la palabra del varón de Dios.",
  "Nehemías 1:1; 2:5": "Palabras de Nehemías hijo de Hacalías… y dije al rey: …envíame a Judá, a la ciudad de los sepulcros de mis padres, y la reedificaré.",
  "Hechos 16:25": "Pero a medianoche, orando Pablo y Silas, cantaban himnos a Dios; y los presos los oían.",
  "Gálatas 5:22": "Mas el fruto del Espíritu es amor, gozo, paz, paciencia, benignidad, bondad, fe,",
  "Efesios 6:17": "Y tomad el yelmo de la salvación, y la espada del Espíritu, que es la palabra de Dios;",
  "Génesis 5:24": "Caminó, pues, Enoc con Dios, y desapareció, porque le llevó Dios.",
  "Génesis 5:27": "Fueron, pues, todos los días de Matusalén novecientos sesenta y nueve años; y murió.",
  "1 Samuel 3:1": "El joven Samuel ministraba a Jehová en presencia de Elí;",
  "1 Samuel 16:19": "Y Saúl envió mensajeros a Isaí, diciendo: Envíame a David tu hijo, el que está con las ovejas.",
  "Rut 4:17": "…y le llamaron Obed. Este es padre de Isaí, padre de David.",
  "2 Samuel 5:4": "Era David de treinta años cuando comenzó a reinar, y reinó cuarenta años.",
  "Daniel 5:1-5": "El rey Belsasar hizo un gran banquete… En aquella misma hora aparecieron los dedos de una mano de hombre, que escribía… sobre lo encalado de la pared del palacio real.",
  "Esdras 1:2": "Así ha dicho Ciro rey de Persia: …me ha mandado que le edifique casa en Jerusalén, que está en Judá.",
  "Ester 3:6": "…procuró Amán destruir a todos los judíos que había en el reino de Asuero, al pueblo de Mardoqueo.",
  "Génesis 24:67": "Y la trajo Isaac a la tienda de su madre Sara, y tomó a Rebeca por mujer, y la amó;",
  "Génesis 35:22": "…Ahora bien, los hijos de Israel fueron doce:",
  "Hechos 18:3": "y como era del mismo oficio, se quedó con ellos, y trabajaban juntos, pues el oficio de ellos era hacer tiendas.",
  "Colosenses 4:14": "Os saluda Lucas el médico amado, y Demas.",
  "Apocalipsis 1:9": "Yo Juan… estaba en la isla llamada Patmos, por causa de la palabra de Dios y el testimonio de Jesucristo.",
  "Hechos 28:1": "Estando ya a salvo, supimos que la isla se llamaba Malta.",
  "Hechos 9:40": "Entonces, sacados todos, Pedro se puso de rodillas y oró; y volviéndose al cuerpo, dijo: Tabita, levántate.",
  "Hechos 20:9": "Y un joven llamado Eutico, que estaba sentado en la ventana, rendido de un sueño profundo… cayó del tercer piso abajo, y fue levantado muerto.",
  "Hechos 1:26": "Y les echaron suertes, y la suerte cayó sobre Matías; y fue contado con los once apóstoles.",
  "Hechos 8:27-28": "…y sucedió que un etíope, eunuco, funcionario de Candace reina de los etíopes… volvía sentado en su carro, y leyendo al profeta Isaías.",
  "Hechos 10:1": "Había en Cesarea un hombre llamado Cornelio, centurión de la compañía llamada la Italiana,",
  "Filipenses 3:5": "circuncidado al octavo día, del linaje de Israel, de la tribu de Benjamín, hebreo de hebreos;",
  "Ezequiel 37:1": "La mano de Jehová vino sobre mí, y me llevó en el Espíritu de Jehová, y me puso en medio de un valle que estaba lleno de huesos.",
  "Oseas 1:2-3": "…dijo Jehová a Oseas… Fue, pues, y tomó a Gomer hija de Diblaim, la cual concibió y le dio a luz un hijo.",
  "Miqueas 5:2": "Pero tú, Belén Efrata, pequeña para estar entre las familias de Judá, de ti me saldrá el que será Señor en Israel;",
  "2 Reyes 20:6": "Y añadiré a tus días quince años;",
  "Éxodo 7:20": "…y todas las aguas que había en el río se convirtieron en sangre.",
  "Éxodo 17:12": "…y Aarón y Hur sostenían sus manos, el uno de un lado y el otro de otro;",
  "Éxodo 3:1": "Apacentando Moisés las ovejas de Jetro su suegro, sacerdote de Madián,",
  "Éxodo 2:21": "Y Moisés convino en morar con aquel varón; y él dio su hija Séfora por mujer a Moisés.",
  "Génesis 11:26": "Taré vivió setenta años, y engendró a Abram, a Nacor y a Harán.",
  "Génesis 21:5": "Y era Abraham de cien años cuando nació Isaac su hijo.",
  "Números 14:6": "Y Josué hijo de Nun y Caleb hijo de Jefone, que eran de los que habían reconocido la tierra, rompieron sus vestidos,",
  "Números 22:28": "Entonces Jehová abrió la boca al asna, la cual dijo a Balaam: ¿Qué te he hecho, que me has azotado estas tres veces?",
  "Jueces 6:37": "he aquí que yo pondré un vellón de lana en la era; y si el rocío estuviere en el vellón solamente, quedando seca toda la otra tierra…",
  "2 Reyes 22:1": "Cuando Josías comenzó a reinar era de ocho años, y reinó en Jerusalén treinta y un años.",
  "2 Crónicas 26:19": "Entonces Uzías, que procuraba quemar incienso, teniendo en su mano un incensario, se llenó de ira… la lepra le brotó en la frente.",
  "Hechos 12:2": "Y mató a espada a Jacobo, hermano de Juan.",
  "Lucas 2:36-37": "Estaba también allí Ana, profetisa… y no se apartaba del templo, sirviendo de noche y de día con ayunos y oraciones.",
  "Lucas 2:25-28": "Y he aquí había en Jerusalén un hombre llamado Simeón, y este hombre, justo y piadoso… él le tomó en sus brazos, y bendijo a Dios.",
  "Jueces 4:21": "Pero Jael mujer de Heber tomó una estaca de la tienda… y le metió la estaca por las sienes.",
  "Génesis 5:21": "Vivió Enoc sesenta y cinco años, y engendró a Matusalén.",
  "1 Samuel 1:3": "…donde estaban dos hijos de Elí, Ofni y Finees, sacerdotes de Jehová.",
  "Rut 1:2": "…y los nombres de sus hijos eran Mahlón y Quelión, efrateos de Belén de Judá.",
  "Génesis 41:51-52": "Y llamó José el nombre del primogénito, Manasés… Y llamó el nombre del segundo, Efraín;",
  "Levítico 10:1": "Nadab y Abiú, hijos de Aarón, tomaron cada uno su incensario… y ofrecieron delante de Jehová fuego extraño, que él nunca les mandó.",
  "Hechos 11:26": "…y a los discípulos se les llamó cristianos por primera vez en Antioquía.",
  "Hechos 5:1": "Pero cierto hombre llamado Ananías, con Safira su mujer, vendió una heredad,",
  "Hechos 8:18": "Cuando vio Simón que por la imposición de las manos de los apóstoles se daba el Espíritu Santo, les ofreció dinero,",
  "Hechos 19:24": "Porque un platero llamado Demetrio, que hacía de plata templecillos de Diana, daba no poca ganancia a los artífices;",
  "Filemón 1:10": "te ruego por mi hijo Onésimo, a quien engendré en mis prisiones,",
  "Apocalipsis 1:11": "…Escribe en un libro lo que ves, y envíalo a las siete iglesias que están en Asia:",
  "Jeremías 29:10": "Porque así dijo Jehová: Cuando en Babilonia se cumplan los setenta años, yo os visitaré…",
  "Daniel 1:1": "…vino Nabucodonosor rey de Babilonia a Jerusalén, y la sitió.",
  "Daniel 1:7": "…y puso a Daniel, Beltsasar; a Ananías, Sadrac; a Misael, Mesac; y a Azarías, Abed-nego.",
  "Jeremías 38:6": "Entonces tomaron ellos a Jeremías y lo hicieron echar en la cisterna… y en la cisterna no había agua, sino cieno, y se hundió Jeremías en el cieno.",
  "Amós 7:14": "Entonces respondió Amós, y dijo a Amasías: No soy profeta, ni soy hijo de profeta, sino que soy boyero, y recojo higos silvestres.",
  "1 Samuel 17:4": "Salió entonces del campamento de los filisteos un paladín, el cual se llamaba Goliat, de Gat, y tenía de altura seis codos y un palmo.",
  "2 Samuel 18:9": "…e iba Absalón sobre un mulo… y se le enredó la cabeza en la encina, y Absalón quedó suspendido entre el cielo y la tierra;",
  "2 Samuel 12:7": "Entonces dijo Natán a David: Tú eres aquel hombre.",
  "Lucas 2:42": "y cuando tuvo doce años, subieron a Jerusalén conforme a la costumbre de la fiesta.",
  "1 Reyes 12:26-29": "Y dijo Jeroboam en su corazón… hizo el rey dos becerros de oro… Y puso uno en Bet-el, y el otro en Dan.",
  "1 Reyes 19:2": "Entonces envió Jezabel a Elías un mensajero, diciendo: Así me hagan los dioses, y aun me añadan, si mañana a estas horas yo no he puesto tu persona como la de uno de ellos.",
  "1 Reyes 19:18": "Y yo haré que queden en Israel siete mil, cuyas rodillas no se doblaron ante Baal,",
  "Lucas 6:15": "Mateo, Tomás, Jacobo hijo de Alfeo, Simón llamado Zelote,",
  "Génesis 6:13-14": "Dijo, pues, Dios a Noé: … Hazte un arca de madera de gofer; harás aposentos en el arca, y la calafatearás con brea por dentro y por fuera.",
  "1 Samuel 17:50": "Así venció David al filisteo con honda y piedra; e hirió al filisteo y lo mató, sin tener David espada en su mano.",
  "Mateo 2:1": "Cuando Jesús nació en Belén de Judea en días del rey Herodes, vinieron del oriente a Jerusalén unos magos,",
  "Jonás 1:17": "Pero Jehová tenía preparado un gran pez que tragase a Jonás; y estuvo Jonás en el vientre del pez tres días y tres noches.",
  "Lucas 22:61": "Entonces, vuelto el Señor, miró a Pedro; y Pedro se acordó de la palabra del Señor, que le había dicho: Antes que el gallo cante, me negarás tres veces.",
  "1 Samuel 11:15": "Y fue todo el pueblo a Gilgal, e invistieron allí a Saúl por rey delante de Jehová en Gilgal.",
  "Éxodo 3:4": "Viendo Jehová que él iba a ver, lo llamó Dios de en medio de la zarza, y dijo: ¡Moisés, Moisés! Y él respondió: Heme aquí.",
  "Génesis 7:12": "Y hubo lluvia sobre la tierra cuarenta días y cuarenta noches.",
  "Daniel 6:16": "Entonces el rey mandó, y trajeron a Daniel, y le echaron en el foso de los leones. Y el rey dijo a Daniel: El Dios tuyo, a quien tú continuamente sirves, él te libre.",
  "Juan 2:9-11": "Cuando el maestresala probó el agua hecha vino… Este principio de señales hizo Jesús en Caná de Galilea, y manifestó su gloria; y sus discípulos creyeron en él.",
  "Juan 2:1": "Al tercer día se hicieron unas bodas en Caná de Galilea; y estaba allí la madre de Jesús.",
  "Mateo 26:15": "y les dijo: ¿Qué me queréis dar, y yo os lo entregaré? Y ellos le asignaron treinta piezas de plata.",
  "1 Samuel 1:20": "Aconteció que al cumplirse el tiempo, después de haber concebido Ana, dio a luz un hijo, y le puso por nombre Samuel, diciendo: Por cuanto lo pedí a Jehová.",
  "Hechos 7:59": "Y apedreaban a Esteban, mientras él invocaba y decía: Señor Jesús, recibe mi espíritu.",
  "Éxodo 4:14": "Entonces Jehová se enojó contra Moisés, y dijo: ¿No conozco yo a tu hermano Aarón, levita, y que él habla bien?",
  "Lucas 1:13": "Pero el ángel le dijo: Zacarías, no temas; porque tu oración ha sido oída, y tu mujer Elisabet te dará a luz un hijo, y llamarás su nombre Juan.",
  "Lucas 19:2-4": "Y sucedió que un varón llamado Zaqueo, que era jefe de los publicanos, y rico… subió a un árbol sicómoro para verle; porque había de pasar por allí.",
  "Éxodo 19:20": "Y descendió Jehová sobre el monte Sinaí, sobre la cumbre del monte; y llamó Jehová a Moisés a la cumbre del monte, y Moisés subió.",
  "Génesis 17:15": "Dijo también Dios a Abraham: A Sarai tu mujer no la llamarás Sarai, mas Sara será su nombre.",
  "Juan 20:24-25": "Pero Tomás, uno de los doce, llamado Dídimo, no estaba con ellos cuando Jesús vino… Él les dijo: Si no viere en sus manos la señal de los clavos, … no creeré.",
  "1 Reyes 3:5-9": "Y se le apareció Jehová a Salomón en Gabaón una noche en sueños… Da, pues, a tu siervo corazón entendido para juzgar a tu pueblo, y para discernir entre lo bueno y lo malo.",
  "Juan 6:9": "Aquí está un muchacho, que tiene cinco panes de cebada y dos pececillos; mas ¿qué es esto para tantos?",
  "Lucas 6:13": "Y cuando era de día, llamó a sus discípulos, y escogió a doce de ellos, a los cuales también llamó apóstoles:",
  "2 Reyes 2:11": "Y aconteció que yendo ellos y hablando, he aquí un carro de fuego con caballos de fuego apartó a los dos; y Elías subió al cielo en un torbellino.",
  "Génesis 12:1": "Pero Jehová había dicho a Abram: Vete de tu tierra y de tu parentela, y de la casa de tu padre, a la tierra que te mostraré.",
  "Génesis 21:3": "Y llamó Abraham el nombre de su hijo que le nació, que le dio a luz Sara, Isaac.",
  "Génesis 25:34": "Entonces Jacob dio a Esaú pan y del guisado de las lentejas; y él comió y bebió, y se levantó y se fue. Así menospreció Esaú la primogenitura.",
  "Génesis 28:10-12": "Salió, pues, Jacob de Beerseba, y fue a Harán… Y soñó: y he aquí una escalera que estaba apoyada en tierra, y su extremo tocaba en el cielo.",
  "Génesis 2:2": "Y acabó Dios en el día séptimo la obra que hizo; y reposó el día séptimo de toda la obra que hizo.",
  "Génesis 4:8": "Y dijo Caín a su hermano Abel: Salgamos al campo. Y aconteció que estando ellos en el campo, Caín se levantó contra su hermano Abel, y lo mató.",
  "Génesis 19:26": "Entonces la mujer de Lot miró atrás, a espaldas de él, y se volvió estatua de sal.",
  "Éxodo 16:31": "Y la casa de Israel lo llamó Maná; y era como semilla de culantro, blanco, y su sabor como de hojuelas con miel.",
  "Rut 1:16": "Respondió Rut: No me ruegues que te deje, y me aparte de ti; porque a dondequiera que tú fueres, iré yo, y dondequiera que vivieres, viviré. Tu pueblo será mi pueblo, y tu Dios mi Dios.",
  "1 Samuel 16:13": "Y Samuel tomó el cuerno del aceite, y lo ungió en medio de sus hermanos; y desde aquel día en adelante el Espíritu de Jehová vino sobre David.",
  "1 Samuel 18:1": "Aconteció que cuando él hubo acabado de hablar con Saúl, el alma de Jonatán quedó ligada con la de David, y lo amó Jonatán como a sí mismo.",
  "1 Reyes 6:14": "Así, pues, Salomón labró la casa y la terminó.",
  "Daniel 3:20": "Y mandó a hombres muy vigorosos que tenía en su ejército, que atasen a Sadrac, Mesac y Abed-nego, para echarlos en el horno de fuego ardiendo.",
  "Job 1:22": "En todo esto no pecó Job, ni atribuyó a Dios despropósito alguno.",
  "Mateo 3:13": "Entonces Jesús vino de Galilea a Juan al Jordán, para ser bautizado por él.",
  "Mateo 4:2": "Y después de haber ayunado cuarenta días y cuarenta noches, tuvo hambre.",
  "Mateo 6:9": "Vosotros, pues, oraréis así: Padre nuestro que estás en los cielos, santificado sea tu nombre.",
  "Mateo 9:9": "Pasando Jesús de allí, vio a un hombre llamado Mateo, que estaba sentado al banco de los tributos públicos, y le dijo: Sígueme. Y se levantó y le siguió.",
  "Lucas 10:33": "Pero un samaritano, que iba de camino, vino cerca de él, y viéndole, fue movido a misericordia;",
  "Juan 13:3-5": "sabiendo Jesús que el Padre le había dado todas las cosas en las manos… se levantó de la cena… Luego puso agua en un lebrillo, y comenzó a lavar los pies de los discípulos, y a enjugarlos con la toalla con que estaba ceñido.",
  "Lucas 10:39": "Esta tenía una hermana que se llamaba María, la cual, sentándose a los pies de Jesús, oía su palabra.",
  "Lucas 23:26": "Y llevándole, tomaron a cierto Simón de Cirene, que venía del campo, y le pusieron encima la cruz para que la llevase tras Jesús.",
  "Mateo 27:24-26": "Viendo Pilato que nada adelantaba… Entonces les soltó a Barrabás; y habiendo azotado a Jesús, le entregó para ser crucificado.",
  "Hechos 13:9": "Entonces Saulo, que también es Pablo, lleno del Espíritu Santo, fijando en él los ojos,",
  "Éxodo 15:20": "Y María la profetisa, hermana de Aarón, tomó un pandero en su mano, y todas las mujeres salieron en pos de ella con panderos y danzas.",
  "Números 14:33": "Y vuestros hijos andarán pastoreando en el desierto cuarenta años, y ellos llevarán vuestras rebeldías, hasta que vuestros cuerpos sean consumidos en el desierto.",
  "Josué 10:12": "Entonces Josué habló a Jehová el día en que Jehová entregó al amorreo delante de los hijos de Israel, y dijo en presencia de los israelitas: Sol, detente en Gabaón; y tú, luna, en el valle de Ajalón.",
};

// ---------- Dónde estudiar ----------
// Fácil e Intermedio: el versículo exacto. Difícil y Extremo: solo el capítulo, para que lo busquen y lo estudien (Obed).
const QUIEN_EXACTA = {'Moisés':'Éxodo 14:21-22','David':'1 Samuel 17:49-50','Jonás':'Jonás 1:17','Noé':'Génesis 6:14','Pedro':'Mateo 26:69-75','Daniel':'Daniel 6:22','Ester':'Ester 4:16','José':'Génesis 41:41','Zaqueo':'Lucas 19:2-4','Pablo':'Hechos 9:3-8','Sansón':'Jueces 16:17-19','Rut':'Rut 2:2-3','Abraham':'Génesis 21:5','Elías':'2 Reyes 2:11','María':'Lucas 1:30-31','Juan el Bautista':'Mateo 3:13-16','Adán':'Génesis 2:7','Salomón':'1 Reyes 6:14','Josué':'Josué 6:20','Samuel':'1 Samuel 16:13','Lázaro':'Juan 11:39-44','Tomás':'Juan 20:28','Eva':'Génesis 3:20','Jacob':'Génesis 32:28'};
const capitulo = (c) => String(c || '').replace(/:[\d\-–,]+/g, '');
const exacto = (dif) => dif === 'facil' || dif === 'medio';
const dondeLeer = (dif, exacta, cap) => (exacto(dif) && exacta ? exacta : cap || capitulo(exacta));

// [personaje, pista 1 (difícil), pista 2, pista 3 (fácil), 3 opciones incorrectas, dónde leerlo, nivel]
const QUIEN = [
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
function rng(sem) { let a = sem >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mezclar(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Preguntas de opción múltiple (trivia y versículos)
// Reportar un problema con una pregunta (lo recibe el líder)
let enviarReporte = null;
export const configurarReportes = (fn) => { enviarReporte = fn; };
const MOTIVOS = ['Mi respuesta sí era correcta', 'La pregunta está mal escrita', 'La cita no corresponde', 'Otro'];
export function ponerReporte(caja, info) {
  if (!enviarReporte) return;
  caja.insertAdjacentHTML('beforeend', `<button class="link jrep" type="button">⚑ Reportar problema con esta pregunta</button>`);
  const btn = caja.querySelector('.jrep');
  btn.onclick = () => {
    btn.outerHTML = `<form class="jrepf card"><b>¿Qué problema tiene?</b>${MOTIVOS.map((m, i) => `<label class="jrepop"><input type="radio" name="mot" value="${esc(m)}" ${i ? '' : 'checked'}> ${esc(m)}</label>`).join('')}
      <input name="txt" maxlength="200" placeholder="Explica (opcional). Ej. Dice Lucas 6, pero es Lucas 9"><button class="btn sec">Enviar reporte</button></form>`;
    const f = caja.querySelector('.jrepf');
    f.onsubmit = async (e) => {
      e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…';
      try { await enviarReporte({ ...info, motivo: f.mot.value, texto: f.txt.value.trim() }); f.outerHTML = '<p class="jprog">✓ Gracias, tu líder va a revisar esta pregunta.</p>'; }
      catch (x) { console.error(x); b.disabled = false; b.textContent = 'Enviar reporte'; }
    };
  };
}

// Cuenta regresiva: una barra que se vacía; al llegar a 0 llama a acabo()
export function reloj(caja, segs, acabo, texto = '') {
  // Si arriba hay una etiqueta (.jetq), la barra va justo debajo de ella
  // Si las respuestas acaban de aparecer (seguro de toque), el tiempo empieza a correr cuando ya se pueden tocar
  const espera = Math.max(0, (caja._bloqHasta || 0) - Date.now());
  const html = `<div class="jreloj${texto ? ' contexto' : ''}"><i style="animation-duration:${segs}s;animation-delay:${espera}ms"></i><span>${texto ? `${esc(texto)} ` : ''}<b class="jn">${segs}</b></span></div>`;
  const etq = caja.querySelector(':scope > .jetq');
  etq ? etq.insertAdjacentHTML('afterend', html) : caja.insertAdjacentHTML('afterbegin', html);
  const t0 = Date.now() + espera, el = caja.querySelector('.jreloj .jn');
  const id = setInterval(() => {
    if (!el.isConnected) return clearInterval(id);
    const q = Math.min(segs, Math.max(0, segs - Math.floor((Date.now() - t0) / 1000))); el.textContent = q;
    if (Date.now() - t0 >= segs * 1000) { clearInterval(id); acabo(); }
  }, 200);
  return () => { clearInterval(id); caja.querySelector('.jreloj')?.classList.add('parado'); };
}

// Difícil y Extremo: primero unos segundos para leer; las respuestas aparecen después.
// Arriba sale "Lee la pregunta" en blanco y debajo la barra que se vacía (con la pregunta adentro si se da texto).
function primeroLeer(caja, segs, luego, { texto = '', etiqueta = '📖 Lee la pregunta', despues = '' } = {}) {
  if (!segs) { if (despues) caja.insertAdjacentHTML('afterbegin', `<p class="jetq">${despues}</p>`); return luego(); }
  const ocultos = [...caja.querySelectorAll('.jops, #jmas')]; ocultos.forEach((x) => { x.hidden = true; });
  caja.insertAdjacentHTML('afterbegin', `<p class="jetq">${etiqueta}</p>`);
  const etq = caja.querySelector(':scope > .jetq');
  let hecho = false;
  const listo = () => {
    if (hecho || !etq.isConnected) return; hecho = true; parar();
    caja.querySelector('#jya')?.remove();
    caja.querySelector('.jreloj')?.remove(); ocultos.forEach((x) => { x.hidden = false; });
    if (despues) etq.innerHTML = despues; else etq.remove();
    pausaToques(caja); luego();
  };
  const parar = reloj(caja, segs, listo, texto);
  caja.querySelector('.jreloj').classList.add('jleyendo');
  botonYa(caja, segs, listo);
}
// En los tiempos de lectura largos (5 s o más) sale un botón para pasar a responder antes (Obed)
function botonYa(caja, segs, listo, txt = 'Contestar') {
  if (segs < 5) return;
  caja.insertAdjacentHTML('beforeend', `<button class="btn jya" id="jya">${txt} ➜</button>`);
  caja.querySelector('#jya').onclick = listo;
}
// Seguro de toque (Obed): cuando se quita el botón de leer (por tiempo o al tocarlo), lo que sale en su lugar
// no se puede tocar durante 0.7 s, y la cuenta regresiva empieza después (no se come tiempo de contestar).
export function pausaToques(caja, ms = 700) {
  caja._bloqHasta = Date.now() + ms;
  caja.classList.add('bloq'); clearTimeout(caja._bloq);
  caja._bloq = setTimeout(() => caja.classList.remove('bloq'), ms);
}
// Libro de una cita ("1 Samuel 17" → "1 Samuel"); vacío si no es un libro de la Biblia
const libroDe = (cita) => { const m = String(cita || '').match(/^(.+?)\s+\d/); return m && LIBROS.includes(m[1]) ? m[1] : ''; };
// Libros cercanos al correcto (para que sea difícil)
// Opciones de "libro y capítulo": la buena (primer capítulo de la cita), otro capítulo del mismo libro,
// el mismo capítulo en un libro cercano y otro libro cercano.
function opcionesCap(cita, libro) {
  const caps = Object.fromEntries(CAPS), nums = [...String(cita).slice(libro.length).matchAll(/\d+/g)].map(Number);
  const rango = /\bal\b/.test(cita) && nums.length >= 2 ? Array.from({ length: nums[1] - nums[0] + 1 }, (_, i) => nums[0] + i) : nums;
  const cap = nums[0] || 1, bueno = `${libro} ${cap}`, set = new Set([bueno]);
  const add = (l, c) => { if (l && c >= 1 && c <= (caps[l] || 0) && !(l === libro && rango.includes(c))) set.add(`${l} ${c}`); };
  const cerca = librosCerca(libro, 4);
  // Otro capítulo del mismo libro solo si está lejos (8+ capítulos), para no tocar la misma historia
  const delta = (caps[libro] || 0) >= 20 ? mezclar([8, 9, 10, 12, 15, -8, -9, -10, -12, -15], Math.random) : [];
  for (const d of delta) { if (set.size >= 2) break; add(libro, cap + d); }
  for (const l of cerca) { if (set.size >= 3) break; add(l, cap); }
  for (const l of cerca) { if (set.size >= 4) break; add(l, 1 + Math.floor(Math.random() * (caps[l] || 1))); }
  for (const l of LIBROS) { if (set.size >= 4) break; add(l, 1 + Math.floor(Math.random() * (caps[l] || 1))); }
  return { bueno, ops: mezclar([...set], Math.random) };
}
// Una palabra muy parecida a la buena (Obed): primero cambiando su final (número, género o tiempo: "instruir" → "instruye");
// si no se puede, otra palabra de la Biblia que empiece con las mismas 3 o 4 letras ("Escritura" → "escribas"). Vacío si no hay.
let PALABRAS_BIBLIA = null;
function parecida(w) {
  if (!/^[A-ZÁÉÍÓÚÑ]/.test(w)) {
    const fuertes = [[/ción$/, 'ciones'], [/ciones$/, 'ción'], [/ado$/, 'ados'], [/ido$/, 'idos'], [/aba$/, 'ó'], [/ará$/, 'aría'], [/aría$/, 'ará'], [/arán$/, 'aron'], [/aron$/, 'arán'], [/éis$/, 'emos'], [/áis$/, 'amos'], [/ad$/, 'ades'], [/ó$/, 'aba']];
    const verbo = [[/[uü]ir$/, 'uye'], [/egir$/, 'ige'], [/edir$/, 'ide'], [/ir$/, 'e'], [/ar$/, 'a'], [/er$/, 'e']].find(([re]) => re.test(w));
    if (verbo) return w.replace(verbo[0], verbo[1]);
    const suaves = w.length < 4 ? [] : [[/os$/, 'o'], [/as$/, 'a'], [/es$/, 'e'], [/([aeo])$/, '$1s']];
    for (const grupo of [fuertes, suaves]) for (const [re, x] of mezclar(grupo, Math.random)) { if (re.test(w)) { const n = w.replace(re, x); if (n.toLowerCase() !== w.toLowerCase()) return n; } }
  }
  if (!PALABRAS_BIBLIA) PALABRAS_BIBLIA = [...new Set([...VERSOS.map((v) => v[1]), ...Object.values(TEXTO_TRIVIA)].join(' ').toLowerCase().match(/[a-záéíóúüñ]{4,}/g))];
  const lw = w.toLowerCase();
  for (const k of [4, 3]) {
    if (lw.length < k + 1) continue;
    const ops = PALABRAS_BIBLIA.filter((x) => x !== lw && x.startsWith(lw.slice(0, k)) && !x.startsWith(lw) && !lw.startsWith(x));
    if (ops.length) { const n = ops[Math.floor(Math.random() * ops.length)]; return w[0] === w[0].toUpperCase() ? n[0].toUpperCase() + n.slice(1) : n; }
  }
  return '';
}
// Extremo (Completa el versículo): 4 citas parecidas — la buena, otro versículo del mismo capítulo,
// otro capítulo del mismo libro y el mismo capítulo:versículo en un libro cercano.
function opcionesCita(cita) {
  const m = String(cita).match(/^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/);
  if (!m) return null;
  const caps = Object.fromEntries(CAPS), libro = m[1], c = +m[2], v = +m[3], largo = m[4] ? +m[4] - v : 0;
  const f = (l, cc, vv) => `${l} ${cc}:${vv}${largo ? `-${vv + largo}` : ''}`, set = new Set([cita]);
  // Para no inventar versículos que no existen: en el mismo capítulo se usan números menores (si se puede),
  // y en otros capítulos/libros versículos de 1 a 15, que casi siempre existen.
  const otroV = v > 3 ? mezclar([-1, -2, -3], Math.random) : [1, 2, 3], vv2 = v <= 15 ? v : 1 + Math.floor(Math.random() * 15);
  for (const d of otroV) { if (set.size >= 2) break; set.add(f(libro, c, v + d)); }
  for (const d of mezclar([1, 2, 3, -1, -2, -3], Math.random)) { if (set.size >= 3) break; if (c + d >= 1 && c + d <= (caps[libro] || 0)) set.add(f(libro, c + d, vv2)); }
  for (const l of librosCerca(libro, 6)) { if (set.size >= 4) break; if (c <= (caps[l] || 0)) set.add(f(l, c, vv2)); }
  for (const d of [1, 2, 3]) { if (set.size >= 4) break; set.add(f(libro, c, v + (v > 6 ? -3 - d : 3 + d))); }
  return mezclar([...set], Math.random);
}
// No se ponen como opción libros que cuentan la misma historia (Samuel/Reyes/Crónicas y los 4 evangelios)
const PARALELOS = [['1 Samuel', '2 Samuel', '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas'], ['Mateo', 'Marcos', 'Lucas', 'Juan']];
const librosCerca = (libro, n) => {
  const i = LIBROS.indexOf(libro), grupo = PARALELOS.find((g) => g.includes(libro)) || [libro];
  const ok = LIBROS.filter((x) => !grupo.includes(x));
  return mezclar(ok.filter((x) => Math.abs(LIBROS.indexOf(x) - i) <= 8), Math.random).slice(0, n);
};
function opciones(caja, rondas, titulo, puntosPor, fin, segs, leerSegs = 0) {
  let k = 0, bien = 0, citas = 0; const leer = [];
  const paso = () => {
    if (k >= rondas.length) return fin(puntosPor(bien), `${bien} de ${rondas.length} correctas${citas ? ` · usaste ${citas} ${citas > 1 ? 'citas' : 'cita'}` : ''}`, [...new Set(leer)], bien / rondas.length);
    const R = rondas[k];
    caja.innerHTML = `<p class="jprog">${titulo} ${k + 1} de ${rondas.length}</p><div class="jops">${R.ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    const fallo = (txt, elegida) => {
      caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); caja.querySelector('#jcita')?.remove(); leer.push({ q: R.txt, cita: R.cita });
      caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descubre la respuesta en <b class="cita">${esc(R.cita)}</b></p>${R.versoMal ? `<blockquote class="jverso"><span class="jvtxt">${esc(R.versoMal.txt)}</span><cite>${esc(R.versoMal.cita)}</cite></blockquote>` : ''}<button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
      caja.querySelector('#jsig').onclick = () => { k++; paso(); };
      ponerReporte(caja, { juego: titulo === 'Pregunta' ? 'Trivia bíblica' : 'Completa el versículo', pregunta: R.txt, elegida, correcta: R.ok, cita: R.cita });
    };
    let parar = () => {};
    // Difícil/Extremo: si acierta, sale "¿En qué libro (y capítulo) está?"; si falla esa segunda parte, vale la mitad (Obed)
    const dobleLibro = () => {
      // Extremo, segunda parte: "¿En qué libro y capítulo se encuentra?" — 3 s para leer y luego 4 s para responder (Obed)
      // Difícil: solo el libro. Extremo: libro y capítulo.
      const { bueno, ops } = R.conCap ? opcionesCap(R.cita, R.libro) : { bueno: R.libro, ops: mezclar([R.libro, ...librosCerca(R.libro, 3)], Math.random) };
      caja.innerHTML = `<p class="jprog">${titulo} ${k + 1} de ${rondas.length} · 🔥 Segunda parte</p><p class="jprog jq2">${esc(R.txt)}</p><div class="jops">${ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      const P2 = R.conCap ? '¿En qué libro y capítulo se encuentra?' : '¿En qué libro se encuentra?';
      primeroLeer(caja, 3, () => { parar = reloj(caja, 4, () => (bien += pagoC ? 0.25 : 0.5, fallo('¡Se acabó el tiempo! Era otro libro o capítulo. Vale la mitad.', '(libro: se acabó el tiempo)')), P2); }, { texto: P2, etiqueta: '🔥 Segunda parte', despues: '⏱ ¡Responde!' });
      caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
        parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
        if (b.dataset.o === bueno) { bien += pagoC ? 0.5 : 1; R.pasar?.(); b.classList.add('bien'); return setTimeout(() => { k++; paso(); }, 1100); }
        b.classList.add('mal'); bien += pagoC ? 0.25 : 0.5; fallo(`La respuesta era buena, pero no es ese ${R.conCap ? 'libro y capítulo' : 'libro'}. Vale la mitad.`, `(libro) ${b.dataset.o}`);
      });
    };
    // La pregunta va dentro de la barra del tiempo, con los segundos al final
    // Intermedio: si usó una cita pagada (después de la gratis), esa pregunta vale la mitad (Obed)
    let mitad = false, pagoC = false, porCom = false;
    const responder = () => {
      parar = reloj(caja, segs, () => fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)'), R.txt);
      // Intermedio: botón "Ver cita": 5 s para leer el versículo y luego responde; la primera es gratis y con cada una después esa pregunta vale la mitad (Obed)
      // Por partida: Intermedio 2 ayudas (la 1ª gratis, la 2ª vale la mitad); Difícil 2, y todas valen la mitad (Obed)
      const maxC = 2, gratisC = R.dif?.id === 'medio' ? 1 : 0, pagaC = citas >= gratisC;
      if (!R.verCita || mitad || citas >= maxC) return;
      caja.insertAdjacentHTML('beforeend', `<button class="btn sec${pagaC ? ' paga' : ''}" id="jcita">📖 Ver ${R.sinCita ? 'versículo' : 'cita'} (${pagaC ? 'la pregunta vale la mitad' : 'gratis'}) · ${maxC - citas} de ${maxC}</button>`);
      if (pagaC && R.dif && puedeComodin(R.dif)) caja.insertAdjacentHTML('beforeend', botonComodin('jcitac', 'Usa una estrella para guiarte'));
      const conCom = caja.querySelector('#jcitac'); if (conCom) conCom.onclick = () => { if (usarComodin()) { porCom = true; caja.querySelector('#jcita').click(); } };
      caja.querySelector('#jcita').onclick = () => {
        mitad = true; pagoC = pagaC && !porCom; citas++; parar(); caja.querySelector('#jcita').remove(); caja.querySelector('#jcitac')?.remove(); caja.querySelector('.jreloj')?.remove();
        const ops = caja.querySelector('.jops'), etq = caja.querySelector(':scope > .jetq'); ops.hidden = true; if (etq) etq.textContent = R.textoCita ? '📖 Lee el versículo' : '📖 Lee la cita';
        ops.insertAdjacentHTML('beforebegin', R.textoCita ? `<blockquote class="jverso${pagoC ? ' paga' : ''}" id="jvcita"><span class="jvtxt">${esc(R.textoCita.txt)}</span><cite>${R.sinCita ? '¿?' : esc(R.textoCita.cita)}</cite></blockquote>` : `<p class="jleer" id="jvcita">📖 La respuesta está en <b class="cita">${esc(R.cita)}</b></p>`);
        reloj(caja, 5, () => { if (etq) etq.textContent = '⏱ ¡Responde!'; caja.querySelector('#jvcita')?.remove(); caja.querySelector('.jreloj')?.remove(); ops.hidden = false; responder(); }, R.txt);
        caja.querySelector('.jreloj').classList.add('jleyendo');
      };
    };
    // Fácil: la pregunta y el versículo donde está la respuesta salen juntos 10 s; al responder, el versículo se esconde (Obed)
    if (R.verso) caja.querySelector('.jops').insertAdjacentHTML('beforebegin', `<blockquote class="jverso"><span class="jvtxt">${esc(R.verso.txt)}</span><cite>${esc(R.verso.cita)}</cite></blockquote>`);
    primeroLeer(caja, R.verso ? 15 : leerSegs, () => { caja.querySelector('.jverso')?.remove(); responder(); }, { texto: R.txt, etiqueta: R.verso ? '📖 Lee la pregunta y el versículo' : '📖 Lee la pregunta', despues: '⏱ ¡Responde!' });
    caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
      parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      if (b.dataset.o === R.ok && R.libro) { b.classList.add('bien'); return setTimeout(dobleLibro, 700); }
      caja.querySelector('#jcita')?.remove();
      if (b.dataset.o === R.ok) { bien += pagoC ? 0.5 : 1; R.pasar?.(); b.classList.add('bien'); R.despues && caja.insertAdjacentHTML('beforeend', R.despues); return setTimeout(() => { k++; paso(); }, R.despues ? 2200 : 1100); }
      b.classList.add('mal'); fallo('No es esa.', b.dataset.o);
    });
  };
  paso();
}

// ---------- Dificultad ----------
// Fácil, Intermedio y Difícil cambian el tiempo y las preguntas; Extremo es lo más difícil y da el doble.
export const DIFS = [
  { id: 'facil', n: 'Fácil', seg: 10, ico: '🟢', d: 'Lo más sencillo · hasta 4 puntos por juego' },
  { id: 'medio', n: 'Intermedio', seg: 7, ico: '🟡', d: 'Un poco más difícil · hasta 6 puntos por juego' },
  { id: 'dificil', n: 'Difícil', seg: 5, ico: '🟠', d: 'Más difícil · hasta 8 puntos por juego' },
  { id: 'experto', n: 'Extremo', seg: 4, ico: '🔥', d: 'Lo más difícil · hasta 10 puntos por juego' },
];
// Extra por fases (Intermedio, Difícil y Extremo), según el % de puntos del juego:
// 50% +1 · 70% +2 · 90% +3 · perfecto = doble. Debajo de 50%: sin extra, y en Extremo 0.
// r = qué tanto te salió bien el juego (0 a 1): respuestas buenas, aciertos, etc.
export const extraDif = (base, dif, max = base, r = base / max) => {
  if (base <= 0 || dif === 'facil') return 0;
  // Intermedio: +1 desde 50%, +2 desde 90%. Difícil: +1, +2, +3. Solo Extremo dobla con perfecto.
  if (dif === 'medio') return r >= 0.9 ? 2 : r >= 0.5 ? 1 : 0;
  if (dif === 'dificil') return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
  return r >= 1 ? base : r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
};
// Lo más que da un juego en esa dificultad
// Segundos para leer la pregunta de trivia antes de ver las respuestas (Obed)
const LEER_TRIVIA = { facil: 5, medio: 4, dificil: 3, experto: 2 };
// Reglas cortas de cada juego según el nivel; se muestran antes de empezar
function reglas(id, dif) {
  const d = dif.id, ex = d === 'experto', otra = d === 'facil' || d === 'medio', lee = d === 'dificil' || ex, top = TOPES[d];
  const pts = (txt) => `<b>Puntos:</b> ${txt}`;
  if (id === 'trivia') return [
    '5 preguntas con 4 opciones.',
    d === 'facil' ? `Tienes <b>15 s para leer</b> la pregunta junto con el versículo donde está la respuesta. Luego el versículo se esconde y tienes <b>${dif.seg} s para responder</b>. Si ya leíste, toca <b>Contestar</b>.` : `Primero tienes <b>${LEER_TRIVIA[d]} s para leer</b> la pregunta y luego <b>${dif.seg - (lee ? 1 : 0)} s para responder</b>.`,
    d === 'dificil' ? '🔥 Si aciertas, sale otra: <b>¿en qué libro se encuentra?</b> (3 s para leer y 4 s para responder). Si fallas la segunda, la pregunta vale <b>la mitad</b>. Tienes <b>2 ayudas</b> por partida (se van agotando): <span class="tnar">📖 Ver versículo</span> (5 s, sin decir el libro). Cada una hace que esa pregunta <b>valga la mitad</b>.' : d === 'medio' ? '¿Atorado? Toca <b>📖 Ver cita</b>: ves el versículo 5 s y luego respondes, tienes <b>2 por partida</b>: la primera es <b>gratis</b> y la segunda sale en <span class="tnar">naranja</span>: si la usas, esa pregunta <b>vale la mitad</b> (no pierdes puntos, solo ganas menos). Si fallas, te mostramos el versículo.' : ex ? '🔥 Si aciertas, sale otra: <b>¿en qué libro y capítulo se encuentra?</b> (3 s para leer y 4 s para responder). Si fallas la segunda, la pregunta vale <b>la mitad</b>.' : 'Si fallas, no se muestra la respuesta: te decimos dónde leerla.',
    pts(ex ? '2 puntos por cada buena y 1 por cada media: 2 = 4, 3 = 6, 4 = 8, 5 = 10. Con menos de 2 buenas, 0.' : `según tus buenas, hasta <b>${top}</b>.`)];
  if (id === 'versiculo') return [
    d === 'facil' ? 'Un versículo en <b>5 fases</b> para aprenderlo: en cada fase falta <b>una palabra más</b> (de 1 a 5). Tócalas en orden de las de abajo.' : d === 'medio' ? '<b>5 versículos</b> diferentes, a cada uno le faltan <b>2 palabras</b>. Tócalas en orden de las de abajo.' : `5 versículos. A cada uno le faltan <b>${{ dificil: 3, experto: 4 }[d]} palabras</b>: tócalas en orden de las de abajo.`,
    lee || d === 'medio' ? `El versículo sale con sus huecos (no se ve completo). Tienes <b>${d === 'medio' ? 10 : 7} s para leerlo</b> (o toca <b>Contestar</b>) y luego <b>${dif.seg} s por palabra</b>.` : `Primero tienes <b>${{ facil: 15, medio: 5 }[d]} s para leer</b> el versículo completo (o toca <b>Contestar</b>); luego se quitan palabras al azar y tienes <b>${dif.seg} s por palabra</b>.`,
    `Si te equivocas o se acaba el tiempo, pasas ${d === 'facil' ? 'a la siguiente fase' : 'al siguiente versículo'}.${d === 'medio' ? ' ¿Atorado? <b>📖 Ver versículo</b> te lo enseña 5 s (una vez por versículo): los primeros <b>2 de la partida son gratis</b> y desde el tercero, el botón y el versículo salen en <span class="tnar">naranja</span>: si lo usas, las palabras de ese versículo <b>valen la mitad</b> (no pierdes puntos, solo ganas menos). Si fallas, te mostramos el versículo completo.' : ex ? ' 🔥 La cita está escondida: al completarlo, elige la <b>cita exacta</b> (3 s para leer y 4 s). Si fallas la cita, las palabras de ese versículo valen <b>la mitad</b>.' : ''}`,
    pts(ex ? 'por palabras (20): todas = 10, 19 = 9, 16 a 18 = 8 y baja 1 punto cada 2 palabras.' : `según las palabras que pongas bien, hasta <b>${top}</b>.`)];
  if (id === 'libros') {
    const [n, , total, premio] = { facil: [4, 66, 15, 2], medio: [5, 66, 12, 2], dificil: [6, 22, 8, 1], experto: [7, 12, 6, 1] }[d];
    return [
      `<b>3 grupos</b> de ${n} libros${d === 'facil' ? ' seguidos' : ''}. Ordénalos como van en la Biblia, del primero al último.`,
      d === 'facil' ? `En cada grupo tienes <b>10 s para ver los libros ya ordenados</b> (o toca <b>Ordenar</b>); luego se desordenan y tienes <b>${total} s para ordenarlos</b>.` : `En cada grupo tienes <b>5 s para mirar</b> los libros desordenados (o toca <b>Ordenar</b>) y luego <b>${total} s para ordenarlos</b>.${d === 'medio' ? ' Los libros vienen de partes muy separadas de la Biblia.' : ''}`,
      `Cada libro bien puesto te da <b>+${premio} s</b>. Si te equivocas o se acaba el tiempo, te enseñamos el orden correcto.`,
      pts(`según los libros bien puestos y los errores, hasta <b>${top}</b>.${ex ? ' Con menos de 40% bien, 0.' : ''}`)];
  }
  if (id === 'memorama') {
    const [n, segs] = { facil: [4, 45], medio: [6, 30], dificil: [6, 15], experto: [8, 15] }[d];
    return [
      `<b>3 bloques</b> de ${n} parejas: une cada personaje con lo que le corresponde.`,
      `${d === 'facil' ? 'Al empezar cada bloque, las cartas se ven <b>5 s</b> para memorizarlas (o toca <b>Jugar</b>). ' : d === 'medio' ? 'Al empezar cada bloque, las cartas se ven <b>3 s</b> para memorizarlas. ' : d === 'dificil' ? 'Al empezar cada bloque, solo la <b>primera fila</b> se ve <b>3 s</b>. ' : ''}${d !== 'experto' ? 'Luego tienes' : 'Tienes'} <b>${segs} s</b> en cada bloque. Si se acaba el tiempo, pasas al siguiente.`,
      `Cada pareja encontrada te da <b>+${ex ? 3 : d === 'dificil' ? 4 : 5} s</b>.${d === 'facil' || d === 'medio' ? ' Al encontrarla, verás su cita para que la aprendas.' : ''}`,
      pts(`por cada pareja encontrada, hasta <b>${top}</b>.${ex ? ' Con menos de 40% de las parejas, 0.' : ''}`)];
  }
  return [
    `Adivina <b>5 personajes</b> con pistas${d === 'dificil' ? ', entre <b>5 opciones</b>' : ex ? ', entre <b>6 opciones</b>' : ''}. ${d === 'dificil' ? 'Ojo: la 3ª pista dice con qué letra empieza o termina su nombre, y varias opciones encajan. ' : ex ? 'Ojo: la 1ª pista es de su historia; la pista extra muchas veces dice con qué letra empieza o termina su nombre, y varias opciones encajan. ' : ''} ${ex ? 'Solo hay <b>2 pistas</b>.' : 'Puedes pedir hasta 3 pistas.'}`,
    `Cada pista nueva te da <b>3 s para leerla</b> y luego <b>${dif.seg} s</b> para responder; si se acaba, sale la siguiente.`,
    d === 'facil' ? 'Si te equivocas, se abre sola la siguiente pista. Puedes fallar 2 veces: <b>solo cuenta como mala si fallas con las 3 pistas</b>.' : d === 'medio' ? '<b>Ver otra pista</b>: en cada personaje la primera es <b>gratis</b> y desde la segunda, las pistas salen en <span class="tnar">naranja</span>: si adivinas con una pista naranja, ese personaje <b>vale la mitad</b> (no pierdes puntos, solo ganas menos). Si te equivocas y aún no usabas la gratis, se abre gratis la siguiente; si te equivocas otra vez, puedes pedir una pista más (naranja) o pasar al siguiente.' : otra ? 'Si te equivocas, se abre sola la siguiente pista. Si adivinas con menos pistas, ganas más.' : 'Si te equivocas, pierdes ese personaje. Si adivinas con la primera pista, ganas más: cada pista extra sale en <span class="tnar">naranja</span> porque hace que ese personaje valga menos.',
    pts(`hasta <b>${top}</b>.${ex ? ' Con menos de 40% bien, 0.' : ''}`)];
}
// Tope por juego en cada nivel (Obed): Fácil 4, Intermedio 6, Difícil 8, Extremo 10
export const TOPES = { facil: 4, medio: 6, dificil: 8, experto: 10 };
export const tope = (J, dif) => TOPES[dif] || TOPES.facil;
// Puntos según qué tanto tuvo bien (r de 0 a 1). Extremo: tabla propia del juego, o 0 si tuvo bien menos del 40%.
export const porAciertos = (J, dif, r) => {
  if (dif === 'experto') return J.exp ? J.exp(r) : r < 0.4 ? 0 : Math.floor(10 * r + 1e-9);
  return Math.floor(tope(J, dif) * r + 1e-9);
};
export const puntosDif = (base, dif, max = base, r = base / max) => {
  if (base <= 0) return 0;
  if (dif === 'experto' && r < 0.5) return 0;
  return base + extraDif(base, dif, max, r);
};
const NIVEL = { facil: [1], medio: [2], dificil: [3], experto: [3] };
// ---------- Avance de cada persona (preguntas ya vistas, grupo de versículos, palabras quitadas) ----------
// Se guarda en el celular y también en su cuenta, así no se pierde si cambia de celular.
const MEM = ['vistas_', 'grupo_', 'huecos_', 'comodines_'];
const GRUPO = 10;
let alGuardar = null;
export function configurarMemoria(fn) { alGuardar = fn; }
// Al entrar a una cuenta: borra el avance que hubiera en el celular y pone el de la cuenta
export function cargarMemoria(m = {}) {
  try {
    Object.keys(localStorage).filter((k) => MEM.some((x) => k.startsWith(x))).forEach((k) => localStorage.removeItem(k));
    for (const [k, v] of Object.entries(m || {})) localStorage.setItem(k, v);
  } catch { /* sin memoria */ }
}
// El avance que ya hay en este celular (para subirlo la primera vez que la cuenta no tiene nada)
export function memoriaLocal() {
  try { return Object.fromEntries(Object.keys(localStorage).filter((k) => MEM.some((x) => k.startsWith(x))).map((k) => [k, localStorage.getItem(k)])); } catch { return {}; }
}
const leerMem = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardarMem = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin espacio */ } alGuardar?.(k, v); };
// ---------- Comodines 🃏 (Obed) ----------
// Sirven para usar una ayuda que saldría en naranja sin que la pregunta valga menos. Solo en Intermedio y Difícil
// (en Extremo están prohibidos). Se ganan: 1 por cada 7 días de racha, 1 por cada juego perfecto en Difícil y 1 por
// hacer perfectos los 5 juegos del día en Intermedio. Se guardan hasta 10.
const MAX_COMODINES = 10, K_COM = 'comodines_v1';
const estadoCom = () => { try { return { n: 0, ultDia: 0, racha: 0, perf: { dia: 0, ids: [] }, ...JSON.parse(leerMem(K_COM) || '{}') }; } catch { return { n: 0, ultDia: 0, racha: 0, perf: { dia: 0, ids: [] } }; } };
export const comodines = () => estadoCom().n;
const puedeComodin = (dif) => (dif.id === 'medio' || dif.id === 'dificil') && comodines() > 0;
function usarComodin() { const st = estadoCom(); if (st.n <= 0) return false; st.n--; guardarMem(K_COM, JSON.stringify(st)); return true; }
// Al terminar un juego: revisa si ganó comodines y regresa los motivos
function ganarComodines(J, dif, p) {
  const st = estadoCom(), d = hoy(), motivos = [];
  if (st.ultDia !== d) { st.racha = st.ultDia === d - 1 ? st.racha + 1 : 1; st.ultDia = d; if (st.racha % 7 === 0) motivos.push(`${st.racha} días de racha`); }
  const perfecto = p > 0 && p >= tope(J, dif.id);
  if (dif.id === 'dificil' && perfecto) motivos.push('juego perfecto en Difícil');
  if (dif.id === 'medio' && perfecto) {
    if (st.perf.dia !== d) st.perf = { dia: d, ids: [] };
    if (!st.perf.ids.includes(J.id)) st.perf.ids.push(J.id);
    if (st.perf.ids.length === JUEGOS.length) motivos.push('los 5 juegos perfectos en Intermedio');
  }
  const antes = st.n; st.n = Math.min(MAX_COMODINES, st.n + motivos.length);
  guardarMem(K_COM, JSON.stringify(st));
  return st.n > antes ? motivos.slice(0, st.n - antes) : [];
}
const botonComodin = (id, txt) => `<button class="btn sec comodin" id="${id}">🌟 ${txt} (tienes ${comodines()})</button>`;

// Elige n al azar de la lista; si en ese nivel no hay suficientes, completa con el nivel más cercano
// Para no repetir: cada celular recuerda qué preguntas ya le salieron y primero da las que no ha visto.
// Cuando ya vio todas las de su nivel, vuelve a empezar.
// Retos con amigos: con enReto = true todos reciben las mismas preguntas (azar con semilla) y no se usa el grupo personal
let enReto = false;
const delReto = (lista, dist, n) => mezclar(lista, Math.random).sort((a, b) => dist(a) - dist(b)).slice(0, n);
export const azarCon = rng;
function delNivel(lista, nivelDe, dif, n, clave, idDe) {
  const quiero = NIVEL[dif], dist = (x) => Math.min(...quiero.map((q) => Math.abs(q - (nivelDe(x) || 2))));
  if (enReto) return delReto(lista, dist, n);
  const k = `vistas_${clave}_${dif}`; let vistas = [];
  try { vistas = JSON.parse(leerMem(k) || '[]'); } catch { vistas = []; }
  const ya = new Set(vistas);
  const orden = mezclar(lista, Math.random).sort((a, b) => dist(a) - dist(b) || ya.has(idDe(a)) - ya.has(idDe(b)));
  const elegidas = orden.slice(0, n);
  const delNivelSinVer = orden.filter((x) => dist(x) === 0 && !ya.has(idDe(x))).length;
  vistas = delNivelSinVer <= n ? [] : vistas;
  vistas.push(...elegidas.map(idDe));
  guardarMem(k, JSON.stringify(vistas.slice(-300)));
  return elegidas;
}
// Trivia y ¿Quién soy?: igual que los versículos, cada persona tiene un grupo de 10 preguntas de su nivel (Obed).
// Salen al azar de esas 10, primero las que aún no contesta bien. Cuando ya contestó bien las 10, entran 10 nuevas
// (las anteriores se quedan en el grupo). Así no se abruman y repasan hasta aprenderlas.
function grupoDe(lista, nivelDe, dif, n, clave, idDe) {
  const quiero = NIVEL[dif], dist = (x) => Math.min(...quiero.map((q) => Math.abs(q - (nivelDe(x) || 2))));
  if (enReto) return { items: delReto(lista, dist, n), pasar() {}, estado: () => '' };
  const k = `grupo_${clave}_${dif}`; let st = { ids: [], ok: [] };
  try { st = { ...st, ...JSON.parse(leerMem(k) || '{}') }; } catch { /* nuevo */ }
  const porId = new Map(lista.map((x) => [idDe(x), x]));
  st.ids = st.ids.filter((id) => porId.has(id)); st.ok = st.ok.filter((id) => st.ids.includes(id));
  const fuera = mezclar(lista.filter((x) => !st.ids.includes(idDe(x))), Math.random).sort((a, b) => dist(a) - dist(b));
  if (st.ids.length < GRUPO || st.ids.every((id) => st.ok.includes(id))) st.ids.push(...fuera.slice(0, st.ids.length < GRUPO ? GRUPO - st.ids.length : GRUPO).map(idDe));
  guardarMem(k, JSON.stringify(st));
  const ok = new Set(st.ok), faltan = mezclar(st.ids.filter((id) => !ok.has(id)), Math.random), pasados = mezclar(st.ids.filter((id) => ok.has(id)), Math.random);
  const items = [...faltan, ...pasados].slice(0, n).map((id) => porId.get(id));
  const pasar = (id) => { try { const g = JSON.parse(leerMem(k) || '{}'); g.ok = [...new Set([...(g.ok || []), id])]; guardarMem(k, JSON.stringify(g)); } catch { /* dañado */ } };
  const estado = (que) => { try { const g = JSON.parse(leerMem(k) || '{}'); return `Tu grupo: ${(g.ok || []).length} de ${(g.ids || []).length} ${que} aprendidas`; } catch { return ''; } };
  return { items: mezclar(items, Math.random), pasar, estado };
}
// Completa el versículo: cada persona practica un grupo de 10 versículos (de su nivel).
// No entran nuevos hasta que "pasa" (completa bien) los 10; entonces entran 10 más y se mezclan con los pasados.
// En cada partida salen hasta 3 que aún no pasa y el resto de los ya pasados.
function grupoVersos(lista, dif, n) {
  const niv = NIVEL[dif][0], k = `grupo_versos_${niv}`, dist = (v) => Math.abs((v[6] || 2) - niv);
  if (enReto) return { versos: delReto(lista, dist, n), pasar() {}, estado: () => '' };
  let st = { ids: [], ok: [] };
  try { st = { ...st, ...JSON.parse(leerMem(k) || '{}') }; } catch { /* nuevo */ }
  const porId = new Map(lista.map((v) => [v[0], v]));
  st.ids = st.ids.filter((id) => porId.has(id)); st.ok = st.ok.filter((id) => st.ids.includes(id));
  const fuera = mezclar(lista.filter((v) => !st.ids.includes(v[0])), Math.random).sort((a, b) => dist(a) - dist(b));
  const todosPasados = st.ids.every((id) => st.ok.includes(id));
  if (!st.ids.length || todosPasados) st.ids.push(...fuera.slice(0, GRUPO).map((v) => v[0]));
  guardarMem(k, JSON.stringify(st));
  const ok = new Set(st.ok), faltan = mezclar(st.ids.filter((id) => !ok.has(id)), Math.random), pasados = mezclar(st.ids.filter((id) => ok.has(id)), Math.random);
  const pide = Math.min(3, faltan.length);
  const elegidos = [...faltan.slice(0, pide), ...pasados, ...faltan.slice(pide)].slice(0, n);
  const pasar = (cita) => {
    try { const g = JSON.parse(leerMem(k) || '{}'); g.ok = [...new Set([...(g.ok || []), cita])]; guardarMem(k, JSON.stringify(g)); } catch { /* dañado */ }
  };
  const estado = () => { try { const g = JSON.parse(leerMem(k) || '{}'); return `Tu grupo: ${(g.ok || []).length} de ${(g.ids || []).length} versículos pasados`; } catch { return ''; } };
  return { versos: mezclar(elegidos.map((id) => porId.get(id)), Math.random), pasar, estado };
}
export function contarTrivia(extra = []) {
  const c = { 1: 0, 2: 0, 3: 0 };
  TRIVIA.forEach((q) => c[q[6]]++); extra.forEach((q) => c[q.nivel || 2]++);
  return c;
}
export const totalTrivia = () => TRIVIA.length;
// Versículos y personajes que agregó el líder, en el mismo formato que las listas de arriba
const versosExtra = (l = []) => l.map((v) => [v.cita, v.txt, v.ok, ...(v.m || []).concat(['', '', '']).slice(0, 3), v.nivel || 2]);
const quienExtra = (l = []) => l.map((p) => [p.n, ...(p.p || []).slice(0, 3), ...(p.m || []).slice(0, 3), p.cita, p.nivel || 2]);
export function contarBanco(cual, extra = []) {
  const c = { 1: 0, 2: 0, 3: 0 };
  (cual === 'versos' ? [...VERSOS, ...versosExtra(extra)] : [...QUIEN, ...quienExtra(extra)]).forEach((x) => c[cual === 'versos' ? x[6] : x[8]]++);
  return c;
}

const JUGAR = {
  trivia(caja, dif, fin, extra) {
    const base = [...TRIVIA.map(([q, ok, m1, m2, m3, cita, nivel, exacta]) => ({ q, ok, m: [m1, m2, m3], cita, nivel, exacta })), ...(extra.trivia || [])];
    const GT = grupoDe(base, (x) => x.nivel, dif.id, 5, 'trivia', (x) => x.q);
    const qs = GT.items.map(({ q, ok, m, cita, exacta }) => ({ pasar: () => GT.pasar(q), html: `<h3 class="jq">${esc(q)}</h3>`, txt: q, ok, cita: dondeLeer(dif.id, exacta, cita), verso: dif.id === 'facil' && TEXTO_TRIVIA[exacta] ? { cita: exacta, txt: TEXTO_TRIVIA[exacta] } : null, versoMal: dif.id === 'medio' && TEXTO_TRIVIA[exacta] ? { cita: exacta, txt: TEXTO_TRIVIA[exacta] } : null, libro: (dif.id === 'experto' || dif.id === 'dificil') && libroDe(cita) !== ok ? libroDe(cita) : '', conCap: dif.id === 'experto', dif, verCita: dif.id === 'medio' || (dif.id === 'dificil' && !!TEXTO_TRIVIA[exacta]), sinCita: dif.id === 'dificil', textoCita: TEXTO_TRIVIA[exacta] ? { cita: exacta, txt: TEXTO_TRIVIA[exacta] } : null, ops: mezclar([ok, ...m], Math.random) }));
    // En Trivia, Difícil y Extremo tienen 1 segundo menos para responder (ya leyeron la pregunta antes)
    opciones(caja, qs, 'Pregunta', (b) => (b === 5 ? 3 : b >= 3 ? 2 : b >= 1 ? 1 : 0), fin, dif.seg - (dif.id === 'dificil' || dif.id === 'experto' ? 1 : 0), LEER_TRIVIA[dif.id]);
  },
  versiculo(caja, dif, fin, extra = {}) {
    // 5 versículos. Faltan 1, 2, 3 o 4 palabras según el nivel (Fácil a Extremo). Se llenan en orden tocando las palabras de abajo.
    // Si un versículo vuelve a salir, se quitan otras palabras distintas a la vez anterior.
    // Fases de cada versículo (cuántas palabras faltan en cada una). Fácil es para aprender: el MISMO versículo
    // en 5 fases, con una palabra más cada vez. Intermedio: 5 versículos diferentes con 2 huecos cada uno (Obed).
    const PLAN = { facil: [[1, 2, 3, 4, 5]], medio: [[2], [2], [2], [2], [2]], dificil: [[3], [3], [3], [3], [3]], experto: [[4], [4], [4], [4], [4]] }[dif.id];
    const aprender = PLAN.length < 5;
    // Intermedio: 5 s para leer el versículo ya con sus huecos (sin verlo completo); puede usar «Ver versículo» (Obed)
    const leerSegs = { facil: 15, medio: 10 }[dif.id] || 7, completo = dif.id === 'facil';
    // Fácil e Intermedio: se lee el versículo completo y luego se quitan palabras. Difícil y Extremo: se lee ya con sus huecos.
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
    let k = 0, bien = 0, palabras = 0, vistos = 0; const leer = [], totalPal = rondas.reduce((a, x) => a + x.huecos.length, 0);
    const paso = () => {
      if (k >= rondas.length) return fin([0, 1, 2, 3, 3, 4][bien], `${palabras} de ${totalPal} palabras${vistos ? ` · viste el versículo ${vistos} ${vistos > 1 ? 'veces' : 'vez'}` : ''} · ${bien} de ${rondas.length} ${aprender ? 'fases completas' : 'versículos completos'} · ${G.estado()}`, [...new Map(leer.map((x) => [x.clave, x])).values()], palabras / totalPal);
      const R = rondas[k], pos = R.huecos.map(([, i]) => i); let cur = 0, parar = () => {}, pend = 0;
      // Extremo: las palabras del versículo completo solo cuentan si también acierta la cita (Obed)
      const conCita = dif.id === 'experto' && opcionesCita(R.cita);
      const verso = () => R.partes.map((w, i) => { const h = pos.indexOf(i); return h < 0 ? esc(w) : h < cur ? `<span class="hueco lleno">${esc(w)}</span>` : `<span class="hueco${h === cur ? ' actual' : ''}">${h + 1}·____</span>`; }).join('');
      caja.innerHTML = `<p class="jprog">${aprender ? `${PLAN.length > 1 ? `Versículo ${R.v} de ${PLAN.length} · ` : ''}Fase ${R.fase} de ${R.fases} · faltan ${R.huecos.length}` : `Versículo ${k + 1} de ${rondas.length}`}</p>
        <blockquote class="jverso"><span class="jvtxt">${completo ? esc(R.txt) : verso()}</span><cite>${dif.id === 'experto' ? '¿?' : esc(R.cita)}</cite></blockquote>
        <div class="jops jbanco">${R.banco.map((w, i) => `<button class="jop" data-i="${i}">${esc(w)}</button>`).join('')}</div>`;
      const fallo = (txt, elegida, citaMal = false) => {
        parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); caja.querySelector('#jvver')?.remove();
        palabras += citaMal ? pend / 2 : pend; pend = 0; // Segunda parte mal: vale la mitad (Obed)
        const donde = dif.id === 'dificil' ? R.cita : dondeLeer(dif.id, R.cita); // Difícil: capítulo y versículo, para memorizar la cita (Obed)
        leer.push({ q: R.partes.map((w, i) => (pos.includes(i) ? '____' : w)).join(''), cita: donde, clave: R.cita });
        // Intermedio: al fallar se muestra el versículo completo, con las palabras que faltaban marcadas (Obed)
        if (dif.id === 'medio') caja.querySelector('.jvtxt').innerHTML = R.partes.map((w, i) => (pos.includes(i) ? `<span class="hueco lleno">${esc(w)}</span>` : esc(w))).join('');
        caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descubre las palabras en <b class="cita">${esc(donde)}</b></p><button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
        caja.querySelector('#jsig').onclick = () => { k++; paso(); };
        ponerReporte(caja, { juego: 'Completa el versículo', pregunta: R.txt, elegida, correcta: R.huecos.map(([w]) => w).join(', '), cita: R.cita });
      };
      // Extremo, segunda parte: "¿Cuál es la cita exacta?" — 3 s para leer y 4 s para responder
      const preguntaCita = () => {
        const P2 = '¿Cuál es la cita exacta de este versículo?';
        caja.querySelector('.jbanco').outerHTML = `<div class="jops">${conCita.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
        caja.querySelector('.jprog').textContent = `Versículo ${k + 1} de ${rondas.length} · 🔥 Segunda parte`;
        caja.querySelector('.jreloj')?.remove();
        primeroLeer(caja, 3, () => { parar = reloj(caja, 4, () => fallo('¡Se acabó el tiempo! No elegiste la cita. Las palabras valen la mitad.', '(cita: se acabó el tiempo)', true), P2); }, { texto: P2, etiqueta: '🔥 Segunda parte', despues: '⏱ ¡Responde!' });
        caja.querySelectorAll('.jops .jop').forEach((b) => b.onclick = () => {
          parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
          if (b.dataset.o === R.cita) { b.classList.add('bien'); caja.querySelector('cite').textContent = R.cita; palabras += pend; pend = 0; bien++; if (R.fase === R.fases) G.pasar(R.cita); return setTimeout(() => { k++; paso(); }, 1300); }
          b.classList.add('mal'); fallo('Completaste las palabras, pero no es esa cita. Valen la mitad.', `(cita) ${b.dataset.o}`, true);
        });
      };
      // Intermedio: botón "Ver versículo": 5 s para verlo completo, una vez por fase; el primero es gratis y con cada uno después ese versículo vale la mitad (Obed)
      // Intermedio: si vio el versículo pagado (después del gratis), las palabras de ese versículo valen la mitad (Obed)
      let usado = dif.id !== 'medio', pagoV = false, porCom = false;
      const reloj1 = () => {
        parar(); caja.querySelector('.jreloj')?.remove(); parar = reloj(caja, dif.seg, () => fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)'));
        if (usado || caja.querySelector('#jvver')) return;
        caja.insertAdjacentHTML('beforeend', `<button class="btn sec${vistos >= 2 ? ' paga' : ''}" id="jvver">📖 Ver versículo (${vistos >= 2 ? 'vale la mitad' : 'gratis'})</button>`);
        if (vistos >= 2 && puedeComodin(dif)) caja.insertAdjacentHTML('beforeend', botonComodin('jvverc', 'Usa una estrella para guiarte'));
        const conCom = caja.querySelector('#jvverc'); if (conCom) conCom.onclick = () => { if (usarComodin()) { porCom = true; caja.querySelector('#jvver').click(); } };
        caja.querySelector('#jvver').onclick = () => {
          usado = true; pagoV = vistos >= 2 && !porCom; vistos++; parar(); caja.querySelector('#jvver').remove(); caja.querySelector('#jvverc')?.remove(); caja.querySelector('.jreloj')?.remove();
          const banco = caja.querySelector('.jbanco'); banco.hidden = true; caja.querySelector('.jvtxt').textContent = R.txt; caja.querySelector('.jvtxt').closest('.jverso')?.classList.toggle('paga', pagoV);
          reloj(caja, 5, () => { caja.querySelector('.jreloj')?.remove(); banco.hidden = false; caja.querySelector('.jvtxt').closest('.jverso')?.classList.remove('paga'); caja.querySelector('.jvtxt').innerHTML = verso(); reloj1(); });
          caja.querySelector('.jreloj').classList.add('jleyendo');
        };
      };
      primeroLeer(caja, leerSegs, () => { caja.querySelector('#jvver0')?.remove(); caja.querySelector('#jvverc0')?.remove(); caja.querySelector('.jvtxt').innerHTML = verso(); reloj1(); }, { etiqueta: completo ? '📖 Lee el versículo completo' : '📖 Lee el versículo' });
      // Intermedio: «Ver versículo» también está disponible desde que empieza a leer (Obed)
      if (!usado) {
        caja.insertAdjacentHTML('beforeend', `<button class="btn sec${vistos >= 2 ? ' paga' : ''}" id="jvver0">📖 Ver versículo (${vistos >= 2 ? 'vale la mitad' : 'gratis'})</button>`);
        caja.querySelector('#jvver0').onclick = () => { caja.querySelector('#jvver0')?.remove(); caja.querySelector('#jya')?.click(); caja.querySelector('#jvver')?.click(); };
        if (vistos >= 2 && puedeComodin(dif)) {
          caja.insertAdjacentHTML('beforeend', botonComodin('jvverc0', 'Usa una estrella para guiarte'));
          caja.querySelector('#jvverc0').onclick = () => { caja.querySelector('#jvver0')?.remove(); caja.querySelector('#jvverc0')?.remove(); caja.querySelector('#jya')?.click(); caja.querySelector('#jvverc')?.click(); };
        }
      }
      caja.querySelectorAll('.jbanco .jop').forEach((b) => b.onclick = () => {
        if (b.textContent.toLowerCase() === R.huecos[cur][0].toLowerCase()) {
          b.disabled = true; b.classList.add('bien'); cur++; if (conCita) pend++; else palabras += pagoV ? 0.5 : 1;
          caja.querySelector('.jvtxt').innerHTML = verso();
          if (cur < R.huecos.length) return reloj1();
          parar(); caja.querySelector('#jvver')?.remove(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
          if (conCita) return setTimeout(preguntaCita, 900);
          bien++; if (R.fase === R.fases) G.pasar(R.cita);
          return setTimeout(() => { k++; paso(); }, 1600);
        }
        b.classList.add('mal'); fallo('No es esa palabra.', b.textContent);
      });
    };
    paso();
  },
  libros(caja, dif, fin) {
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
  },
  memorama(caja, dif, fin) {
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
  },
  quien(caja, dif, fin, extra = {}) {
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
  },
};

// Lista final para estudiar: cada pregunta que falló con dónde leerla (sin la respuesta).
// En Memorama salen todas las parejas con su historia y dónde leerla.
function estudio(juego, dif, leer) {
  const items = leer.map((x) => (typeof x === 'string' ? { q: '', cita: x } : x));
  if (!items.length) return juego === 'memorama' ? '' : '<p class="jleer">🎉 ¡No fallaste ninguna! Nada pendiente por estudiar.</p>';
  const titulo = juego === 'memorama' ? '📖 Lee su historia y descubre su pareja' : juego === 'libros' ? '📖 Repasa el orden de estos libros' : '📖 Para estudiar: lo que te faltó';
  const nota = juego === 'libros' ? 'En verde, los libros del juego; en gris, los que van entre ellos. Repásalos en el índice de tu Biblia.' : exacto(dif) || (juego === 'versiculo' && dif === 'dificil') ? 'Busca cada cita en tu Biblia (Reina-Valera 1960).' : 'En este nivel solo te damos el capítulo: léelo completo y encuentra la respuesta.';
  return `<div class="jestudio"><p class="jest-t">${titulo}</p><p class="jest-n">${nota}</p><ol>${items.map((x) => `<li${x.ok ? ' class="ok"' : ''}>${x.html || (x.q ? `<span>${esc(x.q)}</span>` : '')}${x.cita ? `<b class="cita">📖 ${esc(x.cita)}</b>` : ''}</li>`).join('')}</ol></div>`;
}

// Abre un juego. guardar(puntos, resumen, dificultad) se llama una sola vez, al terminar o al salir antes de tiempo.
export function abrirJuego(id, guardar, { demo, extra = {}, full, estilo, arte, dif: difFija, alFinal, sinEstrellas, aviso, semilla } = {}) {
  const J = JUEGOS.find((x) => x.id === id);
  // Reto: el azar sale de la semilla del reto mientras se juega, para que todos tengan las mismas preguntas
  const azar0 = Math.random; let t0 = 0;
  const soltarAzar = () => { if (semilla != null) { Math.random = azar0; enReto = false; } };
  let jugando = false, guardado = false, dif = DIFS.find((d) => d.id === difFija) || DIFS[0];
  const s = document.createElement('div'); s.className = full ? 'sheet full' : 'sheet';
  s.innerHTML = full
    ? `<div role="dialog" aria-modal="true" style="--c1:${estilo[1]};--c2:${estilo[2]}"><div class="mj-top jg"><button class="mj-back x2" aria-label="Volver">‹</button><h2>${estilo[0]} ${esc(J.n)}</h2><span class="mj-pts"></span></div><div class="juego"></div></div>`
    : `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:26px">${esc(J.n)}</h2><p class="mj-pts" style="color:var(--gold);font-weight:800;margin:6px 0 12px"></p><div class="juego"></div></div>`;
  const caja = s.querySelector('.juego');
  const ponerDif = (d) => {
    dif = d;
    s.classList.toggle('experto', d.id === 'experto');
    s.querySelector('.mj-pts').textContent = `hasta +${tope(J, d.id)}`;
    caja.querySelectorAll('[data-dif]').forEach((b) => b.classList.toggle('on', b.dataset.dif === d.id));
  };
  const terminar = async (base, resumen, leer = [], r = base / J.max, menos = 0) => {
    if (guardado) return; guardado = true; jugando = false; soltarAzar(); const ms = Date.now() - t0;
    // menos: puntos que se restan al final (Intermedio: 1 por cada cita después de la primera)
    const sinResta = porAciertos(J, dif.id, r), p = Math.max(0, Math.floor(sinResta - menos)), tabla = true, txt = `${dif.n} · ${resumen}`, falta = dif.id !== 'facil' && base > 0 && p <= base;
    const pct = Math.round(r * 100);
    const nota = tabla ? `<small class="jbono${p ? '' : ' no'}">${p ? (dif.id !== 'experto' ? `${p} de ${tope(J, dif.id)} puntos: tuviste bien el ${pct}%${menos ? ` (${sinResta} − ${menos} por ${J.id === 'quien' ? 'pistas' : 'citas'})` : ''}` : J.id === 'trivia' ? `Extremo: ${p / 2} buenas × 2 = ${p} puntos 🔥` : `Extremo: ${p} de 10 puntos 🔥`) : (dif.id !== 'experto' ? 'Necesitas más aciertos para ganar puntos.' : J.id === 'trivia' ? 'En Extremo necesitas al menos 2 buenas para ganar puntos.' : J.id === 'versiculo' ? 'En Extremo necesitas al menos 2 palabras bien para ganar puntos.' : `En Extremo necesitas tener bien al menos el 40% para ganar puntos (tuviste ${pct}%).`)}</small>` : p > base ? `<small class="jbono">${dif.id === 'experto' && p === base * 2 ? `¡Perfecto! ${base} del juego × 2 en ${esc(dif.n)} 🔥` : `${base} del juego + ${p - base} extra por tener bien el ${pct}% en ${esc(dif.n)}`}</small>`
      : falta ? `<small class="jbono no">${dif.id === 'experto' && p === 0 ? `En Extremo necesitas tener bien al menos la mitad para ganar. Te salió bien el ${pct}%.` : `Sin extra: el extra empieza cuando tienes bien al menos la mitad (te salió bien el ${pct}%).`}</small>` : '';
    const ganados = resumen === 'Saliste antes de terminar' || sinEstrellas ? [] : ganarComodines(J, dif, p); // Las partidas extra por anuncio no dan estrellas
    const notaCom = ganados.length ? `<small class="jcom">🌟 ¡Ganaste ${ganados.length > 1 ? `${ganados.length} estrellas` : 'una estrella'}! (${esc(ganados.join(' · '))}). Tienes ${comodines()}.</small>` : '';
    caja.innerHTML = `<div class="jfin"><b>${p > 0 ? '¡Bien hecho!' : '¡Buen intento!'}</b><span>${esc(txt)}</span><strong>${p > 0 ? `+${p}` : '0'} puntos</strong>${nota}${notaCom}${estudio(J.id, dif.id, leer)}<small>${semilla != null ? '⚔️ Tu resultado del reto quedó guardado. Cuando todos jueguen verás quién ganó.' : 'Vuelve mañana para jugar otra vez.'}</small><button class="btn" id="jcerrar">Listo</button></div>`;
    caja.querySelector('#jcerrar').onclick = () => s.remove();
    if (alFinal && resumen !== 'Saliste antes de terminar') alFinal(caja.querySelector('.jfin'), { p, cerrar: () => s.remove() });
    try { await guardar(p, txt, dif.id, ms); } catch (x) { console.error(x); caja.querySelector('small:last-of-type').textContent = 'No se pudieron guardar los puntos. Revisa tu internet.'; }
  };
  caja.innerHTML = `${full ? `<div class="jintro">${arte ? `<div class="jintro-art">${arte}</div>` : `<span>${estilo[0]}</span>`}<b>${esc(J.n)}</b></div>` : ''}
    <div class="jdifs"><div class="jdif d-${dif.id} on"><b>${dif.n}</b><small>${dif.d}</small><i>hasta +${tope(J, dif.id)}</i></div></div>
    <p class="jreg-t">📋 Reglas</p><ul class="jreglas">${reglas(id, dif).map((x) => `<li>${x}</li>`).join('')}${['trivia', 'versiculo', 'quien'].includes(id) ? `<li>${dif.id === 'experto' ? '🌟 En Extremo <b>no se pueden usar estrellas</b>.' : dif.id === 'facil' ? '🌟 En Fácil no hacen falta estrellas: las ayudas no cuestan.' : `🌟 <b>Estrellas: tienes ${comodines()}</b>. Como la estrella que guio a los magos (Mateo 2:9), úsala en una ayuda <span class="tnar">naranja</span> para guiarte a la respuesta sin que la pregunta valga la mitad.`} Se ganan con 7 días de racha, un juego perfecto en Difícil o los 5 juegos perfectos en Intermedio (máximo 10).</li>` : ''}</ul>
    <p class="aviso" style="text-align:left">${aviso || `Tienes <b>un intento al día</b>. Si sales a la mitad, cuenta como jugado.${demo ? ' (En esta vista previa puedes repetir.)' : ''}`}</p><button class="btn" id="jempezar">Empezar</button>`;
  ponerDif(dif);
  caja.querySelector('#jempezar').onclick = () => {
    jugando = true; t0 = Date.now();
    if (semilla != null) { Math.random = rng(semilla); enReto = true; }
    JUGAR[id](caja, dif, terminar, extra);
  };
  s.addEventListener('click', (e) => {
    if ((full || e.target !== s) && !e.target.closest('.x, .x2')) return;
    if (jugando && !confirmarSalida(s)) return;
    if (jugando) terminar(0, 'Saliste antes de terminar');
    soltarAzar(); s.remove();
  });
  document.body.append(s);
}

// Pregunta dentro de la hoja (sin ventanas del navegador)
function confirmarSalida(s) {
  if (s.dataset.salir) return true;
  s.dataset.salir = '1';
  const d = document.createElement('div'); d.className = 'toast mal largo'; d.innerHTML = '<span class="ti">!</span><span>Si sales ahora cuenta como jugado con 0 puntos. Toca otra vez para salir.</span>';
  document.body.append(d); setTimeout(() => { d.remove(); delete s.dataset.salir; }, 3000);
  return false;
}

// Modo en vivo: preguntas de trivia iguales para todos los de la sala (misma semilla)
export function preguntasVivo(semilla, n = 7, nivel = 2, extra = []) {
  const r = rng(semilla), base = [...TRIVIA.map(([q, ok, m1, m2, m3, cita, niv, exacta]) => ({ q, ok, m: [m1, m2, m3], cita: exacta || cita, nivel: niv })), ...extra];
  return mezclar(base, r).sort((a, b) => Math.abs((a.nivel || 2) - nivel) - Math.abs((b.nivel || 2) - nivel)).slice(0, n)
    .map((x) => ({ q: x.q, ok: x.ok, cita: x.cita, ops: mezclar([x.ok, ...x.m.filter(Boolean)], r) }));
}
