// Filtro de nombres (y luego del chat): groserías, teléfonos, redes sociales, letras "de fantasía" (Obed)
// Es una primera barrera: lo que se escape se puede reportar y el líder lo revisa.

// Quita acentos, pasa a minúsculas y cambia números/símbolos que se usan para disfrazar letras
export const normalizar = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const desdisfrazar = (t) => normalizar(t).replace(/[0@4]/g, (c) => ({ 0: 'o', '@': 'a', 4: 'a' }[c])).replace(/1|!/g, 'i').replace(/3/g, 'e').replace(/5|\$/g, 's').replace(/7/g, 't').replace(/(.)\1+/g, '$1');

// Palabras que siempre se bloquean, aunque vengan pegadas a otras ("pendejo123")
const FUERTES = ['pendej', 'verga', 'vagin', 'chinga', 'culer', 'cabron', 'mierda', 'maricon', 'pinche', 'porno', 'zorra', 'mamada', 'ojete', 'putit', 'putas', 'putos', 'follar', 'cogida', 'cojer', 'coger', 'nalgas', 'idiota', 'estupid', 'imbecil', 'malparid', 'hijueputa', 'hdp', 'xxx', 'sexy', 'sexo'];
// Palabras cortas que solo se bloquean si van solas (para no bloquear "computadora" o "disputa")
const SOLAS = ['puta', 'puto', 'joto', 'culo', 'pene', 'perra', 'cono', 'tetas', 'teta', 'wey', 'buey', 'mamon', 'naco', 'gay', 'lesbiana', 'droga', 'mota', 'pito',
  // Apellidos de albur que solo dan doble sentido junto con el nombre ("Rosa Melano", "Elsa Capunta", "Benito Camelo")
  'melano', 'delano', 'capunta', 'camelo', 'tocamelo', 'chupamelo', 'metemelo', 'mamamelo', 'cojeme', 'cogeme', 'rozame', 'sobame', 'tetotas', 'nalgon', 'nalgona', 'ginon', 'baginon', 'vaginon'];
// Albures: frases que se forman al JUNTAR nombre y apellido (se revisa sin espacios) (Obed)
const ALBURES = ['elvergalarga', 'elver galarga', 'vergalarga', 'pacagarte', 'tomasturbado', 'masturba', 'susanahoria', 'deboramelo', 'devoramelo', 'benitocamelo', 'rosamelano', 'lisamelano', 'elsacapunta',
  'elbaginon', 'elvaginon', 'elviolado', 'elvioladon', 'almamarcela', 'zoilacerda', 'zoilavaca', 'lupeludo', 'elpeludo', 'elchorizo', 'elpepino', 'telameto', 'melameto', 'tela meto', 'metelaya', 'aquilaclavo', 'aquilesclavo',
  'dolorescon', 'encarnavales', 'ruthorizo', 'tetecuento', 'chupame', 'mamame', 'tumadre', 'tuputa', 'malcogido', 'elnalgas', 'nalgadas', 'pajero', 'pajera', 'cachondo', 'cachonda', 'calenton', 'tecojo', 'mecojo', 'teculeo', 'telambo'];
const juntar = (t) => desdisfrazar(t).replace(/[^a-z]/g, '');
// Redes sociales y formas de pasar contacto
const REDES = ['whatsapp', 'whats', 'wasap', 'guasap', 'wsp', 'instagram', 'insta', 'facebook', 'face', 'tiktok', 'snapchat', 'snap', 'telegram', 'twitter', 'onlyfans', 'discord', 'messenger', 'gmail', 'hotmail', 'outlook'];

// Emojis con doble sentido o de cosas que no van con la iglesia (Obed): sexuales, alcohol, drogas, armas, apuestas, groseros
export const EMOJIS_MAL = ['🍆', '🍑', '💦', '👅', '🍒', '🌮', '🥵', '😈', '👿', '🍌', '🥒', '🌭', '🌽', '🥕', '🍠', '🐤', '🐥', '🐣', '🍈', '🍉', '😏', '🤤', '🔞', '👙', '💋', '🫦', '👄', '🍺', '🍻', '🍷', '🥂', '🍸', '🍹', '🥃', '🍾', '🍶', '🚬', '🌿', '🍁', '🍃', '💊', '💉', '🍄', '🖕', '💩', '🔫', '💣', '🔪', '🗡️', '⚔️', '☠️', '👹', '👺', '🎰', '🎲', '🃏', '💸', '🌶️', '👉👌', '👌👈'];
export const emojiMalo = (t) => EMOJIS_MAL.find((e) => String(t || '').replace(/\u{FE0F}/gu, '').includes(e.replace(/\u{FE0F}/gu, '')));
const contiene = (t, lista) => lista.find((w) => t.includes(w));
const sola = (t, lista) => lista.find((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(t));
export function problema(t) {
  const d = desdisfrazar(t), n = normalizar(t);
  if (contiene(d, FUERTES) || sola(d, SOLAS)) return 'Tiene una palabra que no se permite.';
  if (contiene(juntar(t), ALBURES.map((w) => w.replace(/\s/g, '')))) return 'Ese nombre tiene doble sentido y no se permite.';
  if (contiene(n.replace(/[^a-z]/g, ''), REDES)) return 'No se permiten nombres de redes sociales.';
  if (/\d{5,}/.test(n.replace(/[\s.\-_]/g, ''))) return 'No se permiten más de 4 números seguidos.';
  if (/(https?:|www\.|\.com|\.net|\.mx)/.test(n)) return 'No se permiten links.';
  return '';
}

// Letras "de fantasía" (𝓓𝓪𝓷𝓲𝓮𝓵, ᗪᗩᑎIEᒪ, Ｄａｎｉｅｌ, Ⓓ…) y otros alfabetos raros
const FANTASIA = /[\u{1D400}-\u{1D7FF}\u{FF00}-\u{FFEF}\u{2460}-\u{24FF}\u{1F100}-\u{1F1FF}\u{1400}-\u{167F}\u{0250}-\u{02AF}\u{1D00}-\u{1DBF}\u{2100}-\u{214F}]/u;
const EMOJI = /\p{Extended_Pictographic}/u;
const cuantos = (t) => [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(t)].length;

// Nombre visible: letras normales (con acentos y ñ), espacios y emojis (Obed: emojis sí aquí). De 2 a 30.
export function validarNombre(t) {
  t = String(t || '').trim().replace(/\s+/g, ' ');
  if (!t) return 'Escribe tu nombre.';
  if (FANTASIA.test(t)) return 'Usa letras normales (sin letras "de fantasía").';
  const sinEmoji = t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}\u{20E3}]/gu, '');
  if (/[^a-záéíóúüñàèìòùâêîôûç' .\-\s]/iu.test(sinEmoji)) return 'Solo letras, espacios y emojis.';
  if (sinEmoji.replace(/[^a-záéíóúüñàèìòùâêîôûç]/giu, '').length < 2) return 'Escribe al menos 2 letras.';
  if (cuantos(t) > 30) return 'Máximo 30 caracteres.';
  if ((t.match(/\p{Extended_Pictographic}/gu) || []).length > 3) return 'Máximo 3 emojis.';
  const em = emojiMalo(t); if (em) return `El emoji ${em} no se permite.`;
  return problema(t);
}

// Nombre de usuario único: a-z, números, punto y guion bajo. De 3 a 20. Sin emojis. Se guarda sin acentos y en minúsculas.
export const limpiarUsuario = (t) => normalizar(String(t || '').trim()).replace(/\s+/g, '.');
export function validarUsuario(t) {
  const raw = String(t || '').trim();
  if (!raw) return 'Elige tu nombre de usuario.';
  if (EMOJI.test(raw)) return 'El nombre de usuario no puede llevar emojis.';
  if (FANTASIA.test(raw)) return 'Usa letras normales (sin letras "de fantasía").';
  const u = limpiarUsuario(raw);
  if (/[^a-z0-9._]/.test(u)) return 'Solo letras, números, punto (.) y guion bajo (_).';
  if (u.length < 3) return 'Mínimo 3 caracteres.';
  if (u.length > 20) return 'Máximo 20 caracteres.';
  if (!/^[a-z]/.test(u)) return 'Debe empezar con una letra.';
  if (/[._]$/.test(u) || /[._]{2}/.test(u)) return 'No termines con punto o guion, ni pongas dos seguidos.';
  return problema(u.replace(/[._]/g, ' '));
}

// Lo que está PROHIBIDO (no solo mal escrito): groserías, emojis con doble sentido, redes, teléfonos, links.
// Al intentar mandarlo sale la advertencia roja (Obed).
export function prohibido(t) {
  const em = emojiMalo(t);
  return em ? `El emoji ${em} no se permite.` : problema(String(t || '').replace(/[._]/g, ' '));
}
