import { firebaseConfig } from '../config.js';
// ---------- INTERRUPTOR de los dos cofres: el del mes y el de llegar a cada liga ----------
// 'prueba' = solo en la página de prueba (en línea no sale, no guarda ni descarga nada) · 'si' = para todos · 'no' = apagados
// Para prenderlos: poner 'si', subir la versión de sw.js y publicar ANTES las reglas de Firestore de los cofres
export const COFRES = 'prueba';
let hojas = false;
export const usaHoja = () => { if (hojas || typeof document === 'undefined') return; hojas = true; document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="cofre-mes.css">'); };
export function cofresOn() { const si = COFRES === 'si' || (COFRES === 'prueba' && !firebaseConfig); if (si) usaHoja(); return si; }
// ---------- Fondos y marcos que salen de los cofres (Obed 2026-12-25) ----------
// d1 a d12: dibujos de cada mes · p1 a p12: paisajes bíblicos de cada mes · g0 a g7: el de llegar a cada liga (con marco desde Cristal)
// l1 a l12: marco animado de Leyenda de cada mes · l0: el de llegar a Leyenda. Imágenes en cofre/c/ (ideas-cofre-del-mes/borrador/recursos.py)
const DIBUJOS = ['En el principio', 'Jardín de rosas', 'Entrada a Jerusalén', 'Jonás y el gran pez', 'Moisés en el río', 'David y Goliat', 'Los muros de Jericó', 'La promesa a Abraham', 'Lámpara y rollos', 'Castillo fuerte', 'La viña', 'Gloria en las alturas'];
const PAISAJES = ['El huerto del Edén', 'El valle de Sarón', 'Jerusalén', 'El mar de Jonás', 'El río Nilo', 'El valle de Ela', 'Jericó', 'El encinar de Mamre', 'Las cuevas de los rollos', 'La fortaleza del desierto', 'La viña y su torre', 'Belén'];
const LLEGAR = ['Cañón', 'Montañas nevadas', 'Bosque de otoño', 'Viñedos', 'Noche en el desierto', 'Atardecer en el mar', 'Oasis', 'Aurora'];
const MARCOS = ['', '', '', 'Marco de los viñedos', 'Marco del desierto', 'Marco del mar', 'Marco del oasis', 'Marco de la aurora'], MES = ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const num = (id) => +id.slice(1);
export const cartaOk = (id) => typeof id === 'string' && /^([dp]([1-9]|1[0-2])|g[0-7]|l([0-9]|1[0-2]))$/.test(id);
export const nombreFondo = (id) => (id[0] === 'g' ? LLEGAR[num(id)] : (id[0] === 'd' ? DIBUJOS : PAISAJES)[num(id) - 1]);
export const nombreMarco = (id) => (id[0] === 'l' ? (num(id) ? `Marco de Leyenda de ${MES[num(id)]}` : 'Marco de Leyenda') : id[0] === 'g' ? MARCOS[num(id)] : nombreFondo(id));
export const urlFondo = (id) => `cofre/c/f-${id}.${id[0] === 'd' ? 'svg' : 'webp'}`;
export const urlMarco = (id) => `cofre/c/m-${id}.webp`;
// Marco alrededor de una foto redonda: va dentro de una caja cuadrada; la foto ocupa el 58.6% del centro. sola = sin figura
export const vMarco = (id, sola = false) => (id[0] === 'l'
  ? `<i class="cmr cmr-l" style="background-image:url(${urlMarco(id)})"></i><i class="cmr cmr-l r" style="background-image:url(${urlMarco(id)})"></i><i class="cmr" style="background:url(${urlMarco(id)}) ${sola ? 100 : 50}% 0/300% 100%"></i>`
  : `<i class="cmr" style="background:url(${urlMarco(id)}) ${sola ? 100 : 0}% 0/200% 100%"></i>`);

// Lo ganado, según los cofres abiertos: { fondos: [{ id, c }], marcos: [{ id, c }] } (c = el cofre del que salió: 'm202701' o 'l4')
export const claveCofre = (c) => (c.mes ? `m${c.mes}` : `l${c.liga}`);
export function ganado(cofres = []) {
  const fondos = [], marcos = [];
  for (const x of cofres) {
    const c = claveCofre(x), l = (x.cartas || []).filter(cartaOk);
    l.forEach((id) => { if (id[0] !== 'l') fondos.push({ id, c }); if (id[0] === 'l' || x.liga >= 3) marcos.push({ id, c }); });
  }
  return { fondos, marcos };
}
// Las dos cartas del mes: el paisaje bíblico de ese mes y otra al azar entre los dibujos y los paisajes de meses pasados que no tiene.
// En su primer cofre salen las dos de ese mes. El azar sale de la cuenta y el mes: cerrar la app no lo cambia
export function parDelMes(mes, uid, cofres = [], desde = 202701) {
  const n = mes % 100, tengo = new Set(cofres.flatMap((c) => c.cartas || [])), falta = (id) => !tengo.has(id), pasados = [];
  if (!cofres.some((c) => c.mes)) return [`p${n}`, `d${n}`];
  for (let m = desde; m < mes && pasados.length < 12; m = m % 100 === 12 ? m + 89 : m + 1) pasados.push(`p${m % 100}`);
  const bolsa = [...DIBUJOS.map((_, i) => `d${i + 1}`), ...pasados].filter((id, i, l) => falta(id) && id !== `p${n}` && l.indexOf(id) === i), par = falta(`p${n}`) ? [`p${n}`] : [];
  let h = 2166136261; for (const x of `${uid}_${mes}`) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0;
  while (par.length < 2 && bolsa.length) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; par.push(...bolsa.splice(h % bolsa.length, 1)); }
  return par;
}
// Premios de cada liga (Bronce a Leyenda). El Día extra que no cabe (máximo 2 guardados) se vuelve 1 estrella
export const ESTRELLAS = [1, 1, 2, 2, 4, 5, 6, 7], DIAS = [0, 0, 0, 0, 1, 1, 2, 2];
export function premiosDe(liga, guardados) { const dias = Math.max(0, Math.min(DIAS[liga], 2 - guardados)); return { dias, estrellas: ESTRELLAS[liga] + DIAS[liga] - dias }; }
// Marco que trae puesto alguien (miembros.marco = { id, c, s }) y fondo ganado de una publicación (fondoCofre = { id, c })
export const marcoDe = (u) => (cofresOn() && cartaOk(u?.marco?.id) ? `<span class="av-m">${vMarco(u.marco.id, !!u.marco.s)}</span>` : '');
export const fondoCofre = (p) => (cofresOn() && cartaOk(p?.fondoCofre?.id) && p.fondoCofre.id[0] !== 'l' ? p.fondoCofre.id : '');
