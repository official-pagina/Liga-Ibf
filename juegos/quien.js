import { mezclar, rng, dondeLeer, esc, puedeComodin, alLlegarRegalo, botonComodin, EST_REG, usarComodin, ponerReporte, primeroLeer, reloj, ronda, usoAyuda, verde } from './comun.js';
import { tocaEstrella, estrellaSorpresa, quitarDorado } from './estrella-sorpresa.js';
import { sonar } from '../app/sonidos.js';
import { grupoDe, quienExtra } from '../juegos.js';
// ---------- ¿Quién soy?: personajes y juego ----------
export const QUIEN_EXACTA = {'Caín':'Génesis 4:8','Goliat':'1 Samuel 17:49','Sara':'Génesis 21:2','Aarón':'Éxodo 32:4','Judas Iscariote':'Mateo 26:15','Saúl':'1 Samuel 18:11','Marta':'Lucas 10:41','Mateo':'Mateo 9:9','Booz':'Rut 4:10','Noemí':'Rut 1:20','Silas':'Hechos 16:25','Cornelio':'Hechos 10:44','Enoc':'Génesis 5:24','Matusalén':'Génesis 5:27','Melquisedec':'Génesis 14:18','Jael':'Jueces 4:21','Barac':'Jueces 4:14','Jefté':'Jueces 11:34','Elí':'1 Samuel 4:18','Jonatán':'1 Samuel 18:3','Mefi-boset':'2 Samuel 9:7','Urías':'2 Samuel 11:15','Natán':'2 Samuel 12:7','Absalón':'2 Samuel 18:9','Naamán':'2 Reyes 5:14','Giezi':'2 Reyes 5:27','Jezabel':'2 Reyes 9:36','Acab':'1 Reyes 22:34','Jehú':'2 Reyes 9:20','Uzías':'2 Crónicas 26:19','Zorobabel':'Zacarías 4:6','Ananías':'Hechos 9:17','Moisés':'Éxodo 14:21-22','David':'1 Samuel 17:49-50','Jonás':'Jonás 1:17','Noé':'Génesis 6:14','Pedro':'Mateo 26:69-75','Daniel':'Daniel 6:22','Ester':'Ester 4:16','José':'Génesis 41:41','Zaqueo':'Lucas 19:2-4','Pablo':'Hechos 9:3-8','Sansón':'Jueces 16:17-19','Rut':'Rut 2:2-3','Abraham':'Génesis 21:5','Elías':'2 Reyes 2:11','María':'Lucas 1:30-31','Juan el Bautista':'Mateo 3:13-16','Adán':'Génesis 2:7','Salomón':'1 Reyes 6:14','Josué':'Josué 6:20','Samuel':'1 Samuel 16:13','Lázaro':'Juan 11:39-44','Tomás':'Juan 20:28','Eva':'Génesis 3:20','Jacob':'Génesis 32:28'};
// Niveles de ¿Quién soy? (Obed 2026-12-22): 20 personajes DIFERENTES por nivel: 1 Fácil, 2 Intermedio, 3 Difícil, 4 Extremo.
export const NIVEL_QUIEN = { facil: [1], medio: [2], dificil: [3], experto: [4] };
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
  ['Gedeón', 'Estaba sacudiendo el trigo cuando el ángel de Jehová me habló.', 'Puse un vellón de lana para pedir una señal.', 'Vencí a los madianitas con 300 hombres.', 'Sansón', 'Josué', 'Barac', 'Jueces 6 y 7', 2],
  ['Josué', 'Fui servidor de Moisés.', 'Fui uno de los doce espías y di un buen informe.', 'Guié al pueblo cuando cayeron los muros de Jericó.', 'Caleb', 'Aarón', 'Gedeón', 'Números 14 y Josué 6', 2],
  ['Samuel', 'Mi madre Ana oró mucho por mí.', 'Dios me llamó de noche cuando era niño.', 'Ungí a Saúl y a David como reyes.', 'Elí', 'Natán', 'Eliseo', '1 Samuel 1, 3 y 16', 2],
  ['Nicodemo', 'Era fariseo y principal entre los judíos.', 'Fui a ver a Jesús de noche.', 'Jesús me dijo que era necesario nacer de nuevo.', 'Zaqueo', 'José de Arimatea', 'Gamaliel', 'Juan 3', 2],
  ['Lázaro', 'Mis hermanas eran Marta y María.', 'Vivía en Betania.', 'Jesús me resucitó después de cuatro días.', 'Bartimeo', 'Nicodemo', 'Jairo', 'Juan 11', 2],
  ['Tomás', 'Me decían el Dídimo.', 'No estaba con los discípulos cuando Jesús se les apareció.', 'Dije: "¡Señor mío, y Dios mío!"', 'Felipe', 'Pedro', 'Andrés', 'Juan 20', 2],
  ['Esteban', 'Fui escogido para servir a las mesas.', 'Estaba lleno de fe y del Espíritu Santo.', 'Me apedrearon mientras veía los cielos abiertos.', 'Felipe', 'Pablo', 'Bernabé', 'Hechos 6 y 7', 2],
  ['Eva', 'Fui formada de una costilla.', 'La serpiente me engañó.', 'Soy la madre de todos los vivientes.', 'Sara', 'Rebeca', 'Raquel', 'Génesis 2 y 3', 1],
  ['Jacob', 'Nací agarrado del talón de mi hermano.', 'Soñé con una escalera que llegaba al cielo.', 'Dios cambió mi nombre a Israel.', 'Esaú', 'Isaac', 'José', 'Génesis 25, 28 y 32', 2],
  ['Débora', 'Fui profetisa y juez de Israel.', 'Juzgaba bajo una palmera.', 'Fui a la batalla con Barac contra Sísara.', 'Ester', 'Rut', 'Hulda', 'Jueces 4', 2],
  ['Bartimeo', 'Era ciego y pedía limosna junto al camino.', 'Estaba a la salida de Jericó.', 'Gritaba: "¡Hijo de David, ten misericordia de mí!"', 'Zaqueo', 'Lázaro', 'Nicodemo', 'Marcos 10', 2],
  ['Eliseo', 'Estaba arando con doce yuntas de bueyes cuando me llamaron.', 'Pedí una doble porción del espíritu de mi maestro.', 'Recogí el manto de Elías cuando subió al cielo.', 'Elías', 'Isaías', 'Eliú', '1 Reyes 19 y 2 Reyes 2', 2],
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
  ['Rahab', 'Mi casa estaba sobre el muro de la ciudad.', 'Escondí a dos espías entre manojos de lino.', 'Até un cordón de grana a mi ventana.', 'Débora', 'Jael', 'Dalila', 'Josué 2 y 6', 2],
  ['Josías', 'Comencé a reinar a los ocho años.', 'En mi reinado hallaron el libro de la ley en el templo.', 'Celebré una pascua como no se había hecho desde los tiempos de los jueces.', 'Ezequías', 'Joás', 'Uzías', '2 Reyes 22 y 23', 3],
  ['Priscila', 'Llegué de Italia con mi esposo cuando Claudio mandó salir de Roma a los judíos.', 'Mi esposo Aquila y yo hacíamos tiendas, igual que Pablo.', 'Con mi esposo le explicamos más exactamente el camino de Dios a Apolos.', 'Lidia', 'Dorcas', 'Febe', 'Hechos 18', 3],
  ['Elisabet', 'Era descendiente de Aarón.', 'Mi esposo quedó mudo por no creer al ángel.', 'La criatura saltó en mi vientre al oír el saludo de María.', 'Ana', 'Sara', 'María Magdalena', 'Lucas 1', 3],
  ['Isaac', 'Mi padre tenía cien años cuando nací.', 'Mi padre me llevó a un monte para ofrecerme, pero Dios proveyó un carnero.', 'Ya viejo y ciego, bendije a Jacob creyendo que era Esaú.', 'Ismael', 'Jacob', 'José', 'Génesis 21, 22 y 27', 2],
  ['Mardoqueo', 'Descubrí un plan para matar al rey Asuero.', 'Amán preparó una horca para colgarme, pero el rey me honró.', 'Crié como hija a mi prima Ester.', 'Nehemías', 'Daniel', 'Esdras', 'Ester 2, 6 y 7', 3],
  ['Apolos', 'Era judío, natural de Alejandría.', 'Era elocuente y poderoso en las Escrituras.', 'Pablo escribió que él plantó y yo regué, pero Dios dio el crecimiento.', 'Silas', 'Tito', 'Bernabé', 'Hechos 18 y 1 Corintios 3', 3],
  // ---- Nuevos (Obed 2026-12-22) ----
  ['Caín', 'Fui el primer hijo de Adán y Eva.', 'Era labrador de la tierra.', 'Maté a mi hermano Abel.', 'Abel', 'Set', 'Noé', 'Génesis 4', 1],
  ['Goliat', 'Era un gigante filisteo de Gat.', 'Desafiaba a los escuadrones de Israel.', 'Un joven pastor me derribó con una piedra.', 'Saúl', 'Sansón', 'Abner', '1 Samuel 17', 1],
  ['Sara', 'Fui esposa de Abraham.', 'Me reí cuando escuché que tendría un hijo.', 'Fui madre de Isaac en mi vejez.', 'Rebeca', 'Raquel', 'Eva', 'Génesis 18 y 21', 1],
  ['Aarón', 'Fui hermano de Moisés.', 'Hablaba por Moisés delante de Faraón.', 'Hice un becerro de oro.', 'Moisés', 'Josué', 'Caleb', 'Éxodo 4 y 32', 1],
  ['Judas Iscariote', 'Fui uno de los doce discípulos.', 'Guardaba la bolsa del dinero.', 'Entregué a Jesús por treinta piezas de plata.', 'Pedro', 'Tomás', 'Juan', 'Juan 12 y Mateo 26', 1],
  ['Saúl', 'Era de la tribu de Benjamín y más alto que todo el pueblo.', 'Fui el primer rey de Israel.', 'Le arrojé una lanza a David mientras tocaba el arpa.', 'David', 'Jonatán', 'Samuel', '1 Samuel 9, 10 y 18', 2],
  ['Marta', 'Vivía en Betania.', 'Me afanaba con muchos quehaceres mientras mi hermana escuchaba a Jesús.', 'Jesús resucitó a mi hermano Lázaro.', 'María', 'Elisabet', 'Ana', 'Lucas 10 y Juan 11', 2],
  ['Mateo', 'Era publicano.', 'Estaba sentado en el banco de los tributos cuando Jesús me dijo: Sígueme.', 'Fui uno de los doce apóstoles.', 'Zaqueo', 'Tomás', 'Felipe', 'Mateo 9 y 10', 2],
  ['Booz', 'Era pariente de Elimelec y un hombre rico.', 'Mandé a mis criados dejar caer espigas para una moabita.', 'Redimí la heredad de Noemí y tomé por mujer a Rut.', 'Obed', 'Elimelec', 'Isaí', 'Rut 2 y 4', 3],
  ['Noemí', 'Me fui a Moab con mi esposo y mis dos hijos.', 'Dije: No me llaméis Noemí, sino llamadme Mara.', 'Mi nuera Rut no me quiso dejar.', 'Rut', 'Orfa', 'Ana', 'Rut 1', 3],
  ['Silas', 'Fui compañero de Pablo en su segundo viaje.', 'Me azotaron y me metieron en el cepo en Filipos.', 'A medianoche cantaba himnos a Dios con Pablo en la cárcel.', 'Bernabé', 'Timoteo', 'Lucas', 'Hechos 15 y 16', 3],
  ['Cornelio', 'Era centurión de la compañía llamada la Italiana.', 'Un ángel me dijo que hiciera venir a Pedro.', 'El Espíritu Santo cayó sobre los de mi casa mientras Pedro hablaba.', 'Felipe', 'Bernabé', 'Julio', 'Hechos 10', 3],
  ['Enoc', 'Fui padre de Matusalén.', 'Caminé con Dios trescientos años.', 'Desaparecí, porque me llevó Dios.', 'Set', 'Enós', 'Lamec', 'Génesis 5', 4],
  ['Matusalén', 'Mi padre fue Enoc.', 'Fui abuelo de Noé.', 'Viví novecientos sesenta y nueve años.', 'Lamec', 'Enoc', 'Jared', 'Génesis 5', 4],
  ['Melquisedec', 'Fui rey de Salem.', 'Fui sacerdote del Dios Altísimo.', 'Saqué pan y vino a Abram, y él me dio los diezmos de todo.', 'Abimelec', 'Jetro', 'Lot', 'Génesis 14', 4],
  ['Jael', 'Era mujer de Heber ceneo.', 'Sísara me pidió agua y le di leche.', 'Le metí una estaca por las sienes a Sísara.', 'Débora', 'Rahab', 'Dalila', 'Jueces 4', 4],
  ['Barac', 'Débora me llamó para pelear contra Sísara.', 'Dije que solo iría si Débora iba conmigo.', 'Descendí del monte de Tabor con diez mil hombres.', 'Gedeón', 'Jefté', 'Sansón', 'Jueces 4', 4],
  ['Jefté', 'Era galaadita, esforzado y valeroso.', 'Mis hermanos me echaron de la casa de mi padre.', 'Hice un voto a Jehová, y al volver salió a recibirme mi hija.', 'Gedeón', 'Barac', 'Otoniel', 'Jueces 11', 4],
  ['Elí', 'Fui sacerdote en Silo.', 'Pensé que Ana estaba ebria cuando oraba.', 'Caí hacia atrás y me desnuqué al oír que el arca fue tomada.', 'Samuel', 'Natán', 'Eliseo', '1 Samuel 1 y 4', 4],
  ['Jonatán', 'Mi padre fue el rey Saúl.', 'Subí con mi paje de armas contra la guarnición de los filisteos.', 'Hice pacto con David, porque lo amaba como a sí mismo.', 'Absalón', 'Abner', 'Mefi-boset', '1 Samuel 14 y 18', 4],
  ['Mefi-boset', 'Era hijo de Jonatán.', 'Quedé lisiado de los pies cuando mi nodriza huyó conmigo.', 'El rey David me hizo comer siempre a su mesa.', 'Jonatán', 'Is-boset', 'Absalón', '2 Samuel 4 y 9', 4],
  ['Urías', 'Fui heteo.', 'Era uno de los valientes de David.', 'David mandó ponerme al frente de la batalla más recia para que muriera.', 'Joab', 'Natán', 'Abner', '2 Samuel 11', 4],
  ['Natán', 'Fui profeta en tiempos del rey David.', 'Le conté a David la historia de un rico que tomó la única corderita de un pobre.', 'Le dije a David: Tú eres aquel hombre.', 'Gad', 'Samuel', 'Elías', '2 Samuel 12', 4],
  ['Absalón', 'Era hijo del rey David.', 'Robé el corazón de los de Israel.', 'Mi cabeza se enredó en una encina y quedé suspendido.', 'Amnón', 'Adonías', 'Salomón', '2 Samuel 15 y 18', 4],
  ['Naamán', 'Fui general del ejército del rey de Siria.', 'Era leproso.', 'Me zambullí siete veces en el Jordán y quedé limpio.', 'Giezi', 'Ben-adad', 'Hazael', '2 Reyes 5', 4],
  ['Giezi', 'Fui criado de Eliseo.', 'Corrí tras Naamán para pedirle plata y vestidos.', 'La lepra de Naamán se me pegó.', 'Naamán', 'Eliseo', 'Elías', '2 Reyes 5', 4],
  ['Jezabel', 'Fui esposa del rey Acab.', 'Mandé matar a los profetas de Jehová.', 'Me echaron por una ventana y los perros comieron mi carne.', 'Atalía', 'Mical', 'Dalila', '1 Reyes 16 y 18, 2 Reyes 9', 4],
  ['Acab', 'Fui rey de Israel y tomé por mujer a Jezabel.', 'Codicié la viña de Nabot.', 'Un hombre disparó su arco a la ventura y me hirió.', 'Jehú', 'Jeroboam', 'Ocozías', '1 Reyes 16, 21 y 22', 4],
  ['Jehú', 'Un joven profeta me ungió rey de Israel.', 'Me reconocían de lejos porque guiaba mi carro impetuosamente.', 'Mandé echar abajo a Jezabel por la ventana.', 'Acab', 'Joram', 'Jeroboam', '2 Reyes 9', 4],
  ['Uzías', 'Comencé a reinar a los dieciséis años.', 'Me ensoberbecí y entré al templo a quemar incienso.', 'Me brotó la lepra en la frente.', 'Josías', 'Ezequías', 'Joás', '2 Crónicas 26', 4],
  ['Zorobabel', 'Guié a los que volvieron del cautiverio a Jerusalén.', 'Comencé a echar los cimientos de la casa de Dios.', 'Dios me dijo: No con ejército, ni con fuerza, sino con mi Espíritu.', 'Esdras', 'Nehemías', 'Hageo', 'Esdras 3 y Zacarías 4', 4],
  ['Ananías', 'Era discípulo en Damasco.', 'El Señor me mandó a la calle que se llama Derecha.', 'Puse mis manos sobre Saulo y recibió la vista.', 'Bernabé', 'Silas', 'Cornelio', 'Hechos 9', 4],
];

// Lo que sale en verde en las pistas 1 y 2 de cada personaje (la pregunta original no es pista) (Obed 2026-12-27)
export const VERDE_QUIEN = {"Moisés": ["una zarza que ardía", "a través del mar Rojo"],
  "David": ["el arpa para el rey Saúl", "un gigante con una honda y una piedra"],
  "Jonás": ["un barco que iba a Tarsis", "dentro de un gran pez"],
  "Noé": ["animales de dos en dos", "un arca antes del diluvio"],
  "Pedro": ["Caminé sobre el agua", "Negué a Jesús tres veces"],
  "Daniel": ["los sueños del rey Nabucodonosor", "la boca de los leones"],
  "Ester": ["reina en Persia", "salvar a mi pueblo, los judíos"],
  "José": ["me vendieron como esclavo", "gobernar en Egipto"],
  "Zaqueo": ["pequeño de estatura", "Me subí a un árbol"],
  "Pablo": ["ciego en el camino a Damasco", "muchas cartas del Nuevo Testamento"],
  "Sansón": ["Maté a un león", "cuando me cortaron el cabello"],
  "Rut": ["\"tu Dios será mi Dios\"", "el campo de Booz"],
  "Abraham": ["Dios cambió mi nombre", "padre de Isaac"],
  "Elías": ["los profetas de Baal en el monte Carmelo", "en un torbellino"],
  "María": ["El ángel Gabriel me visitó", "la madre de Jesús"],
  "Juan el Bautista": ["langostas y miel silvestre", "Bauticé a Jesús"],
  "Adán": ["nombre a todos los animales", "el primer hombre"],
  "Salomón": ["sabiduría en lugar de riquezas", "Edifiqué el templo en Jerusalén"],
  "Gedeón": ["un vellón de lana", "300 hombres"],
  "Josué": ["uno de los doce espías", "cuando cayeron los muros de Jericó"],
  "Samuel": ["Dios me llamó de noche cuando era niño", "Ungí a Saúl y a David"],
  "Nicodemo": ["ver a Jesús de noche", "nacer de nuevo"],
  "Lázaro": ["Betania", "Jesús me resucitó"],
  "Tomás": ["No estaba con los discípulos", "\"¡Señor mío, y Dios mío!\""],
  "Esteban": ["lleno de fe y del Espíritu Santo", "Me apedrearon"],
  "Eva": ["La serpiente me engañó", "la madre de todos los vivientes"],
  "Jacob": ["una escalera que llegaba al cielo", "mi nombre a Israel"],
  "Débora": ["bajo una palmera", "con Barac contra Sísara"],
  "Bartimeo": ["a la salida de Jericó", "\"¡Hijo de David, ten misericordia de mí!\""],
  "Eliseo": ["una doble porción", "el manto de Elías"],
  "Caleb": ["uno de los doce espías", "Junto con Josué"],
  "Bernabé": ["\"hijo de consolación\"", "Acompañé a Pablo"],
  "Timoteo": ["Desde niño supe las Sagradas Escrituras", "su verdadero hijo en la fe"],
  "Ana": ["el sacerdote Elí pensó que estaba ebria", "dedicar a Dios al hijo que me diera"],
  "Ezequías": ["la sombra retrocedió diez grados", "quince años a mi vida"],
  "Lidia": ["Vendía púrpura", "junto al río en Filipos"],
  "Abigail": ["Llevé comida a David", "Después de la muerte de Nabal"],
  "Jetro": ["Mi hija Séfora se casó con Moisés", "pusiera jueces para ayudarle"],
  "Nehemías": ["los muros de Jerusalén estaban derribados", "reconstruir el muro en cincuenta y dos días"],
  "Jeremías": ["no sabía hablar porque era niño", "una cisterna llena de lodo"],
  "Felipe": ["Prediqué a Cristo en Samaria", "un eunuco etíope"],
  "Rahab": ["Escondí a dos espías", "un cordón de grana a mi ventana"],
  "Josías": ["hallaron el libro de la ley", "Celebré una pascua"],
  "Priscila": ["Mi esposo Aquila", "el camino de Dios a Apolos"],
  "Elisabet": ["Mi esposo quedó mudo", "La criatura saltó en mi vientre"],
  "Isaac": ["Dios proveyó un carnero", "bendije a Jacob creyendo que era Esaú"],
  "Mardoqueo": ["Amán preparó una horca", "mi prima Ester"],
  "Apolos": ["elocuente y poderoso en las Escrituras", "él plantó y yo regué"],
  "Caín": ["labrador de la tierra", "Maté a mi hermano Abel"],
  "Goliat": ["Desafiaba a los escuadrones de Israel", "me derribó con una piedra"],
  "Sara": ["Me reí", "madre de Isaac en mi vejez"],
  "Aarón": ["Hablaba por Moisés", "un becerro de oro"],
  "Judas Iscariote": ["la bolsa del dinero", "treinta piezas de plata"],
  "Saúl": ["el primer rey de Israel", "Le arrojé una lanza a David"],
  "Marta": ["Me afanaba con muchos quehaceres", "mi hermano Lázaro"],
  "Mateo": ["el banco de los tributos", "uno de los doce apóstoles"],
  "Booz": ["dejar caer espigas para una moabita", "tomé por mujer a Rut"],
  "Noemí": ["llamadme Mara", "Mi nuera Rut"],
  "Silas": ["el cepo en Filipos", "cantaba himnos a Dios con Pablo"],
  "Cornelio": ["hiciera venir a Pedro", "El Espíritu Santo cayó sobre los de mi casa"],
  "Enoc": ["Caminé con Dios", "me llevó Dios"],
  "Matusalén": ["abuelo de Noé", "novecientos sesenta y nueve años"],
  "Melquisedec": ["sacerdote del Dios Altísimo", "Saqué pan y vino a Abram"],
  "Jael": ["Sísara me pidió agua", "una estaca por las sienes"],
  "Barac": ["si Débora iba conmigo", "monte de Tabor con diez mil hombres"],
  "Jefté": ["me echaron de la casa de mi padre", "Hice un voto a Jehová"],
  "Elí": ["Pensé que Ana estaba ebria", "me desnuqué al oír que el arca fue tomada"],
  "Jonatán": ["contra la guarnición de los filisteos", "Hice pacto con David"],
  "Mefi-boset": ["lisiado de los pies", "comer siempre a su mesa"],
  "Urías": ["uno de los valientes de David", "al frente de la batalla más recia"],
  "Natán": ["la única corderita de un pobre", "Tú eres aquel hombre"],
  "Absalón": ["Robé el corazón de los de Israel", "Mi cabeza se enredó en una encina"],
  "Naamán": ["leproso", "Me zambullí siete veces en el Jordán"],
  "Giezi": ["Corrí tras Naamán", "La lepra de Naamán se me pegó"],
  "Jezabel": ["matar a los profetas de Jehová", "los perros comieron mi carne"],
  "Acab": ["la viña de Nabot", "disparó su arco a la ventura"],
  "Jehú": ["guiaba mi carro impetuosamente", "Mandé echar abajo a Jezabel"],
  "Uzías": ["quemar incienso", "la lepra en la frente"],
  "Zorobabel": ["los cimientos de la casa de Dios", "No con ejército, ni con fuerza"],
  "Ananías": ["la calle que se llama Derecha", "Puse mis manos sobre Saulo"]};
const letraVerde = (p) => { const m = /letra ("[^"]+")/.exec(p); return m && [m[1]]; };

// Mezclar listas (r = función de números al azar)

export function quien(caja, dif, fin, extra = {}) {
    // Pistas por nivel (Obed 2026-12-21, igual que los otros juegos): Fácil hasta 3, todas gratis. Intermedio hasta 3:
    // las 2 primeras pistas extra DE LA PARTIDA son gratis y después cada una vale la mitad. Difícil: solo 1 pista extra
    // por personaje y siempre vale la mitad (o estrella). Extremo: solo la 1ª pista, sin pistas extra.
    const GQ = grupoDe([...QUIEN, ...quienExtra(extra.quien)], (q) => q[8], dif.id, 5, 'quien', (q) => q[0], NIVEL_QUIEN), rondas = GQ.items, leer = [], maxP = { experto: 1, dificil: 2 }[dif.id] || 3;
    let k = 0, total = 0, n = 1, parar = null, fallosP = 0; const descartadas = new Set();
    // Intermedio: al fallar, si quedan gratis se abre sola la siguiente; si no, se pregunta si quiere otra pista (vale la mitad).
    const medio = dif.id === 'medio', dificil = dif.id === 'dificil'; let gratisQuedan = medio ? 2 : 0, pagadas = 0, pagoEste = false; const naranjas = new Set(), comIdx = new Map(); // comIdx: pistas abiertas con comodín pistas abiertas con comodín, 🌟 propia o EST_REG regalada (no restan)
    // Difícil 5 opciones y Extremo 6 (Obed): las falsas extra se parecen a la buena (misma letra final o inicial,
    // largo parecido) para que no se pueda adivinar por la letra. Se eligen una vez por personaje.
    const nombres = [...new Set([...QUIEN, ...quienExtra(extra.quien)].flatMap((q) => [q[0], q[4], q[5], q[6]]).filter(Boolean))];
    const opsCache = new Map(), extraN = { dificil: 1, experto: 2 }[dif.id] || 0;
    // Pistas de letras ("empieza con" / "termina con"), una posición antes que al principio (Obed 2026-12-21):
    // Fácil: la 3ª siempre es de letras; Intermedio: la 3ª, el 30% de las veces (Obed 2026-12-22);
    // Difícil: la pista extra (2ª), el 70% de las veces. Extremo: sin ayudas. La 1ª ("pregunta original") SIEMPRE es de historia.
    // Sin opciones extra (Fácil/Intermedio) se elige la letra que más opciones falsas comparten, para no regalar la respuesta.
    // Las falsas extra encajan con la letra de la pista.
    const sinAc = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const opsDe = (k, ok, malas) => {
      if (!opsCache.has(k)) {
        const ya = new Set([ok, ...malas].map((x) => x.toLowerCase())), fin = (x) => sinAc(x).slice(-1), ini = (x) => sinAc(x)[0];
        const libres = nombres.filter((x) => !ya.has(x.toLowerCase()));
        const usaLetra = Math.random() < ({ facil: 1, medio: 0.3, dificil: 0.7 }[dif.id] || 0);
        let extra = [], letras = [];
        if (usaLetra) {
          let props = mezclar([
            [(x) => ini(x) === ini(ok), `Mi nombre empieza con la letra "${sinAc(ok)[0].toUpperCase()}".`],
            [(x) => fin(x) === fin(ok), `Mi nombre termina con la letra "${fin(ok)}".`]], Math.random);
          if (!extraN) { const comparten = (f) => malas.filter((x) => x && f(x)).length; if (comparten(props[1][0]) > comparten(props[0][0])) props = props.reverse(); }
          else if (libres.filter(props[0][0]).length < extraN) props = props.reverse();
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
    // Abre la siguiente pista: en Intermedio gasta una gratis o, si ya no hay, vale la mitad; en Difícil siempre vale la mitad
    const abrir = () => { if (medio && gratisQuedan) gratisQuedan--; else if (medio || dificil) { pagadas++; pagoEste = true; naranjas.add(n); } n++; usoAyuda(); pintar(); };
    // Fácil e Intermedio: si fallan, se abre sola la siguiente pista (Obed)
    const otraOportunidad = dif.id === 'facil' || dif.id === 'medio';
    let antesT = 0; const sig = () => { quitarDorado(caja); ronda(k, total - antesT, 3); antesT = total; k++; n = 1; fallosP = 0; pagoEste = false; naranjas.clear(); comIdx.clear(); descartadas.clear(); sorteado = false; pistaEst = ''; if (k < rondas.length) return pintar(); const p = total >= 13 ? 3 : total >= 8 ? 2 : total >= 3 ? 1 : 0; fin(p, `Acertaste ${rondas.length - leer.length} de ${rondas.length} personajes${pagadas ? ` · ${pagadas} ${pagadas > 1 ? 'pistas pagadas' : 'pista pagada'}` : ''}`, leer, total / (3 * rondas.length)); };
    // Estrella sorpresa: se sortea una vez por personaje, en la primera falla (antes de abrir otra pista, para que pueda quedar perfecto).
    // Sigue con el mismo personaje, sin la que ya eligió, y le dice con qué letra empieza (si ya la sabe o no ayuda, con cuál termina).
    let sorteado = false, pistaEst = '';
    const conSorpresa = (elegida, ok, ops, vistas) => {
      if (sorteado) return false; sorteado = true; if (!tocaEstrella()) return false;
      if (elegida) descartadas.add(elegida);
      const ini = sinAc(ok)[0], fin = sinAc(ok).slice(-1), quedan = ops.filter((o) => o !== ok && !descartadas.has(o)), sabe = vistas.some((p) => p.startsWith('Mi nombre empieza con la letra'));
      const usaFin = sabe || (quedan.every((o) => sinAc(o)[0] === ini) && quedan.some((o) => sinAc(o).slice(-1) !== fin));
      pistaEst = `Mi nombre ${usaFin ? `termina con la letra "${fin}"` : `empieza con la letra "${ini.toUpperCase()}"`}.`;
      estrellaSorpresa(() => { if (caja.isConnected) pintar('🌟 ¡Otra oportunidad! Lee la pista'); });
      return true;
    };
    const pintar = (etiqueta = '📖 Lee la pista') => {
      parar?.();
      const [ok, p1, p2, p3, m1, m2, m3, cap] = rondas[k], cita = dondeLeer(dif.id, QUIEN_EXACTA[ok], cap), { ops, letras } = opsDe(k, ok, [m1, m2, m3]), pistas = !letras.length ? [p1, p2, p3].slice(0, maxP) : { facil: [p1, p2, letras[0]], medio: [p1, p2, letras[0]], dificil: [p1, letras[0]] }[dif.id];
      caja.innerHTML = `<p class="jprog">Personaje ${k + 1} de ${rondas.length}</p>
        <ol class="jpistas">${pistas.slice(0, n).map((p, i) => `<li${comIdx.has(i) ? ' class="comodin"' : naranjas.has(i) ? ' class="paga"' : ''}>${comIdx.has(i) ? comIdx.get(i) : ''}${i ? verde(p, letraVerde(p) || (VERDE_QUIEN[ok] ? [VERDE_QUIEN[ok][i - 1]] : [])) : esc(p)}</li>`).join('')}${pistaEst ? `<li class="comodin">🌟 ${verde(pistaEst, letraVerde(pistaEst))}</li>` : ''}</ol>
        ${n < maxP ? `<button class="btn sec${(medio && !gratisQuedan) || dificil ? ' paga' : ''}" id="jmas">Ver otra pista${medio ? ` (${gratisQuedan ? `gratis · te ${gratisQuedan > 1 ? 'quedan 2' : 'queda 1'}` : 'vale la mitad'})` : dificil ? ' (vale la mitad)' : ''}</button>${((medio && !gratisQuedan) || dificil) && puedeComodin(dif) ? botonComodin('jmasc', 'Usa una estrella para guiarte') : ''}` : ''}
        <div class="jops">${ops.map((o) => `<button class="jop${descartadas.has(o) ? ' mal' : ''}" data-o="${esc(o)}"${descartadas.has(o) ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
      // Pista con estrella: propia (🌟) o la que regaló el compañero en equipo (EST_REG)
      const conEstrella = (e) => { const icono = e.currentTarget.textContent.includes('🎁') ? EST_REG : '🌟 '; if (usarComodin()) { comIdx.set(n, icono); n++; usoAyuda(); pintar(); } };
      const masC0 = caja.querySelector('#jmasc'); if (masC0) masC0.onclick = conEstrella;
      // Si a medio personaje llega una estrella regalada, se vuelve a pintar solo el botón (el reloj sigue)
      alLlegarRegalo(() => {
        const si = caja.querySelector('#jsi'), base = si || caja.querySelector('#jmas.paga'); if (!base || base.disabled || !puedeComodin(dif)) return;
        const id = si ? 'jsic' : 'jmasc'; caja.querySelector('#' + id)?.remove();
        base.insertAdjacentHTML('afterend', botonComodin(id, 'Usa una estrella para guiarte')); caja.querySelector('#' + id).onclick = conEstrella;
      });
      const mas = caja.querySelector('#jmas'); if (mas) mas.onclick = abrir;
      const fallo = (txt, elegida) => {
        caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); caja.querySelector('#jmas')?.setAttribute('disabled', ''); caja.querySelector('#jmasc')?.remove();
        leer.push({ q: pistas.slice(0, maxP).join(' · '), cita });
        caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Descúbrelo en <b class="cita">${esc(cita)}</b></p><button class="btn" id="jsig">${k + 1 < rondas.length ? 'Siguiente' : 'Ver resultado'}</button>`);
        caja.querySelector('#jsig').onclick = sig;
        ponerReporte(caja, { juego: '¿Quién soy?', pregunta: pistas.join(' / '), elegida, correcta: ok, cita });
      };
      parar = () => {};
      primeroLeer(caja, 3, () => { parar = reloj(caja, dif.seg, () => {
        // Difícil y Extremo: si se acaba el tiempo, pierde. Fácil e Intermedio: sale la siguiente pista (en Intermedio gasta gratis o vale la mitad)
        if (conSorpresa('', ok, ops, pistas.slice(0, n))) return;
        if (n >= maxP || !otraOportunidad) return fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)');
        abrir();
      }); }, { etiqueta });
      caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
        parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; }); mas && (mas.disabled = true); caja.querySelector('#jmasc')?.setAttribute('disabled', '');
        // Fácil: si lo adivina con cualquier pista cuenta completo; solo es mala si falla con las 3 (Obed)
        if (b.dataset.o === ok) { sonar('correcta'); b.classList.add('bien'); const facil = dif.id === 'facil'; total += pagoEste ? 1.5 : 3; if (facil || !descartadas.size) GQ.pasar(ok); return setTimeout(sig, 900); }
        sonar('mal'); b.classList.add('mal');
        if (conSorpresa(b.dataset.o, ok, ops, pistas.slice(0, n))) return;
        if (otraOportunidad && n < maxP) {
          descartadas.add(b.dataset.o); fallosP++;
          // Fácil siempre, e Intermedio si le quedan gratis: se abre sola la siguiente pista; si no, ¿otra pista? (vale la mitad)
          if (!medio || gratisQuedan) { if (medio) gratisQuedan--; return setTimeout(() => { n++; usoAyuda(); pintar(); }, 900); }
          // Intermedio, segundo error: ¿otra pista (vale la mitad)? Si no, pasa al siguiente
          caja.querySelector('#jmas')?.remove(); caja.querySelector('#jmasc')?.remove(); caja.querySelector('.jreloj')?.remove();
          caja.insertAdjacentHTML('beforeend', `<p class="jleer">¿Quieres usar una pista más? La verás 3 segundos, pero si aciertas, este personaje <b>vale la mitad</b>.</p><div class="jops"><button class="btn paga" id="jsi">Sí, ver pista</button>${puedeComodin(dif) ? botonComodin('jsic', 'Usa una estrella para guiarte') : ''}<button class="btn sec" id="jno">No, siguiente</button></div>`);
          caja.querySelector('#jsi').onclick = () => { pagadas++; pagoEste = true; naranjas.add(n); n++; usoAyuda(); pintar(); };
          const siC = caja.querySelector('#jsic'); if (siC) siC.onclick = conEstrella;
          caja.querySelector('#jno').onclick = () => { caja.querySelector('#jsi').parentElement.remove(); caja.querySelector('.jleer:last-of-type')?.remove(); fallo('No es ese personaje.', b.dataset.o); };
          return;
        }
        fallo('No es ese personaje.', b.dataset.o);
      });
    };
    pintar();
}