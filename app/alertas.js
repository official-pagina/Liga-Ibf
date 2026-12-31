import { normalizar } from '../filtro.js';
// ---------- Frases de riesgo en los chats (Obed 2026-12-22) ----------
// No bloquean el mensaje: le avisan al líder para que lo revise, y a quien lo recibe en privado le recuerdan que puede reportarlo.
// Es una ayuda, no entiende el contexto: puede fallar en los dos sentidos.
export const RIESGOS = {
  ayuda: ['💛', 'Puede necesitar ayuda'],
  secreto: ['🤫', 'Pide guardar un secreto'],
  borrar: ['🧹', 'Pide borrar mensajes'],
  foto: ['📷', 'Pide fotos o video'],
  solas: ['🚪', 'Pregunta si está solo o busca verse a solas'],
  cuerpo: ['⚠️', 'Habla del cuerpo o de la ropa'],
  lugar: ['📍', 'Pregunta dónde vive o dónde estudia'],
  edad: ['🎂', 'Pregunta la edad'],
  contacto: ['📱', 'Pide teléfono o hablar por otro lado'],
  dinero: ['💰', 'Ofrece dinero o regalos'],
};
const FRASES = {
  ayuda: ['me quiero morir', 'quiero morirme', 'me quiero matar', 'quiero matarme', '(quitarme|quitarte) la vida', 'no quiero (vivir|seguir viviendo)', 'ya no quiero vivir', 'suicid\\w*', '(quiero|voy a) (cortarme|lastimarme|hacerme dano)', 'me (corto|lastimo) (los|las|a proposito)', 'me (pegan|golpean) en (mi|la) casa', 'me (tocaron|toco) (sin|donde)'],
  secreto: ['no (le|les) (digas|cuentes|vayas a decir) (a nadie|a tus?|nada)', 'no se lo (digas|cuentes)', 'no (digas|cuentes) nada', 'que nadie (sepa|se entere|se de cuenta)', '(nuestro|un) secreto', '(guarda|guardame|guardas) (el|un) secreto', 'sin que (se enteren?|sepan?|lo sepan?) (tus?|nadie)', 'solo entre (tu y yo|nosotros)', 'tus (papas|padres) no (tienen que|deben) (saber|enterarse)', 'que tus? (papas?|padres|mama) no (se enteren?|sepan?)'],
  borrar: ['(borra|borralo|borrame|elimina) (este|estos|el|los|la|esta|todo) ?(chat|mensajes?|conversacion)?'],
  foto: ['(manda|mandame|mandas|envia|enviame|envias|pasa|pasame|pasas) (una|otra|tu|tus|mas|la|unas)? ?(foto|fotos|fotito|selfie|video|videos)', 'quiero (ver )?(una|tu|tus) (foto|fotos|video)', '(una )?foto (tuya|de tu cuerpo)', '(prende|enciende) (tu|la) camara', '(hacemos|hagamos|haces) (una )?videollamada'],
  solas: ['(?<!no )(estas|te quedas|vas a estar) (solo|sola|solito|solita)', 'a solas', '(solo|solos) (tu y yo|nosotros dos)', '(ven|vente|vienes|venir) (solo|sola)', 'no hay nadie en (tu|mi) casa', '(ven|vente|vienes) a mi casa'],
  cuerpo: ['que (traes|llevas) puesto', 'tu (cuerpo|cuerpito)', 'como estas vestid[oa]', '(quitate|sin) (la )?(ropa|blusa|playera)', '(estas|eres) muy (sexy|sensual)', 'eres muy madur[oa] para tu edad'],
  lugar: ['(en )?donde vives', '(dame|cual es|pasame) tu (direccion|ubicacion)', '(mandame|pasame|comparteme) (tu|la) ubicacion', '(en|a) que (escuela|secundaria|prepa|primaria) (vas|estudias|estas)', '(paso|voy) por ti'],
  edad: ['cuantos anos tienes', 'que edad tienes', 'cual es tu edad', 'eres menor de edad'],
  contacto: ['(dame|pasame|mandame|me das|me pasas) tu (numero|cel|celular|telefono|correo)', '(hablemos|hablamos|escribeme|mejor) por (otro lado|otra app|mensaje|telefono)'],
  dinero: ['te (doy|deposito|transfiero|mando|regalo) (dinero|una recarga|saldo|un regalo|un celular)', 'te compro (algo|lo que quieras|un)'],
};
const EXP = Object.entries(FRASES).map(([k, l]) => [k, new RegExp(`(?<![a-z0-9])(?:${l.join('|')})(?![a-z0-9])`)]);
export function riesgo(t) {
  const n = normalizar(t).replace(/[^a-z0-9]+/g, ' ').replace(/\b(porfa|porfis|por favor|pls)\b/g, ' ').replace(/ +/g, ' ').trim();
  return EXP.find(([, r]) => r.test(n))?.[0] || '';
}
