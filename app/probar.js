import { S, D } from './estado.js';
import { esc } from './utiles.js';
import { amigosDe } from './comunidad.js';
import { NOMBRE } from './cofre.js';
// ---------- Primera insignia Beta Tester: probar cada cosa del juego, aunque sea una vez (Obed 2026-12-24) ----------
// Se guarda en miembros.prob (lista de ids; las reglas no dejan quitar ni inventar otros). Casi todo se reconoce solo con los datos que ya tiene la app,
// así que a quien ya jugaba también se le cuenta. La Arena no va porque se abre hasta Oro; tampoco los eventos ni traer un invitado, porque no siempre se puede.
const mio = (l) => (l || []).some((p) => p.uid === S.yo.uid), reac = (l) => (l || []).some((p) => p.reac && S.yo.uid in p.reac);
const jugo = (id, n) => () => !!S.juegos?.[id] || (S.movs || []).some((m) => m.uid === S.yo.uid && String(m.tarea).startsWith(`Juego: ${n}`));
const mision = (t) => () => (S.envios || []).some((e) => e.tarea === t && e.estado !== 'rechazado');
const j = (id, e, t, n = t) => ({ id, e, t, ir: 'mj', ya: jugo(id, n) }), m = (id, e, t) => ({ id, e, t, ir: 'mis', ya: mision(id) });
const GRUPOS = [
  ['Minijuegos', [j('trivia', '❓', 'Trivia bíblica'), j('versiculo', '📝', 'Completa el versículo'), j('libros', '📚', 'Ordena los libros'), j('memorama', '🃏', 'Memorama', 'Memorama bíblico'), j('quien', '🕵️', '¿Quién soy?'), j('cofre', '🎁', `Abrir el ${NOMBRE.toLowerCase()}`, `${NOMBRE} del día`)]],
  ['Misiones', [m('biblia', '📖', 'Leer la Biblia'), m('iglesia', '⛪', 'Ir a un culto'), m('evangelizar', '🚶', 'Ganancia de almas'), m('alma', '🗣️', 'Testificar')]],
  ['Comunidad', [{ id: 'pub', e: '📸', t: 'Publicar algo', ir: 'pub', ya: () => !!S.misPubs?.length || mio(S.estados) },
    { id: 'amistad', e: '🤝', t: 'Tener un amigo', ir: 'amigos', ya: () => amigosDe(S.yo.uid).length > 0 },
    { id: 'chat', e: '💬', t: 'Escribir en el chat', ir: 'chats', ya: () => (S.chats || []).some((c) => c.ult?.u === S.yo.uid) },
    { id: 'reac', e: '❤️', t: 'Reaccionar', ir: 'pub', ya: () => reac(S.pubs) || reac(S.estados) },
    { id: 'perfil', e: '🎨', t: 'Arreglar tu perfil', ir: 'perfil', ya: () => !!(S.yo.frase || S.yo.versoFav || S.yo.foto || S.yo.emoji || S.yo.portada) }]],
];
const COSAS = GRUPOS.flatMap(([, l]) => l);
export const TOTAL = COSAS.length;
const guardadas = (u) => COSAS.filter((c) => Array.isArray(u.prob) && u.prob.includes(c.id)).length;
export const completa = (u) => guardadas(u) === TOTAL;
export const cuantas = () => guardadas(S.yo);
const vio = new Set(); // lo que la app no puede reconocer después, como reaccionar a un mensaje del chat
export const probo = (id) => { vio.add(`${S.yo.uid} ${id}`); };
let intento = 0;
// Guarda lo nuevo que ya probó. alCompletar: solo cuando con esto termina la lista
export function revisarProbadas(alCompletar) {
  if (completa(S.yo) || Date.now() - intento < 5e3) return;
  const ya = S.yo.prob || [], nuevas = COSAS.filter((c) => !ya.includes(c.id) && (vio.has(`${S.yo.uid} ${c.id}`) || c.ya())).map((c) => c.id); if (!nuevas.length) return;
  intento = Date.now(); const prob = [...ya, ...nuevas];
  D.perfil(S.yo.uid, { prob }).then(() => { intento = 0; if (completa({ prob })) alCompletar(); }).catch((x) => console.error(x));
}
export const barraProbar = () => { const n = cuantas(); return `<span class="bt-av"><i style="width:${n / TOTAL * 100}%"></i></span><b class="bt-ll">Llevas ${n} de ${TOTAL}</b>`; };
// La lista. Al tocar una cosa lleva a donde se hace (app/ir-a.js)
export const listaProbar = (foto) => `<div class="bp-c">${foto}<div><h3>Conviértete en Beta Tester</h3><p>Prueba cada cosa del juego, aunque sea una vez, y gana tu primera insignia.</p></div></div>${barraProbar()}${GRUPOS.map(([t, l]) => `<h5>${t}</h5><div class="bp-g${l.length === 4 ? ' dos' : ''}">${l.map((c) => { const si = (S.yo.prob || []).includes(c.id); return `<button type="button" data-ira="${c.ir}" class="${si ? 'ya' : ''}" aria-label="${esc(c.t)}${si ? ', ya lo probaste' : ''}"><span aria-hidden="true">${c.e}</span><small>${esc(c.t)}</small></button>`; }).join('')}</div>`).join('')}<button class="btn" data-bt="x">Entendido</button>`;
export const TODAS = COSAS.map((c) => c.id); // para la vista previa
