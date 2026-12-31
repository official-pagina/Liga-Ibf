import { firebaseConfig, LIDERES } from './config.js';

// Rifa de papelitos en línea. Los datos viven en Firestore, colección "rifas":
//   rifas/{código}            datos públicos: nombres, papelitos ya abiertos y de quién es el turno
//   rifas/{código}/secretos   lo que dice cada papelito (las reglas solo dejan leer el propio)
//   rifas/{código}/tomas      quién eligió cada papelito
// Intercambio en preparación: borrador = true y total = 0 (así nadie puede tomar turno) y sin "secretos".
// Al tocar «Comenzar» se reparten los nombres que haya en ese momento.
// pases: en un intercambio, cada celular elige con un solo nombre. Para otro nombre hace falta un pase del líder,
// que vale solo para esa persona. Aquí se guarda { lugar en la lista: huella del código }, nunca el código. Deja de
// servir cuando esa persona elige. Lo revisa la página, no las reglas de Firestore.
// rifas/{código}/gustos/{lugar en la lista}: { sabritas, jugo, dulce, otro }. Lo escribe quien ya eligió con ese nombre
// (o el líder) y lo puede ver cualquiera que entre con el código. Necesita su regla; sin ella la página no lo muestra.
// rifas/{código}/accesos/{uid}_{lugar}: { uid, q, codigo }. Deja ver el papelito de esa persona en otro teléfono. Las
// reglas solo lo aceptan si el código personal es el correcto, y deja de servir si ese código cambia.
// Con propios = true cada nombre tiene su pase desde el principio: cualquiera con el código general ve la lista, pero
// para elegir hay que escribir el código de ese nombre. El líder los vuelve a ver en secretos/codigos, que solo él puede
// leer: { v: [{ c: código, h: huella }, …] } en el mismo orden que "nombres" (null en el lugar de quien se quitó).
// A quien se quita ya comenzado se le deja el lugar con nombre '' (los demás guardan su número de lugar) y cuenta
// como si ya hubiera elegido, para que nadie pueda tomarlo.
// Líderes: rifaClaves/{código} es un código de líder sin usar; al usarse se borra y queda rifaAyudantes/{uid}.
// Cada ayudante maneja solo las rifas donde está en "socios": las que creó y las que abrió con su contraseña
// (privado/clave). El líder principal maneja todas. Solo el dueño o el principal cambian la contraseña.
// El regalo robado (tipo 'numeros') del líder principal usa el documento NUMEROS, sin código. Las de los ayudantes llevan
// código dentro del enlace (…/rifa/#CÓDIGO).
const V = '13.5.0', base = `https://www.gstatic.com/firebasejs/${V}/`;
const NUMEROS = 'NUMEROS', TURNO = 60, VENCE = 73, PASE = 5, LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const app = document.getElementById('app');
const delEnlace = () => { const c = location.hash.slice(1).toUpperCase(); return /^[A-Z0-9]{6}$/.test(c) ? c : ''; };
let A, F, auth, db;

// ---------- Utilidades ----------
// Crea elementos con texto seguro: los nombres nunca se insertan como HTML.
function el(tipo, props = {}, ...hijos) {
  const e = document.createElement(tipo);
  for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...hijos.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}
const boton = (texto, onclick, className = '') => el('button', { type: 'button', className, onclick }, texto);
// Tarjeta de color para las opciones principales: dibujo, título y una línea que explica qué hace.
// Cada color significa siempre lo mismo: rojo intercambio, azul números, morado ver, naranja elegir, verde WhatsApp.
const DIBUJOS = {
  regalo: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-5 0-5-5-2-5 2 0 2 5 2 5s0-5 2-5c3 0 3 5-2 5',
  numero: 'M9 4 7 20M17 4l-2 16M4 9h17M3 15h17',
  ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  papel: 'M5 3h14v18H5zM12 3v18M5 12h14',
  persona: 'M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M3 21c0-5 3-7 7-7s7 2 7 7M19 7v6M16 10h6',
  llave: 'M8 11a5 5 0 1 0 0 8 5 5 0 0 0 0-8M12 12l9-9M17 7l3 3',
  corona: 'M3 18h18M4 15 3 6l5 4 4-6 4 6 5-4-1 9z',
  telefono: 'M7 2h10v20H7zM11 18h2',
  puerta: 'M6 21V3h12v18M3 21h18M14 12h1',
  lapiz: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  arbol: 'M12 2 7 9h3l-5 6h14l-5-6h3zM12 15v6M9 21h6',
  estrella: 'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17.1 6.4 20.2l1.2-6.3L3 9.6l6.3-.8z',
  alerta: 'M12 3 2 20h20zM12 10v4M12 17v.01',
  mensaje: 'M3 4h18v13H10l-5 4v-4H3zM8 9h8M8 12h5',
};
function decora(b, color, dibujo, texto, detalle) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', DIBUJOS[dibujo]); s.append(p);
  b.className = `opcion ${color}`; b.setAttribute('aria-label', texto);
  b.replaceChildren(s, el('span', {}, el('strong', {}, texto), detalle ? el('small', {}, detalle) : null));
  return b;
}
// "target" es siempre el botón completo, aunque toquen el dibujo.
const opcion = (color, dibujo, texto, detalle, onclick) => { const b = boton('', () => onclick({ target: b })); return decora(b, color, dibujo, texto, detalle); };
// Sección que empieza cerrada y se extiende al tocarla. Al abrir una se cierra la otra que estaba abierta.
// Encabezados en colores navideños: verde pino, rojo y dorado.
function grupo(color, dibujo, titulo, detalle, ...hijos) {
  const s = decora(el('summary'), color, dibujo, titulo, detalle), d = el('details', { className: 'grupo' }, s, el('div', { className: 'dentro' }, ...hijos));
  d.addEventListener('toggle', () => {
    if (!d.open) return;
    d.parentElement.querySelectorAll(':scope > .grupo[open]').forEach((x) => { if (x !== d) x.open = false; });
    // Si arriba se cerró una lista larga, el título que tocaron no debe quedar fuera de la pantalla.
    if (s.getBoundingClientRect().top < 0) d.scrollIntoView();
  });
  return d;
}
// Al crear, primero se elige dónde: las dos opciones se abren debajo de la tarjeta que tocaron.
function crearEn(color, dibujo, texto, detalle, enLinea, modo) {
  const donde = el('div', { className: 'donde', hidden: true },
    opcion('verde', 'mensaje', 'Entre varios teléfonos', 'Cada quien elige desde su celular', enLinea),
    decora(el('a', { href: `un-telefono.html#${modo}` }), 'turquesa', 'telefono', 'En un solo teléfono', 'Todos eligen aquí, o para proyectar'));
  const b = opcion(color, dibujo, texto, detalle, () => {
    const abrir = donde.hidden;
    b.parentElement.parentElement.querySelectorAll('.donde').forEach((x) => { x.hidden = true; x.previousSibling.setAttribute('aria-expanded', false); });
    donde.hidden = !abrir; b.setAttribute('aria-expanded', abrir);
  });
  b.setAttribute('aria-expanded', false);
  return el('div', {}, b, donde);
}
const campo = (texto, props) => el('label', {}, texto, el(props.rows ? 'textarea' : 'input', props));
const valor = (id) => document.getElementById(id).value.trim();
// Campo para un código. Si pegan el mensaje completo de WhatsApp, se queda solo con el código que trae.
function campoCodigo(texto, id, n) {
  const sacar = (t) => (t.match(new RegExp(`[Cc][oó]digo[^:]*:\\s*([A-Z0-9]{${n}})`)) || t.match(new RegExp(`(?:^|[^A-Za-z0-9])([A-Z0-9]{${n}})(?![A-Za-z0-9])`)))?.[1];
  return campo(texto, { id, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, oninput: (e) => { if (e.target.value.trim().length > n) { const c = sacar(e.target.value); if (c) e.target.value = c; } } });
}
const azar = (n) => { const a = new Uint32Array(1), lim = 2 ** 32 - (2 ** 32 % n); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const revuelve = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = azar(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const rango = (n) => Array.from({ length: n }, (_, i) => i);
// Reparte a quién le regala cada quien; se repite hasta que nadie se tenga a sí mismo.
function reparte(dan, reciben) { let v; do v = revuelve([...reciben]); while (v.some((x, k) => x === dan[k])); return v; }
// Huella lenta a propósito, para que no se pueda adivinar el pase probando muchos.
async function huella(id, codigo) {
  const t = new TextEncoder(), k = await crypto.subtle.importKey('raw', t.encode(codigo), 'PBKDF2', false, ['deriveBits']);
  return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode(`rifa ${id}`), iterations: 100000 }, k, 128))].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// Códigos nuevos de cada persona, y los pases públicos que les corresponden.
const codigosPara = (id, n) => Promise.all(rango(n).map(async () => { const c = codigoNuevo(PASE); return { c, h: await huella(id, c) }; }));
const pasesDe = (cods) => Object.fromEntries(cods.map((x, q) => [q, x?.h]).filter((x) => x[1]));
const conTiempo = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('sin-internet')), 15000))]);
const ref = (id, ...resto) => F.doc(db, 'rifas', id, ...resto);

function hoja(...hijos) { app.className = ''; app.replaceChildren(el('div', { className: 'hoja' }, ...hijos)); scrollTo(0, 0); }
const aviso = () => el('p', { className: 'error', role: 'alert', id: 'error' });
function di(t) { const e = document.getElementById('error'); if (!e) return; e.textContent = t; if (t) e.scrollIntoView({ block: 'nearest' }); }
function textoError(e) {
  console.error(e);
  const c = e?.code || '';
  if (e?.message === 'sin-internet' || c === 'unavailable' || c === 'auth/network-request-failed') return 'No hay conexión. Revisa tu internet e intenta otra vez.';
  if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-email') return 'El correo o la contraseña no son correctos.';
  if (c === 'auth/popup-closed-by-user' || c === 'auth/user-cancelled') return 'No se terminó de entrar: se cerró la ventana de Google.';
  if (c === 'auth/popup-blocked') return 'El teléfono no dejó abrir la ventana de Google. Permite las ventanas emergentes e intenta otra vez.';
  if (c === 'auth/web-storage-unsupported') return 'Este navegador no deja entrar con Google. Abre la rifa en Safari o Chrome, sin modo privado.';
  if (c === 'auth/too-many-requests') return 'Demasiados intentos. Espera unos minutos.';
  if (c === 'auth/operation-not-allowed' || c === 'auth/admin-restricted-operation') return 'Falta activar el acceso «Anónimo» en Firebase.';
  if (c === 'permission-denied') return 'No se pudo. Intenta otra vez en unos segundos.';
  return 'Algo falló. Intenta otra vez.';
}
// Evita dobles toques y muestra el error en la misma pantalla.
// Si el internet está lento, avisa que sigue trabajando para que no parezca atorada.
async function hacer(tocado, f) {
  const b = tocado?.closest('button') || tocado, lento = 'Conectando… El internet está lento.'; // el toque puede caer en el texto o el dibujo del botón
  const quita = () => { const e = document.getElementById('error'); if (e?.textContent === lento) e.textContent = ''; };
  if (b) b.disabled = true;
  di('');
  const reloj = setTimeout(() => di(lento), 1500);
  try { await f(); quita(); } catch (e) { di(textoError(e)); } finally { clearTimeout(reloj); if (b) b.disabled = false; }
}

// ---------- Entrada ----------
function inicio() {
  cerrarSala();
  hoja(el('h1', {}, 'Rifa de papelitos'),
    el('div', { className: 'pila' }, [-7, 4, -3].map((g) => el('i', { className: 'doblado', style: `--r:${g}deg` }))),
    el('p', {}, '¿A cuál quieres entrar?'),
    opcion('rojo', 'regalo', 'Intercambio de regalos', 'Entra con el código que te dieron', pedirCodigo),
    opcion('azul', 'numero', 'Regalo robado', 'Escoge un papelito y mira qué número sale', (e) => hacer(e.target, () => entrar(delEnlace() || NUMEROS))),
    aviso(), opcion('tinta', 'corona', 'Entrar como líder', 'Solo para quien organiza', (e) => hacer(e.target, lider)));
}
function pedirCodigo() {
  const f = el('form', { onsubmit: (e) => {
    e.preventDefault();
    const c = valor('codigo').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 6) return di('El código tiene 6 letras y números.');
    hacer(e.submitter, () => entrar(c));
  } }, campoCodigo('Escribe o pega el código que te pasó el líder', 'codigo', 6),
  aviso(), el('button', { className: 'oro' }, 'Entrar'));
  hoja(el('h2', {}, 'Intercambio de regalos'), f, boton('Regresar', inicio, 'liga'));
  document.getElementById('codigo').focus();
}

// ---------- Gustos de cada persona ----------
const GUSTOS = [['sabritas', 'Sabritas favoritas'], ['jugo', 'Jugo o refresco favorito'], ['dulce', 'Dulces favoritos'], ['otro', 'Otra cosa que te guste (opcional)']];
const GUSTO = { sabritas: 'Sabritas', jugo: 'Jugo o refresco', dulce: 'Dulces', otro: 'También le gusta' };
const renglones = (g) => GUSTOS.filter(([c]) => g?.[c]).map(([c]) => `${GUSTO[c]}: ${g[c]}`);
// Una parte por cada pregunta, con lo que escribió separado por comas en renglones.
const enSecciones = (g) => GUSTOS.filter(([c]) => g[c]).map(([c]) => el('section', {}, el('h3', {}, GUSTO[c]), el('ul', {}, g[c].split(/[,;]+/).map((x) => x.trim()).filter(Boolean).map((x) => el('li', {}, x)))));
// Regresa los gustos, {} si no ha escrito nada, o null si no se pudieron leer (por ejemplo, sin la regla publicada).
const leeGustos = (id, k) => conTiempo(F.getDoc(ref(id, 'gustos', String(k)))).then((x) => x.data() || {}, () => null);
// Una persona en una lista de gustos: verde si ya los escribió, roja si no. Se extiende al tocarla si hay algo adentro.
function fichaGustos(n, g, eligio, ...abajo) {
  const hay = renglones(g).length > 0, dentro = [hay && el('div', { className: 'gustos' }, enSecciones(g)), ...abajo].filter(Boolean);
  const cara = el('span', {}, el('strong', {}, n), el('small', {}, `${hay ? '✓ Ya escribió sus gustos' : '✗ Todavía no escribe sus gustos'}. ${eligio ? 'Ya eligió papelito.' : 'No ha elegido papelito.'}`));
  const clase = `gusto ${hay ? 'si' : 'no'}`;
  return dentro.length ? el('details', { className: clase }, el('summary', {}, cara), ...dentro) : el('div', { className: clase }, cara);
}
// Lista de gustos de todo el intercambio, solo para ver. Se lee uno por uno: las reglas no dejan pedir la lista completa.
async function listaGustos() {
  const esta = sala, d = esta.d, g = await conTiempo(Promise.all(d.nombres.map((n, q) => (n ? F.getDoc(ref(esta.id, 'gustos', String(q))) : null))));
  if (sala !== esta || esta.d.borrador) return;
  sala.fase = 'gustos';
  const l = d.nombres.map((n, q) => ({ n, q, g: g[q]?.data() || {}, mio: esta.mios?.includes(String(q)) })).filter((x) => x.n).sort((a, b) => !!b.mio - !!a.mio);
  hoja(el('h2', {}, 'Lista de gustos'), el('p', {}, `${titulo(d)}. Ya los escribieron ${l.filter((x) => renglones(x.g).length).length} de ${l.length}. Toca un nombre en verde para ver qué le gusta.`),
    el('div', { className: 'lista' }, l.map((x) => fichaGustos(x.mio ? `${x.n} (tú)` : x.n, x.g, d.hechos.includes(x.q)))), aviso(), boton('Regresar', (e) => hacer(e.target, puerta), 'liga'));
}
// "lider": lo escribe el líder por otra persona.
function escribeGustos(id, k, n, g, seguir, lider = false) {
  if (sala) sala.fase = 'gustos';
  hoja(el('h2', {}, lider ? `Gustos de ${n}` : `${n}, ¿qué te gusta?`), el('p', {}, lider ? 'Escríbelos tú si no puede hacerlo desde su teléfono.' : 'Pon tus favoritos. Los verán todos los del intercambio en la lista de gustos.'), el('p', { className: 'nota' }, 'Si pones varios, sepáralos con comas. Ejemplo: Takis, Doritos.'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const d = Object.fromEntries(GUSTOS.map(([c]) => [c, valor(`g-${c}`).replace(/\s+/g, ' ')]));
    if (!Object.values(d).some(Boolean)) return di('Escribe al menos uno.');
    hacer(e.submitter, async () => { await conTiempo(F.setDoc(ref(id, 'gustos', String(k)), d)); await seguir(); });
  } }, GUSTOS.map(([c, t]) => campo(t, { id: `g-${c}`, maxLength: 80, autocomplete: 'off', value: g?.[c] || '' })), aviso(), el('button', { className: 'oro' }, 'Guardar')), boton(lider ? 'Regresar' : 'Ahora no', (e) => hacer(e.target, seguir), 'liga'));
}
// En la pantalla del papelito, lo que le gusta a quien le toca recibir el regalo.
async function muestraGustos(id, v) {
  const caja = document.getElementById('suyos'), g = await leeGustos(id, v); if (!g || !caja?.isConnected) return;
  caja.replaceChildren(el('div', { className: 'gustos' }, renglones(g).length ? enSecciones(g) : el('p', {}, 'Todavía no escribe qué le gusta. Vuelve a ver tu papelito más tarde.')));
}

const titulo = (d) => d.titulo || (d.tipo === 'nombres' ? 'Intercambio de regalos' : 'Regalo robado');

// ---------- Sala de una rifa ----------
let sala = null;
// sala = { id, d (datos en vivo), fase, quiero, vistos: { id del turno, hora en que lo vi }, off }
const yo = () => auth.currentUser?.uid;
const esNombres = () => sala.d.tipo === 'nombres';
const lleno = () => sala.d.papeles.length >= sala.d.total;
function cerrarSala() { if (sala) { sala.off?.(); clearInterval(sala.reloj); sala = null; } }

async function entrar(id, pide = '') {
  if (!yo()) await conTiempo(A.signInAnonymously(auth));
  const s = await conTiempo(F.getDoc(ref(id)));
  if (!s.exists()) return di(id === NUMEROS || id === delEnlace() ? 'El líder todavía no abre el regalo robado.' : 'Ese código no existe. Revísalo con el líder.');
  cerrarSala();
  const esta = sala = { id, d: s.data(), pide, fase: 'puerta', quiero: null, visto: null, off: null, reloj: 0 };
  verTurno();
  esta.reloj = setInterval(tic, 1000);
  esta.off = F.onSnapshot(ref(id), (x) => {
    if (sala !== esta) return;
    if (!x.exists()) { cerrarSala(); return hoja(el('h2', {}, 'Esta rifa ya se cerró'), boton('Ir al inicio', inicio, 'oro')); }
    esta.d = x.data(); verTurno(); alCambiar();
  }, (e) => di(textoError(e)));
  const t = sala.d.turno;
  if (t?.uid === yo()) { sala.quiero = { nombre: t.nombre, q: t.q }; return mesa(); } // recargó la página a media elección
  await puerta();
}
// La hora del celular puede estar mal, así que el minuto se cuenta desde que este celular vio el turno.
function verTurno() { const id = sala.d.turno?.id || null; if (id !== (sala.visto?.id || null)) sala.visto = id ? { id, hora: Date.now() } : null; }
const segundos = () => (sala.visto ? Math.floor((Date.now() - sala.visto.hora) / 1000) : 0);
const ocupado = () => !!sala.d.turno && sala.d.turno.uid !== yo() && segundos() < VENCE;

// Entró antes de que el líder toque «Comenzar»: esta pantalla cambia sola cuando empieza.
function previa() {
  sala.fase = 'previa'; sala.quiero = null; sala.eligiendo = false;
  const n = sala.d.nombres;
  hoja(el('h1', {}, titulo(sala.d)), el('p', {}, el('strong', {}, 'Todavía no empieza.')), el('p', {}, 'El líder está juntando los nombres. Cuando empiece, entra con este mismo código para elegir tu papelito.'),
    n.length > 0 && el('p', {}, `Anotados hasta ahora: ${n.join(', ')}.`), aviso(), boton('Ir al inicio', inicio, 'oro'));
}
// En nombres vale el de la lista, porque el líder pudo corregirlo después de que eligió.
const suNombre = (m) => (esNombres() ? sala.d.nombres[+m.k] : m.nombre);
// Perfiles abiertos en este teléfono con código personal. null: faltan las reglas nuevas y no se ofrece.
async function leeAccesos(esta) {
  let l;
  try { l = (await conTiempo(F.getDocs(F.query(F.collection(db, 'rifas', esta.id, 'accesos'), F.where('uid', '==', yo()))))).docs.map((x) => x.data()); }
  catch (e) { if (e.code === 'permission-denied') return null; throw e; }
  const vale = await Promise.all(l.map(async (a) => esta.d.hechos.includes(a.q) && esta.d.nombres[a.q] && esta.d.pases?.[a.q] === await huella(esta.id, a.codigo)));
  return l.filter((_, i) => vale[i]).map((a) => ({ k: String(a.q) }));
}
// Entra al perfil de quien ya eligió en otro teléfono, con su código personal.
function perfil() {
  sala.fase = 'perfil';
  hoja(el('h2', {}, 'Entrar a tu perfil'), el('p', {}, 'Escribe tu código personal para ver tu papelito y tus gustos en este teléfono. Si no lo tienes, pídeselo al líder.'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const c = valor('pase').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== PASE) return di(`Tu código personal tiene ${PASE} letras y números.`);
    hacer(e.submitter, async () => {
      const esta = sala, h = await huella(esta.id, c); if (sala !== esta || esta.fase !== 'perfil') return;
      const q = esta.d.nombres.findIndex((n, i) => n && esta.d.pases?.[i] === h), n = esta.d.nombres[q];
      if (q < 0) return di('Ese código no es correcto. Revísalo o pídeselo al líder.');
      if (!esta.d.hechos.includes(q)) return hoja(el('h2', {}, `${n}, todavía no eliges`), el('p', {}, 'Tu código es correcto. Primero elige tu papelito.'), aviso(), boton('Elegir mi papelito', (x) => hacer(x.target, () => pedirTurno({ nombre: n, q })), 'oro'), boton('Regresar', (x) => hacer(x.target, puerta), 'liga'));
      await conTiempo(F.setDoc(ref(esta.id, 'accesos', `${yo()}_${q}`), { uid: yo(), q, codigo: c }));
      if (sala === esta) await puerta();
    });
  } }, campoCodigo('Tu código personal', 'pase', PASE), aviso(), el('button', { className: 'oro' }, 'Entrar')), boton('Regresar', (e) => hacer(e.target, puerta), 'liga'));
}
async function puerta() {
  if (sala.d.borrador) return previa();
  const esta = sala, q = await conTiempo(F.getDocs(F.query(F.collection(db, 'rifas', esta.id, 'tomas'), F.where('uid', '==', yo()))));
  if (sala !== esta) return;
  const mias = q.docs.map((x) => ({ k: x.id, ...x.data() })), otros = sala.d.propios ? await leeAccesos(esta) : null;
  if (sala !== esta) return;
  otros?.forEach((a) => { if (!mias.some((m) => m.k === a.k)) mias.push(a); });
  if (esNombres()) { await Promise.all(mias.map(async (m) => { m.g = await leeGustos(esta.id, m.k); })); if (sala !== esta || esta.d.borrador) return; }
  sala.perfiles = !!otros; sala.fase = 'puerta'; sala.lleno = lleno(); sala.lista = sala.d.nombres.join('\n');
  const puede = !lleno() && (esNombres() || !mias.length);
  const suyo = (m) => () => escribeGustos(esta.id, m.k, suNombre(m), m.g, puerta), falta = mias.filter((m) => m.g && !renglones(m.g).length);
  sala.mios = mias.map((m) => m.k);
  if (esta.pide === 'lista') { esta.pide = ''; try { return await listaGustos(); } catch (e) { console.error(e); } } // llegó con el enlace para ver la lista
  if (esta.pide && falta.length) { esta.pide = ''; return suyo(falta[0])(); } // llegó con el enlace para escribir sus gustos
  hoja(el('h1', {}, titulo(sala.d)),
    falta.map((m) => opcion('rojo', 'regalo', `${suNombre(m)}, ¿qué te gusta?`, 'Pon tus sabritas, jugo y dulces favoritos', suyo(m))),
    mias.map((m) => opcion('morado', 'ojo', `Ver el papelito de ${suNombre(m)}`, esNombres() ? 'A quién le va a dar regalo' : 'Qué le salió', (e) => hacer(e.target, () => abrir(m.k, suNombre(m))))),
    mias.filter((m) => m.g && !falta.includes(m)).map((m) => opcion('turquesa', 'lapiz', `Cambiar los gustos de ${suNombre(m)}`, renglones(m.g).join('. '), suyo(m))),
    esNombres() && opcion('verde', 'regalo', 'Lista de gustos', 'Mira qué le gusta a cada quien', (e) => hacer(e.target, listaGustos)),
    puede && el('p', { style: 'margin-top:16px' }, mias.length ? '¿Alguien sin teléfono va a elegir en este celular?' : esNombres() ? sala.d.propios ? 'Toca «Comenzar» para ver los nombres. Para elegir tu papelito necesitas tu código personal: pídeselo al líder.' : 'Elige tu nombre y luego un papelito. Ahí sale a quién le vas a dar regalo.' : 'Escribe tu nombre y elige un papelito.'),
    puede && (mias.length ? opcion('naranja', 'persona', 'Elegir para otra persona', 'Con el código que te dé el líder', sala.d.propios ? nombre : pedirPase) : boton('Comenzar', nombre, 'oro')),
    !puede && !mias.length && el('p', {}, 'Ya se eligieron todos los papelitos.'),
    otros && opcion('tinta', 'llave', mias.length ? 'Entrar a otro perfil' : 'Entrar a tu perfil', 'Si ya elegiste en otro teléfono, escribe tu código personal', perfil),
    otros?.length > 0 && otros.map((a) => boton(`Quitar el perfil de ${suNombre(a)} de este teléfono`, (e) => hacer(e.target, async () => { await conTiempo(F.deleteDoc(ref(esta.id, 'accesos', `${yo()}_${a.k}`))); await puerta(); }), 'liga')),
    aviso(), boton('Ir al inicio', inicio, 'liga'));
}
function nombre() {
  sala.fase = 'nombre'; sala.quiero = null;
  if (esNombres()) {
    hoja(el('h2', {}, '¿Quién eres?'), el('p', {}, sala.d.propios ? 'Estos son los participantes. Toca tu nombre y escribe tu código personal.' : 'Toca tu nombre. Solo el tuyo, porque cada nombre se usa una vez.'), el('div', { className: 'nombres', id: 'lista' }), aviso(), sala.perfiles && opcion('tinta', 'llave', 'Entrar a tu perfil', 'Si ya elegiste en otro teléfono, escribe tu código personal', perfil), boton('Regresar', (e) => hacer(e.target, puerta), 'liga'));
    return listaNombres();
  }
  hoja(el('h2', {}, '¿Cómo te llamas?'), el('form', { onsubmit: (e) => {
    e.preventDefault(); const n = valor('minombre').replace(/\s+/g, ' ');
    if (n.length < 2) return di('Escribe tu nombre.');
    hacer(e.submitter, () => pedirTurno({ nombre: n, q: -1 }));
  } }, campo('Tu nombre', { id: 'minombre', maxLength: 40, autocomplete: 'name' }), aviso(), el('button', { className: 'oro' }, 'Seguir')), boton('Regresar', (e) => hacer(e.target, puerta), 'liga'));
}
// Segundo nombre en el mismo celular: el pase dice de quién es, así que entra directo con ese nombre.
function pedirPase() {
  sala.fase = 'pase'; sala.quiero = null;
  hoja(el('h2', {}, 'Elegir para otra persona'), el('p', {}, 'En cada celular se elige con un solo nombre. Si alguien no tiene teléfono, pídele al líder un código para esa persona.'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const c = valor('pase').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== PASE) return di(`Ese código tiene ${PASE} letras y números.`);
    hacer(e.submitter, async () => {
      const esta = sala, h = await huella(esta.id, c); if (sala !== esta || esta.d.borrador) return;
      const q = rango(esta.d.nombres.length).find((i) => esta.d.pases?.[i] === h && esta.d.nombres[i] && !esta.d.hechos.includes(i));
      if (q === undefined) return di('Ese código no es válido o ya se usó. Pide otro al líder.');
      await pedirTurno({ nombre: esta.d.nombres[q], q });
    });
  } }, campoCodigo('Código para esa persona', 'pase', PASE), aviso(), el('button', { className: 'oro' }, 'Seguir')), boton('Regresar', (e) => hacer(e.target, puerta), 'liga'));
}
// Antes de tomar un nombre: con códigos propios se pide el de esa persona; si no, solo se pregunta.
function confirma(n, q) {
  sala.fase = 'confirma';
  const no = (texto) => boton(texto, nombre, 'liga');
  if (!sala.d.propios) {
    const si = boton('Sí, soy yo', () => hacer(si, () => pedirTurno({ nombre: n, q })), 'oro');
    return hoja(el('h2', {}, `¿Tú eres ${n}?`), el('p', {}, 'Si eliges con el nombre de otra persona, ella ya no podrá elegir.'), aviso(), si, no('No, regresar'));
  }
  hoja(el('h2', {}, `¿Tú eres ${n}?`), el('p', {}, 'Escribe tu código personal. Si no lo tienes, pídeselo al líder.'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const c = valor('pase').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== PASE) return di(`Tu código personal tiene ${PASE} letras y números.`);
    hacer(e.submitter, async () => {
      const esta = sala, h = await huella(esta.id, c); if (sala !== esta || esta.fase !== 'confirma') return;
      if (esta.d.pases?.[q] !== h) return di(`Ese no es el código de ${n}. Revísalo o pídeselo al líder.`);
      await pedirTurno({ nombre: n, q });
    });
  } }, campoCodigo('Tu código personal', 'pase', PASE), aviso(), el('button', { className: 'oro' }, 'Seguir')), no('Regresar'));
}
function listaNombres() {
  document.getElementById('lista').replaceChildren(...sala.d.nombres.map((n, q) => { const b = boton(n, () => confirma(n, q)); b.disabled = sala.d.hechos.includes(q); b.hidden = !n; return b; }));
}

// ---------- Turnos: solo una persona a la vez ----------
async function pedirTurno(quiero) {
  const esta = sala; esta.quiero = quiero;
  if (ocupado()) return espera();
  let r;
  try {
    r = await conTiempo(F.runTransaction(db, async (t) => {
      const d = (await t.get(ref(esta.id))).data();
      if (!d) return 'cerrada';
      if (d.hechos.includes(quiero.q)) return 'usado';
      if (d.papeles.length >= d.total) return 'lleno';
      const vencido = d.turno && d.turno.id === esta.visto?.id && segundos() >= VENCE;
      if (d.turno && !vencido) return 'ocupado';
      if (d.tipo === 'nombres') quiero.nombre = d.nombres[quiero.q]; // pudo corregirse mientras esperaba
      t.update(ref(esta.id), { turno: { id: crypto.randomUUID(), uid: yo(), nombre: quiero.nombre, q: quiero.q, desde: F.serverTimestamp() } });
      return 'mio';
    }));
  } catch (e) { if (e.code !== 'permission-denied') throw e; r = 'ocupado'; }
  if (sala !== esta) return;
  if (r === 'mio') return mesa();
  if (r === 'ocupado') return espera();
  await puerta(); di(r === 'usado' ? 'Ese nombre ya eligió su papelito.' : 'Ya se eligieron todos los papelitos.');
}
function espera() {
  sala.fase = 'espera';
  hoja(el('h2', { id: 'et' }), el('p', { id: 'ep', 'aria-live': 'polite' }), boton('Elegir mi papelito', (e) => hacer(e.target, () => pedirTurno(sala.quiero)), 'oro'), aviso(), boton('Regresar', (e) => hacer(e.target, atras), 'liga'));
  app.querySelector('.oro').id = 'eb'; pintaEspera();
}
function pintaEspera() {
  const o = ocupado(), t = document.getElementById('et'), p = document.getElementById('ep'), b = document.getElementById('eb');
  if (!t) return;
  const a = o ? 'Espera 1 minuto' : '¡Ya puedes elegir!', c = o ? `Está eligiendo ${sala.d.turno.nombre}. Cuando termine su turno sigues tú.` : 'El turno está libre.';
  if (t.textContent !== a) t.textContent = a;
  if (p.textContent !== c) p.textContent = c;
  b.hidden = o;
}
function alCambiar() {
  if (sala.d.borrador) return sala.fase === 'abriendo' ? undefined : previa(); // el líder puede regresarla a preparación
  if (sala.fase === 'previa') return puerta().catch((e) => di(textoError(e)));
  // Se abrió o se acabó el lugar (alguien nuevo, «Liberar») o se corrigió un nombre: cambian los botones de esta pantalla.
  if (sala.fase === 'puerta' && 'lleno' in sala && (sala.lleno !== lleno() || sala.lista !== sala.d.nombres.join('\n'))) { sala.lleno = lleno(); sala.lista = sala.d.nombres.join('\n'); puerta().catch((e) => di(textoError(e))); }
  if (sala.fase === 'nombre' && esNombres()) listaNombres();
  if (sala.fase === 'espera') pintaEspera();
  if (sala.fase === 'mesa') marcar();
}
function tic() {
  if (!sala) return;
  if (sala.fase === 'espera') pintaEspera();
  if (sala.fase !== 'mesa') return;
  const q = TURNO - Math.floor((Date.now() - sala.inicio) / 1000), t = document.getElementById('tiempo');
  if (t) t.textContent = `Te quedan ${Math.max(0, q)} segundos`;
  if (q <= 0 && !sala.eligiendo) terminoTiempo();
}
function terminoTiempo() {
  const quiero = sala.quiero; sala.fase = 'fuera';
  if (sala.d.turno?.uid === yo()) F.updateDoc(ref(sala.id), { turno: null }).catch(() => {});
  hoja(el('h2', {}, 'Se acabó tu minuto'), el('p', {}, 'No se eligió ningún papelito. Puedes volver a intentarlo.'), boton('Intentar otra vez', (e) => hacer(e.target, () => pedirTurno(quiero)), 'oro'), aviso(), boton('Regresar', (e) => hacer(e.target, atras), 'liga'));
}

// ---------- Mesa con los papelitos ----------
// Papelitos numerados del 1 al total, con un color distinto cada 10: así se puede pedir «el 27» desde lejos.
const COLORES = [['#cf1f2e','#fff'],['#1f5fd0','#fff'],['#f5c400','#3a0a12'],['#1b7f38','#fff'],['#7431b8','#fff'],['#c94f00','#fff'],['#007c86','#fff'],['#cc2a75','#fff'],['#7a4a21','#fff'],['#4a5560','#fff']];
const etiqueta = (i) => i + 1;
// Regresar después de haber tocado un nombre: en un intercambio se vuelve a pedir el código (así lo quiso Obed).
async function atras() { if (!esNombres()) return puerta(); cerrarSala(); pedirCodigo(); }
// Salir sin elegir: suelta el turno de una vez, para que la siguiente persona no espere el minuto.
async function dejarTurno() {
  const esta = sala; if (esta.eligiendo) return;
  esta.fase = 'fuera';
  try { if (esta.d.turno?.uid === yo()) await conTiempo(F.updateDoc(ref(esta.id), { turno: null })); if (sala === esta) await atras(); }
  catch (e) { if (sala === esta && !esta.d.borrador) esta.fase = 'mesa'; throw e; }
}
function mesa() {
  sala.fase = 'mesa'; sala.inicio = Date.now(); sala.eligiendo = false;
  const papel = (i) => { const b = boton(etiqueta(i), () => confirmar(i)); b.style.setProperty('--r', `${((i * 37) % 7 - 3) * 0.5}deg`); b.setAttribute('aria-label', `Papelito ${etiqueta(i)}`); return b; };
  const m = el('div', { id: 'mesa' }, rango(Math.ceil(sala.d.total / 10)).map((s) => {
    const e = el('div', { className: 'seccion' }, rango(Math.min(10, sala.d.total - s * 10)).map((j) => papel(s * 10 + j))), [p, t] = COLORES[s % 10];
    e.style.setProperty('--p', p); e.style.setProperty('--t', t); return e;
  }));
  app.className = 'juego';
  app.replaceChildren(el('header', {}, boton('Regresar', (e) => hacer(e.target, dejarTurno), 'atras'), el('h1', {}, `${sala.quiero.nombre}, elige un papelito`), el('p', { id: 'tiempo' }, `Te quedan ${TURNO} segundos`), el('p', { id: 'error', role: 'alert' })), m);
  marcar(); acomoda();
}
const papeles = () => document.querySelectorAll('#mesa button');
function marcar() { const l = papeles(); if (l.length) sala.d.papeles.forEach((i) => { const b = l[i]; b.disabled = true; b.textContent = '✓'; b.setAttribute('aria-label', 'Papelito ya elegido'); }); }
function acomoda() {
  const m = document.getElementById('mesa'); if (!m || !sala) return;
  const n = sala.d.total;
  // Prueba filas de 10 o de 5 y varias secciones por renglón, y se queda con los papelitos más grandes que quepan.
  const W = m.clientWidth - 24, H = m.clientHeight - 4 - parseFloat(getComputedStyle(m).paddingBottom), secs = Math.ceil(n / 10), min = W > 600 ? 26 : 40; let mejor = -1, c = 5, k = 1, w = 0, h = 0;
  for (const cc of [10, 5]) for (let kk = 1; kk <= Math.min(secs, 6); kk++) {
    const ww = (W - (kk - 1) * 10) / (kk * cc) - 4, filas = Math.ceil(secs / kk), hh = (H - (filas - 1) * 10) / (filas * (10 / cc)) - 4;
    if (ww < 29) continue;
    const v = Math.min(ww, hh * 1.6) * (hh < min ? 0.3 : 1); if (v > mejor) { mejor = v; c = cc; k = kk; w = ww; h = hh; }
  }
  m.style.gridTemplateColumns = `repeat(${k},minmax(0,1fr))`; m.style.setProperty('--c', c); m.style.setProperty('--m', `${min}px`);
  m.style.setProperty('--f', `${Math.max(14, Math.min(46, w * 0.38, Math.max(min, h) * 0.55))}px`);
}
addEventListener('resize', acomoda);
// Pregunta antes de voltear, para que nadie pueda decir después que lo tocó por error.
function confirmar(i) {
  if (sala.eligiendo || sala.d.papeles.includes(i) || document.getElementById('seguro')) return;
  const cerrar = () => { document.getElementById('seguro')?.remove(); papeles()[i]?.focus(); };
  const no = boton('Cancelar', cerrar), si = boton('Aceptar', () => { document.getElementById('seguro')?.remove(); elegir(i); }, 'oro');
  si.disabled = true; setTimeout(() => (si.disabled = false), 600); // un doble toque no debe aceptar solo
  app.append(el('div', { id: 'seguro', className: 'capa', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'st', onkeydown: (e) => { if (e.key === 'Escape') cerrar(); } },
    el('div', { className: 'hoja' }, el('h2', { id: 'st' }, `¿Seguro que quieres el papelito ${etiqueta(i)}?`), el('p', {}, `Vas a elegir como ${sala.quiero.nombre}. Si aceptas, ya no lo puedes cambiar.`),
      si, no)));
  no.focus();
}
async function elegir(i) {
  const esta = sala; if (esta.eligiendo || esta.d.papeles.includes(i)) return;
  esta.eligiendo = true; di('');
  const { nombre: n, q } = esta.quiero, k = String(esNombres() ? q : i);
  const rompe = window.romper?.(papeles()[i]); // el papelito crece mientras se guarda, y se rompe cuando llega el resultado
  try {
    const b = F.writeBatch(db);
    b.set(ref(esta.id, 'tomas', k), { uid: yo(), nombre: n, papel: i, fecha: F.serverTimestamp() });
    b.update(ref(esta.id), { turno: null, papeles: [...esta.d.papeles, i], hechos: esNombres() ? [...esta.d.hechos, q] : esta.d.hechos });
    esta.fase = 'abriendo';
    await conTiempo(b.commit());
  } catch (e) {
    rompe?.quita();
    if (sala !== esta) return;
    esta.eligiendo = false;
    try { await puerta(); di(textoError(e)); } catch { terminoTiempo(); di(textoError(e)); }
    return;
  }
  if (sala !== esta) return rompe?.quita();
  try { await abrir(k, n, rompe || ((f) => f())); } catch (e) { rompe?.quita(); hoja(el('h2', {}, 'Ya elegiste tu papelito'), aviso(), boton('Ver mi papelito', (x) => hacer(x.target, () => abrir(k, n)), 'oro')); di(textoError(e)); }
}
// rompe: solo la primera vez, para mostrar el resultado cuando se rompe el papelito.
async function abrir(k, n, rompe) {
  const esta = sala, s = await conTiempo(F.getDoc(ref(esta.id, 'secretos', k)));
  if (sala !== esta) return rompe?.quita?.();
  sala.fase = 'abierto';
  // Recién elegido el papelito, le pregunta sus gustos.
  const seguir = async () => {
    const g = rompe && esNombres() ? await leeGustos(esta.id, k) : null; if (sala !== esta) return;
    if (g && !renglones(g).length) return escribeGustos(esta.id, k, n, g, puerta);
    await puerta().catch(() => inicio());
  };
  const ver = () => { if (sala !== esta) return; resultado(sala.d, s.data().v, n, (e) => hacer(e.target, seguir), !!rompe); if (esNombres()) muestraGustos(esta.id, s.data().v); };
  if (rompe) await rompe(ver); else ver();
}
// Confeti que sale del centro y se quita solo.
function fiesta() {
  document.getElementById('fiesta')?.remove();
  const f = document.createElement('div'), al = (a, b) => a + Math.random() * (b - a); f.id = 'fiesta'; f.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 110; i++) {
    const p = document.createElement('i'), s = p.style; s.background = ['#ffd04a', '#1f5fd0', '#1b7f38', '#cc2a75', '#7431b8', '#ff7a1a', '#cf1f2e'][i % 7];
    s.setProperty('--x', `${al(-52, 52)}vw`); s.setProperty('--y', `${al(-48, 5)}vh`); s.setProperty('--g', `${al(-900, 900)}deg`); s.setProperty('--d', `${al(2.4, 4.2)}s`); s.setProperty('--e', `${al(0, 0.35)}s`); f.append(p);
  }
  document.body.append(f); setTimeout(() => f.remove(), 4800);
}
function resultado(d, v, n, seguir, nuevo = false) {
  const nom = d.tipo === 'nombres';
  hoja(v && !nom ? el('p', { className: 'viva' }, '¡Felicidades!') : null, el('h2', {}, nom ? `${n}, le vas a dar regalo a` : v ? `${n}, te tocó el número` : `${n}, esta vez no te tocó número`),
    v && !nom ? el('p', { className: v > 99 ? 'grande tres' : 'grande' }, String(v)) : el('p', { className: 'frase' }, nom ? d.nombres[v] : d.frase),
    nom && el('div', { id: 'suyos' }), nom && el('p', {}, 'Es secreto, no se lo digas a nadie.'), boton('Listo', seguir, 'oro'));
  app.firstChild.classList.add('brota');
  if (nuevo && v && !nom) fiesta();
}

// ---------- Líder ----------
// Líder principal: la cuenta de config.js. Ayudantes: quien entró con el código de líder; solo mandan en la rifa.
let principal = false, miNombre = '', offLider = null;
const codigoNuevo = (n) => rango(n).map(() => LETRAS[azar(LETRAS.length)]).join('');
async function esPrincipal(correo) {
  if (!correo) return false;
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(correo.toLowerCase()));
  return LIDERES.includes([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''));
}
async function revisaLider() {
  principal = false;
  const u = auth.currentUser; if (!u) return false;
  principal = await esPrincipal(u.email);
  miNombre = '';
  if (principal) return true;
  const s = await conTiempo(F.getDoc(F.doc(db, 'rifaAyudantes', u.uid)));
  miNombre = s.data()?.nombre || '';
  return s.exists();
}
function salirPanel() { offLider?.(); offLider = null; inicio(); }
function lider() {
  // El líder principal ya tiene su cuenta en el celular: entra directo. A los demás se les muestra la pantalla
  // de una vez, y si ese celular ya había entrado con código, pasa solo al panel cuando responda el internet.
  if (auth.currentUser?.email) return revisaLider().then((si) => (si ? panel() : pideLider()));
  pideLider();
  if (!yo()) return;
  const esta = app.firstChild;
  revisaLider().then((si) => { if (si && esta.isConnected) panel(); }).catch((e) => { if (esta.isConnected) di(textoError(e)); });
}
function pideLider() {
  hoja(el('h2', {}, 'Entrar como líder'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const n = valor('minombre').replace(/\s+/g, ' '), codigo = valor('clavelider').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (n.length < 2) return di('Escribe tu nombre.');
    if (codigo.length !== 8) return di('El código de líder tiene 8 letras y números.');
    hacer(e.submitter, async () => {
      if (!yo()) await conTiempo(A.signInAnonymously(auth));
      // Entrar y borrar el código van juntos: por eso cada código sirve una sola vez.
      const b = F.writeBatch(db);
      b.set(F.doc(db, 'rifaAyudantes', yo()), { nombre: n, codigo, fecha: F.serverTimestamp() });
      b.delete(F.doc(db, 'rifaClaves', codigo));
      try { await conTiempo(b.commit()); }
      catch (x) { if (x.code === 'permission-denied') return di('Ese código no es válido o ya se usó. Pide otro al líder principal.'); throw x; }
      if (await revisaLider()) panel();
    });
  } }, campo('Tu nombre', { id: 'minombre', maxLength: 40, autocomplete: 'name' }), campoCodigo('Código de líder', 'clavelider', 8), aviso(), el('button', { className: 'oro' }, 'Entrar')),
  opcion('tinta', 'corona', 'Soy el líder principal', 'Con Google o con tu contraseña', liderPrincipal), boton('Regresar', inicio, 'liga'));
}
// Con Google entra a la misma cuenta que con contraseña, porque es el mismo correo.
// El correo se revisa ANTES de abrir Google: a un miembro de la Liga, entrar con Google le puede quitar su contraseña.
// Se revisa mientras lo escriben, porque el iPhone solo deja abrir la ventana de Google en el mismo toque.
function liderPrincipal() {
  let bueno = '';
  const revisa = async (e) => { const x = e.target.value.trim(); bueno = ''; if (await esPrincipal(x) && valor('correo') === x) bueno = x; };
  const google = boton('Continuar con Google', async () => {
    const x = valor('correo');
    if (!x) return di('Escribe primero tu correo de líder principal.');
    if (x !== bueno) return di('Ese no es el correo del líder principal.');
    const p = new A.GoogleAuthProvider(), esta = app.firstChild; p.setCustomParameters({ login_hint: x });
    di('');
    // El botón no se apaga: desde el ícono del iPhone no se puede saber si cerraron la ventana, y así pueden tocarlo otra vez.
    try {
      const r = await A.signInWithPopup(auth, p);
      if (await esPrincipal(r.user.email)) { await revisaLider(); if (esta.isConnected) panel(); return; }
      if (A.getAdditionalUserInfo(r)?.isNewUser) await r.user.delete(); else await A.signOut(auth); // no se deja una cuenta nueva en la Liga
      di('Elegiste otra cuenta de Google. Elige la del correo de líder principal.');
    } catch (e) { if (e?.code !== 'auth/cancelled-popup-request') di(textoError(e)); }
  }, 'google');
  hoja(el('h2', {}, 'Líder principal'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    hacer(e.submitter, async () => {
      await conTiempo(A.signInWithEmailAndPassword(auth, valor('correo'), document.getElementById('clave').value));
      if (await revisaLider()) return panel();
      await A.signOut(auth); di('Esa cuenta no es la del líder principal.');
    });
  } }, campo('Correo de líder principal', { id: 'correo', type: 'email', autocomplete: 'username', oninput: revisa, onchange: revisa }), google,
    navigator.standalone ? el('p', { className: 'nota' }, 'Si después de elegir tu cuenta no entras, abre la rifa en Safari y entra desde ahí.') : null,
    el('p', { className: 'nota' }, 'Al entrar con Google, tu contraseña de la Liga puede dejar de servir.'),
    el('p', { className: 'o' }, 'o con tu contraseña'),
    campo('Contraseña', { id: 'clave', type: 'password', autocomplete: 'current-password' }), aviso(), el('button', { className: 'oro' }, 'Entrar')), boton('Regresar', inicio, 'liga'));
}
// Código de líder y lista de quienes entraron con él. Solo lo ve el líder principal.
async function lideres() {
  offLider?.();
  const claves = F.collection(db, 'rifaClaves'), nueva = () => F.setDoc(F.doc(claves, codigoNuevo(8)), { creado: Date.now() });
  if ((await conTiempo(F.getDocs(claves))).empty) await conTiempo(nueva());
  const cod = el('p', { className: 'cod', 'aria-live': 'polite' }), wa = el('a', { className: 'boton verde', target: '_blank', rel: 'noopener' }, 'Mandar por WhatsApp'), lista = el('div');
  hoja(el('h2', {}, 'Líderes de la rifa'), el('p', {}, 'Este código sirve para una sola persona. Cuando alguien entra con él, aquí aparece otro nuevo.'), cod, wa,
    boton('Cambiar el código', (e) => hacer(e.target, async () => { const q = await conTiempo(F.getDocs(claves)), b = F.writeBatch(db); q.docs.forEach((x) => b.delete(x.ref)); b.set(F.doc(claves, codigoNuevo(8)), { creado: Date.now() }); await conTiempo(b.commit()); })),
    el('h3', { style: 'margin-top:22px' }, 'Ya entraron como líder'), lista, aviso(), boton('Regresar', panel, 'liga'));
  const off1 = F.onSnapshot(claves, (q) => {
    if (q.empty) { if (!q.metadata.fromCache && !q.metadata.hasPendingWrites) nueva().catch((e) => di(textoError(e))); return; }
    const c = q.docs[0].id; cod.textContent = c;
    wa.href = `https://wa.me/?text=${encodeURIComponent(`Código de líder de la rifa: ${c}\nSirve una sola vez, no lo compartas.\nEntra aquí: ${enlace()}\nToca «Entrar como líder», escribe tu nombre y el código.`)}`;
  }, (e) => di(textoError(e)));
  const off2 = F.onSnapshot(F.collection(db, 'rifaAyudantes'), (q) => lista.replaceChildren(...(q.empty ? [el('p', {}, 'Todavía nadie.')] : q.docs.map((x) => el('div', { className: 'fila', style: 'text-align:left' }, el('span', {}, x.data().nombre), boton('Quitar', (e) => hacer(e.target, () => conTiempo(F.deleteDoc(x.ref)))))))), (e) => di(textoError(e)));
  offLider = () => { off1(); off2(); };
}
// Cerrar sesión pregunta antes, porque para volver hay que entrar otra vez con Google o con contraseña.
function salida() {
  const c = el('div');
  const normal = () => c.replaceChildren(boton('Cerrar sesión', () => {
    const no = boton('Cancelar', () => { normal(); c.querySelector('button').focus(); }), si = boton('Sí, cerrar sesión', () => hacer(si, async () => { offLider?.(); offLider = null; await conTiempo(A.signOut(auth)); inicio(); }), 'rojo');
    c.replaceChildren(el('div', { className: 'peligro', role: 'alert' }, el('p', {}, el('strong', {}, '¿De verdad quieres cerrar sesión? '), 'Para volver tendrás que entrar otra vez con Google o con tu contraseña.'), el('div', { className: 'dos' }, si, no)));
    c.scrollIntoView({ block: 'nearest' }); no.focus({ preventScroll: true });
  }, 'liga'));
  normal(); return c;
}
function panel() {
  offLider?.();
  const lista = el('div', {}, el('p', {}, 'Cargando…')), curso = grupo('pino', 'arbol', 'Rifas en curso', 'Cargando…', lista);
  hoja(el('h1', {}, 'Panel del líder'), curso,
    grupo('rojo', 'papel', 'Crear una nueva', 'Intercambio o regalo robado', crearEn('rojo', 'regalo', 'Nuevo intercambio de regalos', 'Cada quien saca a quién le regala', nuevoIntercambio, 'nombres'),
      crearEn('azul', 'numero', 'Nuevo regalo robado', 'Papelitos con número y vacíos', nuevosNumeros, 'numeros')),
    grupo('oro', 'estrella', 'Más opciones', principal ? 'Líderes y entrada de miembros' : 'Otra rifa y entrada de miembros', !principal && opcion('naranja', 'llave', 'Entrar a la rifa de otro líder', 'Con su código y contraseña', otraRifa), principal && opcion('tinta', 'corona', 'Líderes y código de líder', 'Invita o quita a quien te ayuda', (e) => hacer(e.target, lideres)),
    opcion('claro', 'puerta', 'Ir a la entrada de miembros', 'Lo que ve la gente al entrar', salirPanel)), aviso(), principal && salida());
  app.firstChild.classList.add('ancha');
  offLider = F.onSnapshot(principal ? F.collection(db, 'rifas') : F.query(F.collection(db, 'rifas'), F.where('socios', 'array-contains', yo())), (q) => {
    const l = q.docs.map((x) => ({ id: x.id, ...x.data() })).sort((a, b) => b.creado - a.creado);
    curso.querySelector('small').textContent = l.length ? `${l.length} ${l.length === 1 ? 'abierta' : 'abiertas'}` : 'Todavía no hay';
    lista.replaceChildren(...(l.length ? l.map((r) => {
      const b = boton('', () => verRifa(r), 'entrada'), de = principal && r.lider ? `De ${r.lider}. ` : '';
      b.dataset.id = r.id; b.classList.add(r.tipo === 'nombres' ? 'rojo' : 'azul');
      b.append(el('strong', {}, titulo(r)), el('span', {}, `${de}${r.tipo === 'nombres' ? 'Intercambio' : 'Regalo robado'}: ${avance(r)}`), el('em', {}, 'Entrar'));
      return b;
    }) : [el('p', {}, 'Todavía no hay rifas. Hazla en «Crear una nueva».')]));
  }, (e) => di(textoError(e)));
}
const quitados = (r) => r.nombres.filter((n) => !n).length;
const cuantos = (n) => `${n} ${n === 1 ? 'nombre' : 'nombres'}`;
const avance = (r) => (r.borrador ? `en preparación, ${cuantos(r.nombres.length)}` : r.tipo === 'nombres' ? `ya eligieron ${r.papeles.length - quitados(r)} de ${r.total - quitados(r)} personas` : `van ${r.papeles.length} de ${r.total} papelitos abiertos`);
// Toda la información de una rifa, en vivo.
function verRifa(r) {
  offLider?.();
  const t = tarjeta(r);
  const x = boton('✕', panel, 'cerrar'); x.setAttribute('aria-label', 'Regresar al panel');
  hoja(x, t, aviso(), boton('Regresar al panel', panel, 'tinta'));
  app.firstChild.classList.add('ancha');
  const off = F.onSnapshot(ref(r.id), (s) => { if (!s.exists() || (!principal && !s.data().socios.includes(yo()))) return panel(); if (!!s.data().borrador !== !!r.borrador || !!s.data().propios !== !!r.propios) return verRifa({ id: s.id, ...s.data() }); t.datos = { id: s.id, ...s.data() }; t.pinta(); }, (e) => di(textoError(e)));
  offLider = () => { off(); t.off?.(); };
}
const leeRifa = async (id) => { const s = await conTiempo(F.getDoc(ref(id))); return { id, ...s.data() }; };
const campoTitulo = (value = '') => campo('Nombre para distinguirla (los miembros lo ven)', { id: 'titulo', maxLength: 50, placeholder: 'Ejemplo: Jóvenes, iglesia centro', autocomplete: 'off', value });
const CLAVE_MIN = 6;
const campoClave = (value = '') => campo('Contraseña para otros líderes (opcional)', { id: 'clavrifa', maxLength: 40, autocomplete: 'off', autocapitalize: 'none', spellcheck: false, value });
const claveMala = () => { const c = valor('clavrifa'); return c && c.length < CLAVE_MIN ? (di(`La contraseña debe tener al menos ${CLAVE_MIN} letras o números.`), true) : false; };
function otraRifa() {
  offLider?.();
  hoja(el('h2', {}, 'Rifa de otro líder'), el('p', {}, 'Pídele el código de su rifa y la contraseña que le puso.'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const id = valor('codrifa').toUpperCase().replace(/[^A-Z0-9]/g, ''), clave = valor('clavrifa');
    if (!id || !clave) return di('Escribe el código y la contraseña.');
    hacer(e.submitter, async () => {
      const s = await conTiempo(F.getDoc(ref(id)));
      if (!s.exists()) return di('Ese código no existe.');
      if (s.data().socios.includes(yo())) return verRifa({ id, ...s.data() });
      const b = F.writeBatch(db);
      b.set(ref(id, 'llaves', yo()), { nombre: miNombre, clave }); b.update(ref(id), { socios: [...s.data().socios, yo()] });
      try { await conTiempo(b.commit()); } catch (x) { if (x.code === 'permission-denied') return di('La contraseña no es correcta.'); throw x; }
      verRifa(await leeRifa(id));
    });
  } }, campoCodigo('Código de la rifa', 'codrifa', 6), campo('Contraseña', { id: 'clavrifa', maxLength: 40, autocomplete: 'off', autocapitalize: 'none', spellcheck: false }), aviso(), el('button', { className: 'oro' }, 'Entrar')), boton('Regresar', panel, 'liga'));
}
async function contrasena(r) {
  const s = await conTiempo(F.getDoc(ref(r.id, 'privado', 'clave'))), actual = s.data()?.clave || '';
  offLider?.();
  hoja(el('h2', {}, 'Contraseña de esta rifa'), el('p', {}, `Con el código ${r.id} y esta contraseña, otro líder puede ver y modificar esta rifa. Si la dejas vacía, ninguno puede entrar.`), el('form', { onsubmit: (e) => {
    e.preventDefault(); if (claveMala()) return;
    const c = valor('clavrifa');
    // Al cambiarla salen los líderes que habían entrado con la anterior.
    hacer(e.submitter, async () => { if (c !== actual) { const b = F.writeBatch(db); c ? b.set(ref(r.id, 'privado', 'clave'), { clave: c }) : b.delete(ref(r.id, 'privado', 'clave')); b.update(ref(r.id), { socios: [r.dueno] }); await conTiempo(b.commit()); } verRifa(await leeRifa(r.id)); });
  } }, campoClave(actual), r.socios.length > 1 && el('p', { style: 'margin-top:12px' }, `Líderes que ya entraron: ${r.socios.length - 1}. Si cambias la contraseña, tendrán que escribir la nueva.`), aviso(), el('button', { className: 'oro' }, 'Guardar')), boton('Regresar', () => verRifa(r), 'liga'));
}
function renombrar(r) {
  offLider?.();
  hoja(el('h2', {}, 'Nombre de la rifa'), el('form', { onsubmit: (e) => { e.preventDefault(); const n = valor('titulo'); hacer(e.submitter, async () => { await conTiempo(F.updateDoc(ref(r.id), { titulo: n })); verRifa({ ...r, titulo: n }); }); } }, campoTitulo(r.titulo || ''), aviso(), el('button', { className: 'oro' }, 'Guardar')), boton('Regresar', () => verRifa(r), 'liga'));
}
const enlace = () => new URL('./', location.href).href;
const mensaje = (r) => (r.tipo === 'nombres' ? `🎁 ${titulo(r)}\n${r.borrador ? 'Todavía no empieza. Yo te aviso cuándo elegir tu papelito.\n' : ''}Entra aquí: ${enlace()}\nToca «Intercambio de regalos» y escribe este código: ${r.id}${r.propios ? '\nAhí ves a todos los participantes. Para elegir tu papelito, pídeme tu código personal.' : ''}` : `🎟️ ${titulo(r)}\nEntra aquí: ${enlace()}${r.id === NUMEROS ? '' : `#${r.id}`}\nToca «Regalo robado», escribe tu nombre y elige un papelito.`);
const mensajeDe = (r, n, c, ya = false) => `🎁 ${titulo(r)}\n${n}, este es tu código personal: ${c}\nEs solo tuyo, no lo compartas.\nEntra aquí: ${enlace()}\nToca «Intercambio de regalos» y entra con ${r.id}. ${ya ? 'Luego toca «Entrar a tu perfil» y escribe tu código personal.' : 'Luego toca tu nombre y escribe tu código personal.\nGuárdalo: también sirve para entrar a tu perfil desde otro teléfono.'}${r.borrador ? '\nTodavía no empieza. Yo te aviso cuándo elegir.' : ''}`;

// Separa los nombres escritos y avisa si alguno está mal. "ya" son los que estaban en la lista.
const igual = (x) => x.toLocaleLowerCase('es');
function sacaNombres(texto, ya = []) {
  const l = texto.split(/[\n,;]+/).map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean), v = new Set(ya.map(igual));
  const rep = l.find((x) => v.has(igual(x)) || !v.add(igual(x)));
  return { l, mal: ya.length + l.length > 100 ? 'Caben hasta 100 nombres.' : l.some((x) => x.length > 40) ? 'Cada nombre puede tener hasta 40 letras.' : rep ? `«${rep}» está repetido. Agrégale un apellido para distinguirlos.` : '' };
}
// Códigos guardados de un intercambio, uno por lugar de la lista. Regresa null si no usa códigos propios.
// Si falta alguno (la lista se cambió desde una página vieja), lo crea.
async function leeCodigos(t, id, d) {
  if (!d.propios) return null;
  const v = (await t.get(ref(id, 'secretos', 'codigos'))).data()?.v || [];
  return Promise.all(d.nombres.map(async (n, q) => (n ? v[q] || (await codigosPara(id, 1))[0] : null)));
}
const guardaCodigos = (t, id, v) => t.set(ref(id, 'secretos', 'codigos'), { v });
// Cambia entre un código para todos y uno por persona. Lo que ya se eligió no cambia.
const ponPropios = (id, si) => conTiempo(F.runTransaction(db, async (t) => {
  const d = (await t.get(ref(id))).data(); if (!d || !!d.propios === si) return;
  const v = si ? await leeCodigos(t, id, { ...d, propios: true }) : null;
  t.update(ref(id), { propios: si, pases: v ? pasesDe(v) : {} });
  if (v) guardaCodigos(t, id, v); else t.delete(ref(id, 'secretos', 'codigos'));
}));
// Cambia la lista de un intercambio en preparación. "f" recibe los nombres guardados en ese momento y regresa
// los nuevos, o un texto si algo está mal. Regresa ese texto o ''.
const cambiaNombres = (id, f) => conTiempo(F.runTransaction(db, async (t) => {
  const d = (await t.get(ref(id))).data();
  if (!d?.borrador) return 'Este intercambio ya empezó.';
  const n = f(d.nombres); if (typeof n === 'string') return n;
  const antes = await leeCodigos(t, id, d);
  if (!antes) { t.update(ref(id), { nombres: n }); return ''; }
  const v = await Promise.all(n.map(async (x) => antes[d.nombres.indexOf(x)] || (await codigosPara(id, 1))[0])); // cada quien conserva el suyo
  t.update(ref(id), { nombres: n, pases: pasesDe(v) }); guardaCodigos(t, id, v); return '';
}));
const comenzar = (id) => conTiempo(F.runTransaction(db, async (t) => {
  const d = (await t.get(ref(id))).data(), n = d?.nombres.length;
  if (!d?.borrador) return '';
  if (n < 3) return 'Se necesitan al menos 3 nombres.';
  t.update(ref(id), { borrador: false, total: n });
  reparte(rango(n), rango(n)).forEach((v, i) => t.set(ref(id, 'secretos', String(i)), { v }));
  return '';
}));
// Lo contrario de comenzar: borra el reparto y lo que se haya elegido, y deja la lista para seguir editándola.
// Los gustos también, porque los lugares de la lista cambian mientras se edita.
const aPreparar = async (id) => {
  const g = await conTiempo(F.getDocs(F.collection(db, 'rifas', id, 'gustos'))).then((x) => x.docs, (x) => { if (x.code === 'permission-denied') return []; throw x; });
  await regresaPreparar(id);
  await Promise.all(g.map((x) => quitaGustos(id, x.id)));
};
const regresaPreparar = (id) => conTiempo(F.runTransaction(db, async (t) => {
  const d = (await t.get(ref(id))).data(); if (!d || d.borrador) return;
  const v = (await leeCodigos(t, id, d))?.filter(Boolean); // los códigos propios siguen siendo los mismos
  if (v) guardaCodigos(t, id, v);
  t.update(ref(id), { borrador: true, pases: v ? pasesDe(v) : {}, nombres: d.nombres.filter(Boolean), total: 0, papeles: [], hechos: [], turno: null });
  d.hechos.forEach((q) => t.delete(ref(id, 'tomas', String(q))));
  rango(d.total).forEach((i) => t.delete(ref(id, 'secretos', String(i))));
}));
// Tarjeta con pregunta para regresar a preparación; avisa si alguien ya había elegido.
function regreso(e) {
  const c = el('div');
  const normal = () => c.replaceChildren(opcion('naranja', 'papel', 'Regresar a preparación', 'Nadie puede elegir hasta que toques «Comenzar» otra vez', () => {
    const n = e.datos.hechos.length - quitados(e.datos), si = boton('Sí, regresar', () => hacer(si, () => aPreparar(e.datos.id)), 'naranja');
    c.replaceChildren(el('div', { className: n ? 'peligro' : 'pregunta', role: 'alert' }, el('p', {}, el('strong', {}, '¿Regresarla a preparación? '),
      n ? `Ya ${n === 1 ? 'eligió 1 persona' : `eligieron ${n} personas`}. Eso se borra, junto con los gustos que escribieron, y tendrán que elegir otra vez cuando comiences.` : 'Nadie ha elegido todavía, así que no se pierde nada.', ' Los nombres y el código se quedan.'),
    el('div', { className: 'dos' }, si, boton('No', normal))));
  }));
  normal(); return c;
}
// Agrega personas a un intercambio que ya empezó. Lo elegido no cambia: solo se vuelven a revolver los papelitos
// que siguen doblados junto con los nuevos. Si ya eligieron todos no se puede, porque nadie le regalaría al nuevo.
const agregaTarde = (id, texto) => conTiempo(F.runTransaction(db, async (t) => {
  const d = (await t.get(ref(id))).data(); if (!d) return 'Esta rifa ya no existe.';
  const { l, mal } = sacaNombres(texto, d.nombres); if (mal || !l.length) return mal || 'Escribe el nombre.';
  const faltan = rango(d.total).filter((i) => !d.hechos.includes(i));
  if (!faltan.length) return 'Ya eligieron todos. Primero toca «Liberar» junto a una persona.';
  const v = (await Promise.all(faltan.map((i) => t.get(ref(id, 'secretos', String(i)))))).map((x) => x.data()?.v);
  if (v.includes(undefined)) return 'A esta rifa le faltan papelitos. Bórrala y crea otra.';
  const nuevos = l.map((_, i) => d.total + i), dan = [...faltan, ...nuevos], toca = reparte(dan, [...v, ...nuevos]);
  const nombres = [...d.nombres, ...l], cods = await leeCodigos(t, id, { ...d, nombres });
  t.update(ref(id), { nombres, total: d.total + l.length, ...(cods && { pases: pasesDe(cods) }) });
  if (cods) guardaCodigos(t, id, cods);
  dan.forEach((i, j) => t.set(ref(id, 'secretos', String(i)), { v: toca[j] }));
  return '';
}));
function emergencia(id) {
  const e = el('div'); let abierto = false, todos = false;
  const pinta = () => {
    if (!abierto || todos) {
      const b = opcion('oro', 'persona', 'Agregar a alguien más', todos ? 'Ya eligieron todos. Primero toca «Liberar» junto a una persona' : 'Entra en los papelitos que faltan', () => { abierto = true; pinta(); e.querySelector('input').focus(); });
      b.disabled = todos; return e.replaceChildren(b);
    }
    e.replaceChildren(el('form', { className: 'pregunta', onsubmit: (x) => { x.preventDefault(); hacer(x.submitter, async () => {
      const mal = await agregaTarde(id, valor('tarde')); if (mal) return di(mal);
      abierto = false; pinta();
    }); } }, el('p', {}, 'Lo que ya se eligió no cambia. Se revuelven otra vez solo los papelitos que faltan.'),
    campo('Nombre nuevo', { id: 'tarde', autocomplete: 'off', autocapitalize: 'words' }),
    el('div', { className: 'dos' }, el('button', { className: 'verde' }, 'Agregar'), boton('Cancelar', () => { abierto = false; pinta(); }))));
  };
  pinta();
  // Solo se redibuja cuando cambia si queda alguien por elegir, para no borrar el nombre a medio escribir.
  return { e, pinta(r) { const t = r.hechos.length >= r.total; if (t !== todos) { todos = t; pinta(); } } };
}
// Corrige cómo está escrito un nombre, antes o después de comenzar. Los papelitos guardan el lugar en la lista y
// no el nombre, así que nada de lo elegido se mueve.
const corrige = (id, n, nuevo) => conTiempo(F.runTransaction(db, async (t) => {
  const l = (await t.get(ref(id))).data()?.nombres || [];
  if (!l.includes(n)) return 'Ese nombre ya cambió. Revisa la lista.';
  if (l.some((y) => y !== n && igual(y) === igual(nuevo))) return `«${nuevo}» ya está en la lista.`;
  t.update(ref(id), { nombres: l.map((y) => (y === n ? nuevo : y)) }); return '';
}));
// Qué cambia al quitar a la persona "q". "quedan" son los demás, "eligio" quienes ya abrieron su papelito y "toca"
// a quién le regala cada quien. Se reparten otra vez los que faltan y quien le regalaba a "q"; los demás siguen igual.
function planQuita(q, quedan, eligio, toca) {
  const dan = quedan.filter((i) => !eligio.has(i) || toca[i] === q);
  const libres = () => quedan.filter((x) => !quedan.some((i) => !dan.includes(i) && toca[i] === x));
  // Si solo queda uno y le tocaría a sí mismo, cambia con otra persona al azar.
  if (dan.length === 1 && libres()[0] === dan[0]) { const o = quedan.filter((i) => i !== dan[0]); dan.push(o[azar(o.length)]); }
  return { dan, reciben: reparte(dan, libres()), avisar: dan.filter((i) => eligio.has(i)) };
}
// Quita a alguien de un intercambio ya comenzado. Regresa { mal } o { avisar }: los nombres de quienes ya habían
// elegido y ahora le regalan a otra persona. Con "ver" solo lo calcula, sin cambiar nada.
const quitaTarde = (id, n, ver) => conTiempo(F.runTransaction(db, async (t) => {
  const d = (await t.get(ref(id))).data(), q = d ? d.nombres.indexOf(n) : -1;
  if (q < 0) return { mal: 'Ese nombre ya cambió. Revisa la lista.' };
  const quedan = rango(d.total).filter((i) => i !== q && d.nombres[i]), eligio = new Set(d.hechos);
  if (quedan.length < 3) return { mal: 'Deben quedar al menos 3 personas.' };
  const toca = {}; (await Promise.all(quedan.map((i) => t.get(ref(id, 'secretos', String(i)))))).forEach((x, j) => { toca[quedan[j]] = x.data()?.v; });
  if (quedan.some((i) => toca[i] === undefined)) return { mal: 'A esta rifa le faltan papelitos. Bórrala y crea otra.' };
  const { dan, reciben, avisar } = planQuita(q, quedan, eligio, toca), nombres = avisar.map((i) => d.nombres[i]);
  if (ver) return { avisar: nombres };
  const cods = await leeCodigos(t, id, d);
  if (cods) { cods[q] = null; guardaCodigos(t, id, cods); }
  const doblados = rango(d.total).filter((i) => !d.papeles.includes(i)), nuevo = { nombres: d.nombres.map((x, i) => (i === q ? '' : x)), [`pases.${q}`]: F.deleteField() };
  if (eligio.has(q)) t.delete(ref(id, 'tomas', String(q)));
  else { nuevo.hechos = [...d.hechos, q]; nuevo.papeles = [...d.papeles, doblados[azar(doblados.length)]]; }
  if (d.turno?.q === q) nuevo.turno = null;
  t.update(ref(id), nuevo); t.delete(ref(id, 'secretos', String(q)));
  dan.forEach((i, j) => t.set(ref(id, 'secretos', String(i)), { v: reciben[j] }));
  return { avisar: nombres, q };
}));
// Genera el pase de una persona para que elija en el celular de alguien más. Si ya tenía uno, el anterior deja de servir.
function prestado(e) {
  const caja = el('div'), quien = el('select', { id: 'quienpase' }), dado = el('div'); let abierto = false, faltan = '';
  const boton1 = opcion('naranja', 'telefono', 'Código para otro teléfono', 'Para alguien que no tiene celular', () => { abierto = true; pinta(); });
  const forma = el('form', { className: 'pregunta', onsubmit: (x) => { x.preventDefault(); hacer(x.submitter, async () => {
    const q = Number(quien.value), id = e.datos.id, n = e.datos.nombres[q], c = codigoNuevo(PASE), h = await huella(id, c);
    const mal = await conTiempo(F.runTransaction(db, async (t) => {
      const d = (await t.get(ref(id))).data();
      if (!d || d.borrador || d.nombres[q] !== n || d.hechos.includes(q)) return `${n} ya eligió o cambió en la lista.`;
      t.update(ref(id), { [`pases.${q}`]: h }); return '';
    }));
    if (mal) return di(mal);
    const texto = `Código para ${n}: ${c}\nSirve una sola vez, para que ${n} elija su papelito en tu teléfono.\nEntra a ${enlace()} con el intercambio ${id}. Elige primero tu papelito, luego toca «Elegir para otra persona» y escribe el código.`;
    dado.replaceChildren(el('p', { style: 'margin-top:14px' }, `Código para ${n}:`), el('p', { className: 'cod' }, c), el('p', { className: 'nota' }, 'Cópialo o mándalo ahora, porque después ya no se puede volver a ver. Si se pierde, genera otro.'),
      el('a', { className: 'boton verde', target: '_blank', rel: 'noopener', href: `https://wa.me/?text=${encodeURIComponent(texto)}` }, 'Mandar por WhatsApp'));
    dado.scrollIntoView({ block: 'nearest' });
  }); } }, el('p', {}, 'Cada celular elige con un solo nombre. Con este código, otra persona puede prestarle el suyo.'), el('label', {}, '¿Quién no tiene teléfono?', quien), el('button', { className: 'naranja' }, 'Generar código'), dado, boton('Cerrar', () => { abierto = false; dado.replaceChildren(); pinta(); }));
  quien.onchange = () => dado.replaceChildren();
  const pinta = () => caja.replaceChildren(abierto ? forma : boton1);
  pinta();
  // La lista solo se rehace si cambió quién falta, y conserva a la persona elegida.
  return { caja, pinta(r) {
    const l = r.nombres.map((n, q) => [n, q]).filter(([n, q]) => n && !r.hechos.includes(q)), j = JSON.stringify(l); if (j === faltan) return;
    faltan = j; const antes = quien.value; quien.replaceChildren(...l.map(([n, q]) => el('option', { value: q }, n)));
    if (l.some(([, q]) => String(q) === antes)) quien.value = antes;
    boton1.disabled = !l.length; if (!l.length) { abierto = false; pinta(); }
  } };
}
// Códigos listos para copiar o mandar. Los de quienes ya eligieron quedan aparte, cerrados: sirven para entrar a su perfil.
function codigosPropios(copiador) {
  const lista = el('div'), usados = el('div'), cuenta = el('span'), ya = el('details', { className: 'gusto', hidden: true }, el('summary', {}, cuenta), el('p', { className: 'nota' }, 'Les sirve para entrar a su perfil desde otro teléfono.'), usados); let antes = '', vez = 0;
  return { caja: grupo('naranja', 'llave', 'Código de cada persona', 'Cópialo o mándalo cuando te lo pidan', el('p', { className: 'nota' }, 'Cuando alguien elige su papelito, su código pasa a «Ya eligieron».'), lista, ya), async pinta(r) {
    const j = JSON.stringify([r.nombres, r.hechos, r.pases, r.titulo]); if (j === antes) return;
    antes = j; const turno = ++vez;
    try {
      const v = (await conTiempo(F.getDoc(ref(r.id, 'secretos', 'codigos')))).data()?.v || []; if (turno !== vez) return;
      const l = r.nombres.map((n, q) => [n, v[q]?.c, q]).filter(([n, c]) => n && c), faltan = l.filter((x) => !r.hechos.includes(x[2])), listos = l.filter((x) => r.hechos.includes(x[2]));
      const fila = ([n, c, q]) => { const t = mensajeDe(r, n, c, r.hechos.includes(q)); return el('div', { className: 'fila clave' }, el('span', {}, n, el('b', {}, c)), copiador('Copiar', () => t),
        el('a', { className: 'boton verde', target: '_blank', rel: 'noopener', 'aria-label': `Mandar su código a ${n} por WhatsApp`, href: `https://wa.me/?text=${encodeURIComponent(t)}` }, 'WhatsApp')); };
      lista.replaceChildren(...(faltan.length ? faltan.map(fila) : [el('p', {}, r.nombres.length ? 'Ya eligieron todos.' : 'Primero agrega los nombres.')]));
      ya.hidden = !listos.length; cuenta.replaceChildren(el('strong', {}, `Ya eligieron (${listos.length})`), el('small', {}, 'Sus códigos, por si cambian de teléfono')); usados.replaceChildren(...listos.map(fila));
    } catch (e) { if (turno === vez) antes = ''; di(textoError(e)); }
  } };
}
const mensajeGustos = (r) => `🎁 ${titulo(r)}\nEntra y pon tus sabritas, tu jugo y tus dulces favoritos, para que quien te va a regalar sepa qué te gusta:\n${enlace()}#gustos-${r.id}\nÁbrelo en el mismo teléfono donde elegiste tu papelito${r.propios ? ', o toca «Entrar a tu perfil» y escribe tu código personal' : ''}. Si todavía no eliges, primero elige y después te lo pregunta.`;
const mensajeLista = (r) => `🎁 ${titulo(r)}\nLista de gustos: mira qué sabritas, jugos y dulces le gustan a cada quien.\n${enlace()}#lista-${r.id}`;
// Lo que le gusta a cada quien, en vivo, para copiarlo. "e.datos" es el intercambio.
function gustosPanel(e, copiador) {
  let l = new Map(), listo = false; const abiertos = new Set(); // personas extendidas, para no cerrarlas cuando alguien más escribe
  const lista = el('div'), arriba = el('div'), pide = el('a', { className: 'boton naranja', target: '_blank', rel: 'noopener' }, 'Pedirlos por WhatsApp'), comparte = el('a', { className: 'boton verde', target: '_blank', rel: 'noopener' }, 'Compartir lista de gustos'), s = grupo('turquesa', 'regalo', 'Gustos de cada persona', 'Cargando…', arriba, lista);
  const texto = (n, g) => `${n}\n${renglones(g).join('\n')}`, dice = (t) => { s.querySelector('summary small').textContent = t; };
  const pinta = () => {
    if (!listo) return;
    const r = e.datos, t = r.nombres.map((n, q) => [n, q, l.get(String(q))]).filter(([n]) => n), con = t.filter((x) => renglones(x[2]).length);
    pide.href = `https://wa.me/?text=${encodeURIComponent(mensajeGustos(r))}`; comparte.href = `https://wa.me/?text=${encodeURIComponent(mensajeLista(r))}`;
    dice(`Ya lo escribieron ${con.length} de ${t.length}`);
    lista.replaceChildren(...t.map(([n, q, g]) => {
      const hay = renglones(g).length, d = fichaGustos(n, g, r.hechos.includes(q),
        el('div', { className: 'dos' }, hay ? copiador('Copiar', () => texto(n, g)) : '', boton(hay ? 'Cambiar' : 'Escribir', () => { offLider?.(); escribeGustos(r.id, q, n, g, async () => verRifa(await leeRifa(r.id)), true); }, 'turquesa')));
      d.open = abiertos.has(q);
      d.addEventListener('toggle', () => (d.open ? abiertos.add(q) : abiertos.delete(q)));
      return d;
    }));
  };
  arriba.append(comparte, copiador('Copiar el link de la lista', () => mensajeLista(e.datos)), el('p', { className: 'nota' }, 'Quien abra ese link ve los gustos de todos, sin poder cambiar nada.'),
    el('h3', { style: 'margin-top:20px' }, 'Pedir los que faltan'), el('p', { className: 'nota' }, 'Este mensaje abre la pregunta, también a quienes ya eligieron.'), pide, copiador('Copiar mensaje', () => mensajeGustos(e.datos)),
    el('h3', { style: 'margin-top:20px' }, 'Cada persona'), copiador('Copiar todos los gustos', () => e.datos.nombres.map((n, q) => [n, l.get(String(q))]).filter(([n, g]) => n && renglones(g).length).map(([n, g]) => texto(n, g)).join('\n\n') || 'Todavía nadie escribe sus gustos.'));
  const off = F.onSnapshot(F.collection(db, 'rifas', e.datos.id, 'gustos'), (x) => { l = new Map(x.docs.map((y) => [y.id, y.data()])); listo = true; pinta(); }, (x) => {
    if (x.code !== 'permission-denied') return di(textoError(x));
    dice('Falta publicar las reglas nuevas'); arriba.replaceChildren(el('p', {}, 'Para guardar los gustos, el líder principal tiene que publicar las reglas nuevas en Firebase. Después cierra la app y ábrela otra vez.'));
  });
  return { caja: s, pinta, off };
}
// Tarjeta de «Participantes» (o «Nombres», en preparación) para cambiar entre un código para todos y uno por persona.
function cambiaModo(r) {
  const c = el('div');
  const normal = () => c.replaceChildren(r.propios ? opcion('naranja', 'llave', 'Usar un código para todos', 'Quitar el código de cada persona', () => {
    const si = boton('Sí, quitarlos', () => hacer(si, () => ponPropios(r.id, false)), 'naranja');
    c.replaceChildren(el('div', { className: 'peligro', role: 'alert' }, el('p', {}, el('strong', {}, '¿Quitar los códigos personales? '), 'Los que ya mandaste dejan de servir, y quien entre podrá elegir con cualquier nombre libre.'), el('div', { className: 'dos' }, si, boton('No', normal))));
  }) : opcion('naranja', 'llave', 'Dar un código a cada persona', 'Nadie podrá elegir con el nombre de otro', (e) => hacer(e.target, () => ponPropios(r.id, true))));
  normal(); return c;
}
const enLista = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]);
// Botón «Quitar» de una rifa comenzada: primero pregunta y dice a quién le cambiaría su papelito.
function quitador(id, n, listo) {
  const b = boton('Quitar', () => hacer(b, async () => {
    const { mal, avisar } = await quitaTarde(id, n, true); if (mal) return di(mal);
    const f = b.closest('.fila'), antes = [...f.childNodes], si = boton('Sí, quitar', () => hacer(si, async () => { const x = await quitaTarde(id, n); if (x.mal) return di(x.mal); await quitaGustos(id, x.q); listo(n, x.avisar); }), 'alerta');
    f.replaceChildren(el('div', { className: 'peligro', role: 'alert' }, el('p', {}, el('strong', {}, `¿Quitar a ${n}? `),
      avisar.length ? `${enLista(avisar)} ya eligió, y su papelito va a cambiar: le tocará regalarle a otra persona.` : 'A nadie que ya eligió le cambia su papelito.'),
    el('div', { className: 'dos' }, si, boton('No', () => f.replaceChildren(...antes)))));
  }), 'naranja');
  return b;
}
// Renglón con el nombre y «Cambiar», que lo vuelve un campo para escribir. "otro" crea un botón más.
function filaNombre(id, n, otro) {
  const f = el('div', { className: 'fila' });
  const normal = () => f.replaceChildren(el('span', {}, n), boton('Cambiar', editar, 'turquesa'), otro ? otro() : '');
  const editar = () => {
    const c = el('input', { value: n, maxLength: 40, autocapitalize: 'words', 'aria-label': `Nuevo nombre para ${n}` });
    f.replaceChildren(el('form', { onsubmit: (e) => { e.preventDefault(); hacer(e.submitter, async () => {
      const { l: [nuevo, mas], mal } = sacaNombres(c.value); if (mal || !nuevo || mas) return di(mal || 'Escribe un solo nombre.');
      if (nuevo === n) return normal();
      di(await corrige(id, n, nuevo));
    }); } }, c, el('button', { className: 'turquesa' }, 'Guardar'), el('button', { type: 'button', onclick: normal }, 'Cancelar')));
    c.focus();
  };
  normal(); return f;
}
// Las dos partes propias de un intercambio en preparación: el botón «Comenzar» y la lista que se puede editar.
function preparacion(id) {
  const inicia = el('div'), lista = el('div'), caja = el('textarea', { id: 'masnombres', rows: 4, autocapitalize: 'words' });
  let nombres = [], pregunta = false;
  const pintaInicia = () => {
    const b = opcion('verde', 'regalo', 'Comenzar', nombres.length < 3 ? 'Se necesitan al menos 3 nombres' : 'Revuelve los nombres y abre los papelitos', () => { pregunta = true; pintaInicia(); });
    b.disabled = nombres.length < 3;
    if (!pregunta || b.disabled) return inicia.replaceChildren(b);
    const si = boton('Sí, comenzar', () => hacer(si, async () => di(await comenzar(id))), 'verde');
    inicia.replaceChildren(el('div', { className: 'pregunta', role: 'alert' }, el('p', {}, el('strong', {}, `¿Comenzar con ${cuantos(nombres.length)}? `), 'Después podrás corregir o quitar nombres, y agregar a alguien mientras falten papelitos por elegir.'), el('div', { className: 'dos' }, si, boton('Todavía no', () => { pregunta = false; pintaInicia(); }))));
  };
  const quitar = (n) => boton('Quitar', (x) => { const b = x.target; if (b.textContent === 'Quitar') { b.textContent = '¿Seguro?'; setTimeout(() => (b.textContent = 'Quitar'), 4000); } else hacer(b, async () => di(await cambiaNombres(id, (l) => l.filter((y) => y !== n)))); }, 'naranja');
  const agrega = el('form', { onsubmit: (e) => { e.preventDefault(); hacer(e.submitter, async () => {
    if (!caja.value.trim()) return di('Escribe los nombres que quieres agregar.');
    const mal = await cambiaNombres(id, (ya) => { const { l, mal: m } = sacaNombres(caja.value, ya); return m || [...ya, ...l]; });
    if (!mal) caja.value = ''; di(mal);
  }); } }, el('label', {}, 'Agregar nombres, uno en cada renglón', caja), el('button', { className: 'oro' }, 'Agregar a la lista'));
  return { inicia, dentro: [agrega, lista], pinta(l) {
    // Solo se vuelve a dibujar si cambió la lista, para no borrar lo que se esté editando.
    if (l.length && l.join('\n') === nombres.join('\n')) return;
    nombres = l; pintaInicia();
    lista.replaceChildren(el('h3', { style: 'margin-top:20px' }, l.length ? cuantos(l.length) : 'Todavía no hay nombres'), ...l.map((n) => filaNombre(id, n, () => quitar(n))));
  } };
}
function tarjeta(r0) {
  const nom = r0.tipo === 'nombres', prep = r0.borrador && preparacion(r0.id), mas = nom && !prep && emergencia(r0.id), pase = nom && !prep && !r0.propios && prestado({ get datos() { return e.datos; } }), h = el('h2'), av = el('p'), lista = el('div'), pie = el('div'), e = el('div', { className: 'rifa' });
  let todos = false, vez = 0, corrigiendo = false, escritos = '';
  e.dataset.id = r0.id; e.datos = r0;
  const copiador = (texto, dato) => { const b = boton(texto, async () => { try { await navigator.clipboard.writeText(dato()); b.textContent = 'Copiado'; setTimeout(() => (b.textContent = texto), 2000); } catch { di('No se pudo copiar. Usa el botón de WhatsApp.'); } }, 'claro'); return b; };
  const cods = r0.propios && codigosPropios(copiador);
  const gus = nom && !prep && gustosPanel(e, copiador); if (gus) e.off = gus.off;
  const wa = el('a', { className: 'boton verde', target: '_blank', rel: 'noopener' }, 'Mandar por WhatsApp');
  const pintaVer = () => (todos ? decora(ver, 'morado', 'ojo', 'Ocultar a quién le tocó') : decora(ver, 'morado', 'ojo', 'Ver a quién le tocó cada quien', 'Muestra la lista completa'));
  const ver = nom && boton('', () => { todos = !todos; pintaVer(); pintaLista(); });
  if (ver) pintaVer();
  const lapiz = nom && !prep && boton('', () => { corrigiendo = !corrigiendo; escritos = ''; noticia.hidden = true; pintaLapiz(); pintaLista(); });
  const noticia = el('p', { className: 'pregunta', role: 'status', hidden: true });
  const quitado = (n, l) => { noticia.textContent = `Quitaste a ${n}. ${l.length ? `Avísale a ${enLista(l)} que vuelva a abrir su papelito, porque ahora le regala a otra persona.` : 'Nadie más tiene que hacer nada.'}`; noticia.hidden = false; noticia.scrollIntoView({ block: 'nearest' }); };
  const pintaLapiz = () => { decora(lapiz, 'turquesa', 'lapiz', corrigiendo ? 'Terminar de editar' : 'Corregir o quitar nombres', corrigiendo ? '' : 'Por si hay un error o alguien ya no va'); ver.hidden = corrigiendo; };
  if (lapiz) pintaLapiz();
  e.append(h, nom ? el('p', { className: 'cod' }, r0.id) : '', av, prep ? prep.inicia : '',
    grupo('pino', 'mensaje', 'Invitar', nom ? (prep || cods ? 'Mandar el código general por WhatsApp o copiarlo' : 'Mandar el código, o dar uno a quien no tiene teléfono') : 'Mandar el enlace por WhatsApp o copiarlo', wa, el('div', { className: 'dos' }, nom && copiador('Copiar código', () => r0.id), copiador('Copiar mensaje', () => mensaje(e.datos))), pase ? pase.caja : ''), cods ? cods.caja : '',
    prep ? grupo('rojo', 'persona', 'Nombres', 'Agregar, cambiar o quitar', cambiaModo(r0), ...prep.dentro) : grupo('rojo', 'persona', nom ? 'Participantes' : 'Lista de números', nom ? 'Quién ya eligió y a quién le tocó' : 'Todos los números y de quién es cada uno', ver || '', lapiz || '', nom ? cambiaModo(r0) : '', nom && !prep ? noticia : '', lista, mas ? mas.e : ''), gus ? gus.caja : '',
    grupo('oro', 'lapiz', 'Ajustes', principal || r0.dueno === yo() ? 'Nombre, contraseña y borrar' : 'Nombre y borrar', opcion('turquesa', 'lapiz', 'Cambiar el nombre', 'Para distinguirla de las demás', () => renombrar(e.datos)), nom && !prep ? regreso(e) : '',
    (principal || r0.dueno === yo()) ? opcion('tinta', 'llave', 'Contraseña para otros líderes', 'Quién más puede ver y modificar esta rifa', (x) => hacer(x.target, () => contrasena(e.datos))) : '', pie));
  const normal = () => pie.replaceChildren(opcion('alerta', 'alerta', 'Borrar esta rifa', 'La elimina para siempre', () => {
    const si = boton('Sí, borrar', () => hacer(si, async () => { si.textContent = 'Borrando…'; try { await borrar(e.datos); } finally { si.textContent = 'Sí, borrar'; } }), 'alerta');
    pie.replaceChildren(el('div', { className: 'peligro', role: 'alert' }, el('p', {}, el('strong', {}, '¿Seguro que quieres borrarla? '), prep ? 'Se elimina la lista de nombres.' : 'Se elimina todo y nadie podrá volver a ver su papelito.'), el('div', { className: 'dos' }, si, boton('No', normal))));
  }));
  normal();
  async function pintaLista() {
    const r = e.datos, turno = ++vez;
    if (corrigiendo) { // sin redibujar cuando alguien elige, para no borrar lo que se está escribiendo
      if (escritos !== r.nombres.join('\n')) { escritos = r.nombres.join('\n'); lista.replaceChildren(...r.nombres.filter(Boolean).map((n) => filaNombre(r.id, n, () => quitador(r.id, n, quitado)))); }
      return;
    }
    try {
      const [t, s] = await Promise.all([F.getDocs(F.collection(db, 'rifas', r.id, 'tomas')), nom && !todos ? null : F.getDocs(F.collection(db, 'rifas', r.id, 'secretos'))]);
      if (turno !== vez) return;
      const T = new Map(t.docs.map((x) => [x.id, x.data()])), N = s && new Map(s.docs.map((x) => [x.id, x.data().v]));
      const filas = nom ? r.nombres.map((n, i) => { const k = String(i), ya = T.has(k); return [k, ya && todos ? `${n} le regala a ${r.nombres[N.get(k)]}` : n, ya, !n]; }).filter((x) => !x[3])
        // Todos los números en orden con su dueño, y al final quienes sacaron un papelito vacío.
        : [...[...N].filter(([, v]) => v).sort((a, b) => a[1] - b[1]).map(([k, v]) => [k, `${v}. ${T.get(k)?.nombre || 'No ha salido'}`, T.has(k), !T.has(k)]),
          ...[...T].filter(([k]) => !N.get(k)).map(([k, x]) => [k, `Sin número: ${x.nombre}`, true])];
      lista.replaceChildren(...(filas.length ? filas : [[0, 'Todavía nadie.', false, true]]).map(([k, texto, ya, solo]) => el('div', { className: 'fila' }, el('span', {}, texto),
        !solo && !ya && el('b', {}, 'Falta'), nom && ya && !todos && boton('Mostrar', (x) => hacer(x.target, () => mostrar(r, k)), 'morado'), ya && boton('Liberar', (x) => { if (x.target.textContent === 'Liberar') { x.target.textContent = '¿Seguro?'; setTimeout(() => (x.target.textContent = 'Liberar'), 4000); } else hacer(x.target, () => liberar(r.id, k)); }, 'naranja'))));
    } catch (x) { di(textoError(x)); }
  }
  e.pinta = () => { const r = e.datos, a = avance(r); h.textContent = titulo(r); av.textContent = a[0].toUpperCase() + a.slice(1); wa.href = `https://wa.me/?text=${encodeURIComponent(mensaje(r))}`; mas && mas.pinta(r); pase && pase.pinta(r); cods && cods.pinta(r); gus && gus.pinta(); prep ? prep.pinta(r.nombres) : pintaLista(); };
  e.pinta();
  return e;
}
async function mostrar(r, k) { const s = await conTiempo(F.getDoc(ref(r.id, 'secretos', k))); offLider?.(); resultado(r, s.data().v, r.nombres[+k], () => verRifa(r)); if (r.tipo === 'nombres') muestraGustos(r.id, s.data().v); }
// Regresa el papelito de alguien a la mesa y vuelve a revolver los que siguen doblados.
// Borra los gustos escritos con un nombre. Sin la regla publicada no hay nada que borrar.
const quitaGustos = (id, k) => conTiempo(F.deleteDoc(ref(id, 'gustos', String(k)))).catch(() => {});
async function liberar(id, k) {
  await conTiempo(F.runTransaction(db, async (t) => {
    const d = (await t.get(ref(id))).data(), toma = (await t.get(ref(id, 'tomas', k))).data(); if (!d || !toma) return;
    const nom = d.tipo === 'nombres', hechos = d.hechos.filter((x) => String(x) !== k), papeles = d.papeles.filter((x) => x !== toma.papel);
    const libres = rango(d.total).filter((i) => !(nom ? hechos : papeles).includes(i));
    const v = (await Promise.all(libres.map((i) => t.get(ref(id, 'secretos', String(i)))))).map((x) => x.data().v), nuevo = nom ? reparte(libres, v) : revuelve(v), cods = nom && await leeCodigos(t, id, d);
    if (cods) { [cods[k]] = await codigosPara(id, 1); guardaCodigos(t, id, cods); }
    t.update(ref(id), { hechos, papeles, turno: null, ...(nom && { [`pases.${k}`]: cods ? cods[k].h : F.deleteField() }) }); // el pase que usó ya no sirve
    t.delete(ref(id, 'tomas', k));
    libres.forEach((i, j) => t.set(ref(id, 'secretos', String(i)), { v: nuevo[j] }));
  }));
  await quitaGustos(id, k);
}
async function borrar(r) {
  // Primero se lee todo: si algo falla aquí, la rifa queda completa. Si las reglas publicadas no conocen
  // "llaves", "privado", "gustos" o "accesos", no hay nada que borrar ahí y se sigue.
  const leer = (c, opcional) => conTiempo(F.getDocs(F.collection(db, 'rifas', r.id, c))).then((q) => q.docs, (x) => { if (opcional && x.code === 'permission-denied') return []; throw x; });
  const docs = (await Promise.all([leer('tomas'), leer('secretos'), leer('llaves', true), leer('privado', true), leer('gustos', true), leer('accesos', true)])).flat();
  for (let i = 0; i < docs.length; i += 400) { const b = F.writeBatch(db); docs.slice(i, i + 400).forEach((x) => b.delete(x.ref)); await conTiempo(b.commit()); }
  await conTiempo(F.deleteDoc(ref(r.id))); // al final: de esta ficha depende el permiso para borrar lo demás
}
async function crear(id, d, secretos, cods) {
  const b = F.writeBatch(db);
  b.set(ref(id), { ...d, papeles: [], hechos: [], turno: null, creado: Date.now(), dueno: yo(), socios: [yo()], lider: miNombre });
  const clave = valor('clavrifa'); if (clave) b.set(ref(id, 'privado', 'clave'), { clave });
  secretos.forEach((v, i) => b.set(ref(id, 'secretos', String(i)), { v }));
  if (cods) guardaCodigos(b, id, cods);
  await conTiempo(b.commit());
}
const modo = (id, texto, detalle, checked = false) => el('label', {}, el('input', { type: 'radio', name: 'modo', id, checked }), el('span', {}, el('strong', {}, texto), el('small', {}, detalle)));
function nuevoIntercambio() {
  offLider?.();
  hoja(el('h2', {}, 'Nuevo intercambio'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const ya = e.submitter?.value === 'ya', { l, mal } = sacaNombres(valor('nombres'));
    if (mal) return di(mal);
    if (ya && l.length < 3) return di('Escribe al menos 3 nombres.');
    if (claveMala()) return;
    hacer(e.submitter, async () => {
      const id = codigoNuevo(6), d = { titulo: valor('titulo'), tipo: 'nombres', nombres: l, frase: '' };
      const cods = document.getElementById('propios').checked ? await codigosPara(id, l.length) : null;
      if (cods) Object.assign(d, { propios: true, pases: pasesDe(cods) });
      await (ya ? crear(id, { ...d, total: l.length }, reparte(rango(l.length), rango(l.length)), cods) : crear(id, { ...d, total: 0, borrador: true }, [], cods));
      verRifa(await leeRifa(id));
    });
  } }, campoTitulo(), campo('Nombres, uno en cada renglón', { id: 'nombres', rows: 9, autocapitalize: 'words' }),
  el('fieldset', { className: 'modo' }, el('legend', {}, '¿Cómo elige cada quien?'), modo('propios', 'Con un código por persona', 'Todos ven los nombres, pero solo elige quien tenga el código de ese nombre. Tú se los das.', true),
    modo('general', 'Con un código para todos', 'Quien entre toca su nombre y elige.')), campoClave(), aviso(),
  el('button', { className: 'oro', value: 'guardar' }, 'Guardar la lista y empezar después'), el('p', { className: 'nota' }, 'Podrás agregar más nombres hasta el día del intercambio.'),
  el('button', { className: 'verde', value: 'ya' }, 'Revolver y empezar ya'), el('p', { className: 'nota' }, 'Todos pueden elegir su papelito desde ahora.')), boton('Regresar', panel, 'liga'));
}
async function nuevosNumeros() {
  offLider?.();
  hoja(el('h2', {}, 'Nuevo regalo robado'), el('form', { onsubmit: (e) => {
    e.preventDefault();
    const p = Number(valor('personas')), m = Number(valor('numeros')), frase = valor('texto') || '¡Lo siento!';
    if (!Number.isInteger(p) || p < 2 || p > 300) return di('Escribe entre 2 y 300 personas.');
    if (!Number.isInteger(m) || m < 1) return di('Escribe cuántos números con regalo hay.');
    if (m > p) return di('No puede haber más números que personas.');
    if (claveMala()) return;
    hacer(e.submitter, async () => {
      const id = principal ? NUMEROS : codigoNuevo(6);
      if (principal && (await conTiempo(F.getDoc(ref(id)))).exists()) return di('Ya hay un regalo robado abierto. Bórralo en el panel antes de crear otra.');
      await crear(id, { titulo: valor('titulo'), tipo: 'numeros', nombres: [], total: p, frase }, revuelve(rango(p).map((i) => (i < m ? i + 1 : 0)))); verRifa(await leeRifa(id));
    });
  } }, campoTitulo(), campo('¿Cuántas personas hay?', { id: 'personas', inputMode: 'numeric', maxLength: 3, value: '100' }), campo('¿Cuántos números con regalo hay?', { id: 'numeros', inputMode: 'numeric', maxLength: 3, value: '40' }),
  campo('Frase para los papelitos sin número', { id: 'texto', maxLength: 60, value: '¡Lo siento!' }), campoClave(), aviso(), el('button', { className: 'oro' }, 'Revolver y abrir')), boton('Regresar', panel, 'liga'));
}

// ---------- Arranque ----------
try {
  let core;
  [core, A, F] = await conTiempo(Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${base}firebase-${m}.js`))));
  const fb = core.initializeApp(firebaseConfig, 'rifa'); // con nombre propio: no mezcla la sesión con la de la Liga
  auth = A.getAuth(fb); db = F.getFirestore(fb);
  await conTiempo(auth.authStateReady());
  inicio();
  // Enlaces …/rifa/#gustos-CÓDIGO y #lista-CÓDIGO: entran directo a escribir los gustos o a ver la lista de todos.
  const porGustos = async () => { const [, pide, c] = location.hash.match(/^#(gustos|lista)-([A-Z0-9]{6})$/i) || []; if (!c) return; history.replaceState(null, '', location.pathname); try { di('Entrando…'); await entrar(c.toUpperCase(), pide.toLowerCase()); } catch (e) { di(textoError(e)); } };
  porGustos();
  addEventListener('hashchange', () => { if (delEnlace()) inicio(); porGustos(); });
} catch (e) { hoja(el('h2', {}, 'No se pudo abrir la rifa'), el('p', {}, textoError(e)), boton('Intentar otra vez', () => location.reload(), 'oro'),
  decora(el('a', { href: 'un-telefono.html' }), 'turquesa', 'telefono', 'En un solo teléfono', 'Esta rifa sirve sin internet')); }
