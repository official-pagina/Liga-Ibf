// ---------- Juegos del día ----------
// Cada juego se juega una vez al día. El día cambia a las 12:00 a.m. (hora del centro de México, UTC-6).
export const hoy = () => Math.floor((Date.now() - 6 * 36e5) / 864e5);

export const JUEGOS = [
  { id: 'trivia', n: 'Trivia bíblica', d: '5 preguntas sobre la Biblia', max: 3, pts: '1 a 3' },
  { id: 'versiculo', n: 'Completa el versículo', d: 'Elige la palabra que falta', max: 4, pts: '2 a 4' },
  { id: 'libros', n: 'Ordena los libros', d: 'Toca los libros en el orden de la Biblia', max: 5, pts: '1 a 5' },
  { id: 'memorama', n: 'Memorama bíblico', d: 'Encuentra las parejas', max: 4, pts: '2 a 4' },
  { id: 'quien', n: '¿Quién soy?', d: 'Adivina 5 personajes con pistas', max: 3, pts: '1 a 3' },
];

const LIBROS = ['Génesis', 'Éxodo', 'Levítico', 'Números', 'Deuteronomio', 'Josué', 'Jueces', 'Rut', '1 Samuel', '2 Samuel', '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas', 'Esdras', 'Nehemías', 'Ester', 'Job', 'Salmos', 'Proverbios', 'Eclesiastés', 'Cantares', 'Isaías', 'Jeremías', 'Lamentaciones', 'Ezequiel', 'Daniel', 'Oseas', 'Joel', 'Amós', 'Abdías', 'Jonás', 'Miqueas', 'Nahúm', 'Habacuc', 'Sofonías', 'Hageo', 'Zacarías', 'Malaquías',
  'Mateo', 'Marcos', 'Lucas', 'Juan', 'Hechos', 'Romanos', '1 Corintios', '2 Corintios', 'Gálatas', 'Efesios', 'Filipenses', 'Colosenses', '1 Tesalonicenses', '2 Tesalonicenses', '1 Timoteo', '2 Timoteo', 'Tito', 'Filemón', 'Hebreos', 'Santiago', '1 Pedro', '2 Pedro', '1 Juan', '2 Juan', '3 Juan', 'Judas', 'Apocalipsis'];

// [pregunta, correcta, incorrecta, incorrecta, incorrecta, dónde leerlo]
const TRIVIA = [
  ['¿Cuántos libros tiene la Biblia?', '66', '72', '60', '39', 'el índice de tu Biblia'],
  ['¿Cuál es el primer libro del Nuevo Testamento?', 'Mateo', 'Hechos', 'Juan', 'Génesis', 'el índice de tu Biblia'],
  ['¿Cuál es el último libro de la Biblia?', 'Apocalipsis', 'Judas', 'Malaquías', 'Hechos', 'el índice de tu Biblia'],
  ['¿Quién construyó el arca?', 'Noé', 'Abraham', 'Moisés', 'Jonás', 'Génesis 6'],
  ['¿Quién venció al gigante Goliat?', 'David', 'Saúl', 'Sansón', 'Josué', '1 Samuel 17'],
  ['¿En qué pueblo nació Jesús?', 'Belén', 'Nazaret', 'Jerusalén', 'Capernaum', 'Mateo 2'],
  ['¿Quién fue tragado por un gran pez?', 'Jonás', 'Elías', 'Pedro', 'Daniel', 'Jonás 1'],
  ['¿Quién negó a Jesús tres veces?', 'Pedro', 'Judas', 'Tomás', 'Juan', 'Lucas 22'],
  ['¿Quién fue el primer rey de Israel?', 'Saúl', 'David', 'Salomón', 'Samuel', '1 Samuel 10'],
  ['¿A quién llamó Dios desde una zarza que ardía?', 'Moisés', 'Josué', 'Aarón', 'José', 'Éxodo 3'],
  ['¿Cuántos días y noches llovió en el diluvio?', '40', '7', '12', '100', 'Génesis 7'],
  ['¿A quién echaron al foso de los leones?', 'Daniel', 'José', 'Jeremías', 'Elías', 'Daniel 6'],
  ['¿Cuál fue el primer milagro de Jesús?', 'Convertir el agua en vino', 'Caminar sobre el agua', 'Sanar a un ciego', 'Multiplicar los panes', 'Juan 2'],
  ['¿En qué lugar fue la boda donde Jesús hizo su primer milagro?', 'Caná de Galilea', 'Betania', 'Jericó', 'Nazaret', 'Juan 2'],
  ['¿Por cuántas piezas de plata entregó Judas a Jesús?', '30', '10', '50', '100', 'Mateo 26'],
  ['¿Quién fue la madre del profeta Samuel?', 'Ana', 'Sara', 'Rebeca', 'Raquel', '1 Samuel 1'],
  ['¿A quién apedrearon mientras veía los cielos abiertos?', 'Esteban', 'Pablo', 'Santiago', 'Pedro', 'Hechos 7'],
  ['¿Quién guió al pueblo cuando cayeron los muros de Jericó?', 'Josué', 'Moisés', 'Gedeón', 'David', 'Josué 6'],
  ['¿Cómo se llamaba el hermano de Moisés?', 'Aarón', 'Caleb', 'Josué', 'Leví', 'Éxodo 4'],
  ['¿Quién fue el padre de Juan el Bautista?', 'Zacarías', 'José', 'Simeón', 'Elí', 'Lucas 1'],
  ['¿Quién se subió a un árbol para ver a Jesús?', 'Zaqueo', 'Nicodemo', 'Bartimeo', 'Mateo', 'Lucas 19'],
  ['¿En qué monte descendió Dios ante el pueblo para dar su ley?', 'Sinaí', 'Carmelo', 'Monte de los Olivos', 'Ararat', 'Éxodo 19'],
  ['¿Qué nombre le puso Dios a Sarai, esposa de Abraham?', 'Sara', 'Rebeca', 'Lea', 'Rut', 'Génesis 17'],
  ['¿Qué discípulo dijo que no creería hasta ver las heridas de Jesús?', 'Tomás', 'Felipe', 'Andrés', 'Pedro', 'Juan 20'],
  ['¿Qué rey pidió a Dios sabiduría para gobernar?', 'Salomón', 'Roboam', 'Ezequías', 'Josías', '1 Reyes 3'],
  ['¿Con cuántos panes y peces alimentó Jesús a los cinco mil?', '5 panes y 2 peces', '7 panes y 3 peces', '12 panes y 1 pez', '2 panes y 5 peces', 'Juan 6'],
  ['¿Cuántos apóstoles escogió Jesús?', '12', '7', '10', '70', 'Lucas 6'],
  ['¿Qué profeta subió al cielo en un torbellino, con un carro de fuego?', 'Elías', 'Eliseo', 'Isaías', 'Enoc', '2 Reyes 2'],
  ['¿A quién le dijo Dios: "Vete de tu tierra y de tu parentela"?', 'Abram', 'Isaac', 'Jacob', 'Lot', 'Génesis 12'],
  ['¿Cómo se llamaba el hijo que Abraham tuvo con Sara?', 'Isaac', 'Ismael', 'Jacob', 'José', 'Génesis 21'],
  ['¿Quién vendió su primogenitura por un guiso?', 'Esaú', 'Jacob', 'Rubén', 'Caín', 'Génesis 25'],
  ['¿Quién soñó con una escalera que llegaba al cielo?', 'Jacob', 'José', 'Daniel', 'Abraham', 'Génesis 28'],
  ['¿Qué hizo Dios el séptimo día?', 'Reposó', 'Creó al hombre', 'Creó la luz', 'Creó los animales', 'Génesis 2'],
  ['¿Quién mató a su hermano Abel?', 'Caín', 'Set', 'Esaú', 'Lamec', 'Génesis 4'],
  ['¿En qué se convirtió la mujer de Lot cuando miró atrás?', 'En estatua de sal', 'En piedra', 'En polvo', 'En ceniza', 'Génesis 19'],
  ['¿Cómo se llamaba el pan que Dios daba a Israel en el desierto?', 'Maná', 'Pan de vida', 'Ázimo', 'Codorniz', 'Éxodo 16'],
  ['¿Qué mujer escondió a los espías en Jericó?', 'Rahab', 'Débora', 'Rut', 'Jezabel', 'Josué 2'],
  ['¿Con cuántos hombres venció Gedeón a los madianitas?', '300', '1000', '12', '40', 'Jueces 7'],
  ['¿Qué profetisa juzgaba a Israel debajo de una palmera?', 'Débora', 'Ana', 'Miriam', 'Ester', 'Jueces 4'],
  ['¿Quién dijo: "tu pueblo será mi pueblo, y tu Dios mi Dios"?', 'Rut', 'Noemí', 'Ester', 'Orfa', 'Rut 1'],
  ['¿Quién ungió a David como rey?', 'Samuel', 'Natán', 'Elí', 'Saúl', '1 Samuel 16'],
  ['¿Cómo se llamaba el hijo de Saúl, gran amigo de David?', 'Jonatán', 'Absalón', 'Abner', 'Salomón', '1 Samuel 18'],
  ['¿Qué rey edificó el templo de Jehová en Jerusalén?', 'Salomón', 'David', 'Saúl', 'Ezequías', '1 Reyes 6'],
  ['¿Qué profeta era alimentado por cuervos junto a un arroyo?', 'Elías', 'Eliseo', 'Jonás', 'Jeremías', '1 Reyes 17'],
  ['¿En qué monte desafió Elías a los profetas de Baal?', 'Carmelo', 'Sinaí', 'Sion', 'Ararat', '1 Reyes 18'],
  ['¿Qué general sirio fue sanado de lepra en el río Jordán?', 'Naamán', 'Goliat', 'Sísara', 'Abner', '2 Reyes 5'],
  ['¿Cuántas veces se zambulló Naamán en el Jordán?', '7', '3', '1', '12', '2 Reyes 5'],
  ['¿A quiénes echaron al horno de fuego por no adorar la estatua?', 'Sadrac, Mesac y Abed-nego', 'Pedro, Jacobo y Juan', 'Daniel y sus padres', 'Moisés, Aarón y Hur', 'Daniel 3'],
  ['¿Quién pidió permiso al rey para reconstruir los muros de Jerusalén?', 'Nehemías', 'Esdras', 'Daniel', 'Zorobabel', 'Nehemías 2'],
  ['¿Qué hombre perdió casi todo y aun así no pecó contra Dios?', 'Job', 'Jonás', 'Lot', 'Saúl', 'Job 1'],
  ['¿Quién bautizó a Jesús?', 'Juan el Bautista', 'Pedro', 'Juan el apóstol', 'Andrés', 'Mateo 3'],
  ['¿En qué río fue bautizado Jesús?', 'Jordán', 'Nilo', 'Éufrates', 'Jaboc', 'Mateo 3'],
  ['¿Cuántos días ayunó Jesús en el desierto?', '40', '7', '3', '12', 'Mateo 4'],
  ['¿Cómo empieza la oración que Jesús enseñó a sus discípulos?', 'Padre nuestro que estás en los cielos', 'Señor mío y Dios mío', 'Jehová es mi pastor', 'Bendice, alma mía', 'Mateo 6'],
  ['¿Qué trabajo tenía Mateo cuando Jesús lo llamó?', 'Cobrador de impuestos', 'Pescador', 'Carpintero', 'Pastor', 'Mateo 9'],
  ['En la parábola, ¿quién ayudó al hombre herido en el camino?', 'Un samaritano', 'Un sacerdote', 'Un levita', 'Un soldado', 'Lucas 10'],
  ['¿Quién lavó los pies de los discípulos?', 'Jesús', 'Pedro', 'María', 'Juan', 'Juan 13'],
  ['¿Qué hermana se sentó a los pies de Jesús a escuchar su palabra?', 'María', 'Marta', 'Ana', 'Salomé', 'Lucas 10'],
  ['¿A quién obligaron a llevar la cruz de Jesús?', 'Simón de Cirene', 'Pedro', 'José de Arimatea', 'Barrabás', 'Lucas 23'],
  ['¿Qué gobernador romano entregó a Jesús para ser crucificado?', 'Poncio Pilato', 'Herodes', 'César', 'Félix', 'Mateo 27'],
  ['¿A qué preso soltaron en lugar de Jesús?', 'Barrabás', 'Pablo', 'Pedro', 'Silas', 'Mateo 27'],
  ['¿Quién estaba en la cárcel de Filipos con Pablo cuando cantaban a Dios?', 'Silas', 'Bernabé', 'Pedro', 'Timoteo', 'Hechos 16'],
  ['¿Cómo se llamaba el apóstol Pablo antes?', 'Saulo', 'Simón', 'Bernabé', 'Silas', 'Hechos 9'],
  ['¿Cuál es el primer fruto del Espíritu que menciona Gálatas?', 'Amor', 'Gozo', 'Paz', 'Fe', 'Gálatas 5'],
  ['En la armadura de Dios, ¿qué es la espada del Espíritu?', 'La palabra de Dios', 'La fe', 'La oración', 'La verdad', 'Efesios 6'],
  ['¿Quién caminó con Dios y desapareció porque Dios se lo llevó?', 'Enoc', 'Elías', 'Matusalén', 'Noé', 'Génesis 5'],
];

// [cita, texto, palabra que falta, incorrecta, incorrecta, incorrecta]
const VERSOS = [
  ['Juan 3:16', 'Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.', 'unigénito', 'primogénito', 'amado', 'escogido'],
  ['Filipenses 4:13', 'Todo lo puedo en Cristo que me fortalece.', 'fortalece', 'ayuda', 'guía', 'sostiene'],
  ['Salmos 23:1', 'Jehová es mi pastor; nada me faltará.', 'pastor', 'rey', 'amigo', 'guía'],
  ['Romanos 6:23', 'Porque la paga del pecado es muerte, mas la dádiva de Dios es vida eterna en Cristo Jesús Señor nuestro.', 'dádiva', 'promesa', 'corona', 'palabra'],
  ['Josué 1:9', 'Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.', 'valiente', 'fuerte', 'fiel', 'prudente'],
  ['Proverbios 3:5', 'Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia.', 'prudencia', 'sabiduría', 'fuerza', 'opinión'],
  ['Salmos 119:105', 'Lámpara es a mis pies tu palabra, y lumbrera a mi camino.', 'Lámpara', 'Luz', 'Guía', 'Espada'],
  ['Efesios 2:8', 'Porque por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios;', 'gracia', 'obras', 'amor', 'ley'],
  ['Juan 14:6', 'Jesús le dijo: Yo soy el camino, y la verdad, y la vida; nadie viene al Padre, sino por mí.', 'camino', 'pastor', 'pan', 'rey'],
  ['Génesis 1:1', 'En el principio creó Dios los cielos y la tierra.', 'principio', 'comienzo', 'inicio', 'tiempo'],
  ['Mateo 6:33', 'Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.', 'primeramente', 'siempre', 'diariamente', 'también'],
  ['Isaías 40:31', 'pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.', 'águilas', 'palomas', 'aves', 'ángeles'],
  ['Hebreos 11:1', 'Es, pues, la fe la certeza de lo que se espera, la convicción de lo que no se ve.', 'certeza', 'esperanza', 'promesa', 'prueba'],
  ['Salmos 46:1', 'Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.', 'amparo', 'escudo', 'castillo', 'consuelo'],
  ['Romanos 10:13', 'porque todo aquel que invocare el nombre del Señor, será salvo.', 'invocare', 'buscare', 'amare', 'conociere'],
  ['Mateo 5:14', 'Vosotros sois la luz del mundo; una ciudad asentada sobre un monte no se puede esconder.', 'luz', 'sal', 'esperanza', 'voz'],
  ['1 Juan 1:9', 'Si confesamos nuestros pecados, él es fiel y justo para perdonar nuestros pecados, y limpiarnos de toda maldad.', 'confesamos', 'reconocemos', 'lloramos', 'olvidamos'],
  ['Hechos 16:31', 'Ellos dijeron: Cree en el Señor Jesucristo, y serás salvo, tú y tu casa.', 'Cree', 'Confía', 'Ora', 'Clama'],
];

const PAREJAS = [['Noé', 'El arca'], ['David', 'Goliat'], ['Moisés', 'El mar Rojo'], ['Daniel', 'Los leones'], ['Jonás', 'El gran pez'], ['Pedro', 'Pescador'], ['José', 'Túnica de colores'], ['Sansón', 'Su gran fuerza'], ['Zaqueo', 'El sicómoro'], ['Ester', 'La reina'], ['Elías', 'Carro de fuego'], ['Pablo', 'Camino a Damasco']];

// [personaje, pista 1 (difícil), pista 2, pista 3 (fácil), 3 opciones incorrectas, dónde leerlo]
const QUIEN = [
  ['Moisés', 'De bebé me escondieron en una canasta en el río.', 'Dios me habló desde una zarza que ardía.', 'Guié al pueblo de Israel a través del mar Rojo.', 'Aarón', 'Josué', 'José', 'Éxodo 2 y 3'],
  ['David', 'Fui pastor de las ovejas de mi padre.', 'Tocaba el arpa para el rey Saúl.', 'Vencí a un gigante con una honda y una piedra.', 'Salomón', 'Saúl', 'Samuel', '1 Samuel 16 y 17'],
  ['Jonás', 'Huí de lo que Dios me mandó hacer.', 'Me subí a un barco que iba a Tarsis.', 'Pasé tres días dentro de un gran pez.', 'Elías', 'Pablo', 'Jeremías', 'Jonás 1'],
  ['Noé', 'Mi familia y yo éramos ocho personas.', 'Dios me mandó a meter animales de dos en dos.', 'Construí un arca antes del diluvio.', 'Abraham', 'Moisés', 'Lot', 'Génesis 6 y 7'],
  ['Pedro', 'Era pescador junto con mi hermano Andrés.', 'Caminé sobre el agua por un momento.', 'Negué a Jesús tres veces antes de que cantara el gallo.', 'Juan', 'Tomás', 'Santiago', 'Mateo 14 y 26'],
  ['Daniel', 'Me llevaron cautivo a Babilonia siendo joven.', 'Interpreté los sueños del rey Nabucodonosor.', 'Dios cerró la boca de los leones para protegerme.', 'José', 'Ezequiel', 'Elías', 'Daniel 1 y 6'],
  ['Ester', 'Me crio mi primo Mardoqueo.', 'Llegué a ser reina en Persia.', 'Arriesgué mi vida para salvar a mi pueblo, los judíos.', 'Rut', 'Débora', 'María', 'Ester 2 y 4'],
  ['José', 'Mi padre Jacob me regaló una túnica de colores.', 'Mis hermanos me vendieron como esclavo.', 'Llegué a gobernar en Egipto.', 'Benjamín', 'Moisés', 'Daniel', 'Génesis 37 y 41'],
  ['Zaqueo', 'Era jefe de los cobradores de impuestos.', 'Era pequeño de estatura.', 'Me subí a un árbol para ver pasar a Jesús.', 'Mateo', 'Nicodemo', 'Bartimeo', 'Lucas 19'],
  ['Pablo', 'Antes perseguía a los cristianos.', 'Quedé ciego en el camino a Damasco.', 'Escribí muchas cartas del Nuevo Testamento.', 'Pedro', 'Esteban', 'Bernabé', 'Hechos 9'],
  ['Sansón', 'Fui nazareo desde que nací.', 'Maté a un león con mis propias manos.', 'Perdí mi fuerza cuando me cortaron el cabello.', 'Gedeón', 'Goliat', 'David', 'Jueces 14 y 16'],
  ['Rut', 'Era moabita.', 'Le dije a mi suegra: "tu Dios será mi Dios".', 'Recogí espigas en el campo de Booz.', 'Ester', 'Noemí', 'Sara', 'Rut 1 y 2'],
  ['Abraham', 'Salí de Ur de los caldeos.', 'Dios cambió mi nombre.', 'Fui padre de Isaac a los cien años.', 'Isaac', 'Jacob', 'Noé', 'Génesis 12, 17 y 21'],
  ['Elías', 'Me alimentaron cuervos junto a un arroyo.', 'Desafié a los profetas de Baal en el monte Carmelo.', 'Subí al cielo en un torbellino.', 'Eliseo', 'Isaías', 'Moisés', '1 Reyes 17 y 18, 2 Reyes 2'],
  ['María', 'Era una joven de Nazaret, desposada con José.', 'El ángel Gabriel me visitó.', 'Fui la madre de Jesús.', 'Elisabet', 'Marta', 'Ana', 'Lucas 1 y 2'],
  ['Juan el Bautista', 'Mi padre fue el sacerdote Zacarías.', 'Me vestía de pelo de camello y comía langostas y miel silvestre.', 'Bauticé a Jesús en el río Jordán.', 'Juan el apóstol', 'Elías', 'Pedro', 'Lucas 1 y Mateo 3'],
  ['Adán', 'Fui formado del polvo de la tierra.', 'Puse nombre a todos los animales.', 'Fui el primer hombre.', 'Noé', 'Set', 'Caín', 'Génesis 2'],
  ['Salomón', 'Mi padre fue el rey David.', 'Pedí a Dios sabiduría en lugar de riquezas.', 'Edifiqué el templo en Jerusalén.', 'David', 'Roboam', 'Saúl', '1 Reyes 3 y 6'],
  ['Gedeón', 'Estaba sacudiendo el trigo cuando el ángel de Jehová me habló.', 'Puse un vellón de lana para pedir una señal.', 'Vencí a los madianitas con 300 hombres.', 'Sansón', 'Josué', 'Barac', 'Jueces 6 y 7'],
  ['Josué', 'Fui servidor de Moisés.', 'Fui uno de los doce espías y di un buen informe.', 'Guié al pueblo cuando cayeron los muros de Jericó.', 'Caleb', 'Aarón', 'Gedeón', 'Números 14 y Josué 6'],
  ['Samuel', 'Mi madre Ana oró mucho por mí.', 'Dios me llamó de noche cuando era niño.', 'Ungí a Saúl y a David como reyes.', 'Elí', 'Natán', 'Eliseo', '1 Samuel 1, 3 y 16'],
  ['Nicodemo', 'Era fariseo y principal entre los judíos.', 'Fui a ver a Jesús de noche.', 'Jesús me dijo que era necesario nacer de nuevo.', 'Zaqueo', 'José de Arimatea', 'Gamaliel', 'Juan 3'],
  ['Lázaro', 'Mis hermanas eran Marta y María.', 'Vivía en Betania.', 'Jesús me resucitó después de cuatro días.', 'Bartimeo', 'Nicodemo', 'Jairo', 'Juan 11'],
  ['Tomás', 'Me decían el Dídimo.', 'No estaba con los discípulos cuando Jesús se les apareció.', 'Dije: "¡Señor mío, y Dios mío!"', 'Felipe', 'Pedro', 'Andrés', 'Juan 20'],
  ['Esteban', 'Fui escogido para servir a las mesas.', 'Estaba lleno de fe y del Espíritu Santo.', 'Me apedrearon mientras veía los cielos abiertos.', 'Felipe', 'Pablo', 'Bernabé', 'Hechos 6 y 7'],
  ['Eva', 'Fui formada de una costilla.', 'La serpiente me engañó.', 'Soy la madre de todos los vivientes.', 'Sara', 'Rebeca', 'Raquel', 'Génesis 2 y 3'],
  ['Jacob', 'Nací agarrado del talón de mi hermano.', 'Soñé con una escalera que llegaba al cielo.', 'Dios cambió mi nombre a Israel.', 'Esaú', 'Isaac', 'José', 'Génesis 25, 28 y 32'],
  ['Débora', 'Fui profetisa y juez de Israel.', 'Juzgaba bajo una palmera.', 'Fui a la batalla con Barac contra Sísara.', 'Ester', 'Rut', 'Miriam', 'Jueces 4'],
  ['Bartimeo', 'Era ciego y pedía limosna junto al camino.', 'Estaba a la salida de Jericó.', 'Gritaba: "¡Hijo de David, ten misericordia de mí!"', 'Zaqueo', 'Lázaro', 'Nicodemo', 'Marcos 10'],
];

// Números al azar que son iguales para todos el mismo día
function rng(sem) { let a = sem >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mezclar(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Toma n elementos del día: el orden es fijo y avanza cada día, así no se repiten hasta acabar la lista
function delDia(lista, n, sal) {
  if (!lista.length) return [];
  const orden = mezclar(lista, rng(sal)), ini = (hoy() * n) % orden.length;
  return Array.from({ length: Math.min(n, orden.length) }, (_, k) => orden[(ini + k) % orden.length]);
}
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
export function reloj(caja, segs, acabo) {
  caja.insertAdjacentHTML('afterbegin', `<div class="jreloj"><i style="animation-duration:${segs}s"></i><span>${segs}</span></div>`);
  const t0 = Date.now(), el = caja.querySelector('.jreloj span');
  const id = setInterval(() => {
    if (!el.isConnected) return clearInterval(id);
    const q = Math.max(0, segs - Math.floor((Date.now() - t0) / 1000)); el.textContent = q;
    if (Date.now() - t0 >= segs * 1000) { clearInterval(id); acabo(); }
  }, 200);
  return () => { clearInterval(id); caja.querySelector('.jreloj')?.classList.add('parado'); };
}

function opciones(caja, rondas, titulo, puntosPor, fin, segs) {
  let k = 0, bien = 0; const leer = [];
  const paso = () => {
    if (k >= rondas.length) return fin(puntosPor(bien), `${bien} de ${rondas.length} correctas`, [...new Set(leer)]);
    const R = rondas[k];
    caja.innerHTML = `<p class="jprog">${titulo} ${k + 1} de ${rondas.length}</p>${R.html}<div class="jops">${R.ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    const fallo = (txt, elegida) => {
      caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); leer.push(R.cita);
      caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descubre la respuesta en <b>${esc(R.cita)}</b></p><button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
      caja.querySelector('#jsig').onclick = () => { k++; paso(); };
      ponerReporte(caja, { juego: titulo === 'Pregunta' ? 'Trivia bíblica' : 'Completa el versículo', pregunta: R.txt, elegida, correcta: R.ok, cita: R.cita });
    };
    const parar = reloj(caja, segs, () => fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)'));
    caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
      parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      if (b.dataset.o === R.ok) { bien++; b.classList.add('bien'); R.despues && caja.insertAdjacentHTML('beforeend', R.despues); return setTimeout(() => { k++; paso(); }, R.despues ? 2200 : 1100); }
      b.classList.add('mal'); fallo('No es esa.', b.dataset.o);
    });
  };
  paso();
}

// Trivia del día: primero las preguntas que agregó el líder (5 por día, desde el día siguiente a que las agregó, en orden),
// y el resto se llena con la lista fija, que avanza cada día y no se repite hasta acabarse.
const diaDe = (t) => Math.floor((t - 6 * 36e5) / 864e5);
export function triviaDeHoy(extra = []) {
  const d = hoy(), propias = []; let dia = -1, usados = 0;
  [...extra].sort((a, b) => (a.creado || 0) - (b.creado || 0)).forEach((q) => {
    const min = diaDe(q.creado || 0) + 1;
    if (min > dia) { dia = min; usados = 0; }
    if (usados === 5) { dia++; usados = 0; }
    usados++; if (dia === d) propias.push(q);
  });
  const base = TRIVIA.map(([q, ok, m1, m2, m3, cita]) => ({ q, ok, m: [m1, m2, m3], cita }));
  return [...propias, ...delDia(base, 5, 11)].slice(0, 5);
}
export const totalTrivia = () => TRIVIA.length;

const JUGAR = {
  trivia(caja, r, fin, extra) {
    const qs = triviaDeHoy(extra.trivia || []).map(({ q, ok, m, cita }) => ({ html: `<h3 class="jq">${esc(q)}</h3>`, txt: q, ok, cita, ops: mezclar([ok, ...m], r) }));
    opciones(caja, qs, 'Pregunta', (b) => (b === 5 ? 3 : b >= 3 ? 2 : b >= 1 ? 1 : 0), fin, 5);
  },
  versiculo(caja, r, fin) {
    const vs = delDia(VERSOS, 3, 23).map(([cita, txt, ok, ...m]) => ({ cita, txt: txt.replace(ok, '_____'),
      html: `<blockquote class="jverso">${esc(txt).replace(new RegExp(`(^|[^\\p{L}])${ok}(?![\\p{L}])`, 'u'), '$1<span class="hueco">_____</span>')}<cite>${esc(cita)}</cite></blockquote>`,
      ok, ops: mezclar([ok, ...m], r),
      despues: `<p class="jcompleto">${esc(txt)}</p>`,
    }));
    opciones(caja, vs, 'Versículo', (b) => [0, 2, 3, 4][b], fin, 10);
  },
  libros(caja, r, fin) {
    const sel = mezclar(LIBROS.map((_, i) => i), r).slice(0, 5), orden = [...sel].sort((a, b) => a - b), botones = mezclar(sel, r);
    let k = 0, err = 0;
    const pintar = () => {
      caja.innerHTML = `<p class="jprog">Toca los libros del primero al último, según el orden de la Biblia</p>
        <ol class="jorden">${orden.map((i, j) => `<li class="${j < k ? 'ok' : ''}">${j < k ? esc(LIBROS[i]) : '?'}</li>`).join('')}</ol>
        <div class="jops">${botones.map((i) => `<button class="jop" data-i="${i}" ${orden.indexOf(i) < k ? 'hidden' : ''}>${esc(LIBROS[i])}</button>`).join('')}</div>
        <p class="jprog">Errores: ${err}</p>`;
      caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
        if (+b.dataset.i === orden[k]) { k++; if (k === orden.length) return fin([5, 4, 3][err] ?? 1, err ? `Lo lograste con ${err} error${err > 1 ? 'es' : ''}` : '¡Perfecto, sin errores!'); pintar(); }
        else { err++; b.classList.add('mal'); setTimeout(pintar, 500); }
      });
    };
    pintar();
  },
  memorama(caja, r, fin) {
    const pares = delDia(PAREJAS, 6, 53), cartas = mezclar(pares.flatMap((p, i) => [{ t: p[0], p: i }, { t: p[1], p: i }]), r);
    let abiertas = [], hechas = new Set(), intentos = 0, espera = false;
    const pintar = () => {
      caja.innerHTML = `<p class="jprog">Une cada personaje con lo que le corresponde · Intentos: ${intentos}</p><div class="jmemo">${cartas.map((c, i) => `<button class="carta${hechas.has(c.p) ? ' hecha' : abiertas.includes(i) ? ' abierta' : ''}" data-i="${i}">${hechas.has(c.p) || abiertas.includes(i) ? esc(c.t) : '?'}</button>`).join('')}</div>`;
      caja.querySelectorAll('.carta').forEach((b) => b.onclick = () => {
        const i = +b.dataset.i; if (espera || hechas.has(cartas[i].p) || abiertas.includes(i)) return;
        abiertas.push(i);
        if (abiertas.length === 2) {
          intentos++; const [a, c] = abiertas;
          if (cartas[a].p === cartas[c].p) { hechas.add(cartas[a].p); abiertas = []; if (hechas.size === pares.length) return fin(intentos <= 8 ? 4 : intentos <= 11 ? 3 : 2, `Terminaste en ${intentos} intentos`); }
          else { espera = true; setTimeout(() => { abiertas = []; espera = false; pintar(); }, 900); }
        }
        pintar();
      });
    };
    pintar();
  },
  quien(caja, r, fin) {
    const rondas = delDia(QUIEN, 5, 37), leer = [];
    let k = 0, total = 0, n = 1;
    const sig = () => { k++; n = 1; if (k < rondas.length) return pintar(); const p = total >= 13 ? 3 : total >= 8 ? 2 : total >= 3 ? 1 : 0; fin(p, `Acertaste ${rondas.length - leer.length} de ${rondas.length} personajes`, leer); };
    const pintar = () => {
      const [ok, p1, p2, p3, m1, m2, m3, cita] = rondas[k], pistas = [p1, p2, p3], ops = mezclar([ok, m1, m2, m3], rng(hoy() * 13 + k));
      caja.innerHTML = `<p class="jprog">Personaje ${k + 1} de ${rondas.length} · Mientras menos pistas uses, más puntos (${[3, 2, 1][n - 1]} si aciertas ahora)</p>
        <ol class="jpistas">${pistas.slice(0, n).map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
        ${n < 3 ? '<button class="btn sec" id="jmas">Ver otra pista</button>' : ''}
        <div class="jops">${ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      const mas = caja.querySelector('#jmas'); if (mas) mas.onclick = () => { n++; pintar(); };
      caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
        caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); mas && (mas.disabled = true);
        if (b.dataset.o === ok) { b.classList.add('bien'); total += [3, 2, 1][n - 1]; return setTimeout(sig, 900); }
        b.classList.add('mal'); leer.push(cita);
        caja.insertAdjacentHTML('beforeend', `<p class="jleer">No es ese personaje. 📖 Descúbrelo en <b>${esc(cita)}</b></p><button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
        caja.querySelector('#jsig').onclick = sig;
        ponerReporte(caja, { juego: '¿Quién soy?', pregunta: pistas.join(' / '), elegida: b.dataset.o, correcta: ok, cita });
      });
    };
    pintar();
  },
};

// Abre un juego. guardar(puntos, resumen) se llama una sola vez, al terminar o al salir antes de tiempo.
export function abrirJuego(id, guardar, { demo, extra = {}, full, estilo, arte } = {}) {
  const J = JUEGOS.find((x) => x.id === id), r = rng(hoy() * 97 + JUEGOS.indexOf(J) * 7919);
  let jugando = false, guardado = false;
  const s = document.createElement('div'); s.className = full ? 'sheet full' : 'sheet';
  s.innerHTML = full
    ? `<div role="dialog" aria-modal="true" style="--c1:${estilo[1]};--c2:${estilo[2]}"><div class="mj-top jg"><button class="mj-back x2" aria-label="Volver">‹</button><h2>${estilo[0]} ${esc(J.n)}</h2><span class="mj-pts">hasta +${J.max}</span></div><div class="juego"></div></div>`
    : `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:26px">${esc(J.n)}</h2><p style="color:var(--gold);font-weight:800;margin:6px 0 12px">Hasta +${J.max} puntos</p><div class="juego"></div></div>`;
  const caja = s.querySelector('.juego');
  const terminar = async (p, resumen, leer = []) => {
    if (guardado) return; guardado = true; jugando = false;
    caja.innerHTML = `<div class="jfin"><b>${p > 0 ? '¡Bien hecho!' : '¡Buen intento!'}</b><span>${esc(resumen)}</span><strong>${p > 0 ? `+${p}` : '0'} puntos</strong>${leer.length ? `<p class="jleer">📖 Para descubrir las respuestas, lee: <b>${leer.map(esc).join(' · ')}</b></p>` : ''}<small>Vuelve mañana para jugar otra vez.</small><button class="btn" id="jcerrar">Listo</button></div>`;
    caja.querySelector('#jcerrar').onclick = () => s.remove();
    try { await guardar(p, resumen); } catch (x) { console.error(x); caja.querySelector('small').textContent = 'No se pudieron guardar los puntos. Revisa tu internet.'; }
  };
  caja.innerHTML = `${full ? `<div class="jintro">${arte ? `<div class="jintro-art">${arte}</div>` : `<span>${estilo[0]}</span>`}<b>${esc(J.n)}</b></div>` : ''}<p>${esc(J.d)}.</p><p class="aviso" style="text-align:left">Tienes <b>un intento al día</b>. Si sales a la mitad, cuenta como jugado.${demo ? ' (En esta vista previa puedes repetir.)' : ''}</p><button class="btn" id="jempezar">Empezar</button>`;
  caja.querySelector('#jempezar').onclick = () => { jugando = true; JUGAR[id](caja, r, terminar, extra); };
  s.addEventListener('click', (e) => {
    if ((full || e.target !== s) && !e.target.closest('.x, .x2')) return;
    if (jugando && !confirmarSalida(s)) return;
    if (jugando) terminar(0, 'Saliste antes de terminar');
    s.remove();
  });
  document.body.append(s);
}

// Pregunta dentro de la hoja (sin ventanas del navegador)
function confirmarSalida(s) {
  if (s.dataset.salir) return true;
  s.dataset.salir = '1';
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = 'Si sales ahora cuenta como jugado con 0 puntos. Toca otra vez para salir.';
  document.body.append(d); setTimeout(() => { d.remove(); delete s.dataset.salir; }, 3000);
  return false;
}
