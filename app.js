import { firebaseConfig, LIDERES } from './config.js';
import { JUEGOS, abrirJuego, hoy, contarTrivia, contarBanco, puntosDif, tope, DIFS, reloj, ponerReporte, configurarReportes, configurarMemoria, cargarMemoria, memoriaLocal, comodines, preguntasVivo } from './juegos.js';
import { CAPS, QUIZ, clave } from './capitulos.js';
import { dibujo } from './arte.js';
import { validarNombre, validarUsuario, limpiarUsuario, prohibido } from './filtro.js';

// ---------- Reglas del juego ----------
const LIGAS = [
  { n: 'Bronce', min: 0, img: 'bronce', c: '#e08a4a' },
  { n: 'Plata', min: 200, img: 'plata', c: '#c9ccdb' },
  { n: 'Oro', min: 600, img: 'oro', c: '#ffc83d' },
  { n: 'Cristal', min: 1400, img: 'cristal', c: '#a77bff' },
  { n: 'Maestro', min: 2600, img: 'maestro', c: '#b6b9cc' },
  { n: 'Campeón', min: 4400, img: 'campeon', c: '#ff5a3c' },
  { n: 'Titán', min: 7000, img: 'titan', c: '#ffcf33' },
  { n: 'Leyenda', min: 11000, img: 'leyenda', c: '#c04bff' },
];
const TAREAS = [
  { id: 'biblia', n: 'Leer la Biblia', p: 5, tipo: 'audio', prueba: 'Un audio de ti leyendo la Biblia en voz alta (hasta 3 minutos por grabación; si lees más, agrega otra parte o sube tu audio completo). Di primero el libro y capítulo.' },
  { id: 'iglesia', n: 'Asistir a la iglesia', p: 10, prueba: 'Una foto tuya en la iglesia.' },
  { id: 'servicio', n: 'Participar en el servicio', p: 10, prueba: 'Una foto tuya participando en el servicio.' },
  { id: 'amigo', n: 'Traer a un amigo', p: 15, prueba: 'Una foto con tu invitado.' },
  { id: 'evangelizar', n: 'Salir a ganar almas', p: 20, prueba: 'Una foto con tu grupo.' },
  { id: 'alma', n: 'Testificar a alguien', p: 20, prueba: 'Una foto testificándole a esa persona. Cuenta el testificar.' },
  { id: 'falta', n: 'Faltar sin avisar', p: -5, soloLider: true },
];
const COLORES = ['#8b5cf6', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#14b8a6', '#64748b'];
const DIVS = ['III', 'II', 'I'];
const EMOJIS = ['', '🙂', '😎', '🔥', '⚡', '🦁', '🦅', '☀️', '⭐', '🎮', '⚽', '🎸', '📖', '🙏', '💪', '👑'];

function liga(p) {
  p = Math.max(0, p || 0);
  let i = 0;
  while (i < LIGAS.length - 1 && p >= LIGAS[i + 1].min) i++;
  const L = LIGAS[i];
  if (i === LIGAS.length - 1) return { ...L, i, div: '', nombre: L.n, pct: 100, sig: null, falta: 0 };
  const top = LIGAS[i + 1].min, span = (top - L.min) / 3;
  const d = Math.min(2, Math.floor((p - L.min) / span));
  const desde = Math.round(L.min + span * d), hasta = Math.round(L.min + span * (d + 1));
  const sig = d < 2 ? `${L.n} ${DIVS[d + 1]}` : (i + 1 === LIGAS.length - 1 ? LIGAS[i + 1].n : `${LIGAS[i + 1].n} III`);
  return { ...L, i, div: DIVS[d], nombre: `${L.n} ${DIVS[d]}`, pct: Math.round((p - desde) / (hasta - desde) * 100), sig, falta: hasta - p };
}

// ---------- Utilidades ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ini = (n) => String(n || '?').trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase() || '?'; // las iniciales ignoran los emojis del nombre
const av = (u, big) => `<div class="av${big ? ' big' : ''}${u.emoji ? ' emo' : ''}" style="background:${esc(u.color || COLORES[0])}">${esc(u.emoji || ini(u.nombre))}</div>`;
const img = (L, cls = '') => L.img === 'leyenda'
  ? `<span class="ley-wrap ${cls}"><img class="${cls} ley" src="escudos/leyenda.png" decoding="sync" alt="${esc(L.n)}"><i class="ley-brillo"></i></span>`
  : `<img class="${cls}" src="escudos/${L.img}.png" decoding="sync" alt="${esc(L.n)}">`;
// Los escudos se cargan una vez y se quedan en memoria, para que no parpadeen al cambiar de sección
const ESCUDOS_LISTOS = LIGAS.map((L) => { const i = new Image(); i.src = `escudos/${L.img}.png`; i.decode?.().catch(() => {}); return i; });
const signo = (p) => (p > 0 ? `+${p}` : `${p}`);
const fecha = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
// Aviso flotante con estilo del juego: rojo si algo salió mal, verde si salió bien, dorado para avisos
function toast(t) {
  const mal = /^(No se pudo|No puedes|Ya no|Ya usaste|Cerraste|Ese |Esa |La palabra|Marca|Elige|Escribe)|ocupado|muy (largo|pesado)/i.test(t);
  const ok = !mal && /^(¡|Listo|Solicitud enviada|Perfil guardado|Pregunta agregada|Versículo agregado|Personaje agregado|Nombre aprobado|Link copiado|Movimiento deshecho|Te mandamos|[+−-]\d)/.test(t);
  const d = document.createElement('div'); d.className = 'toast' + (mal ? ' mal' : ok ? ' ok' : '');
  const i = document.createElement('span'); i.className = 'ti'; i.textContent = mal ? '!' : ok ? '✓' : '★';
  const x = document.createElement('span'); x.textContent = t;
  d.append(i, x); document.querySelectorAll('.toast').forEach((o) => o.remove()); document.body.append(d); setTimeout(() => d.remove(), 2600);
}

// ---------- Datos: modo vista previa (sin Firebase) ----------
function crearDemo() {
  const nombres = [['Obed Ochoa', 2480, 'A darlo todo por Cristo'], ['Ana Ruiz', 3620, 'Fiel en lo poco'], ['Daniel Pérez', 1890, ''], ['Sofía Martínez', 1420, 'Josué 1:9', '☀️'], ['Jonatán Gómez', 960, ''], ['Valeria Torres', 760, 'Siempre gozosos'], ['Caleb Hernández', 540, '', '🦁'], ['Ruth López', 410, ''], ['Esteban Díaz', 285, ''], ['Abigail Castro', 190, ''], ['Isaac Morales', 120, ''], ['Noemí Vargas', 45, 'Nueva en la liga'], ['Samuel Reyes', 3920, 'Corre la carrera', '👑']];
  const users = nombres.map(([nombre, puntos, frase, emoji], k) => ({ uid: 'u' + k, nombre, usuario: limpiarUsuario(nombre), puntos, frase, emoji: emoji || '', color: COLORES[k % COLORES.length] }));
  const movs = [];
  let t = Date.now();
  users.forEach((u, k) => [0, 1, 2].forEach((j) => { const T = TAREAS[(k + j * 2) % TAREAS.length]; movs.push({ id: 'm' + k + j, uid: u.uid, nombre: u.nombre, tarea: T.n, puntos: T.p, fecha: t - (k * 3 + j) * 36e5 * 9 }); }));
  const envios = [
    { id: 'e1', uid: 'u3', nombre: 'Sofía Martínez', tarea: 'amigo', puntos: 15, foto: '', nota: 'Traje a mi prima Karla', estado: 'aprobado', fecha: t - 36e5 },
    { id: 'e2', uid: 'u4', nombre: 'Jonatán Gómez', tarea: 'alma', puntos: 20, foto: '', nota: 'Le testifiqué a un compañero', estado: 'aprobado', fecha: t - 72e5 },
    { id: 'e3', uid: 'u0', nombre: 'Obed Ochoa', tarea: 'iglesia', foto: '', nota: '', estado: 'aprobado', fecha: t - 864e5 },
  ];
  let yo = 'u0', lider = true, subs = [], sinSesion = false;
  const jugados = { [hoy() - 1]: { trivia: { puntos: 2 } }, [hoy() - 2]: { quien: { puntos: 3 } } }, preguntas = {}, trivia = [], reportes = [], nombresRev = [{ id: 'n1', uid: 'u8', nombre: 'Samuel Reyes', usuario: 'samuel.reyes', fecha: Date.now() - 36e5 }], bancos = { versos: [], personajes: [] };
  // Amistades de ejemplo: Ana es tu amiga, Sofía te mandó solicitud y tú le mandaste a Valeria
  const amistades = [{ de: 'u1', para: 'u0', estado: 'aceptada' }, { de: 'u3', para: 'u0', estado: 'pendiente' }, { de: 'u0', para: 'u5', estado: 'pendiente' }, { de: 'u1', para: 'u2', estado: 'aceptada' },
    { de: 'u0', para: 'u4', estado: 'aceptada' }, { de: 'u6', para: 'u0', estado: 'aceptada' }, { de: 'u0', para: 'u9', estado: 'aceptada' }, { de: 'u1', para: 'u7', estado: 'aceptada' }, { de: 'u1', para: 'u8', estado: 'aceptada' }];
  // Retos de ejemplo: Ana te retó, un duelo ganado, un 3 vs 3 en curso y otros entre ellos (para el ranking de medallas)
  const h = 36e5, res = (p, ms, hace = h) => ({ p, ms, fecha: t - hace });
  const retos = [
    { id: 'r1', tipo: '1v1', juego: 'trivia', dif: 'medio', semilla: 11, creador: 'u1', para: 'u0', equipos: { A: ['u1'], B: ['u0'] }, uids: ['u1', 'u0'], estado: 'pendiente', plazo: 1, propone: 'u1', res: { u1: res(5, 52000) }, creado: t - 600000, vence: t + 3000000 },
    { id: 'r2', tipo: '1v1', juego: 'libros', dif: 'dificil', semilla: 22, creador: 'u0', para: 'u4', equipos: { A: ['u0'], B: ['u4'] }, uids: ['u0', 'u4'], estado: 'jugando', res: { u0: res(7, 61000, 20 * h), u4: res(5, 70000, 19 * h) }, creado: t - 22 * h, vence: t + 2 * h },
    { id: 'r3', tipo: '3v3', juego: 'quien', dif: 'medio', semilla: 33, creador: 'u6', para: 'u1', equipos: { A: ['u6', 'u0', 'u9'], B: ['u1', 'u7', 'u8'] }, uids: ['u6', 'u0', 'u9', 'u1', 'u7', 'u8'], estado: 'jugando', plazo: 24, res: { u6: res(4, 80000), u9: res(6, 75000), u1: res(5, 66000), u7: res(3, 90000) }, creado: t - 5 * h, vence: t + 19 * h },
    { id: 'r4', tipo: '1v1', juego: 'versiculo', dif: 'medio', semilla: 44, creador: 'u12', para: 'u1', equipos: { A: ['u12'], B: ['u1'] }, uids: ['u12', 'u1'], estado: 'jugando', res: { u12: res(6, 50000, 30 * h), u1: res(4, 60000, 30 * h) }, creado: t - 40 * h, vence: t - 16 * h },
    { id: 'r5', tipo: '3v3', juego: 'trivia', dif: 'dificil', semilla: 55, creador: 'u12', para: 'u3', equipos: { A: ['u12', 'u5', 'u2'], B: ['u3', 'u10', 'u11'] }, uids: ['u12', 'u5', 'u2', 'u3', 'u10', 'u11'], estado: 'jugando', res: { u12: res(8, 1, 60 * h), u5: res(6, 1, 60 * h), u2: res(4, 1, 60 * h), u3: res(5, 1, 60 * h), u10: res(5, 1, 60 * h), u11: res(2, 1, 60 * h) }, creado: t - 70 * h, vence: t - 22 * h },
  ];
  const ponerRuta = (o, ruta, val) => { const k = ruta.split('.'); let x = o; k.slice(0, -1).forEach((c) => { x[c] = x[c] && typeof x[c] === 'object' ? x[c] : {}; x = x[c]; }); x[k.at(-1)] = val; };
  const emit = () => subs.forEach((f) => f());
  const buscarAm = (a, b) => amistades.findIndex((x) => (x.de === a && x.para === b) || (x.de === b && x.para === a));
  return {
    demo: true,
    onAmistades(cb) { const f = () => cb(amistades.map((x) => ({ ...x }))); subs.push(f); f(); },
    onRetos(cb) { const f = () => cb(retos.map((x) => structuredClone(x))); subs.push(f); f(); },
    async crearReto(r) { const id = 'r' + Date.now(); retos.push({ id, ...structuredClone(r) }); emit(); return id; },
    async retoSet(id, patch) { const r = retos.find((x) => x.id === id); if (!r) return; Object.entries(patch).forEach(([k, v]) => ponerRuta(r, k, structuredClone(v))); emit(); },
    async pedirAmistad(uid) { if (buscarAm(yo, uid) < 0) amistades.push({ de: yo, para: uid, estado: 'pendiente', fecha: Date.now() }); emit(); },
    async responderAmistad(uid, ok) { const i = buscarAm(yo, uid); if (i < 0) return; if (ok) amistades[i].estado = 'aceptada'; else amistades.splice(i, 1); emit(); },
    async quitarAmistad(uid) { const i = buscarAm(yo, uid); if (i >= 0) amistades.splice(i, 1); emit(); },
    get lider() { return lider; },
    toggleLider() { lider = !lider; emit(); },
    onUser(cb) { const f = () => cb(sinSesion ? null : users.find((u) => u.uid === yo)); subs.push(f); f(); },
    onUsers(cb) { subs.push(() => cb([...users])); cb([...users]); },
    onMovs(cb) { subs.push(() => cb([...movs].sort((a, b) => b.fecha - a.fecha))); cb([...movs].sort((a, b) => b.fecha - a.fecha)); },
    async login() { yo = 'u0'; lider = true; sinSesion = false; emit(); },
    async registro() { const uid = 'u' + users.length; users.push({ uid, nombre: 'Miembro', usuario: '', puntos: 0, frase: '', emoji: '', color: COLORES[0] }); yo = uid; lider = false; sinSesion = false; emit(); },
    async salir() { sinSesion = true; emit(); }, correo() { return 'tu-correo@ejemplo.com'; }, async recuperar() {},
    async perfil(uid, d) { Object.assign(users.find((u) => u.uid === uid), d); emit(); },
    async usuarioLibre(u) { return !users.some((x) => x.usuario === u && x.uid !== yo); },
    async nombreNuevo(d) { nombresRev.unshift({ id: 'n' + Math.random(), uid: yo, ...d, fecha: Date.now() }); emit(); },
    onNombres(cb) { const f = () => cb(lider ? [...nombresRev] : []); subs.push(f); f(); },
    async revisarNombre(n, ok) { nombresRev.splice(nombresRev.findIndex((x) => x.id === n.id), 1); if (!ok) { const u = users.find((x) => x.uid === n.uid); if (u) Object.assign(u, { nombre: 'Miembro', usuario: '', nombreQuitado: true }); } emit(); },
    async dar(uids, tarea, puntos) { uids.forEach((uid) => { const u = users.find((x) => x.uid === uid); u.puntos = Math.max(0, u.puntos + puntos); movs.push({ id: 'm' + Math.random(), uid, nombre: u.nombre, tarea, puntos, fecha: Date.now() }); }); emit(); },
    async deshacer(m) { const u = users.find((x) => x.uid === m.uid); if (u) u.puntos = Math.max(0, u.puntos - m.puntos); movs.splice(movs.findIndex((x) => x.id === m.id), 1); emit(); },
    onMisEnvios(cb) { const f = () => cb(envios.filter((e) => e.uid === yo).sort((a, b) => b.fecha - a.fecha)); subs.push(f); f(); },
    onPendientes(cb) { const f = () => cb(lider ? [...envios].sort((a, b) => b.fecha - a.fecha).slice(0, 30) : []); subs.push(f); f(); },
    async enviar(d) {
      const u = users.find((x) => x.uid === yo), T = TAREAS.find((x) => x.id === d.tarea);
      envios.push({ id: 'e' + Math.random(), uid: yo, nombre: u.nombre, ...d, puntos: T.p, estado: 'aprobado', fecha: Date.now() });
      u.puntos += T.p; movs.push({ id: 'm' + Math.random(), uid: yo, nombre: u.nombre, tarea: T.n, puntos: T.p, fecha: Date.now() }); emit();
    },
    async audiosDe(e) { return e.audios || []; },
    onMisJuegos(cb) { const f = () => cb(jugados[hoy()] || {}, new Set(Object.keys(jugados).map(Number))); subs.push(f); f(); },
    async jugar(J, p, resumen, dif, modo) {
      const u = users.find((x) => x.uid === yo), dia = (jugados[hoy()] ||= {}), prev = dia[J.id];
      const suma = modo === 'repetir' && prev ? Math.max(0, p - prev.puntos) : p;
      if (modo === 'repetir' && prev) Object.assign(prev, { puntos: Math.max(prev.puntos, p), rep: true });
      else if (modo === 'otra' && prev) Object.assign(prev, { extra: (prev.extra || 0) + p, otras: (prev.otras || 0) + 1 });
      else if (modo === 'doble' && prev) Object.assign(prev, { extra: (prev.extra || 0) + p, doble: true });
      else dia[J.id] = { puntos: p, resumen, dif };
      if (suma > 0) { u.puntos += suma; movs.push({ id: 'm' + Math.random(), uid: yo, nombre: u.nombre, tarea: `Juego: ${J.n}${modo ? ` (${MODO_TXT[modo]})` : ''}`, puntos: suma, fecha: Date.now() }); }
      emit();
    },
    onPreguntas(cb) { const f = () => cb(preguntas); subs.push(f); f(); },
    onTrivia(cb) { const f = () => cb([...trivia]); subs.push(f); f(); },
    async reportar(r) { const u = users.find((x) => x.uid === yo); reportes.unshift({ id: 'r' + Math.random(), uid: yo, nombre: u.nombre, ...r, fecha: Date.now() }); emit(); },
    onReportes(cb) { const f = () => cb(lider ? [...reportes] : []); subs.push(f); f(); },
    async resolverReporte(id) { reportes.splice(reportes.findIndex((x) => x.id === id), 1); emit(); },
    async agregarTrivia(q) { trivia.push({ id: 't' + Math.random(), ...q, creado: Date.now() }); emit(); },
    onBanco(col, cb) { const f = () => cb([...bancos[col]]); subs.push(f); f(); },
    async agregarBanco(col, q) { bancos[col].push({ id: 'b' + Math.random(), ...q, creado: Date.now() }); emit(); },
    async quitarBanco(col, id) { bancos[col].splice(bancos[col].findIndex((x) => x.id === id), 1); emit(); },
    async quitarTrivia(id) { trivia.splice(trivia.findIndex((x) => x.id === id), 1); emit(); },
    async agregarPregunta(k, q) { (preguntas[k] ||= []).push(q); emit(); },
    async quitarPregunta(k, i) { preguntas[k].splice(i, 1); if (!preguntas[k].length) delete preguntas[k]; emit(); },
    async quitar(e) {
      const T = TAREAS.find((x) => x.id === e.tarea), u = users.find((x) => x.uid === e.uid);
      e.estado = 'rechazado'; u.puntos = Math.max(0, u.puntos - e.puntos); movs.push({ id: 'm' + Math.random(), uid: e.uid, nombre: e.nombre, tarea: `Quitado: ${T.n}`, puntos: -e.puntos, fecha: Date.now() }); emit();
    },
  };
}

// ---------- Datos: Firebase ----------
async function crearFirebase() {
  const V = '13.5.0', base = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{ initializeApp }, A, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  const lideres = LIDERES.map((e) => e.toLowerCase());
  let lider = false;
  return {
    demo: false,
    get lider() { return lider; },
    onUser(cb) {
      let off = null;
      A.onAuthStateChanged(auth, async (fu) => {
        off && off(); off = null;
        if (!fu) { lider = false; return cb(null); }
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((fu.email || '').toLowerCase()));
        lider = lideres.includes([...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join(''));
        off = F.onSnapshot(F.doc(db, 'miembros', fu.uid), async (s) => {
          if (!s.exists()) { await F.setDoc(F.doc(db, 'miembros', fu.uid), { nombre: 'Miembro', puntos: 0, frase: '', color: COLORES[0], creado: Date.now() }); return; }
          cb({ uid: fu.uid, ...s.data() });
        });
      });
    },
    onUsers(cb) { return F.onSnapshot(F.collection(db, 'miembros'), (q) => cb(q.docs.map((d) => ({ uid: d.id, ...d.data() })))); },
    onMovs(cb) { return F.onSnapshot(F.query(F.collection(db, 'movimientos'), F.orderBy('fecha', 'desc'), F.limit(300)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async login(e, p) { await A.signInWithEmailAndPassword(auth, e, p); },
    // Paso 1: solo correo y contraseña. El @usuario y el nombre se eligen en la pantalla de bienvenida.
    async registro(e, p) {
      const c = await A.createUserWithEmailAndPassword(auth, e, p);
      await F.setDoc(F.doc(db, 'miembros', c.user.uid), { nombre: 'Miembro', color: COLORES[0], frase: '', puntos: 0, creado: Date.now() });
    },
    // Nombre de usuario único: usuarios/{usuario} = { uid }. Se aparta con una transacción para que no se repita.
    async usuarioLibre(u) { const s = await F.getDoc(F.doc(db, 'usuarios', u)); return !s.exists() || s.data().uid === auth.currentUser?.uid; },
    // Nombres nuevos o cambiados: van a revisión del líder por si alguno tiene doble sentido (Obed)
    async nombreNuevo(d) { await F.addDoc(F.collection(db, 'nombres'), { uid: auth.currentUser.uid, ...d, fecha: Date.now() }); },
    onNombres(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'nombres'), F.orderBy('fecha', 'desc'), F.limit(50)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async revisarNombre(n, ok) {
      const b = F.writeBatch(db); b.delete(F.doc(db, 'nombres', n.id));
      if (!ok) { b.update(F.doc(db, 'miembros', n.uid), { nombre: 'Miembro', usuario: '', nombreQuitado: true }); if (n.usuario) b.delete(F.doc(db, 'usuarios', n.usuario)); }
      await b.commit();
    },
    async salir() { await A.signOut(auth); },
    correo() { return auth.currentUser?.email || ''; },
    async recuperar(e) { await A.sendPasswordResetEmail(auth, e); },
    async perfil(uid, d) {
      const { usuario, ...resto } = d, yoRef = F.doc(db, 'miembros', uid);
      if (usuario) await F.runTransaction(db, async (t) => {
        const nuevo = F.doc(db, 'usuarios', usuario), s = await t.get(nuevo), yoS = await t.get(yoRef), viejo = yoS.data()?.usuario;
        if (s.exists() && s.data().uid !== uid) throw Object.assign(new Error('ocupado'), { code: 'usuario-ocupado' });
        if (viejo && viejo !== usuario) t.delete(F.doc(db, 'usuarios', viejo));
        t.set(nuevo, { uid }); t.update(yoRef, { usuario, ...resto }); // todo junto: las reglas revisan la ficha y el nombre
      });
      else if (Object.keys(resto).length) await F.updateDoc(yoRef, resto);
    },
    async dar(uids, tarea, puntos, todos) {
      const b = F.writeBatch(db), por = auth.currentUser.email;
      uids.forEach((uid) => {
        const u = todos.find((x) => x.uid === uid);
        b.set(F.doc(F.collection(db, 'movimientos')), { uid, nombre: u?.nombre || '', tarea, puntos, fecha: Date.now(), por });
        b.update(F.doc(db, 'miembros', uid), { puntos: F.increment(puntos) });
      });
      await b.commit();
    },
    async deshacer(m) {
      const b = F.writeBatch(db);
      b.delete(F.doc(db, 'movimientos', m.id));
      b.update(F.doc(db, 'miembros', m.uid), { puntos: F.increment(-m.puntos) });
      await b.commit();
    },
    onMisEnvios(cb) { return F.onSnapshot(F.query(F.collection(db, 'envios'), F.where('uid', '==', auth.currentUser.uid)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.fecha - a.fecha))); },
    onPendientes(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'envios'), F.orderBy('fecha', 'desc'), F.limit(30)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async enviar(d) {
      const me = auth.currentUser, T = TAREAS.find((x) => x.id === d.tarea), ahora = Date.now();
      const s = await F.getDoc(F.doc(db, 'miembros', me.uid)), nombre = s.data()?.nombre || '';
      const env = F.doc(F.collection(db, 'envios')), b = F.writeBatch(db);
      b.set(env, { uid: me.uid, nombre, tarea: T.id, puntos: T.p, foto: d.foto || '', audio: '', partes: (d.audios || []).length, nota: d.nota, huella: d.huella || '', ...(d.repetida ? { repetida: true } : {}), ...(d.quiz ? { quiz: d.quiz } : {}), estado: 'aprobado', fecha: ahora });
      (d.audios || []).forEach((a, k) => b.set(F.doc(db, 'envios', env.id, 'audios', String(k + 1)), { uid: me.uid, n: k + 1, audio: a }));
      b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: T.n, puntos: T.p, fecha: ahora, por: me.email, envio: env.id });
      b.update(F.doc(db, 'miembros', me.uid), { puntos: F.increment(T.p), ultimoEnvio: env.id });
      await b.commit();
    },
    onMisJuegos(cb) {
      const d = hoy(), dias = Array.from({ length: 30 }, (_, i) => d - i);
      return F.onSnapshot(F.query(F.collection(db, 'juegos'), F.where('uid', '==', auth.currentUser.uid), F.where('dia', 'in', dias)), (q) => {
        const l = q.docs.map((x) => x.data());
        cb(Object.fromEntries(l.filter((x) => x.dia === d).map((x) => [x.juego, x])), new Set(l.map((x) => x.dia)));
      });
    },
    async jugar(J, p, resumen, dif, modo) {
      const me = auth.currentUser, dia = hoy(), id = `${me.uid}_${J.id}_${dia}`, ahora = Date.now();
      const nombre = S.yo?.nombre || '', b = F.writeBatch(db), prev = S.juegos[J.id];
      // Partidas extra por anuncio (Obed): repetir = cuenta el mejor resultado; otra vez y cofre doble = se suman
      const suma = modo === 'repetir' && prev ? Math.max(0, p - prev.puntos) : p;
      if (modo === 'repetir' && prev) b.update(F.doc(db, 'juegos', id), { puntos: Math.max(prev.puntos, p), rep: true });
      else if (modo === 'otra' && prev) b.update(F.doc(db, 'juegos', id), { extra: F.increment(p), otras: F.increment(1) });
      else if (modo === 'doble' && prev) b.update(F.doc(db, 'juegos', id), { extra: F.increment(p), doble: true });
      else b.set(F.doc(db, 'juegos', id), { uid: me.uid, nombre, juego: J.id, dia, puntos: p, resumen, fecha: ahora, ...(dif ? { dif } : {}) });
      if (suma > 0) {
        b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: `Juego: ${J.n}${modo ? ` (${MODO_TXT[modo]})` : ''}`, puntos: suma, fecha: ahora, por: me.email, juego: id });
        b.update(F.doc(db, 'miembros', me.uid), { puntos: F.increment(suma), ultimoJuego: id });
      }
      await b.commit();
    },
    // Amistades: un documento por pareja (id = los dos uid ordenados). Pendiente hasta que el otro acepte.
    onAmistades(cb) { const me = auth.currentUser.uid; return F.onSnapshot(F.query(F.collection(db, 'amistades'), F.where('uids', 'array-contains', me)), (q) => cb(q.docs.map((d) => d.data()))); },
    async pedirAmistad(uid) { const me = auth.currentUser.uid, id = [me, uid].sort().join('_'); await F.setDoc(F.doc(db, 'amistades', id), { uids: [me, uid].sort(), de: me, para: uid, estado: 'pendiente', fecha: Date.now() }); },
    async responderAmistad(uid, ok) { const id = [auth.currentUser.uid, uid].sort().join('_'); ok ? await F.updateDoc(F.doc(db, 'amistades', id), { estado: 'aceptada' }) : await F.deleteDoc(F.doc(db, 'amistades', id)); },
    async quitarAmistad(uid) { await F.deleteDoc(F.doc(db, 'amistades', [auth.currentUser.uid, uid].sort().join('_'))); },
    // Retos: los últimos 400 (para ver los míos y contar las medallas de todos)
    onRetos(cb) { return F.onSnapshot(F.query(F.collection(db, 'retos'), F.orderBy('creado', 'desc'), F.limit(400)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async crearReto(r) { return (await F.addDoc(F.collection(db, 'retos'), r)).id; },
    async retoSet(id, patch) { await F.updateDoc(F.doc(db, 'retos', id), patch); },
    async reportar(r) { const me = auth.currentUser; await F.addDoc(F.collection(db, 'reportes'), { uid: me.uid, nombre: S.yo?.nombre || '', ...r, fecha: Date.now() }); },
    onReportes(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'reportes'), F.orderBy('fecha', 'desc'), F.limit(50)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async resolverReporte(id) { await F.deleteDoc(F.doc(db, 'reportes', id)); },
    onTrivia(cb) { return F.onSnapshot(F.query(F.collection(db, 'trivia'), F.orderBy('creado')), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async agregarTrivia(q) { await F.addDoc(F.collection(db, 'trivia'), { ...q, creado: Date.now() }); },
    async quitarTrivia(id) { await F.deleteDoc(F.doc(db, 'trivia', id)); },
    // Versículos y personajes que agrega el líder (colecciones versos y personajes)
    onBanco(col, cb) { return F.onSnapshot(F.query(F.collection(db, col), F.orderBy('creado')), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async agregarBanco(col, q) { await F.addDoc(F.collection(db, col), { ...q, creado: Date.now() }); },
    async quitarBanco(col, id) { await F.deleteDoc(F.doc(db, col, id)); },
    onPreguntas(cb) { return F.onSnapshot(F.collection(db, 'preguntas'), (q) => cb(Object.fromEntries(q.docs.map((d) => [d.id, d.data().lista || []])))); },
    // Avance de juegos de la persona (colección progreso, un documento por cuenta)
    async leerMemoria() { const u = auth.currentUser; if (!u) return {}; const d = await F.getDoc(F.doc(db, 'progreso', u.uid)); return d.exists() ? d.data().m || {} : null; },
    guardarMemoria(k, v) {
      const u = auth.currentUser; if (!u) return;
      (this._pend ||= {})[k] = v; clearTimeout(this._t);
      this._t = setTimeout(() => { const m = this._pend; this._pend = {}; F.setDoc(F.doc(db, 'progreso', u.uid), { m }, { merge: true }).catch((x) => console.error(x)); }, 1200);
    },
    async agregarPregunta(k, q) { await F.setDoc(F.doc(db, 'preguntas', k), { lista: F.arrayUnion(q) }, { merge: true }); },
    async quitarPregunta(k, i) { const l = [...(S.preguntas[k] || [])]; l.splice(i, 1); await F.setDoc(F.doc(db, 'preguntas', k), { lista: l }); },
    async audiosDe(e) { const q = await F.getDocs(F.collection(db, 'envios', e.id, 'audios')); return q.docs.map((d) => d.data()).sort((a, b) => a.n - b.n).map((d) => d.audio); },
    async quitar(e) {
      const T = TAREAS.find((x) => x.id === e.tarea), b = F.writeBatch(db), ahora = Date.now();
      b.update(F.doc(db, 'envios', e.id), { estado: 'rechazado', revisado: ahora });
      b.set(F.doc(F.collection(db, 'movimientos')), { uid: e.uid, nombre: e.nombre, tarea: `Quitado: ${T.n}`, puntos: -e.puntos, fecha: ahora, por: auth.currentUser.email, envio: e.id });
      b.update(F.doc(db, 'miembros', e.uid), { puntos: F.increment(-e.puntos) });
      await b.commit();
    },
  };
}

// ---------- Estado y vistas ----------
const S = { yo: null, users: [], movs: [], envios: [], pendientes: [], juegos: {}, preguntas: {}, trivia: [], versos: [], personajes: [], reportes: [], tab: 'liga', filtro: 'todos', sel: new Set(), tarea: null, extra: '' };
let D;

const ICON = {
  liga: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  ranking: '<path d="M8 21V10M16 21V4M12 21v-7M4 21h16"/>',
  miembros: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.3 0 4 1.6 4.5 4.5"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/>',
  lider: '<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="10"/>',
};
const NOMBRES = { liga: 'Mi liga', ranking: 'Ranking', miembros: 'Comunidad', perfil: 'Perfil', lider: 'Líder' };

const ordenados = () => [...S.users].sort((a, b) => (b.puntos || 0) - (a.puntos || 0));
const puesto = (uid) => ordenados().findIndex((u) => u.uid === uid) + 1;

function render() {
  setTimeout(pintarMJ); setTimeout(pintarVivo);
  const app = $('#app');
  if (!S.yo) { render.ultimo = ''; app.innerHTML = (D.demo ? '<div class="demo">Vista previa: escribe cualquier correo y contraseña</div>' : '') + vLogin(); return bindLogin(); }
  avisoBeta();
  if (!S.yo.usuario) { const h = vBienvenida(); if (h === render.ultimo && app.querySelector('#fbienv')) return; render.ultimo = h; app.innerHTML = h; return; }
  const tabs = ['liga', 'ranking', 'miembros', 'perfil', ...(D.lider ? ['lider'] : [])];
  if (!tabs.includes(S.tab)) S.tab = 'liga';
  const demo = D.demo ? `<div class="demo">Vista previa con datos de ejemplo <button id="rol">${D.lider ? 'Ver como miembro' : 'Ver como líder'}</button><button id="probreg">Probar registro nuevo</button></div>` : '';
  const V = { liga: vLiga, ranking: vRanking, miembros: vJovenes, perfil: vPerfil, lider: vLider }[S.tab];
  const html = `${demo}<main>${V()}</main><nav>${tabs.map((t) => `<button data-tab="${t}" class="${t === S.tab ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICON[t]}</svg>${NOMBRES[t]}</button>`).join('')}</nav>`;
  // Si nada cambió, no se vuelve a dibujar (evita parpadeos)
  if (html === render.ultimo && app.querySelector('main')) return;
  render.ultimo = html; app.innerHTML = html;
}

function vLiga() {
  const u = S.yo, L = liga(u.puntos), pos = puesto(u.uid);
  const mios = S.movs.filter((m) => m.uid === u.uid).slice(0, 10);
  return `
  <div class="top"><div><h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1><small>Liga IBF <span class="beta">BETA</span></small></div>${av(u)}</div>
  ${instalada() ? '' : '<button class="instalar-mini" id="instalar">Instalar la app en tu celular</button>'}
  <section class="hero${L.img === 'leyenda' ? ' ley' : ''}">${L.img === 'leyenda' ? '<div class="rayos"></div>' : ''}<div class="glow" style="background:${L.c}"></div>${img(L)}<h2 style="color:${L.c}">${esc(L.nombre)}</h2><div class="pts"><b>${u.puntos || 0}</b> puntos</div></section>
  <div class="card">${L.sig ? `<div class="bar"><i style="width:${L.pct}%;background:${L.c}"></i></div><div class="prog"><span>${esc(L.nombre)}</span><span>Faltan <b>${L.falta}</b> ${L.sig === 'Leyenda' && !leyendaVisible() ? 'para seguir subiendo' : 'para ' + esc(L.sig)}</span></div>` : '<b>¡Llegaste a la liga más alta!</b>'}</div>
  <div class="stats"><div><b>#${pos}</b><span>en el ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div><div><b>${S.movs.filter((m) => m.uid === u.uid && m.puntos > 0).length}</b><span>actividades</span></div></div>
  <h3 class="sec-t">Camino de ligas</h3>
  <div class="ladder" id="ladder">${[L.i - 1, L.i, L.i + 1].map((i) => { const x = LIGAS[i]; if (!x) return '<div></div>'; if (i === 7 && i !== L.i && !leyendaVisible()) return '<div></div>'; return i === L.i ? `<div class="on" style="--lc:${x.c}"><span class="tag">Estás aquí</span>${img(x)}<b>${esc(L.nombre)}</b>${x.min} pts</div>` : `<div><small>${i < L.i ? 'Anterior' : 'Siguiente'}</small>${img(x)}${esc(x.n)}<br>${x.min} pts</div>`; }).join('')}</div>
  <button class="btn sec" id="rangos" style="margin-top:10px">Ver todos los rangos</button>

  <details class="misiones" id="misiones"${S.misiones ? ' open' : ''}><summary><span>Misiones semanales</span><small>${TAREAS.filter((t) => !t.soloLider).length} misiones</small></summary>
  <div class="tareas">${TAREAS.filter((t) => !t.soloLider).map((t) => `<div class="tarea mision"><span><b>${esc(t.n)}</b><small>${esc(t.prueba)}</small></span><span class="pos">${signo(t.p)}</span><button class="completar" data-completar="${t.id}">Completar</button></div>`).join('')}
  <p class="aviso">Los puntos se suman al momento. Tu líder revisa las fotos y puede quitarlos si la prueba no cuenta. Faltar sin avisar: −5.</p></div></details>
  ${vJuegos()}
  <h3 class="sec-t">Misiones completadas</h3>${vEnvios(S.envios.slice(0, 10))}
  <h3 class="sec-t">Mis últimos puntos</h3>${hist(mios)}`;
}

const ESTILO_J = { trivia: ['❓', '#8b5cf6', '#4c1d95'], versiculo: ['📖', '#f59e0b', '#9a3412'], libros: ['📚', '#10b981', '#065f46'], memorama: ['🃏', '#ec4899', '#831843'], quien: ['🕵️', '#3b82f6', '#1e3a8a'] };
function vJuegos() {
  const hechos = JUEGOS.filter((j) => S.juegos[j.id]).length;
  const R = racha();
  return `<button class="mj-banner" id="minijuegos"><span class="mj-ico">🎮</span><span class="mj-txt"><b>Minijuegos${R.n ? ` <span class="mj-racha">🔥 ${R.n}</span>` : ''}</b><small>${hechos === JUEGOS.length ? '¡Ya jugaste todos hoy!' : `${JUEGOS.length - hechos} por jugar hoy · gana hasta ${JUEGOS.reduce((a, x) => a + x.max, 0)} pts`}</small>
    <span class="mj-dots">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span>${retosPorHacer() ? `<span class="mj-retos">⚔️ ${retosPorHacer() === 1 ? 'Tienes 1 reto pendiente' : `Tienes ${retosPorHacer()} retos pendientes`}</span>` : ''}</span><span class="mj-go">›</span></button>`;
}

// Pantalla completa de minijuegos
function faltaReinicio() {
  const ms = 864e5 - ((Date.now() - 6 * 36e5) % 864e5), h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return h ? `${h} h ${m} min` : `${m} min`;
}
// Cofre del día: al jugar los 5 minijuegos se abre y da puntos extra
const COFRE = { id: 'cofre', n: 'Cofre del día', max: 10 };
// Probabilidad de cada premio (%) según qué tan bien jugó (puntos de los 5 juegos / máximo posible)
const PREMIOS = [10, 7, 5, 3, 2];
const NIVELES = [
  { min: 0.9, n: 'Excelente', p: [30, 25, 20, 15, 10] },
  { min: 0.6, n: 'Bien', p: [15, 20, 25, 25, 15] },
  { min: 0, n: 'Normal', p: [5, 10, 20, 30, 35] },
];
// El máximo depende de la dificultad que eligió en cada juego
const nivelCofre = () => {
  const pts = JUEGOS.reduce((a, x) => a + (S.juegos[x.id]?.puntos || 0), 0), max = JUEGOS.reduce((a, x) => a + tope(x, S.juegos[x.id]?.dif || 'facil'), 0);
  return NIVELES.find((l) => pts / max >= l.min);
};
function sortearPremio(L) { let r = Math.random() * 100; for (let i = 0; i < PREMIOS.length; i++) { r -= L.p[i]; if (r < 0) return PREMIOS[i]; } return 2; }
function vCofre(hechos) {
  const c = S.juegos.cofre, listo = hechos === JUEGOS.length;
  if (c) return `<div class="ar-cofre abierto"><span class="cf-ico">🎉</span><div><b>¡Cofre abierto!</b><small>Ganaste +${c.puntos + (c.extra || 0)} pts extra hoy${c.doble ? ' (duplicado 🎬)' : ''}. Mañana hay otro.</small></div>${!c.doble && quedan('doble') ? `<button class="cf-go cf-ad" id="cofredoble">🎬 Duplicar +${c.puntos}</button>` : ''}</div>`;
  return `<${listo ? 'button id="abrircofre"' : 'div'} class="ar-cofre${listo ? ' listo' : ''}"><span class="cf-ico">🎁</span><div><b>${listo ? '¡Tu cofre está listo!' : `Cofre del día: ${hechos} de ${JUEGOS.length}`}</b>
    <small>${listo ? `Tócalo y gana de +2 a +10 pts · Jugaste ${nivelCofre().n.toLowerCase()}: ${nivelCofre().p[0]}% de sacar +10` : `Juega los ${JUEGOS.length} minijuegos y gana de +2 a +10 pts. ¡Si juegas mejor, más probabilidad de +10!`}</small>
    <span class="cf-pips">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span></div>${listo ? '<span class="cf-go">Abrir</span>' : ''}</${listo ? 'button' : 'div'}>`;
}
async function abrirCofre() {
  const s = document.createElement('div'); s.className = 'cofre-anim';
  s.innerHTML = `<div class="ca-caja">🎁</div><div class="ca-txt"></div>${Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.cos(i) * (90 + (i % 5) * 30)}px;--y:${Math.sin(i * 1.7) * (90 + (i % 4) * 35) - 60}px;--c:${COLORES[i % COLORES.length]};animation-delay:1.4s"></i>`).join('')}`;
  document.body.append(s);
  const L = nivelCofre(), premio = sortearPremio(L), txt = s.querySelector('.ca-txt');
  let k = 0; const ruleta = setInterval(() => { txt.innerHTML = `<b class="ruleta">+${PREMIOS[k++ % PREMIOS.length]}</b>`; }, 90);
  try { await D.jugar(COFRE, premio, `Cofre (${L.n})`); } catch (x) { console.error(x); clearInterval(ruleta); s.remove(); return toast('No se pudo abrir el cofre. Revisa tu internet.'); }
  setTimeout(() => {
    clearInterval(ruleta); s.querySelector('.ca-caja').textContent = premio >= 7 ? '🤩' : '🎉';
    txt.innerHTML = `<b>+${premio} puntos</b><small>${premio === 10 ? '¡PREMIO MAYOR! ' : ''}Jugaste ${L.n.toLowerCase()} hoy · ${L.p[0]}% de sacar +10</small>`; s.classList.add('abierto');
  }, 1400);
  s.addEventListener('click', () => s.remove()); setTimeout(() => s.remove(), 5000);
}

function racha() {
  const dias = S.diasJugados || new Set(); let d = hoy(); if (!dias.has(d)) d--;
  let n = 0; while (dias.has(d)) { n++; d--; }
  return { n, hoy: dias.has(hoy()) };
}
// Dificultad del día: la eligen arriba de los minijuegos y vale para todos los de hoy.
// Cuando ya jugaron uno, se queda fija hasta mañana.
const difDeHoy = () => {
  const jugada = JUEGOS.map((x) => S.juegos[x.id]?.dif).find(Boolean);
  if (jugada && !D.demo) return jugada;
  return localStorage.getItem('dif_' + hoy()) || 'facil';
};
// La dificultad queda fija al confirmarla (o al jugar el primero) hasta el reinicio del día (Obed)
const difConfirmada = () => !!localStorage.getItem('difOk_' + hoy()) || JUEGOS.some((x) => S.juegos[x.id]?.dif);
const NIVEL_INFO = {
  facil: ['Para aprender: más tiempo para leer y responder.', 'Ves el versículo junto con la pregunta y las ayudas no cuestan.', 'Hasta 4 puntos por juego.'],
  medio: ['Menos tiempo para responder.', 'Tienes ayudas: la primera gratis y la segunda hace que esa pregunta valga la mitad (o usa una 🌟).', 'Hasta 6 puntos por juego.'],
  dificil: ['Poco tiempo y preguntas en dos partes (¿en qué libro está?).', 'Todas las ayudas hacen que la pregunta valga la mitad (o usa una 🌟).', 'Hasta 8 puntos por juego.'],
  experto: ['El mínimo de tiempo, sin ayudas y sin estrellas.', 'Necesitas tener bien al menos el 40% para ganar puntos.', 'Hasta 10 puntos por juego. 🔥'],
};
// Ventanita para elegir el nivel de dificultad del día: primero eliges, lees y confirmas (Obed)
function elegirNivel(despues) {
  if (difConfirmada() && !D.demo) return toast(`Hoy juegas en ${DIFS.find((d) => d.id === difDeHoy()).n}. Podrás cambiarlo en ${faltaReinicio()}.`);
  let sel = localStorage.getItem('dif_' + hoy()) || 'facil';
  const v = document.createElement('div'); v.className = 'nivel-pop';
  const pintar = () => {
    const D0 = DIFS.find((d) => d.id === sel);
    v.innerHTML = `<div class="np-caja"><b>Nivel de dificultad</b><small>Elige con calma: se usa en <b>todos</b> los minijuegos de hoy y al confirmarlo <b>no se puede cambiar</b> hasta mañana.</small>
      ${DIFS.map((d) => `<button data-nv="${d.id}" class="d-${d.id}${d.id === sel ? ' on' : ''}"><div><b>${d.n}</b><small>${d.d}</small></div></button>`).join('')}
      <div class="np-info d-${sel}"><b>${esc(D0.n)}</b><ul>${NIVEL_INFO[sel].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <button class="btn np-ok d-${sel}">Confirmar dificultad: ${esc(D0.n)}</button><button class="np-x">Cancelar</button></div>`;
  };
  const confirmar = () => {
    const D0 = DIFS.find((d) => d.id === sel);
    v.innerHTML = `<div class="np-caja np-seguro d-${sel}"><b>¿Seguro que quieres jugar hoy en ${esc(D0.n)}?</b>
      <small>Todos los minijuegos de hoy serán en <b>${esc(D0.n)}</b> y <b>no podrás cambiarla</b> hasta el reinicio del día (en ${faltaReinicio()}).</small>
      <button class="btn np-si">Sí, jugar en ${esc(D0.n)}</button><button class="np-volver np-x">Volver a elegir</button></div>`;
  };
  pintar();
  v.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nv]');
    if (b) { sel = b.dataset.nv; return pintar(); }
    if (e.target.closest('.np-ok')) return confirmar();
    if (e.target.closest('.np-volver')) return pintar();
    if (e.target.closest('.np-si')) {
      localStorage.setItem('dif_' + hoy(), sel); localStorage.setItem('difOk_' + hoy(), '1');
      v.remove(); pintarMJ(); toast(`Listo: hoy juegas en ${DIFS.find((d) => d.id === sel).n}`); return despues?.();
    }
    if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}
function pintarMJ() {
  const s = $('#mj'); if (!s) return;
  const ganados = Object.values(S.juegos).reduce((a, x) => a + (x.puntos || 0) + (x.extra || 0), 0), hechos = JUEGOS.filter((x) => S.juegos[x.id]).length, R = racha();
  const dif = difDeHoy(), fija = !D.demo && difConfirmada();
  const f = S.mjFiltro || 'todos', lista = JUEGOS.filter((x) => f === 'todos' || (f === 'faltan' ? !S.juegos[x.id] : S.juegos[x.id]));
  s.firstElementChild.innerHTML = `<div class="ar-top"><button class="mj-back" id="mjcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Mi liga</b> › Minijuegos</span></div>
    <h2 class="ar-tit">Minijuegos</h2><p class="ar-sub">¿Tienes 5 minutos? Juega y gana puntos para tu liga.</p>
    <div class="ar-stats">
      <div class="ar-racha${R.hoy ? '' : ' apagada'}"><span>🔥</span><b>${R.n}</b><small>${R.n === 1 ? 'día' : 'días'} de racha</small></div>
      <div class="ar-pts"><span>🏆</span><b>+${ganados}</b><small>puntos hoy</small></div>
      <div class="ar-jug"><span>🎮</span><b>${hechos}/${JUEGOS.length}</b><small>jugados</small></div>
      <div class="ar-com"><span>🌟</span><b>${comodines()}</b><small>${comodines() === 1 ? 'estrella' : 'estrellas'}</small></div>
    </div>
    ${R.hoy ? '' : `<p class="ar-aviso">${R.n ? `¡Juega hoy para no perder tu racha de ${R.n} ${R.n === 1 ? 'día' : 'días'}!` : 'Juega hoy y empieza tu racha 🔥'}</p>`}
    ${vCofre(hechos)}
    ${RETOS_ON() ? vRetos() : ''}
    <div class="ar-chips">${[['todos', '🎮 Todos', JUEGOS.length], ['faltan', '⏳ Por jugar', JUEGOS.length - hechos], ['jugados', '✅ Jugados', hechos]].map(([k, t, n]) => `<button data-mjf="${k}" class="ch-${k}${f === k ? ' on' : ''}">${t} <i>${n}</i></button>`).join('')}</div>
    ${(() => { const D0 = DIFS.find((d) => d.id === dif); return `<button class="ar-nivel d-${dif}" id="mjdif"><b>Nivel de dificultad <em>${esc(D0.n)}</em></b><i>${fija ? '🔒' : '›'}</i></button>`; })()}
    <div class="ar-lista d-${dif}${dif === 'experto' ? ' experto' : ''}">
    ${lista.length ? lista.map((x, k) => { const h = S.juegos[x.id]; return `<div class="ar-card${h ? ' hecho' : ''}" ${!h || D.demo ? `data-mj="${x.id}" role="button" tabindex="0"` : ''} style="animation-delay:${k * 60}ms">${!h && k === 0 && f !== 'jugados' ? '<span class="ar-fuego">🔥</span>' : ''}${dibujo(x.id)}
      <div class="ar-pie"><span class="ar-mini">${dibujo(x.id)}</span><div><b>${esc(x.n)}</b><small>hasta +${tope(x, dif)} pts · ${esc(x.d)}</small></div>
      ${h ? `<span class="ar-btns"><button class="ar-jugar ok" ${D.demo ? `data-mj="${x.id}"` : 'disabled'}>✓ ${signo(h.puntos + (h.extra || 0))}</button>${quedan('otra') ? `<button class="ar-jugar ad" data-otra="${x.id}">🎬 Jugar otra vez</button>` : ''}${quedan('repetir') && !h.rep && h.puntos < tope(x, h.dif || dif) ? `<button class="ar-jugar ad rep" data-rep="${x.id}">🎬 Repetir juego</button>` : ''}</span>` : `<button class="ar-jugar" data-mj="${x.id}">Jugar</button>`}</div></div>`; }).join('')
      : `<p class="ar-vacio">${f === 'faltan' ? '¡Ya jugaste todos los de hoy! 🎉 Vuelve mañana.' : 'Todavía no juegas ninguno hoy.'}</p>`}
    </div>
    <p class="ar-pie-txt">⏳ Nuevos juegos en ${faltaReinicio()} · Un intento al día por juego${D.demo ? ' · En la vista previa puedes repetir' : ''}</p>`;
  s.querySelector('.ar-stats').insertAdjacentHTML('afterend', vAnuncios());
}
function abrirMinijuegos() {
  const s = document.createElement('div'); s.className = 'sheet full arcade'; s.id = 'mj';
  s.innerHTML = '<div role="dialog" aria-modal="true"></div>';
  s.addEventListener('click', (e) => {
    if (e.target.closest('#mjcerrar')) return s.remove();
    const fl = e.target.closest('[data-mjf]'); if (fl) { S.mjFiltro = fl.dataset.mjf; return pintarMJ(); }
    if (e.target.closest('#mjdif')) return elegirNivel();
    if (e.target.closest('#abrircofre')) return abrirCofre();
    if (e.target.closest('#cofredoble')) return duplicarCofre();
    const rt = e.target.closest('[data-rnuevo],[data-racept],[data-rno],[data-rjugar],[data-rver],[data-rvivo]');
    if (rt) {
      e.stopPropagation(); const d = rt.dataset, r = (S.retos || []).find((x) => x.id === (d.racept || d.rno || d.rjugar || d.rver || d.rvivo));
      if (d.rnuevo) return nuevoReto(d.rnuevo);
      if (!r) return;
      if (d.racept) return aceptarReto(r);
      if (d.rno) return D.retoSet(r.id, { estado: 'rechazado' }).then(() => toast('Reto rechazado'));
      if (d.rjugar) return jugarReto(r);
      if (d.rver) return verReto(r);
      if (d.rvivo) return abrirVivo(r.id);
    }
    const o = e.target.closest('[data-otra]'); if (o) { e.stopPropagation(); return otraVez(JUEGOS.find((x) => x.id === o.dataset.otra)); }
    const rp = e.target.closest('[data-rep]'); if (rp) { e.stopPropagation(); return repetirJuego(JUEGOS.find((x) => x.id === rp.dataset.rep)); }
    const c = e.target.closest('[data-mj]'); if (!c) return;
    const J = JUEGOS.find((x) => x.id === c.dataset.mj);
    if (!difConfirmada()) return elegirNivel(() => jugarJuego(J)); // primero confirmar la dificultad
    jugarJuego(J);
  });
  document.body.append(s); pintarMJ();
}
// Abre un minijuego. modo: undefined = partida normal; 'repetir' / 'otra' = partida extra por anuncio
function jugarJuego(J, modo) {
  const extraTxt = { repetir: '🎬 <b>Partida repetida por anuncio.</b> Cuenta tu <b>mejor resultado</b> de hoy en este juego (no se suman los dos). No da estrellas.', otra: '🎬 <b>Partida extra por anuncio.</b> Los puntos que ganes <b>se suman</b> a los de hoy. No da estrellas.' }[modo];
  abrirJuego(J.id, (p, r, d) => D.jugar(J, p, r, d, modo || undefined), {
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: difDeHoy(), full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id),
    sinEstrellas: !!modo, aviso: extraTxt,
    // Al terminar la partida normal: ofrecer repetirla viendo un anuncio (2 al día, una vez por juego)
    alFinal: modo ? null : (fin, { p, cerrar }) => {
      if (!quedan('repetir') || p >= tope(J, difDeHoy())) return;
      fin.querySelector('#jcerrar').insertAdjacentHTML('beforebegin', `<button class="btn ad" id="jrepad">🎬 Repetir este juego (te ${quedan('repetir') === 1 ? 'queda 1' : `quedan ${quedan('repetir')}`})</button><small class="jadnota">Ves un anuncio y lo juegas otra vez: cuenta tu mejor resultado.</small>`);
      fin.querySelector('#jrepad').onclick = () => repetirJuego(J, cerrar);
    },
  });
}

// ---------- Anuncios con recompensa (Obed): 5 al día para todos, nadie puede pasar de ahí ----------
// 2 "Repetir" (cuenta el mejor resultado), 2 "Volver a jugar" (se suman los puntos), 1 "Duplicar cofre".
const ANUNCIOS = { repetir: 2, otra: 2, doble: 1 };
const MODO_TXT = { repetir: 'repetido con anuncio', otra: 'otra vez con anuncio', doble: 'cofre doble con anuncio' };
function anunciosUsados() {
  const l = Object.values(S.juegos);
  return { repetir: l.filter((x) => x.rep).length, otra: l.reduce((a, x) => a + (x.otras || 0), 0), doble: S.juegos.cofre?.doble ? 1 : 0 };
}
const quedan = (tipo) => Math.max(0, ANUNCIOS[tipo] - anunciosUsados()[tipo]);
function vAnuncios() {
  const u = anunciosUsados(), total = u.repetir + u.otra + u.doble;
  return `<div class="ar-ads"><b>🎬 Anuncios de hoy: ${total} de 5</b><span>Repetir ${u.repetir}/2</span><span>Volver a jugar ${u.otra}/2</span><span>Duplicar cofre ${u.doble}/1</span></div>`;
}
async function otraVez(J) {
  if (!quedan('otra')) return toast('Ya usaste tus 2 "Jugar otra vez" de hoy.');
  if (!(await confirmarAd('🎬 Jugar otra vez', `Juega otra vez <b>${esc(J.n)}</b> para ganar y <b>sumar más puntos</b>. Primero ves un anuncio. Te ${quedan('otra') === 1 ? 'queda 1' : `quedan ${quedan('otra')}`} hoy.`, 'Ver anuncio y jugar'))) return;
  if (await verAnuncio(`jugar otra vez ${J.n} y sumar puntos`, '🎮 Jugar otra vez')) jugarJuego(J, 'otra');
}
async function repetirJuego(J, cerrar) {
  if (S.juegos[J.id]?.rep || !quedan('repetir')) return toast('Ya no puedes repetir este juego hoy.');
  if (!(await confirmarAd('🎬 Repetir juego', `Si repites <b>${esc(J.n)}</b>, solo contará <b>la mejor puntuación</b> que hayas hecho (no se suman). Primero ves un anuncio. Te ${quedan('repetir') === 1 ? 'queda 1' : `quedan ${quedan('repetir')}`} hoy.`, 'Ver anuncio y repetir'))) return;
  if (await verAnuncio(`repetir ${J.n}`, '🔁 Repetir juego')) { cerrar?.(); jugarJuego(J, 'repetir'); }
}
// Ventana para confirmar antes de ver el anuncio (sin ventanas del navegador)
function confirmarAd(tit, txt, si) {
  return new Promise((listo) => {
    const s = document.createElement('div'); s.className = 'anuncio';
    s.innerHTML = `<div class="an-caja an-conf"><b class="an-tit">${tit}</b><p class="an-para">${txt}</p><button class="btn ad" id="ansi">${si}</button><button class="btn sec" id="anno">Cancelar</button></div>`;
    document.body.append(s);
    s.querySelector('#ansi').onclick = () => { s.remove(); listo(true); };
    s.querySelector('#anno').onclick = () => { s.remove(); listo(false); };
  });
}
async function duplicarCofre() {
  const c = S.juegos.cofre; if (!c || c.doble || !quedan('doble')) return;
  if (!(await verAnuncio(`duplicar tu cofre (+${c.puntos})`, `🎁 Duplicar premio (+${c.puntos})`))) return;
  try { await D.jugar(COFRE, c.puntos, 'Cofre doble', undefined, 'doble'); toast(`🎉 ¡Cofre duplicado! +${c.puntos} puntos más`); } catch (x) { console.error(x); toast('No se pudo duplicar. Revisa tu internet.'); }
}
// Anuncio de EJEMPLO para la vista previa. Con AdSense se cambia por su anuncio con recompensa
// (adBreak type 'reward'): mismo resultado, true si lo vio completo y false si lo cerró antes.
const AVISO_IGLESIA = `<div class="an-igl"><b class="an-igl-t">⛪ ¡No faltes a la iglesia!</b>
  <ul><li><b>Domingo en la mañana</b><span>10:30 am a 1:00 pm</span></li><li><b>Domingo en la noche</b><span>7:30 a 9:00 pm</span></li>
  <li><b>Miércoles en la noche</b><span>7:30 a 9:00 pm</span></li><li><b>Sábado · Canasta de almas</b><span>10:00 am o 4:00 pm, según tu ruta</span></li></ul>
  <p>📖 Lee tu Biblia y ora 🙏</p></div>`;
const MOTIVOS_AD = ['Inadecuado', 'Engañoso o falso', 'Va contra la fe o los valores', 'Muy fuerte o violento', 'Otro'];
function verAnuncio(para, boton = '🎁 Recibir premio') {
  return new Promise((listo) => {
    // Mientras no haya anuncios de Google, sale un aviso de la iglesia de 10 s (Obed). Al tener AdSense: GOOGLE = true.
    const GOOGLE = false, segs = GOOGLE ? 15 : 10, visto = new Date();
    const s = document.createElement('div'); s.className = 'anuncio';
    s.innerHTML = `<div class="an-caja"><div class="an-top"><span>${GOOGLE ? 'Anuncio' : 'Aviso de tu iglesia'}</span><b class="an-n">${segs}</b></div>
      ${GOOGLE ? '<div class="an-ej"><span>📺</span><b>Aquí saldrá el anuncio de Google</b></div>' : AVISO_IGLESIA}
      <p class="an-para">Al terminar podrás <b>${esc(para)}</b>.</p>
      <button class="btn sec" id="anok">✕ Cerrar sin premio</button>${GOOGLE ? '<button class="link an-rep" id="anrep">🚩 Reportar anuncio</button>' : ''}</div>`;
    document.body.append(s);
    const n = s.querySelector('.an-n'), ok = s.querySelector('#anok'); let q = segs, fin = false;
    const t = setInterval(() => {
      q--; if (!s.isConnected) return clearInterval(t);
      if (q > 0) { n.textContent = q; return; }
      clearInterval(t); fin = true; n.textContent = '✓'; ok.className = 'btn'; ok.textContent = boton;
    }, 1000);
    ok.onclick = () => { clearInterval(t); s.remove(); if (!fin) toast('Cerraste el anuncio antes de terminar: no recibiste el premio.'); listo(fin); };
    if (s.querySelector('#anrep')) s.querySelector('#anrep').onclick = (e) => {
      e.target.outerHTML = `<form class="jrepf card an-repf"><b>¿Qué tiene de malo este anuncio?</b>${MOTIVOS_AD.map((m, i) => `<label class="jrepop"><input type="radio" name="mot" value="${esc(m)}" ${i ? '' : 'checked'}> ${esc(m)}</label>`).join('')}
        <input name="txt" maxlength="200" placeholder="¿Qué anunciaba? (opcional)"><button class="btn sec">Enviar reporte</button></form>`;
      const f = s.querySelector('.an-repf');
      f.onsubmit = async (ev) => {
        ev.preventDefault(); const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…';
        try { await D.reportar({ juego: 'Anuncio', motivo: f.mot.value, texto: f.txt.value.trim(), pregunta: `Anuncio visto el ${visto.toLocaleDateString('es-MX')} a las ${visto.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })} (para ${para})`, anuncio: true }); f.outerHTML = '<p class="jprog">✓ Gracias, tu líder va a revisar este anuncio.</p>'; }
        catch (x) { console.error(x); b.disabled = false; b.textContent = 'Enviar reporte'; }
      };
    };
  });
}

const ESTADO = { pendiente: ['En revisión', 'pend'], aprobado: ['Sumada', 'ok'], rechazado: ['Quitada por el líder', 'no'] };
function vEnvios(es) {
  if (!es.length) return '<p class="empty">Aún no completas misiones. Abre "Misiones semanales" y toca Completar.</p>';
  return `<ul class="hist">${es.map((e) => { const T = TAREAS.find((x) => x.id === e.tarea) || { n: e.tarea, p: 0 }, [txt, cls] = ESTADO[e.estado] || ESTADO.pendiente; return `<li><span>${esc(T.n)}<small>${fecha(e.fecha)}</small></span><span style="display:flex;gap:8px;align-items:center"><span class="estado ${cls}">${txt}</span><span class="pos">${signo(T.p)}</span></span></li>`; }).join('')}</ul>`;
}

// Huella de la foto (dHash de 64 bits): dos fotos iguales o casi iguales dan huellas casi iguales
function huellaFoto(src) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 9; c.height = 8;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 9, 8);
      const d = x.getImageData(0, 0, 9, 8).data, g = (i) => d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
      let h = '';
      for (let f = 0; f < 8; f++) { let n = 0; for (let k = 0; k < 8; k++) n = (n << 1) | (g(f * 9 + k) > g(f * 9 + k + 1) ? 1 : 0); h += (n >>> 0).toString(16).padStart(2, '0'); }
      res(h);
    };
    im.onerror = () => res('');
    im.src = src;
  });
}
function distancia(a, b) {
  if (!a || !b || a.length !== b.length) return 99;
  let n = 0; for (let i = 0; i < a.length; i += 2) { let v = parseInt(a.substr(i, 2), 16) ^ parseInt(b.substr(i, 2), 16); while (v) { n += v & 1; v >>= 1; } }
  return n;
}
const PARECIDA = 6; // bits distintos para considerar que es la misma foto
const parecidaA = (e, lista) => e.huella ? lista.find((o) => o.id !== e.id && o.huella && (o.fecha || 0) < (e.fecha || 0) && distancia(e.huella, o.huella) <= PARECIDA) : null;

function reducirFoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.6));
    };
    im.onerror = () => rej(new Error('foto'));
    im.src = url;
  });
}

// Divide un audio largo en partes de ~85 s (WAV 8 kHz, 8 bits, mono) para que cada una quepa en Firestore
async function partirAudio(file, maxPartes) {
  const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx(), datos = await file.arrayBuffer();
  const buf = await new Promise((res, rej) => { const p = ctx.decodeAudioData(datos, res, rej); if (p && p.then) p.then(res, rej); });
  ctx.close && ctx.close();
  const SR = 8000, PARTE = 85 * SR, paso = buf.sampleRate / SR, total = Math.floor(buf.length / paso);
  if (Math.ceil(total / PARTE) > maxPartes) throw new Error('largo');
  const canales = [...Array(buf.numberOfChannels)].map((_, c) => buf.getChannelData(c)), mono = new Float32Array(total);
  let pico = 0.01;
  for (let i = 0; i < total; i++) {
    const a = Math.floor(i * paso), b = Math.max(a + 1, Math.floor((i + 1) * paso)); let v = 0;
    for (const ch of canales) for (let k = a; k < b && k < ch.length; k++) v += ch[k];
    mono[i] = v / ((b - a) * canales.length); pico = Math.max(pico, Math.abs(mono[i]));
  }
  const gan = Math.min(4, 0.95 / pico), partes = [];
  for (let ini = 0; ini < total; ini += PARTE) {
    const n = Math.min(PARTE, total - ini), w = new DataView(new ArrayBuffer(44 + n));
    const str = (o, t) => [...t].forEach((ch, k) => w.setUint8(o + k, ch.charCodeAt(0)));
    str(0, 'RIFF'); w.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true);
    w.setUint32(24, SR, true); w.setUint32(28, SR, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); str(36, 'data'); w.setUint32(40, n, true);
    for (let k = 0; k < n; k++) w.setUint8(44 + k, Math.max(0, Math.min(255, Math.round(128 + mono[ini + k] * gan * 127))));
    partes.push(new Blob([w.buffer], { type: 'audio/wav' }));
  }
  return partes;
}

function completarMision(id) {
  const T = TAREAS.find((x) => x.id === id), audio = T.tipo === 'audio'; let prueba = '', audios = [], rec = null, tic = null;
  const s = document.createElement('div'); s.className = 'sheet';
  const zona = audio
    ? `<div class="grabar"><button class="mic" id="cgrabar" type="button" aria-label="Grabar">●</button><b id="cestado">Toca para grabar</b><small id="ctiempo">Máximo 3:00 por audio</small><div id="caudio"></div>
       <label class="link" for="cfoto" style="display:inline-block;line-height:44px">o sube un audio que ya tengas</label><input id="cfoto" type="file" accept="audio/*" hidden></div>`
    : `<label class="foto" for="cfoto"><span id="cprev">Toca para tomar o elegir la foto</span></label><input id="cfoto" type="file" accept="image/*" hidden>`;
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">${esc(T.n)}</h2><p style="color:var(--gold);font-weight:800;margin:6px 0">${signo(T.p)} puntos</p>
    <div class="card" style="text-align:center"><b>Prueba:</b> ${esc(T.prueba)}</div>${zona}
    ${audio ? `<label for="clibro">¿Qué capítulo leíste?</label><div class="dos" style="margin-top:4px"><select id="clibro"><option value="">Libro</option>${CAPS.map(([l]) => `<option>${esc(l)}</option>`).join('')}</select><select id="ccap" disabled><option value="">Capítulo</option></select></div>` : ''}
    <label for="cnota">Comentario (opcional)</label><input id="cnota" maxlength="120" placeholder="${audio ? 'Ej. Me gustó el versículo 5' : 'Ej. Traje a mi primo Juan'}">
    <button class="btn" id="cenviar" disabled>Completar misión (+${T.p})</button></div>`;
  const MAXP = 10;
  const revisar = () => { s.querySelector('#cenviar').disabled = !audios.length || !s.querySelector('#ccap').value; };
  const pintar = () => {
    revisar();
    s.querySelector('#caudio').innerHTML = audios.map((a, k) => `<div class="parte"><small>Parte ${k + 1}</small><audio controls src="${a}"></audio><button class="link" type="button" data-qparte="${k}">Quitar</button></div>`).join('');
    const lleno = audios.length >= MAXP;
    s.querySelector('#cgrabar').style.display = lleno ? 'none' : ''; s.querySelector('label[for=cfoto]').style.display = lleno ? 'none' : 'inline-block';
    s.querySelector('#cestado').textContent = lleno ? `Ya tienes ${MAXP} partes (el máximo)` : audios.length ? '¿Leíste más? Graba otra parte' : 'Toca para grabar';
    s.querySelector('label[for=cfoto]').textContent = audios.length ? 'o sube otra parte que ya tengas' : 'o sube un audio que ya tengas';
  };
  const listo = (src) => {
    if (audio) { audios.push(src); return pintar(); }
    prueba = src; s.querySelector('#cenviar').disabled = false;
    { s.querySelector('#cprev').innerHTML = `<img src="${src}" alt="Tu foto">`; }
  };
  const leer = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const parar = () => { if (rec && rec.state !== 'inactive') rec.stop(); };
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.x')) { parar(); return s.remove(); }
    if (e.target.dataset.qparte) { audios.splice(+e.target.dataset.qparte, 1); return pintar(); }
    if (e.target.id === 'cgrabar') {
      if (rec && rec.state === 'recording') return parar();
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
        rec = new MediaRecorder(st, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 16000 });
        const partes = []; let seg = 0;
        rec.ondataavailable = (ev) => ev.data.size && partes.push(ev.data);
        rec.onstop = async () => {
          clearInterval(tic); st.getTracks().forEach((t) => t.stop());
          e.target.classList.remove('on'); e.target.textContent = '●'; s.querySelector('#ctiempo').textContent = 'Máximo 3:00 por audio';
          const blob = new Blob(partes, { type: rec.mimeType || 'audio/mp4' });
          if (blob.size > 730000) { pintar(); return toast('El audio quedó muy pesado. Graba uno más corto.'); }
          listo(await leer(blob));
        };
        rec.start(); e.target.classList.add('on'); e.target.textContent = '■'; s.querySelector('#cestado').textContent = 'Grabando… toca para terminar';
        tic = setInterval(() => { seg++; s.querySelector('#ctiempo').textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')} de 3:00`; if (seg >= 180) parar(); }, 1000);
      } catch (x) { console.error(x); toast('No se pudo usar el micrófono. Revisa el permiso o sube un audio.'); }
      return;
    }
    if (e.target.id === 'cenviar') {
      const com = s.querySelector('#cnota').value.trim();
      if (!audio) { const huella = await huellaFoto(prueba), rep = S.envios.some((o) => o.huella && distancia(o.huella, huella) <= PARECIDA); return mandar(e.target, { foto: prueba, nota: com, huella, ...(rep ? { repetida: true } : {}) }); }
      const cap = clave(s.querySelector('#clibro').value, s.querySelector('#ccap').value), nota = cap + (com ? ` · ${com}` : '');
      const banco = [...(QUIZ[cap] || []), ...(S.preguntas[cap] || [])];
      if (!banco.length) return mandar(e.target, { audios, foto: '', nota });
      quizCapitulo(s, cap, banco, (quiz) => mandar(s.querySelector('#qfin'), { audios, foto: '', nota, quiz }));
    }
  });
  const mandar = async (btn, d) => {
    btn.disabled = true; btn.textContent = 'Enviando…';
    try { await D.enviar({ tarea: id, ...d }); s.remove(); toast(`¡Misión completada! ${signo(T.p)} puntos`); }
    catch (x) { console.error(x); btn.disabled = false; btn.textContent = `Completar misión (+${T.p})`; toast('No se pudo enviar. Intenta otra vez.'); }
  };
  if (audio) {
    s.querySelector('#clibro').addEventListener('change', (e) => {
      const c = CAPS.find(([l]) => l === e.target.value), sel = s.querySelector('#ccap');
      sel.innerHTML = `<option value="">Capítulo</option>${c ? Array.from({ length: c[1] }, (_, i) => `<option>${i + 1}</option>`).join('') : ''}`;
      sel.disabled = !c; if (c && c[1] === 1) sel.value = '1'; revisar();
    });
    s.querySelector('#ccap').addEventListener('change', revisar);
  }
  s.querySelector('#cfoto').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      if (audio) {
        e.target.value = '';
        if (f.size <= 730000) return listo(await leer(f));
        s.querySelector('#cestado').textContent = 'Preparando tu audio…';
        try { for (const b of await partirAudio(f, MAXP - audios.length)) audios.push(await leer(b)); pintar(); if (audios.length > 1) toast(`Tu audio se dividió en partes para poder guardarlo`); }
        catch (x) { console.error(x); pintar(); toast(x.message === 'largo' ? 'Ese audio es muy largo. El máximo son unos 14 minutos en total.' : 'No se pudo leer ese audio. Prueba grabándolo aquí.'); }
      }
      else {
        listo(await reducirFoto(f));
        const h = await huellaFoto(prueba), igual = S.envios.find((o) => o.huella && distancia(o.huella, h) <= PARECIDA);
        s.querySelector('.foto + .aviso')?.remove();
        if (igual) s.querySelector('.foto').insertAdjacentHTML('afterend', `<p class="aviso" style="color:var(--red)">Esta foto se parece mucho a una que ya mandaste (${esc((TAREAS.find((t) => t.id === igual.tarea) || {}).n || '')}, ${fecha(igual.fecha)}). Si la mandas, tu líder la va a revisar.</p>`);
      }
    } catch { toast('No se pudo leer el archivo'); }
  });
  document.body.append(s);
}

// Mini quiz del capítulo leído (no da puntos extra; tu líder ve el resultado)
function quizCapitulo(s, cap, banco, listo) {
  const qs = [...banco].sort(() => Math.random() - 0.5).slice(0, 3), caja = s.querySelector('[role=dialog]');
  let k = 0, bien = 0;
  const paso = () => {
    if (k >= qs.length) {
      caja.innerHTML = `<div class="jfin"><b>${bien === qs.length ? '¡Excelente!' : '¡Gracias por leer!'}</b><span>Quiz de ${esc(cap)}: ${bien} de ${qs.length} correctas</span><button class="btn" id="qfin">Completar misión</button></div>`;
      return caja.querySelector('#qfin').onclick = () => listo({ bien, total: qs.length });
    }
    const Q = qs[k], ops = [Q.ok, ...Q.m].sort(() => Math.random() - 0.5);
    caja.innerHTML = `<h2 style="font-size:24px">Quiz de ${esc(cap)}</h2><p class="jprog">Pregunta ${k + 1} de ${qs.length} · sobre lo que leíste</p><h3 class="jq">${esc(Q.q)}</h3><div class="jops">${ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    const fallo = (txt, elegida) => {
      caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Vuelve a leer <b>${esc(cap)}</b> y descubre la respuesta.</p><button class="btn" id="qsig">${k + 1 < qs.length ? 'Siguiente' : 'Ver resultado'}</button>`);
      caja.querySelector('#qsig').onclick = () => { k++; paso(); };
      ponerReporte(caja, { juego: `Quiz de ${cap}`, pregunta: Q.q, elegida, correcta: Q.ok, cita: cap });
    };
    const parar = reloj(caja, 10, () => fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)'));
    caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
      parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      if (b.dataset.o === Q.ok) { bien++; b.classList.add('bien'); return setTimeout(() => { k++; paso(); }, 1100); }
      b.classList.add('mal'); fallo('No es esa.', b.dataset.o);
    });
  };
  paso();
}

function vRevisar() {
  if (!S.pendientes.length) return '<p class="empty">Todavía nadie ha completado misiones.</p>';
  const dudas = S.pendientes.filter((e) => e.estado !== 'rechazado' && (e.repetida || parecidaA(e, S.pendientes))).length;
  return (dudas ? `<p class="duda-res">⚠ Hay ${dudas} prueba${dudas > 1 ? 's' : ''} con duda: la foto se repite. Revísala${dudas > 1 ? 's' : ''} abajo.</p>` : '') + S.pendientes.map((e) => { const T = TAREAS.find((x) => x.id === e.tarea) || { n: e.tarea }, q = e.estado === 'rechazado', o = parecidaA(e, S.pendientes), dup = !q && (o || e.repetida); return `<div class="card revisar${q ? ' quitada' : ''}${dup ? ' duda' : ''}">
    ${dup ? `<span class="duda-tag">⚠ Foto repetida · ${o ? `se parece a ${o.uid === e.uid ? 'otra que ya había mandado' : `la de ${esc(o.nombre)}`} (${esc((TAREAS.find((t) => t.id === o.tarea) || {}).n || '')}, ${fecha(o.fecha)})` : 'ya la había usado antes'}</span>` : ''}
    ${e.audios ? e.audios.map((a, k) => `${e.audios.length > 1 ? `<small>Parte ${k + 1}</small>` : ''}<audio controls src="${esc(a)}"></audio>`).join('') : e.partes ? `<button class="btn sec" data-oir="${esc(e.id)}">Escuchar ${e.partes > 1 ? `los ${e.partes} audios` : 'el audio'}</button>` : e.audio ? `<audio controls src="${esc(e.audio)}"></audio>` : e.foto ? `<img src="${esc(e.foto)}" alt="Prueba de ${esc(e.nombre)}">` : `<div class="sinfoto">${T.tipo === 'audio' ? 'Audio' : 'Foto'} de ejemplo</div>`}
    <b>${esc(e.nombre)}</b><span>${esc(T.n)} · <span class="${q ? 'neg' : 'pos'}">${q ? 'quitados' : signo(e.puntos)}</span></span>${e.nota ? `<small>"${esc(e.nota)}"</small>` : ''}${e.quiz ? `<small>Quiz: ${e.quiz.bien} de ${e.quiz.total} correctas</small>` : ''}<small>${fecha(e.fecha)}</small>
    ${q ? '' : `<button class="btn sec" data-quitar="${esc(e.id)}" style="margin-top:8px">Quitar estos puntos</button>`}</div>`; }).join('');
}

function hist(ms, conNombre) {
  if (!ms.length) return '<p class="empty">Todavía no hay movimientos.</p>';
  return `<ul class="hist">${ms.map((m) => `<li><span>${conNombre ? `<b>${esc(m.nombre)}</b> · ` : ''}${esc(m.tarea)}<small>${fecha(m.fecha)}</small></span><span style="display:flex;gap:8px;align-items:center"><span class="${m.puntos > 0 ? 'pos' : 'neg'}">${signo(m.puntos)}</span>${conNombre ? `<button class="undo" data-undo="${esc(m.id)}">Deshacer</button>` : ''}</span></li>`).join('')}</ul>`;
}

function vRanking() {
  const miL = liga(S.yo.puntos).i;
  if (S.filtro === 'guerreros' && RETOS_ON()) {
    const g = S.users.map((u) => ({ ...u, med: medallasDe(u.uid) })).filter((u) => u.med > 0).sort((a, b) => b.med - a.med);
    return `<div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
    <div class="chips"><button data-f="todos">Todos</button><button data-f="liga">Mi liga: ${esc(LIGAS[miL].n)}</button><button data-f="guerreros" class="on">🎖️ Guerreros</button></div>
    <p class="rt-nota" style="margin:0 0 10px">Medallas ganadas en duelos, guerras y partidas en vivo.</p>
    ${g.map((u, k) => `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}" data-ver="${esc(u.uid)}"><span class="num">${k + 1}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(liga(u.puntos).nombre)}</small></span><span class="p">🎖️ ${u.med}</span></button>`).join('') || '<p class="empty">Nadie tiene medallas todavía. ¡Reta a un amigo!</p>'}`;
  }
  let lista = ordenados().map((u, k) => ({ ...u, k: k + 1 }));
  if (S.filtro === 'liga') lista = lista.filter((u) => liga(u.puntos).i === miL);
  const top = lista.slice(0, 3);
  const pod = [top[1], top[0], top[2]].map((u, j) => u ? `<div class="p${[2, 1, 3][j]}">${av(u)}<div class="n">${esc(u.nombre.split(' ')[0])}</div><small>${u.puntos} pts</small><div class="base">${[2, 1, 3][j]}</div></div>` : '<div></div>').join('');
  return `<div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
  <div class="chips"><button data-f="todos" class="${S.filtro === 'todos' ? 'on' : ''}">Todos</button><button data-f="liga" class="${S.filtro === 'liga' ? 'on' : ''}">Mi liga: ${esc(LIGAS[miL].n)}</button>${RETOS_ON() ? '<button data-f="guerreros">🎖️ Guerreros</button>' : ''}</div>
  ${lista.length >= 3 ? `<div class="podio">${pod}</div>` : ''}
  ${lista.map((u) => fila(u)).join('') || '<p class="empty">Nadie en esta liga todavía.</p>'}`;
}

function fila(u) {
  const L = liga(u.puntos);
  return `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}" data-ver="${esc(u.uid)}"><span class="num">${u.k}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(L.nombre)}</small></span>${img(L, 'e')}<span class="p">${u.puntos || 0}</span></button>`;
}

// ---------- Comunidad: amigos, solicitudes y recomendados (Obed) ----------
// No se muestran todos los perfiles: tus amigos, quién te pidió amistad y algunos recomendados.
const relacion = (uid) => {
  const me = S.yo.uid, a = (S.amistades || []).find((x) => (x.de === me && x.para === uid) || (x.de === uid && x.para === me));
  return !a ? null : a.estado === 'aceptada' ? 'amigo' : a.de === me ? 'enviada' : 'recibida';
};
const amigosDe = (uid) => (S.amistades || []).filter((x) => x.estado === 'aceptada' && (x.de === uid || x.para === uid)).map((x) => (x.de === uid ? x.para : x.de));
function recomendados(n = 6) {
  const me = S.yo.uid, mia = liga(S.yo.puntos).i, mios = new Set(amigosDe(me));
  return S.users.filter((u) => u.uid !== me && !['amigo', 'recibida'].includes(relacion(u.uid)))
    .map((u) => { const comunes = amigosDe(u.uid).filter((x) => mios.has(x)).length, d = Math.abs(liga(u.puntos).i - mia); return { u, comunes, score: comunes * 3 + (d === 0 ? 3 : d === 1 ? 2 : 0) + ((u.uid.charCodeAt(u.uid.length - 1) + hoy()) % 3) / 3 }; })
    .sort((a, b) => b.score - a.score).slice(0, n);
}
function botonAmistad(uid) {
  const r = relacion(uid);
  return r === 'amigo' ? '<span class="cm-est ok">✓ Amigos</span>' : r === 'enviada' ? `<button class="cm-btn sec" data-amcancel="${esc(uid)}">⏳ Enviada</button>`
    : r === 'recibida' ? `<button class="cm-btn" data-amok="${esc(uid)}">Aceptar</button>` : `<button class="cm-btn" data-amadd="${esc(uid)}">➕ Agregar</button>`;
}
const tarjeta = (u, extra = '') => { const L = liga(u.puntos); return `<div class="cm-card"><button class="cm-ver" data-ver="${esc(u.uid)}">${img(L)}<b>${esc(u.nombre)}</b>${u.usuario ? `<i class="cm-us">@${esc(u.usuario)}</i>` : ''}<small>${esc(L.nombre)} · ${u.puntos || 0} pts</small>${extra}</button>${botonAmistad(u.uid)}</div>`; };
function vBuscar() {
  const q = (S.buscar || '').trim().toLowerCase();
  if (q.length < 3) return q ? '<p class="cm-vacio">Escribe al menos 3 letras.</p>' : '';
  const qn = limpiarUsuario(q).replace(/^@/, ''), l = S.users.filter((u) => u.uid !== S.yo.uid && (limpiarUsuario(u.nombre).includes(qn.replace(/\./g, '.')) || u.nombre.toLowerCase().includes(q) || (u.usuario || '').includes(qn))).slice(0, 8);
  return l.length ? `<div class="grid cm-grid">${l.map((u) => tarjeta(u)).join('')}</div>` : '<p class="cm-vacio">No encontramos a nadie con ese nombre.</p>';
}
function vJovenes() {
  const me = S.yo.uid, amigos = amigosDe(me).map((id) => S.users.find((u) => u.uid === id)).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const recibidas = (S.amistades || []).filter((x) => x.para === me && x.estado === 'pendiente').map((x) => S.users.find((u) => u.uid === x.de)).filter(Boolean);
  const rec = recomendados();
  return `<div class="top"><h1>Comunidad</h1><small>${amigos.length} ${amigos.length === 1 ? 'amigo' : 'amigos'}</small></div>
  <input id="cmbuscar" class="cm-buscar" type="search" placeholder="🔎 Buscar por nombre o usuario" value="${esc(S.buscar || '')}" autocomplete="off"><div id="cmres">${vBuscar()}</div>
  ${recibidas.length ? `<h3 class="sec-t">📩 Te quieren agregar (${recibidas.length})</h3><div class="cm-sols">${recibidas.map((u) => `<div class="cm-sol"><button class="cm-ver fila" data-ver="${esc(u.uid)}">${av(u)}<span><b>${esc(u.nombre)}</b><small>${esc(liga(u.puntos).nombre)}</small></span></button><button class="cm-btn" data-amok="${esc(u.uid)}">Aceptar</button><button class="cm-btn sec" data-amno="${esc(u.uid)}">Rechazar</button></div>`).join('')}</div>` : ''}
  <h3 class="sec-t">👥 Mis amigos</h3>
  ${amigos.length ? `<div class="grid cm-grid">${amigos.map((u) => tarjeta(u)).join('')}</div>` : '<p class="cm-vacio">Todavía no tienes amigos aquí. ¡Agrega a alguien de los recomendados!</p>'}
  <h3 class="sec-t">✨ Recomendados para ti</h3>
  ${rec.length ? `<div class="grid cm-grid">${rec.map(({ u, comunes }) => tarjeta(u, comunes ? `<em class="cm-com">${comunes} ${comunes === 1 ? 'amigo' : 'amigos'} en común</em>` : '')).join('')}</div>` : '<p class="cm-vacio">Ya agregaste a todos. 🎉</p>'}
  <p class="aviso">Solo tus amigos podrán escribirte en privado. Los líderes cuidan la comunidad y pueden revisar los chats.</p>`;
}
async function accionAmistad(b) {
  try {
    if (b.dataset.amadd) { await D.pedirAmistad(b.dataset.amadd); toast('Solicitud enviada'); }
    else if (b.dataset.amok) { await D.responderAmistad(b.dataset.amok, true); toast('¡Ahora son amigos! 🙌'); }
    else if (b.dataset.amno) { await D.responderAmistad(b.dataset.amno, false); toast('Solicitud rechazada'); }
    else if (b.dataset.amcancel) { await D.quitarAmistad(b.dataset.amcancel); toast('Solicitud cancelada'); }
    else if (b.dataset.amquitar) { await D.quitarAmistad(b.dataset.amquitar); toast('Lo quitaste de tus amigos'); }
  } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
}

function vPerfil() {
  const u = S.yo;
  return `<div class="top"><h1>Mi perfil</h1></div>
  <div class="card" style="text-align:center"><div style="display:flex;justify-content:center;margin-bottom:8px">${av(u, true)}</div><h2>${esc(u.nombre)}</h2>${u.usuario ? `<p class="cm-us big">@${esc(u.usuario)}</p>` : ''}<p style="color:var(--mute);margin:6px 0 0">${esc(u.frase || 'Sin frase todavía')}</p></div>
  <form id="fperfil" class="card">
    <label for="pn">Cómo te llaman (lo ven todos, puede llevar emojis)</label><input id="pn" maxlength="60" required value="${esc(u.nombre)}"${esperaNombre(u) ? ' disabled' : ''}><small class="verr" id="pnerr"></small>
    <small class="bv-mini">${esperaNombre(u) ? `🗓️ Podrás cambiarlo otra vez el <b>${fechaCorta(esperaNombre(u))}</b>.` : '🗓️ Lo puedes cambiar 1 vez al mes.'}</small>
    <label>Tu nombre único</label><div class="bv-lock"><b>@${esc(u.usuario || '')}</b><span>🔒</span></div>
    ${u.fichaUsada ? '<small class="bv-mini">Ya usaste tu ficha: este nombre ya no se puede cambiar.</small>' : '<button type="button" class="bv-ficha" id="usarficha">🎟️ Usar mi ficha para cambiarlo (te queda 1)</button>'}
    <label for="pf">Mi frase o versículo</label><input id="pf" maxlength="80" value="${esc(u.frase || '')}" placeholder="Ej. Filipenses 4:13">
    <label>Color</label><div class="colors">${COLORES.map((c) => `<button type="button" data-color="${c}" class="${c === u.color ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
    <label>Avatar (emoji o tus iniciales)</label><div class="emojis">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}" class="${e === (S.emoji ?? u.emoji ?? '') ? 'on' : ''}">${e || esc(ini(u.nombre))}</button>`).join('')}</div>
    <button class="btn">Guardar</button>
  </form>
  <button class="btn sec" id="salir">Cerrar sesión</button>
  <div style="margin-top:12px">${btnInstalar()}</div>`;
}

// Advertencia roja cuando intentan mandar algo prohibido (Obed)
function advertenciaRoja(motivo) {
  document.querySelector('.adv-roja')?.remove();
  const v = document.createElement('div'); v.className = 'nivel-pop adv-roja';
  v.innerHTML = `<div class="np-caja"><span class="adv-ico">⚠️</span><b>Está estrictamente prohibido usar esta clase de lenguaje</b>
    ${motivo ? `<p class="adv-mot">${esc(motivo)}</p>` : ''}<small>Los administradores revisarán cualquier comportamiento inadecuado.</small>
    <button class="btn" id="advok">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target.closest('#advok')) v.remove(); });
  document.body.append(v);
}
const marcarRojo = (ids) => ids.forEach((id) => { const el = $('#' + id); if (!el) return; el.classList.add('prohib'); el.addEventListener('input', () => el.classList.remove('prohib'), { once: true }); });

// Cerrar sesión: antes, una ventana que confirma y explica que todo está guardado en su cuenta (Obed)
function confirmarSalir() {
  const correo = D.correo?.() || '';
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>¿Seguro que quieres cerrar sesión?</b>
    <p class="cs-ok">✅ Tu cuenta está guardada: tus puntos, liga, estrellas y avance en los juegos no se pierden.</p>
    <small>Para volver a entrar necesitas tu correo${correo ? ` <b>${esc(correo)}</b>` : ''} y tu contraseña. Si olvidas la contraseña, en la pantalla de entrar toca <b>"Olvidé mi contraseña"</b> y te llega un correo para cambiarla.</small>
    <button class="btn" id="cssi" style="background:#ef4444;color:#fff">Sí, cerrar sesión</button><button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target.closest('#cssi')) { v.remove(); return D.salir(); }
    if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}

function vLider() {
  const T = S.tarea;
  const pts = T === 'otro' ? (S.restar ? -1 : 1) * Math.abs(parseInt(S.extra, 10) || 0) : T ? TAREAS.find((t) => t.id === T).p : 0;
  const n = S.sel.size;
  return `<div class="top"><h1>Misiones completadas</h1><small>Últimas 30</small></div>
  <p class="aviso" style="margin:-4px 0 12px">Los puntos ya se sumaron. Si una prueba (foto o audio) no cuenta, quítalos.</p>
  ${vRevisar()}
  <div class="top" style="margin-top:22px"><h1>Dar puntos</h1><small>Solo líderes</small></div>
  <div class="card">
    <label>1. ¿A quién?</label>
    <div style="display:flex;gap:8px;margin:6px 0"><input id="buscar" placeholder="Buscar persona" style="margin:0" value="${esc(S.q || '')}"><button class="btn sec" id="todos" type="button" style="width:auto">${n === S.users.length ? 'Ninguno' : 'Todos'}</button></div>
    <div class="sel">${[...S.users].sort((a, b) => a.nombre.localeCompare(b.nombre)).filter((u) => !S.q || u.nombre.toLowerCase().includes(S.q.toLowerCase())).map((u) => `<label><input type="checkbox" data-sel="${esc(u.uid)}" ${S.sel.has(u.uid) ? 'checked' : ''}>${av(u)}<span style="flex:1">${esc(u.nombre)}</span><small style="color:var(--mute)">${u.puntos}</small></label>`).join('')}</div>
    <label>2. ¿Por qué?</label>
    <div class="tbtns">${TAREAS.map((t) => `<button type="button" data-t="${t.id}" class="${T === t.id ? 'on' : ''}"><span class="${t.p > 0 ? 'pos' : 'neg'}">${signo(t.p)}</span>${esc(t.n)}</button>`).join('')}<button type="button" data-t="otro" class="${T === 'otro' ? 'on' : ''}"><span>±</span>Otro</button></div>
    ${T === 'otro' ? `<div class="signo"><button type="button" data-signo="1" class="${S.restar ? '' : 'on'}">＋ Sumar</button><button type="button" data-signo="-1" class="${S.restar ? 'on menos' : ''}">－ Restar</button></div><input id="extra" type="number" inputmode="numeric" min="0" placeholder="¿Cuántos puntos?" value="${esc(S.extra)}"><input id="motivo" placeholder="Motivo" value="${esc(S.motivo || '')}">` : ''}
    <button class="btn${n && pts ? (pts < 0 ? ' restar' : '') : ' falta'}" id="dar">${n && pts ? `${pts < 0 ? `Quitar ${-pts} puntos` : `Dar ${signo(pts)}`} a ${n} persona${n > 1 ? 's' : ''}` : !n && !pts ? 'Falta elegir a quién (1) y por qué (2)' : !n ? '↑ Falta elegir a quién (paso 1)' : T === 'otro' ? 'Escribe cuántos puntos' : 'Falta elegir por qué (paso 2)'}</button>
  </div>
  ${vNombres()}
  ${vReportes()}
  ${vTrivia()}
  ${vVersos()}
  ${vPersonajes()}
  ${vPreguntas()}
  <h3 class="sec-t">Últimos movimientos</h3>${hist(S.movs.slice(0, 25), true)}`;
}

function vNombres() {
  const l = S.nombresRev || [];
  return `<details class="misiones${l.length ? ' alerta' : ''}" id="nomrev"${S.nomAb ? ' open' : ''} style="margin-top:22px"><summary><span>Nombres por revisar</span><small>${l.length ? `🆕 ${l.length} ${l.length === 1 ? "nuevo" : "nuevos"}` : 'Ninguno'}</small></summary><div class="tareas">
  ${l.length ? l.map((n) => `<div class="card reporte"><b>${esc(n.nombre)}</b><small>${n.usuario ? `@${esc(n.usuario)} · ` : ''}${n.antes ? `antes: ${esc(n.antes)} · ` : 'cuenta nueva · '}${fecha(n.fecha)}</small>
    <div class="nr-btns"><button class="btn sec" data-nomok="${esc(n.id)}">✓ Está bien</button><button class="btn sec nr-no" data-nomno="${esc(n.id)}">✕ Quitar nombre</button></div></div>`).join('') : '<p class="empty">No hay nombres nuevos.</p>'}
  <p class="aviso">Cada nombre nuevo o cambiado llega aquí. Si alguno tiene doble sentido, tócalo en "Quitar nombre": se cambia a "Miembro" y la persona tendrá que elegir otro.</p></div></details>`;
}
function vReportes() {
  const rs = S.reportes;
  return `<details class="misiones${rs.length ? ' alerta' : ''}" id="reps"${S.repsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Reportes de preguntas y anuncios</span><small>${rs.length ? `⚑ ${rs.length} sin revisar` : 'Ninguno'}</small></summary><div class="tareas">
  ${rs.length ? rs.map((r) => `<div class="card reporte"><b>${esc(r.motivo)}</b><small>${esc(r.nombre)} · ${esc(r.juego)} · ${fecha(r.fecha)}</small>
    <p>${r.anuncio ? '🚩 ' : ''}${esc(r.pregunta)}</p>${r.anuncio ? '<small>Búscalo por la fecha y hora en la revisión de anuncios de AdSense y bloquéalo.</small>' : `<small>Eligió: <b>${esc(r.elegida)}</b> · Respuesta guardada: <b>${esc(r.correcta)}</b> · Cita: ${esc(r.cita)}</small>`}${r.texto ? `<p>"${esc(r.texto)}"</p>` : ''}
    <button class="btn sec" data-resolver="${esc(r.id)}" style="margin-top:8px">Ya lo revisé</button></div>`).join('') : '<p class="empty">Nadie ha reportado problemas.</p>'}
  <p class="aviso">Si una pregunta de la app está mal, avísame y la corrijo. Si es una que tú agregaste, bórrala y vuelve a agregarla bien.</p></div></details>`;
}

function vTrivia() {
  const c = contarTrivia(S.trivia), NIV = ['', 'Fácil', 'Intermedio', 'Difícil'];
  return `<details class="misiones" id="trivs"${S.trivsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Preguntas de la trivia</span><small>${c[1] + c[2] + c[3]} preguntas</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Cada vez que alguien juega salen 5 preguntas al azar de la dificultad que eligió (Extremo usa las difíciles). Si alguien falla, no se le dice la respuesta: se le dice dónde leerla. Las que agregues aquí entran al montón de su dificultad.</p>
  <div class="card" style="margin-top:8px"><b>Preguntas por dificultad:</b> 🟢 Fácil ${c[1]} · 🟡 Intermedio ${c[2]} · 🟠 Difícil ${c[3]}</div>
  <form id="ftriv" class="card">
    <input id="tq" placeholder="Pregunta" required maxlength="160">
    <input id="tok" placeholder="Respuesta correcta" required maxlength="80">
    <input id="tm1" placeholder="Respuesta incorrecta 1" required maxlength="80">
    <input id="tm2" placeholder="Respuesta incorrecta 2" required maxlength="80">
    <input id="tm3" placeholder="Respuesta incorrecta 3 (opcional)" maxlength="80">
    <input id="tcita" placeholder="Dónde leerlo (ej. Juan 2)" required maxlength="60">
    <select id="tniv"><option value="1">🟢 Fácil</option><option value="2" selected>🟡 Intermedio</option><option value="3">🟠 Difícil (también sale en Extremo)</option></select>
    <button class="btn">Agregar a la trivia</button>
  </form>
  ${S.trivia.length ? `<ul class="hist">${S.trivia.map((q) => `<li><span>${esc(q.q)}<small>${esc(q.ok)} · ${esc(q.cita)} · ${NIV[q.nivel || 2]}</small></span><button class="undo" data-tborrar="${esc(q.id)}">Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas preguntas propias.</p>'}
  </div></details>`;
}

const NIVSEL = (id) => `<select id="${id}"><option value="1">Fácil</option><option value="2" selected>Intermedio</option><option value="3">Difícil (también sale en Extremo)</option></select>`;
const NIVN = ['', 'Fácil', 'Intermedio', 'Difícil'];
function vVersos() {
  const c = contarBanco('versos', S.versos);
  return `<details class="misiones" id="versos"${S.versosAb ? ' open' : ''} style="margin-top:22px"><summary><span>Versículos para completar</span><small>${c[1] + c[2] + c[3]} versículos</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Escribe el versículo completo y la palabra principal que van a adivinar. La app esconde esa y 2 más (3 más en Extremo). Las incorrectas deben parecerse para que cueste trabajo.</p>
  <div class="card" style="margin-top:8px"><b>Por dificultad:</b> Fácil ${c[1]} · Intermedio ${c[2]} · Difícil ${c[3]}</div>
  <form id="fverso" class="card">
    <input id="vcita" placeholder="Cita (ej. Juan 3:16)" required maxlength="40">
    <textarea id="vtxt" placeholder="Versículo completo (Reina-Valera 1960)" required maxlength="400" rows="3"></textarea>
    <input id="vok" placeholder="Palabra principal que falta (tal como está en el versículo)" required maxlength="30">
    <input id="vm1" placeholder="Palabra incorrecta 1" required maxlength="30">
    <input id="vm2" placeholder="Palabra incorrecta 2" required maxlength="30">
    <input id="vm3" placeholder="Palabra incorrecta 3" required maxlength="30">
    ${NIVSEL('vniv')}
    <button class="btn">Agregar versículo</button>
  </form>
  ${S.versos.length ? `<ul class="hist">${S.versos.map((v) => `<li><span>${esc(v.cita)} · falta "${esc(v.ok)}"<small>${esc(v.txt.slice(0, 70))}… · ${NIVN[v.nivel || 2]}</small></span><button class="undo" data-bborrar="versos:${esc(v.id)}">Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas versículos propios.</p>'}
  </div></details>`;
}
function vPersonajes() {
  const c = contarBanco('quien', S.personajes);
  return `<details class="misiones" id="perss"${S.perssAb ? ' open' : ''} style="margin-top:22px"><summary><span>Personajes de ¿Quién soy?</span><small>${c[1] + c[2] + c[3]} personajes</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Escribe 3 pistas en primera persona: la 1 es la más difícil y la 3 la más fácil. En Extremo solo salen las pistas 1 y 2.</p>
  <div class="card" style="margin-top:8px"><b>Por dificultad:</b> Fácil ${c[1]} · Intermedio ${c[2]} · Difícil ${c[3]}</div>
  <form id="fquien" class="card">
    <input id="pn" placeholder="Personaje (ej. Moisés)" required maxlength="40">
    <input id="pp1" placeholder="Pista 1, la más difícil (ej. Me escondieron en una canasta)" required maxlength="140">
    <input id="pp2" placeholder="Pista 2" required maxlength="140">
    <input id="pp3" placeholder="Pista 3, la más fácil" required maxlength="140">
    <input id="pm1" placeholder="Otro personaje (incorrecto) 1" required maxlength="40">
    <input id="pm2" placeholder="Otro personaje (incorrecto) 2" required maxlength="40">
    <input id="pm3" placeholder="Otro personaje (incorrecto) 3" required maxlength="40">
    <input id="pcita" placeholder="Dónde leerlo (ej. Éxodo 2 y 3)" required maxlength="60">
    ${NIVSEL('pniv')}
    <button class="btn">Agregar personaje</button>
  </form>
  ${S.personajes.length ? `<ul class="hist">${S.personajes.map((p) => `<li><span>${esc(p.n)}<small>${esc(p.cita)} · ${NIVN[p.nivel || 2]}</small></span><button class="undo" data-bborrar="personajes:${esc(p.id)}">Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas personajes propios.</p>'}
  </div></details>`;
}

function vPreguntas() {
  const propias = Object.entries(S.preguntas).flatMap(([k, l]) => l.map((q, i) => ({ k, i, q })));
  const base = Object.keys(QUIZ);
  return `<details class="misiones" id="pregs"${S.pregsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Preguntas de capítulos</span><small>${base.length + Object.keys(S.preguntas).filter((k) => !QUIZ[k]).length} capítulos</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Cuando alguien manda su audio de "Leer la Biblia", le salen hasta 3 preguntas del capítulo que leyó. Ya vienen preguntas de: ${base.map(esc).join(', ')}. Aquí puedes agregar más.</p>
  <form id="fpreg" class="card" style="margin-top:8px">
    <div class="dos"><select id="plibro" required><option value="">Libro</option>${CAPS.map(([l]) => `<option>${esc(l)}</option>`).join('')}</select><input id="pcap" type="number" min="1" inputmode="numeric" placeholder="Capítulo" required></div>
    <input id="pq" placeholder="Pregunta" required maxlength="160">
    <input id="pok" placeholder="Respuesta correcta" required maxlength="80">
    <input id="pm1" placeholder="Respuesta incorrecta 1" required maxlength="80">
    <input id="pm2" placeholder="Respuesta incorrecta 2" required maxlength="80">
    <input id="pm3" placeholder="Respuesta incorrecta 3 (opcional)" maxlength="80">
    <button class="btn">Agregar pregunta</button>
  </form>
  ${propias.length ? `<ul class="hist">${propias.map(({ k, i, q }) => `<li><span>${esc(q.q)}<small>${esc(k)} · ${esc(q.ok)}</small></span><button class="undo" data-qborrar='${esc(JSON.stringify([k, i]))}'>Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas preguntas.</p>'}
  </div></details>`;
}

// ---------- Instalar la app ----------
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalar = e; });
window.addEventListener('appinstalled', () => { promptInstalar = null; toast('¡App instalada!'); render(); });
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const esIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ICO_COMPARTIR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
async function instalar() {
  if (promptInstalar) { promptInstalar.prompt(); try { await promptInstalar.userChoice; } catch {} promptInstalar = null; return; }
  const ios = esIphone();
  const ua = navigator.userAgent;
  const fueraDeSafari = ios && (!/Safari\//.test(ua) || /CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|Line\/|Snapchat|TikTok|GSA\//.test(ua));
  const url = location.href.split('#')[0];
  const abrirSafari = fueraDeSafari ? `<div class="safari"><p>Estás en otra app o navegador. Primero ábrela en Safari:</p><a class="btn" id="safari" href="x-safari-${esc(url)}">Abrir en Safari para descargar la app</a><button class="btn sec" id="copiar" type="button">Copiar link para pegarlo en Safari</button></div>` : '';
  const pasos = ios
    ? [...(fueraDeSafari ? [`Abre esta página en <b>Safari</b> con el botón de arriba.`] : []), `Toca el botón <b>Compartir</b> ${ICO_COMPARTIR}. En iPhone con iOS nuevo está dentro del botón <b>···</b> de la barra de abajo; en los anteriores está abajo en el centro.`, `Baja (o toca <b>"Ver más"</b>) y elige <b>"Agregar a inicio"</b>.`, `Si aparece <b>"Abrir como app web"</b>, déjalo activado. Toca <b>Agregar</b>. Listo: aparece el escudo de Liga IBF en tu pantalla.`]
    : [`Abre esta página en <b>Chrome</b>.`, `Toca los <b>tres puntos ⋮</b> de arriba a la derecha.`, `Elige <b>"Instalar app"</b> o <b>"Agregar a la pantalla principal"</b>.`, `Toca <b>Instalar</b>. Listo: aparece el escudo de Liga IBF en tu pantalla.`];
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">Instalar la app</h2><p style="color:var(--mute);margin:6px 0 14px">${ios ? 'En iPhone' : 'En Android'} se instala desde el navegador, no desde la tienda de apps.</p>${abrirSafari}<ol class="pasos">${pasos.map((p) => `<li>${p}</li>`).join('')}</ol><button class="btn" id="entendido">Entendido</button></div>`;
  s.addEventListener('click', async (e) => {
    if (e.target.id === 'safari') { setTimeout(() => { if (!document.hidden) toast('Si no se abrió Safari, usa "Copiar link" y pégalo en Safari.'); }, 1500); return; }
    if (e.target.id === 'copiar') { try { await navigator.clipboard.writeText(url); toast('Link copiado. Pégalo en Safari.'); } catch { toast(url); } return; }
    if (e.target === s || e.target.closest('.x') || e.target.id === 'entendido') s.remove();
  });
  document.body.append(s);
}
const btnInstalar = (cls = '') => instalada() ? '' : `<button class="btn ${cls}" id="instalar">Instalar la app en mi celular</button>`;

// Leyenda es una liga oculta: se revela cuando tú o alguien del grupo llega
// Leyenda solo aparece en Rangos y en el camino para quien ya llegó; los demás solo la ven en el ranking o perfil de esa persona
const leyendaVisible = () => S.demoLey !== undefined ? S.demoLey : (S.yo?.puntos || 0) >= LIGAS[7].min;

function verRangos() {
  const yo = liga(S.yo.puntos);
  const divs = (i) => { const L = LIGAS[i]; if (i === LIGAS.length - 1) return `Desde ${L.min} pts`; const span = (LIGAS[i + 1].min - L.min) / 3; return DIVS.map((d, k) => `${d} ${Math.round(L.min + span * k)}`).join(' · ') + ' pts'; };
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">Rangos</h2><p style="color:var(--mute);margin:6px 0 0">${leyendaVisible() ? 'Sube desde Bronce hasta Leyenda.' : 'Sube desde Bronce hasta Titán.'}</p>
    ${D.demo ? `<button class="link" id="demoley" style="display:block;margin:4px auto 0;font-size:13px">(Vista previa) ${leyendaVisible() ? 'Ver como si no fueras Leyenda' : 'Ver como si ya fueras Leyenda'}</button>` : ''}
    <div class="escalera">${LIGAS.map((x, i) => i).reverse().map((i) => { const x = LIGAS[i], on = i === yo.i;
      if (i === 7 && !leyendaVisible()) return '';
      return `<div class="esc${on ? ' on' : ''}${i % 2 ? ' der' : ''}" style="--lc:${x.c}">${img(x)}<span>${on ? '<i class="tag">Estás aquí</i>' : ''}<b>${esc(x.n)}</b><small>${divs(i)}</small></span></div>`; }).join('')}</div></div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); if (e.target.id === 'demoley') { S.demoLey = !leyendaVisible(); s.remove(); render(); verRangos(); } });
  document.body.append(s);
  const on = s.querySelector('.esc.on'); if (on) on.scrollIntoView({ block: 'center' });
}

function verPerfil(uid) {
  const u = S.users.find((x) => x.uid === uid); if (!u) return;
  const L = liga(u.puntos);
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button>
    <section class="hero${L.img === 'leyenda' ? ' ley' : ''}">${L.img === 'leyenda' ? '<div class="rayos"></div>' : ''}<div class="glow" style="background:${L.c}"></div>${img(L)}<div style="display:flex;justify-content:center;margin-top:-30px;position:relative">${av(u, true)}</div><h2 style="font-size:30px;margin-top:8px">${esc(u.nombre)}</h2>${u.usuario ? `<p class="cm-us big">@${esc(u.usuario)}</p>` : ''}<p style="color:${L.c};font-weight:800;margin:4px 0">${esc(L.nombre)} · #${puesto(uid)}</p><p style="color:var(--mute);margin:0">${esc(u.frase || '')}</p></section>
    <div class="stats"><div><b>${u.puntos || 0}</b><span>puntos</span></div><div><b>#${puesto(uid)}</b><span>ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div></div>
    ${uid !== S.yo.uid ? `<div class="pf-am">${relacion(uid) === 'amigo' ? `<span class="cm-est ok">✓ Son amigos</span>${RETOS_ON() ? `<button class="cm-btn rt-retar" data-retar="${esc(uid)}">⚔️ Retar a duelo</button>` : ''}<button class="cm-btn sec" data-amquitar="${esc(uid)}">Quitar amigo</button>` : botonAmistad(uid)}</div>` : ''}
    ${RETOS_ON() ? `<div class="stats"><div><b>🎖️ ${medallasDe(uid)}</b><span>medallas</span></div></div>` : ''}
    <h3 class="sec-t">Últimos puntos</h3>${hist(S.movs.filter((m) => m.uid === uid).slice(0, 8))}</div>`;
  s.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-amadd],[data-amok],[data-amno],[data-amcancel],[data-amquitar]');
    if (b) { await accionAmistad(b); s.remove(); return verPerfil(uid); }
    if (e.target.closest('[data-retar]')) { s.remove(); return nuevoReto('1v1', uid); }
    if (e.target === s || e.target.closest('.x')) s.remove();
  });
  document.body.append(s);
}

// ---------- Retos con amigos (Obed 2026-12-16): duelo 1 vs 1, guerra 3 vs 3 y en vivo ----------
// Todos juegan las mismas preguntas (semilla del reto). Los puntos de los retos NO suman a la liga: dan medallas 🎖️.
const RETOS_ON = () => D.demo; // Retos y duelos: por ahora solo en la vista previa (Obed los quiere revisar más)
const RETO_MAX = 3; // retos que cada quien puede jugar al día
const MEDALLAS = { '1v1': [3, 1], '3v3': [5, 2], vivo: [3, 1] }; // [por ganar, por empatar]
const RETO_TXT = { '1v1': ['⚔️', 'Duelo 1 vs 1'], '3v3': ['🛡️', 'Guerra 3 vs 3'], vivo: ['🎯', 'En vivo'] };
// Plazos (Obed): se acuerdan entre los jugadores. Normal = 24 h, Relámpago = 1 h
const PLAZO_TXT = { 24: '⏳ <b>Normal</b> · 24 horas para jugar', 1: '⚡ <b>Relámpago</b> · 1 hora para jugar' }, PLAZO_CORTO = { 24: '⏳ Normal (24 h)', 1: '⚡ Relámpago (1 h)' };
const responde = (r) => (r.propone && r.propone !== r.creador ? r.creador : r.para); // a quién le toca aceptar
const SEG_VIVO = { facil: 12, medio: 10, dificil: 8, experto: 6 }, NIVEL_VIVO = { facil: 1, medio: 2, dificil: 3, experto: 3 };
const nom1 = (uid) => (uid === S.yo.uid ? 'Tú' : esc((S.users.find((u) => u.uid === uid)?.nombre || 'Alguien').split(' ')[0]));
const diaDe = (t) => Math.floor((t - 6 * 36e5) / 864e5);
const misRetos = () => (S.retos || []).filter((r) => r.uids?.includes(S.yo.uid));
const retosHoy = () => (S.retos || []).filter((r) => r.res?.[S.yo.uid] && diaDe(r.res[S.yo.uid].fecha) === hoy()).length;
const faltaH = (t) => { const ms = Math.max(0, t - Date.now()), h = Math.floor(ms / 36e5); return h ? `${h} h` : `${Math.ceil(ms / 6e4)} min`; };
function estadoReto(r) {
  const A = r.equipos?.A || [], B = r.equipos?.B || [], todos = [...A, ...B], ahora = Date.now();
  const suma = (eq) => eq.reduce((a, u) => a + (r.res?.[u]?.p || 0), 0), ms = (eq) => eq.reduce((a, u) => a + (r.res?.[u]?.ms || 0), 0), jug = (eq) => eq.filter((u) => r.res?.[u]).length;
  let fase = r.estado;
  if (fase === 'pendiente' && ahora > r.vence) fase = 'vencido';
  if (fase === 'jugando' && (todos.every((u) => r.res?.[u]) || ahora > r.vence)) fase = 'terminado';
  let gana = null, porTiempo = false;
  if (fase === 'terminado') {
    const a = suma(A), b = suma(B);
    if (!jug(A) && !jug(B)) gana = 'nadie';
    else if (a !== b) gana = a > b ? 'A' : 'B';
    else if (jug(A) === A.length && jug(B) === B.length && ms(A) !== ms(B)) { gana = ms(A) < ms(B) ? 'A' : 'B'; porTiempo = true; }
    else gana = 'empate';
  }
  return { fase, A, B, todos, a: suma(A), b: suma(B), gana, porTiempo, faltan: todos.filter((u) => !r.res?.[u]) };
}
function medallasEn(r, uid) {
  if (r.tipo === 'vivo') {
    if (r.fase !== 'fin' || !r.res?.[uid]) return 0;
    const pts = Object.values(r.res).map((x) => x.p), top = Math.max(...pts);
    if (!top || r.res[uid].p !== top) return 0;
    return pts.filter((p) => p === top).length > 1 ? MEDALLAS.vivo[1] : MEDALLAS.vivo[0];
  }
  const e = estadoReto(r); if (e.fase !== 'terminado') return 0;
  const lado = e.A.includes(uid) ? 'A' : e.B.includes(uid) ? 'B' : null; if (!lado) return 0;
  return e.gana === lado ? MEDALLAS[r.tipo][0] : e.gana === 'empate' ? MEDALLAS[r.tipo][1] : 0;
}
const medallasDe = (uid) => (S.retos || []).reduce((a, r) => a + medallasEn(r, uid), 0);
// ¿Qué necesita de mí este reto? (para avisar en Mi liga)
function accionReto(r) {
  const me = S.yo.uid;
  if (r.tipo === 'vivo') return r.fase === 'sala' && !(r.listos || []).includes(me) ? 'entrar' : r.fase === 'jugando' && (r.listos || []).includes(me) ? 'vivo' : '';
  const e = estadoReto(r);
  if (e.fase === 'pendiente' && responde(r) === me) return 'aceptar';
  if ((e.fase === 'pendiente' || e.fase === 'jugando') && !r.res?.[me]) return 'jugar';
  return '';
}
const retosPorHacer = () => (S.yo && RETOS_ON() ? misRetos().filter((r) => accionReto(r)).length : 0);

function vRetos() {
  const me = S.yo.uid, reciente = (t) => Date.now() - t < 2 * 864e5;
  const l = misRetos().filter((r) => {
    if (r.tipo === 'vivo') return r.fase !== 'fin' ? reciente(r.creado) : reciente(r.creado);
    const e = estadoReto(r); return e.fase === 'rechazado' ? false : ['terminado', 'vencido'].includes(e.fase) ? reciente(r.vence) : true;
  }).sort((a, b) => (!!accionReto(b) - !!accionReto(a)) || b.creado - a.creado).slice(0, 8);
  const fila = (r) => {
    const [ico, tipoN] = RETO_TXT[r.tipo], J = JUEGOS.find((x) => x.id === r.juego), Dn = DIFS.find((d) => d.id === r.dif)?.n || '';
    let tit, est = '', btn = '';
    if (r.tipo === 'vivo') {
      tit = `${ico} En vivo · sala de ${nom1(r.creador)}`;
      const dentro = (r.listos || []).includes(me);
      if (r.fase === 'fin') { const m = medallasEn(r, me), lug = Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p).findIndex(([u]) => u === me) + 1; est = m ? `🏆 ¡${m === MEDALLAS.vivo[0] ? 'Ganaste' : 'Empataste'}! +${m} 🎖️` : lug ? `Quedaste en el lugar ${lug}` : 'Terminó'; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
      else { est = r.fase === 'sala' ? `${(r.listos || []).length} de ${r.uids.length} en la sala` : '¡Están jugando!'; btn = `<button class="rt-b vivo" data-rvivo="${r.id}">${dentro ? 'Volver a la sala' : '⚡ Entrar'}</button>`; }
      return `<div class="rt-fila${accionReto(r) ? ' te-toca' : ''}"><div><b>${tit}</b><small>Trivia en vivo · ${esc(Dn)} · ${est}</small></div>${btn}</div>`;
    }
    const e = estadoReto(r), lado = e.A.includes(me) ? 'A' : 'B';
    tit = r.tipo === '1v1' ? `${ico} ${nom1(e.A[0])} vs ${nom1(e.B[0] || r.para)}` : `${ico} Equipo de ${nom1(e.A[0])} vs Equipo de ${nom1(r.para)}`;
    const yo1 = r.tipo === '1v1';
    if (e.fase === 'pendiente' && responde(r) === me) { est = r.propone !== r.creador ? `${nom1(r.propone)} propone ${PLAZO_CORTO[r.plazo]}` : `${nom1(r.creador)} te ${yo1 ? 'retó a un duelo' : 'retó a una guerra 3 vs 3'}`; btn = `<span class="rt-dos"><button class="rt-b" data-racept="${r.id}">Aceptar</button><button class="rt-b sec" data-rno="${r.id}">No</button></span>`; }
    else if (e.fase === 'pendiente') { est = `Esperando que ${nom1(responde(r))} acepte`; if (!r.res?.[me]) btn = `<button class="rt-b" data-rjugar="${r.id}">Jugar mi parte</button>`; }
    else if (e.fase === 'jugando' && !r.res?.[me]) { est = `👉 ¡Te toca! Quedan ${faltaH(r.vence)}`; btn = `<button class="rt-b" data-rjugar="${r.id}">Jugar</button>`; }
    else if (e.fase === 'jugando') { est = `✓ Ya jugaste · faltan ${e.faltan.length} por jugar`; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
    else if (e.fase === 'vencido') est = 'Nadie aceptó a tiempo';
    else if (e.fase === 'terminado') { const m = medallasEn(r, me); est = e.gana === lado ? `🏆 ¡${yo1 ? 'Ganaste' : 'Ganaron'}! +${m} 🎖️` : e.gana === 'empate' ? `🤝 Empate · +${m} 🎖️` : e.gana === 'nadie' ? 'Nadie jugó' : `${yo1 ? 'Perdiste' : 'Perdieron'} esta vez`; btn = `<button class="rt-b sec" data-rver="${r.id}">Ver</button>`; }
    return `<div class="rt-fila${accionReto(r) ? ' te-toca' : ''}"><div><b>${tit}</b><small>${r.plazo === 1 ? '⚡ Relámpago' : '⏳ Normal'} · ${esc(J?.n || '')} · ${esc(Dn)} · ${est}</small></div>${btn}</div>`;
  };
  return `<div class="rt-box"><div class="rt-head"><b>⚔️ Retos con amigos</b><small>Hoy ${retosHoy()} de ${RETO_MAX} · 🎖️ ${medallasDe(me)}</small></div>
    <div class="rt-nuevos"><button data-rnuevo="1v1"><span>⚔️</span>Duelo<br>1 vs 1</button><button data-rnuevo="3v3"><span>🛡️</span>Guerra<br>3 vs 3</button><button data-rnuevo="vivo"><span>🎯</span>En vivo<br>con amigos</button></div>
    ${l.map(fila).join('') || '<p class="rt-vacio">Reta a un amigo: los dos juegan las mismas preguntas y gana quien saque más puntos.</p>'}</div>`;
}

// Ventana para armar un reto nuevo
function nuevoReto(tipo, pre) {
  const me = S.yo.uid, amigos = amigosDe(me).map((uid) => S.users.find((u) => u.uid === uid)).filter(Boolean);
  const necesita = tipo === '3v3' ? 3 : 1;
  if (amigos.length < necesita) return toast(tipo === '3v3' ? 'Para una guerra 3 vs 3 necesitas al menos 3 amigos.' : 'Primero agrega amigos en Comunidad para retarlos.');
  const hechosHoy = (S.retos || []).filter((r) => r.creador === me && diaDe(r.creado) === hoy()).length;
  if (hechosHoy >= RETO_MAX) return toast(`Ya creaste ${RETO_MAX} retos hoy. Vuelve mañana.`);
  const st = { plazo: 24, A: new Set(pre ? [pre] : []), C: null, juego: tipo === 'vivo' ? 'trivia' : 'trivia', dif: difDeHoy() || 'medio' };
  const v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  const chip = (u, g) => `<button type="button" class="rt-am" data-g="${g}" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`;
  const exp = { '1v1': 'Los dos juegan el mismo juego con las mismas preguntas, cada quien cuando pueda dentro del plazo. Gana quien saque más puntos; si empatan, el más rápido.', '3v3': 'Tú y 2 amigos contra el equipo de un capitán rival. Todos juegan el mismo juego con las mismas preguntas dentro del plazo y se suman los puntos de cada equipo.', vivo: 'Todos entran a la sala al mismo tiempo y les sale la misma pregunta. Quien contesta bien primero gana más puntos.' }[tipo];
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[tipo][0]} ${RETO_TXT[tipo][1]}</b><small>${exp}</small>
    <p class="rt-lab">${tipo === '3v3' ? '1. Elige a 2 amigos para tu equipo' : tipo === 'vivo' ? '1. ¿A quién invitas? (hasta 5)' : '1. ¿A quién retas?'}</p>
    <div class="rt-amigos">${amigos.map((u) => chip(u, 'A')).join('')}</div>
    ${tipo === '3v3' ? `<p class="rt-lab">2. ¿Quién es el capitán rival?</p><div class="rt-amigos">${amigos.map((u) => chip(u, 'C')).join('')}</div><small class="rt-nota">El capitán rival elige a sus 2 compañeros cuando acepte.</small>` : ''}
    ${tipo !== 'vivo' ? `<p class="rt-lab">${tipo === '3v3' ? '3' : '2'}. Juego</p><div class="rt-opc">${JUEGOS.map((J) => `<button type="button" data-j="${J.id}">${ESTILO_J[J.id][0]} ${esc(J.n)}</button>`).join('')}</div>` : '<p class="rt-lab">2. Se juega Trivia</p>'}
    <p class="rt-lab">Dificultad</p><div class="rt-opc">${DIFS.map((d) => `<button type="button" data-d="${d.id}">${esc(d.n)}</button>`).join('')}</div>
    ${tipo !== 'vivo' ? `<p class="rt-lab">Plazo para jugar</p><div class="rt-plazos">${[24, 1].map((h) => `<button type="button" class="rt-plazo" data-pl="${h}">${PLAZO_TXT[h]}</button>`).join('')}</div><small class="rt-nota">Quien acepte puede quedarse con este plazo o proponer el otro.</small>` : ''}
    <div class="err" id="rterr"></div>
    <button class="btn" id="rtok">${tipo === 'vivo' ? '⚡ Abrir la sala' : '⚔️ Enviar reto'}</button><button class="np-x">Cancelar</button></div>`;
  const pintar = () => {
    v.querySelectorAll('[data-g="A"]').forEach((b) => b.classList.toggle('on', st.A.has(b.dataset.u)));
    v.querySelectorAll('[data-g="C"]').forEach((b) => { b.classList.toggle('on', st.C === b.dataset.u); b.disabled = st.A.has(b.dataset.u); });
    v.querySelectorAll('[data-g="A"]').forEach((b) => { if (tipo === '3v3') b.disabled = st.C === b.dataset.u; });
    v.querySelectorAll('[data-j]').forEach((b) => b.classList.toggle('on', b.dataset.j === st.juego));
    v.querySelectorAll('[data-d]').forEach((b) => b.classList.toggle('on', b.dataset.d === st.dif));
    v.querySelectorAll('[data-pl]').forEach((b) => b.classList.toggle('on', +b.dataset.pl === st.plazo));
  };
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    const a = e.target.closest('[data-g]');
    if (a) {
      const u = a.dataset.u;
      if (a.dataset.g === 'C') st.C = st.C === u ? null : u;
      else if (tipo === '1v1') st.A = new Set([u]);
      else { const max = tipo === '3v3' ? 2 : 5; if (st.A.has(u)) st.A.delete(u); else if (st.A.size < max) st.A.add(u); else toast(tipo === '3v3' ? 'Tu equipo es de 3: tú y 2 amigos.' : 'Máximo 5 invitados.'); }
      return pintar();
    }
    const j = e.target.closest('[data-j]'); if (j) { st.juego = j.dataset.j; return pintar(); }
    const d = e.target.closest('[data-d]'); if (d) { st.dif = d.dataset.d; return pintar(); }
    const pl = e.target.closest('[data-pl]'); if (pl) { st.plazo = +pl.dataset.pl; return pintar(); }
    if (!e.target.closest('#rtok')) return;
    const err = v.querySelector('#rterr'), A = [...st.A];
    if (tipo === '1v1' && A.length !== 1) return (err.textContent = 'Elige a quién retas.');
    if (tipo === '3v3' && (A.length !== 2 || !st.C)) return (err.textContent = 'Elige a tus 2 compañeros y al capitán rival.');
    if (tipo === 'vivo' && !A.length) return (err.textContent = 'Invita al menos a un amigo.');
    const ahora = Date.now(), semilla = Math.floor(Math.random() * 2 ** 31);
    const r = tipo === 'vivo'
      ? { tipo, juego: 'trivia', dif: st.dif, semilla, creador: me, uids: [me, ...A], listos: [me], fase: 'sala', idx: 0, rev: -1, resp: {}, creado: ahora }
      : { tipo, juego: st.juego, dif: st.dif, semilla, creador: me, para: tipo === '1v1' ? A[0] : st.C, equipos: { A: tipo === '1v1' ? [me] : [me, ...A], B: tipo === '1v1' ? [A[0]] : [st.C] }, uids: tipo === '1v1' ? [me, A[0]] : [me, ...A, st.C], estado: 'pendiente', plazo: st.plazo, propone: me, res: {}, creado: ahora, vence: ahora + st.plazo * 36e5 };
    try {
      const id = await D.crearReto(r); v.remove();
      if (tipo === 'vivo') return abrirVivo(id);
      toast(tipo === '1v1' ? `¡Reto enviado a ${nom1(A[0])}! Ya puedes jugar tu parte.` : '¡Guerra enviada! Ya puedes jugar tu parte.');
    } catch (x) { console.error(x); err.textContent = 'No se pudo crear el reto. Revisa tu internet.'; }
  });
  document.body.append(v); pintar();
}

// Aceptar un reto: se acuerda el plazo entre los dos (Obed). Quien responde puede aceptar el plazo propuesto
// o proponer el otro; entonces le toca responder al que creó el reto. En 3 vs 3 el capitán rival elige a sus 2 compañeros.
async function aceptarReto(r) {
  const me = S.yo.uid, otro = r.plazo === 1 ? 24 : 1, armar = r.tipo === '3v3' && (r.equipos?.B || []).length < 3;
  const libres = armar ? amigosDe(me).filter((u) => !r.uids.includes(u)).map((u) => S.users.find((x) => x.uid === u)).filter(Boolean) : [];
  if (armar && libres.length < 2) return toast('Necesitas 2 amigos más (que no estén en el otro equipo) para aceptar.');
  const sel = new Set(), v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[r.tipo][0]} ${r.propone === r.creador ? `${nom1(r.creador)} te retó` : `${nom1(r.propone)} propone otro plazo`}</b>
    <small>${esc(JUEGOS.find((x) => x.id === r.juego)?.n || '')} · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')}</small>
    <div class="rt-plazo on">${PLAZO_TXT[r.plazo]}</div>
    ${armar ? `<p class="rt-lab">Eres el capitán: elige a 2 amigos para tu equipo</p><div class="rt-amigos">${libres.map((u) => `<button type="button" class="rt-am" data-u="${u.uid}">${av(u)}<span>${esc(u.nombre.split(' ')[0])}</span></button>`).join('')}</div>` : ''}
    <div class="err" id="rterr"></div>
    <button class="btn" id="rtok">✓ Aceptar ${PLAZO_CORTO[r.plazo]}</button>
    ${r.propone === r.creador ? `<button class="btn sec" id="rtotro">Mejor propongo ${PLAZO_CORTO[otro]}</button>` : ''}
    <button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    const a = e.target.closest('[data-u]');
    if (a) { const u = a.dataset.u; sel.has(u) ? sel.delete(u) : sel.size < 2 && sel.add(u); v.querySelectorAll('[data-u]').forEach((b) => b.classList.toggle('on', sel.has(b.dataset.u))); return; }
    const ok = e.target.closest('#rtok'), cambia = e.target.closest('#rtotro'); if (!ok && !cambia) return;
    if (armar && sel.size !== 2) return (v.querySelector('#rterr').textContent = 'Elige a 2 compañeros.');
    const equipo = armar ? { 'equipos.B': [me, ...sel], uids: [...new Set([...r.uids, ...sel])] } : {}, ahora = Date.now();
    try {
      if (ok) { await D.retoSet(r.id, { estado: 'jugando', vence: ahora + r.plazo * 36e5, ...equipo }); toast(`¡Aceptado! Tienen ${r.plazo === 1 ? '1 hora' : '24 horas'} para jugar.`); }
      else { await D.retoSet(r.id, { plazo: otro, propone: me, vence: ahora + otro * 36e5, ...equipo }); toast(`Propusiste ${PLAZO_CORTO[otro]}. Ahora ${nom1(r.creador)} debe aceptar.`); if (D.demo) setTimeout(() => D.retoSet(r.id, { estado: 'jugando', vence: Date.now() + otro * 36e5 }).then(() => toast(`Vista previa: ${nom1(r.creador)} aceptó tu plazo`)), 2000); }
      v.remove();
    } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); }
  });
  document.body.append(v);
}

function jugarReto(r) {
  if (r.res?.[S.yo.uid]) return toast('Ya jugaste este reto.');
  if (retosHoy() >= RETO_MAX && !D.demo) return toast(`Ya jugaste ${RETO_MAX} retos hoy. Vuelve mañana.`);
  const J = JUEGOS.find((x) => x.id === r.juego), contra = r.tipo === '1v1' ? nom1(r.equipos.A[0] === S.yo.uid ? r.para : r.equipos.A[0]) : '';
  abrirJuego(J.id, (p, txt, d, ms) => D.retoSet(r.id, { [`res.${S.yo.uid}`]: { p, ms: ms || 0, fecha: Date.now() } }).then(() => D.demo && simularReto(r.id)), {
    demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: r.dif, full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id), sinEstrellas: true, semilla: r.semilla,
    aviso: `${RETO_TXT[r.tipo][0]} <b>${r.tipo === '1v1' ? `Duelo contra ${contra}` : 'Guerra 3 vs 3'}</b>: todos juegan las mismas preguntas. Gana quien saque más puntos${r.tipo === '1v1' ? ' (si empatan, el más rápido)' : ' sumando a todo el equipo'}. Estos puntos no suman a tu liga: dan medallas 🎖️. Si sales a la mitad, cuenta con 0.`,
  });
}

// Vista previa: los demás "juegan solos" para que se vea cómo termina un reto
function simularReto(id) {
  setTimeout(() => {
    const r = (S.retos || []).find((x) => x.id === id); if (!r || r.tipo === 'vivo') return;
    const patch = {};
    if (r.estado === 'pendiente') { if (responde(r) === S.yo.uid) return; patch.estado = 'jugando'; patch.vence = Date.now() + (r.plazo || 24) * 36e5; if (r.tipo === '3v3') { const libres = S.users.map((u) => u.uid).filter((u) => !r.uids.includes(u)).slice(0, 2); patch['equipos.B'] = [r.para, ...libres]; patch.uids = [...r.uids, ...libres]; } }
    const todos = [...r.equipos.A, ...(patch['equipos.B'] || r.equipos.B)], J = JUEGOS.find((x) => x.id === r.juego);
    todos.filter((u) => u !== S.yo.uid && !r.res?.[u]).forEach((u) => { patch[`res.${u}`] = { p: Math.floor(Math.random() * (tope(J, r.dif) + 1)), ms: 40000 + Math.floor(Math.random() * 60000), fecha: Date.now() }; });
    D.retoSet(id, patch); toast('Vista previa: los demás ya jugaron para que veas el resultado');
  }, 1500);
}

function verReto(r) {
  const me = S.yo.uid, v = document.createElement('div'); v.className = 'nivel-pop rt-pop';
  let cuerpo;
  if (r.tipo === 'vivo') {
    const l = Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p);
    cuerpo = `<div class="rt-eq">${l.map(([u, x], k) => `<div class="rt-jug${u === me ? ' yo' : ''}"><span>${['🥇', '🥈', '🥉'][k] || k + 1}</span><b>${nom1(u)}</b><i>${x.p} pts</i></div>`).join('')}</div>`;
  } else {
    const e = estadoReto(r), fin = e.fase === 'terminado';
    const eq = (lista, lado, n) => `<div class="rt-eq${fin && e.gana === lado ? ' gana' : ''}"><p>${r.tipo === '1v1' ? '' : `Equipo de ${nom1(lista[0] || r.para)}`}${fin ? ` <b>${n} pts</b>${e.gana === lado ? ' 🏆' : ''}` : ''}</p>${(lista.length ? lista : [r.para]).map((u) => `<div class="rt-jug${u === me ? ' yo' : ''}"><b>${nom1(u)}</b><i>${r.res?.[u] ? (fin ? `${r.res[u].p} pts · ${Math.round(r.res[u].ms / 1000)} s` : '✓ ya jugó') : fin ? 'no jugó' : '⏳ falta'}</i></div>`).join('')}</div>`;
    cuerpo = `${eq(e.A, 'A', e.a)}<div class="rt-vs">VS</div>${eq(e.B, 'B', e.b)}${fin ? `<p class="rt-res">${e.gana === 'empate' ? '🤝 ¡Empate!' : e.gana === 'nadie' ? 'Nadie jugó' : `🏆 Gana ${r.tipo === '1v1' ? nom1((e.gana === 'A' ? e.A : e.B)[0]) : `el equipo de ${nom1((e.gana === 'A' ? e.A : e.B)[0])}`}${e.porTiempo ? ' por ser más rápido' : ''}`}</p>` : '<p class="rt-nota">Los puntos se ven cuando todos jueguen.</p>'}`;
  }
  const J = JUEGOS.find((x) => x.id === r.juego);
  v.innerHTML = `<div class="np-caja rt-nuevo"><b>${RETO_TXT[r.tipo][0]} ${RETO_TXT[r.tipo][1]}</b><small>${esc(J?.n || '')} · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')}</small>${cuerpo}<button class="btn" id="rtcerrar">Listo</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('#rtcerrar')) v.remove(); });
  document.body.append(v);
}

// ---------- Modo en vivo: la misma pregunta a todos al mismo tiempo ----------
// El que creó la sala "conduce": pasa de pregunta cuando todos contestan o se acaba el tiempo.
// Puntos: contestar bien = 1, y el más rápido en contestar bien gana 1 extra.
let vivoLoc = { id: '', idx: -1, desde: 0, rev: -1, revDesde: 0, mia: null }, vivoTimer = 0;
const puntosVivo = (r) => {
  const p = Object.fromEntries((r.listos || []).map((u) => [u, 0]));
  Object.values(r.resp || {}).forEach((pr) => { const ok = Object.entries(pr).filter(([, x]) => x.ok).sort((a, b) => a[1].t - b[1].t); ok.forEach(([u], k) => { p[u] = (p[u] || 0) + 1 + (k === 0 ? 1 : 0); }); });
  return p;
};
function abrirVivo(id) {
  $('#vivo')?.remove();
  const s = document.createElement('div'); s.className = 'sheet full arcade vivo'; s.id = 'vivo'; s.dataset.id = id;
  s.innerHTML = '<div role="dialog" aria-modal="true"><div class="ar-top"><button class="mj-back" id="vvcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Retos</b> › En vivo</span></div><div class="vv-caja"></div></div>';
  vivoLoc = { id, idx: -1, desde: 0, rev: -1, revDesde: 0, mia: null };
  s.addEventListener('click', async (e) => {
    if (e.target.closest('#vvcerrar')) { clearInterval(vivoTimer); return s.remove(); }
    const r = (S.retos || []).find((x) => x.id === id); if (!r) return;
    if (e.target.closest('#vventrar')) { await D.retoSet(id, { listos: [...new Set([...(r.listos || []), S.yo.uid])] }); return; }
    if (e.target.closest('#vvempezar')) { if ((r.listos || []).length < 2) return toast('Espera a que entre al menos un amigo.'); await D.retoSet(id, { fase: 'jugando', idx: 0, rev: -1, uids: r.uids }); return; }
    const o = e.target.closest('[data-vop]');
    if (o && !vivoLoc.mia && r.rev !== r.idx && Date.now() >= vivoLoc.desde + 3000) {
      const q = preguntasVivo(r.semilla, 7, NIVEL_VIVO[r.dif], S.trivia)[r.idx], ok = o.dataset.vop === q.ok;
      vivoLoc.mia = { ok, op: o.dataset.vop }; o.classList.add('elegida');
      await D.retoSet(id, { [`resp.${r.idx}.${S.yo.uid}`]: { ok, t: Date.now() - vivoLoc.desde - 3000 } });
    }
  });
  document.body.append(s);
  if (D.demo) simularSala(id);
  clearInterval(vivoTimer); vivoTimer = setInterval(() => { if (!$('#vivo')) return clearInterval(vivoTimer); pintarVivo(true); }, 200);
  pintarVivo();
}
function pintarVivo(tic) {
  const s = $('#vivo'); if (!s) return;
  const r = (S.retos || []).find((x) => x.id === s.dataset.id); if (!r) return;
  const caja = s.querySelector('.vv-caja'), me = S.yo.uid, conduce = r.creador === me || D.demo, seg = SEG_VIVO[r.dif] || 10;
  const jugadores = `<div class="vv-jugs">${(r.fase === 'sala' ? r.uids : r.listos).map((u) => { const pts = puntosVivo(r)[u] || 0, contesto = r.fase === 'jugando' && r.resp?.[r.idx]?.[u]; return `<div class="vv-jug${(r.listos || []).includes(u) ? ' dentro' : ''}${u === me ? ' yo' : ''}">${av(S.users.find((x) => x.uid === u) || { nombre: '?' })}<b>${nom1(u)}</b><i>${r.fase === 'sala' ? ((r.listos || []).includes(u) ? '✓ listo' : '…') : `${pts} pts`}${contesto ? ' ⚡' : ''}</i></div>`; }).join('')}</div>`;
  if (r.fase === 'sala') {
    if (tic && caja.dataset.k === `sala${(r.listos || []).join()}`) return;
    caja.dataset.k = `sala${(r.listos || []).join()}`;
    const dentro = (r.listos || []).includes(me);
    caja.innerHTML = `<h2 class="ar-tit">⚡ Sala en vivo</h2><p class="ar-sub">Trivia · ${esc(DIFS.find((d) => d.id === r.dif)?.n || '')} · 7 preguntas · ${seg} s por pregunta</p>${jugadores}
      <ul class="jreglas"><li>A todos les sale la misma pregunta al mismo tiempo.</li><li>Contestar bien = <b>1 punto</b>. El más rápido en contestar bien gana <b>1 extra</b>.</li><li>Solo puedes contestar una vez por pregunta.</li><li>Quien gane se lleva <b>${MEDALLAS.vivo[0]} medallas 🎖️</b>. No suma puntos a tu liga.</li></ul>
      ${!dentro ? '<button class="btn" id="vventrar">⚡ Entrar a la sala</button>' : r.creador === me ? `<button class="btn" id="vvempezar">▶ Empezar (${(r.listos || []).length} en la sala)</button>` : `<p class="vv-espera">Esperando a que ${nom1(r.creador)} empiece…</p>`}`;
    return;
  }
  const qs = preguntasVivo(r.semilla, 7, NIVEL_VIVO[r.dif], S.trivia);
  if (r.fase === 'fin') {
    if (caja.dataset.k === 'fin') return; caja.dataset.k = 'fin';
    const l = Object.entries(r.res || {}).sort((a, b) => b[1].p - a[1].p), m = medallasEn(r, me);
    const lugar = (k) => l.findIndex(([, y]) => y.p === l[k][1].p); // empatados comparten lugar
    caja.innerHTML = `<h2 class="ar-tit">🏁 ¡Terminó!</h2><div class="vv-podio">${l.map(([u, x], k) => `<div class="vv-pos${u === me ? ' yo' : ''}"><span>${['🥇', '🥈', '🥉'][lugar(k)] || lugar(k) + 1}</span><b>${nom1(u)}</b><i>${x.p} pts</i></div>`).join('')}</div>
      <p class="rt-res">${m ? `🏆 ¡Ganaste ${m} medallas 🎖️!` : '¡Buen intento! La próxima es tuya.'}</p>
      <div class="jestudio"><p class="jest-t">📖 Para estudiar</p><ol>${qs.map((q, i) => `<li${r.resp?.[i]?.[me]?.ok ? ' class="ok"' : ''}><span>${esc(q.q)}</span><b class="cita">📖 ${esc(q.cita)}</b></li>`).join('')}</ol></div>
      <button class="btn" id="vvcerrar">Listo</button>`;
    clearInterval(vivoTimer); return;
  }
  // Jugando
  if (vivoLoc.idx !== r.idx) { vivoLoc.idx = r.idx; vivoLoc.desde = Date.now(); vivoLoc.mia = null; caja.dataset.k = ''; if (D.demo) simularRespuestas(r); }
  if (r.rev === r.idx && vivoLoc.rev !== r.idx) { vivoLoc.rev = r.idx; vivoLoc.revDesde = Date.now(); caja.dataset.k = ''; }
  const q = qs[r.idx], leyendo = Date.now() < vivoLoc.desde + 3000, revelado = r.rev === r.idx, quedan = Math.max(0, vivoLoc.desde + 3000 + seg * 1000 - Date.now());
  const k = `j${r.idx}|${leyendo}|${revelado}|${!!vivoLoc.mia}|${Object.keys(r.resp?.[r.idx] || {}).length}`;
  if (caja.dataset.k !== k) {
    caja.dataset.k = k;
    const resp = r.resp?.[r.idx] || {}, ganador = Object.entries(resp).filter(([, x]) => x.ok).sort((a, b) => a[1].t - b[1].t)[0]?.[0];
    caja.innerHTML = `<p class="vv-num">Pregunta ${r.idx + 1} de ${qs.length}</p>${jugadores}<div class="vv-barra"><i></i></div><h3 class="jq vv-q">${esc(q.q)}</h3>
      ${leyendo ? '<p class="vv-lee">¡Prepárate!…</p>' : revelado
        ? `<div class="vv-rev">${(r.listos || []).map((u) => `<div class="${resp[u]?.ok ? 'bien' : 'mal'}">${resp[u]?.ok ? '✓' : '✗'} ${nom1(u)}${u === ganador ? ' ⚡ +2 (el más rápido)' : resp[u]?.ok ? ' +1' : resp[u] ? '' : ' (no contestó)'}</div>`).join('')}</div><p class="vv-cita">📖 Lee: ${esc(q.cita)}</p>`
        : `<div class="vv-ops">${q.ops.map((op) => `<button data-vop="${esc(op)}" class="${vivoLoc.mia?.op === op ? 'elegida' : ''}"${vivoLoc.mia ? ' disabled' : ''}>${esc(op)}</button>`).join('')}</div>${vivoLoc.mia ? '<p class="vv-espera">Ya contestaste. Esperando a los demás…</p>' : ''}`}`;
  }
  const barra = caja.querySelector('.vv-barra i'); if (barra) barra.style.transform = `scaleX(${leyendo ? 1 : revelado ? 0 : quedan / (seg * 1000)})`;
  // Quien conduce pasa de pregunta
  if (conduce) {
    const resp = r.resp?.[r.idx] || {}, todos = (r.listos || []).every((u) => resp[u]);
    if (!revelado && !leyendo && (todos || quedan <= 0) && !vivoLoc.pidio) { vivoLoc.pidio = `rev${r.idx}`; D.retoSet(r.id, { rev: r.idx }).finally(() => { vivoLoc.pidio = null; }); }
    else if (revelado && Date.now() - vivoLoc.revDesde > 3000 && !vivoLoc.pidio) {
      vivoLoc.pidio = `sig${r.idx}`;
      const fin = r.idx + 1 >= qs.length, pts = puntosVivo(r);
      const patch = fin ? { fase: 'fin', res: Object.fromEntries((r.listos || []).map((u) => [u, { p: pts[u] || 0, ms: 0, fecha: Date.now() }])) } : { idx: r.idx + 1 };
      D.retoSet(r.id, patch).finally(() => { vivoLoc.pidio = null; });
    }
  }
}
// Vista previa: los amigos entran solos a la sala y contestan solos
function simularSala(id) {
  const r = (S.retos || []).find((x) => x.id === id); if (!r) return;
  r.uids.filter((u) => u !== S.yo.uid).forEach((u, k) => setTimeout(() => { const x = (S.retos || []).find((y) => y.id === id); if (x && x.fase === 'sala' && !(x.listos || []).includes(u)) D.retoSet(id, { listos: [...x.listos, u] }); }, 1200 + k * 900));
}
function simularRespuestas(r) {
  const qs = preguntasVivo(r.semilla, 7, NIVEL_VIVO[r.dif], S.trivia), q = qs[r.idx], seg = SEG_VIVO[r.dif] || 10, idx = r.idx;
  (r.listos || []).filter((u) => u !== S.yo.uid).forEach((u) => {
    const t = 1000 + Math.random() * (seg * 1000 - 1500);
    setTimeout(() => { const x = (S.retos || []).find((y) => y.id === r.id); if (!x || x.idx !== idx || x.rev === idx) return; D.retoSet(r.id, { [`resp.${idx}.${u}`]: { ok: Math.random() < 0.6, t } }); }, 3000 + t);
  });
  void q;
}

// Aviso de versión beta (Obed): sale una vez al día al abrir la app
function avisoBeta() {
  const k = 'betaVisto', dia = String(hoy());
  if (avisoBeta.ya) return; avisoBeta.ya = true;
  try { if (localStorage.getItem(k) === dia) return; } catch { /* sin almacenamiento */ }
  const v = document.createElement('div'); v.className = 'nivel-pop beta-pop';
  v.innerHTML = `<div class="np-caja"><span class="beta-ico">🚧</span><b>Versión beta</b>
    <p>Liga IBF está en <b>versión beta</b>: cada semana habrá <b>muchos cambios</b> y cosas nuevas.</p>
    <small>Si algo falla o no se ve bien, avísanos con el botón "Reportar problema". ¡Gracias por ayudarnos a mejorarla! 🙌</small>
    <button class="btn" id="betaok">¡Entendido!</button></div>`;
  v.addEventListener('click', (e) => { if (e.target.closest('#betaok')) { try { localStorage.setItem(k, dia); } catch {} v.remove(); } });
  document.body.append(v);
}

// ---------- Bienvenida: elegir @usuario y nombre visible (Obed 2026-12-16) ----------
let colorReg = COLORES[0];
const DIAS_NOMBRE = 30; // el nombre visible se puede cambiar 1 vez cada 30 días
const fechaCorta = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
const esperaNombre = (u) => (!u.nombreQuitado && u.nombreFecha && Date.now() - u.nombreFecha < DIAS_NOMBRE * 864e5 ? u.nombreFecha + DIAS_NOMBRE * 864e5 : 0);
function vBienvenida() {
  const u = S.yo, quitado = u.nombreQuitado;
  return `${D.demo ? '<div class="demo">Vista previa: así lo ve alguien nuevo <button id="probfin">Volver a mi cuenta</button></div>' : ''}<div class="login bienv">${img(LIGAS[0])}<h1>${quitado ? 'Elige otro nombre' : '¡Bienvenido a Liga IBF!'}</h1>
  ${quitado ? '<p class="bv-quitado">Un líder quitó tu nombre anterior. Elige otro, por favor.</p>' : '<p>Paso 2 de 2: arma tu perfil.</p>'}
  <form id="fbienv">
    <div class="bv-paso"><span class="bv-n">1</span><div><b>Tu nombre único</b><small>Es solo tuyo: nadie más puede tenerlo. Con él tus amigos te encuentran a ti y a nadie más. Sin emojis, acentos ni espacios.</small></div></div>
    <div class="bv-arroba"><span>@</span><input id="lu" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ej. dani.perez"></div><small class="verr" id="luerr"></small>
    <div class="bv-aviso">🔒 <span><b>Este nombre no se puede cambiar.</b> Solo tienes <b>1 ficha 🎟️</b> para cambiarlo una sola vez. Piénsalo bien.</span></div>
    <div class="bv-paso"><span class="bv-n">2</span><div><b>¿Cómo quieres que te llamen?</b><small>Es el nombre que todos ven. Puede ser tu nombre real o un apodo, como tú quieras. Puede llevar emojis.</small></div></div>
    <input id="ln" maxlength="60" placeholder="ej. Dani Pérez 🙌" value="${u.nombre && u.nombre !== 'Miembro' && !quitado ? esc(u.nombre) : ''}"><small class="verr" id="lnerr"></small>
    <div class="bv-aviso suave">🗓️ <span>Este nombre lo puedes cambiar <b>1 vez al mes</b>.</span></div>
    <div class="bv-paso"><span class="bv-n">3</span><div><b>Tu color</b></div></div>
    <div class="colors">${COLORES.map((c) => `<button type="button" data-bcolor="${c}" class="${c === colorReg ? 'on' : ''}" style="background:${c}" aria-label="Color"></button>`).join('')}</div>
    <div class="err" id="berr"></div>
    <button class="btn">Listo, entrar</button>
  </form>
  <p><button class="link" id="bsalir">Cerrar sesión</button></p></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.bcolor) { colorReg = b.dataset.bcolor; document.querySelectorAll('[data-bcolor]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.id === 'bsalir') D.salir();
  else if (b.id === 'probfin') D.login();
});
document.addEventListener('submit', async (ev) => {
  if (ev.target.id !== 'fbienv') return;
  ev.preventDefault(); const err = $('#berr'); err.textContent = '';
  const pn = prohibido($('#ln').value), pu = prohibido($('#lu').value);
  if (pn || pu) { marcarRojo([pn && 'ln', pu && 'lu'].filter(Boolean)); return advertenciaRoja(pn || pu); }
  const eu = validarUsuario($('#lu').value), en = validarNombre($('#ln').value);
  if (eu || en) return (err.textContent = eu || en);
  const usuario = limpiarUsuario($('#lu').value), nombre = $('#ln').value.trim().replace(/\s+/g, ' ');
  try { if (!(await D.usuarioLibre(usuario))) return (err.textContent = MSG['usuario-ocupado']); } catch (x) { console.error(x); }
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja bv-conf"><b>¿Así está bien?</b>
    <div class="bv-res"><small>Tu nombre único</small><b>@${esc(usuario)} 🔒</b><small class="bv-nota">Ya no se puede cambiar (solo con tu 1 ficha 🎟️)</small></div>
    <div class="bv-res"><small>Así te van a llamar</small><b>${esc(nombre)}</b><small class="bv-nota">Lo puedes cambiar 1 vez al mes</small></div>
    <button class="btn" id="bvsi">Sí, así está bien</button><button class="np-x">Corregir</button></div>`;
  v.addEventListener('click', async (e) => {
    if (e.target === v || e.target.closest('.np-x')) return v.remove();
    if (!e.target.closest('#bvsi')) return;
    v.remove();
    try {
      await D.perfil(S.yo.uid, { usuario, nombre, color: colorReg, nombreQuitado: false, nombreFecha: Date.now() });
      D.nombreNuevo({ nombre, usuario }).catch(() => {});
      toast(`¡Bienvenido, ${nombre}!`);
    } catch (x) { console.error(x); err.textContent = x?.code === 'usuario-ocupado' ? MSG['usuario-ocupado'] : 'No se pudo guardar. Intenta otra vez.'; }
  });
  document.body.append(v);
});

// Ficha: el @usuario solo se puede cambiar una vez en toda la vida de la cuenta
function usarFicha() {
  if (S.yo.fichaUsada) return toast('Ya usaste tu ficha: tu nombre único ya no se puede cambiar.');
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<form class="np-caja" id="fficha"><b>🎟️ Usar mi ficha</b>
    <small>Ahora eres <b>@${esc(S.yo.usuario)}</b>. Escribe tu nuevo nombre único:</small>
    <div class="bv-arroba"><span>@</span><input id="pu" maxlength="20" autocapitalize="none" spellcheck="false"></div><small class="verr" id="puerr"></small>
    <div class="bv-aviso">⚠️ <span><b>Es tu única ficha.</b> Después de usarla, tu nombre único ya no se podrá cambiar nunca.</span></div>
    <div class="err" id="ferr"></div>
    <button class="btn">Sí, usar mi ficha y cambiarlo</button><button type="button" class="np-x">Cancelar</button></form>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-x')) v.remove(); });
  v.querySelector('form').onsubmit = async (ev) => {
    ev.preventDefault(); const err = v.querySelector('#ferr'); err.textContent = '';
    const p = prohibido($('#pu').value); if (p) { marcarRojo(['pu']); return advertenciaRoja(p); }
    const x = validarUsuario($('#pu').value); if (x) return (err.textContent = x);
    const usuario = limpiarUsuario($('#pu').value); if (usuario === S.yo.usuario) return (err.textContent = 'Ese ya es tu nombre único.');
    try {
      if (!(await D.usuarioLibre(usuario))) return (err.textContent = MSG['usuario-ocupado']);
      await D.perfil(S.yo.uid, { usuario, fichaUsada: true });
      D.nombreNuevo({ nombre: S.yo.nombre, usuario, antes: S.yo.nombre }).catch(() => {});
      v.remove(); toast(`¡Listo! Ahora eres @${usuario}`);
    } catch (y) { console.error(y); err.textContent = y?.code === 'usuario-ocupado' ? MSG['usuario-ocupado'] : 'No se pudo guardar.'; }
  };
  document.body.append(v); setTimeout(() => $('#pu')?.focus(), 50);
}

// ---------- Login ----------
let modo = 'entrar';
function vLogin() {
  const reg = modo === 'registro';
  return `<div class="login">${img(LIGAS[7])}<h1>Liga IBF</h1><p>Sube de liga sirviendo a Dios con tu iglesia.</p>
  <form id="flogin">
    ${reg ? '<p class="bv-intro">Paso 1 de 2: crea tu cuenta con tu correo y una contraseña. Después eliges tu nombre.</p>' : ''}
    <label for="le">Correo</label><input id="le" type="email" required autocomplete="email">
    <label for="lp">Contraseña</label><input id="lp" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}">
    <div class="err" id="lerr"></div>
    <button class="btn">${reg ? 'Crear mi cuenta' : 'Entrar'}</button>
  </form>
  <p><button class="link" id="cambiar">${reg ? 'Ya tengo cuenta' : 'Soy nuevo, crear cuenta'}</button></p>
  ${reg ? '' : '<p><button class="link" id="olvide">Olvidé mi contraseña</button></p>'}</div>`;
}
const MSG = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos. Si aún no tienes cuenta, toca "Soy nuevo, crear cuenta".',
  'auth/invalid-login-credentials': 'Correo o contraseña incorrectos. Si aún no tienes cuenta, toca "Soy nuevo, crear cuenta".',
  'auth/user-not-found': 'Ese correo no tiene cuenta todavía. Toca "Soy nuevo, crear cuenta".',
  'auth/wrong-password': 'La contraseña no es correcta.',
  'auth/email-already-in-use': 'Ese correo ya tiene cuenta. Mejor entra.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'Ese correo no es válido.',
  'auth/missing-password': 'Escribe tu contraseña.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
  'auth/unauthorized-domain': 'Esta página no está autorizada en Firebase (falta agregar el dominio en Authentication).',
  'auth/operation-not-allowed': 'El inicio con correo no está activado en Firebase (Authentication > Método de acceso).',
  'auth/configuration-not-found': 'Authentication no está activado en Firebase todavía.',
  'permission-denied': 'Firebase rechazó el guardado: revisa las reglas de Firestore.',
  'usuario-ocupado': 'Ese nombre de usuario ya está ocupado. Prueba con otro.',
};
const errMsg = (x) => (MSG[x?.code] || 'Algo salió mal. Intenta otra vez.') + (x?.code ? ` (${x.code})` : '');
function bindLogin() {
  $('#cambiar').onclick = () => { modo = modo === 'entrar' ? 'registro' : 'entrar'; render(); };
  $('#olvide') && ($('#olvide').onclick = async () => {
    const e = $('#le').value.trim(); if (!e) return ($('#lerr').textContent = 'Escribe tu correo primero.');
    try { await D.recuperar(e); toast('Te mandamos un correo para cambiar tu contraseña'); } catch (x) { $('#lerr').textContent = errMsg(x); }
  });
  $('#flogin').onsubmit = async (ev) => {
    ev.preventDefault(); $('#lerr').textContent = '';
    const e = $('#le').value.trim(), p = $('#lp').value;
    try {
      if (modo === 'registro') await D.registro(e, p);
      else await D.login(e, p);
    }
    catch (x) { console.error(x); $('#lerr').textContent = errMsg(x); }
  };
}

// ---------- Eventos ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !S.yo || b.closest('.sheet') && !b.dataset.ver) return;
  if (b.dataset.tab) { S.tab = b.dataset.tab; render(); scrollTo(0, 0); }
  else if (b.id === 'rol') { D.toggleLider(); }
  else if (b.id === 'probreg') { modo = 'registro'; D.salir(); }
  else if (b.id === 'usarficha') { usarFicha(); }
  else if (b.dataset.f) { S.filtro = b.dataset.f; render(); }
  else if (b.dataset.amadd || b.dataset.amok || b.dataset.amno || b.dataset.amcancel || b.dataset.amquitar) { accionAmistad(b); }
  else if (b.dataset.ver) { verPerfil(b.dataset.ver); }
  else if (b.id === 'rangos') { verRangos(); }
  else if (b.id === 'instalar') { instalar(); }
  else if (b.dataset.completar) { completarMision(b.dataset.completar); }
  else if (b.id === 'minijuegos') { abrirMinijuegos(); }
  else if (b.dataset.jugar) { const J = JUEGOS.find((x) => x.id === b.dataset.jugar); abrirJuego(J.id, (p, r, d) => D.jugar(J, p, r, d), { demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes } }); }
  else if (b.dataset.nomok || b.dataset.nomno) { const n = (S.nombresRev || []).find((x) => x.id === (b.dataset.nomok || b.dataset.nomno)); if (n) { try { await D.revisarNombre(n, !!b.dataset.nomok); toast(b.dataset.nomok ? 'Nombre aprobado' : 'Nombre quitado'); } catch { toast('No se pudo guardar'); } } }
  else if (b.dataset.resolver) { try { await D.resolverReporte(b.dataset.resolver); toast('Reporte quitado'); } catch { toast('No se pudo guardar'); } }
  else if (b.dataset.bborrar) { const [col, id] = b.dataset.bborrar.split(':'); try { await D.quitarBanco(col, id); toast('Borrado'); } catch { toast('No se pudo borrar'); } }
  else if (b.dataset.tborrar) { try { await D.quitarTrivia(b.dataset.tborrar); toast('Pregunta borrada'); } catch { toast('No se pudo borrar'); } }
  else if (b.dataset.qborrar) { const [k, i] = JSON.parse(b.dataset.qborrar); try { await D.quitarPregunta(k, i); toast('Pregunta borrada'); } catch { toast('No se pudo borrar'); } }
  else if (b.dataset.oir) {
    const e = S.pendientes.find((x) => x.id === b.dataset.oir); b.disabled = true; b.textContent = 'Cargando…';
    try { e.audios = await D.audiosDe(e); render(); } catch (x) { console.error(x); b.disabled = false; b.textContent = 'Escuchar otra vez'; toast('No se pudo cargar el audio'); }
  }
  else if (b.dataset.quitar) {
    const e = S.pendientes.find((x) => x.id === b.dataset.quitar);
    if (e) { b.disabled = true; try { await D.quitar(e); toast(`Puntos quitados a ${e.nombre}`); } catch (x) { console.error(x); toast('No se pudo guardar'); b.disabled = false; } }
  }
  else if (b.dataset.color && b.closest('#fperfil')) { S.color = b.dataset.color; document.querySelectorAll('#fperfil [data-color]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.dataset.emoji !== undefined && b.closest('#fperfil')) { S.emoji = b.dataset.emoji; document.querySelectorAll('#fperfil [data-emoji]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.id === 'salir') { confirmarSalir(); }
  else if (b.dataset.signo) { S.restar = b.dataset.signo === '-1'; render(); }
  else if (b.dataset.t) { S.tarea = b.dataset.t; render(); }
  else if (b.id === 'todos') { S.sel = S.sel.size === S.users.length ? new Set() : new Set(S.users.map((u) => u.uid)); render(); }
  else if (b.id === 'dar' && b.classList.contains('falta')) {
    const sel = $('.sel'); if (!S.sel.size) { sel.scrollIntoView({ behavior: 'smooth', block: 'center' }); sel.classList.remove('avisa'); void sel.offsetWidth; sel.classList.add('avisa'); toast('Marca a la persona (o personas) en la lista de arriba'); }
    else toast(S.tarea === 'otro' ? 'Escribe cuántos puntos dar' : 'Elige por qué le das los puntos');
  }
  else if (b.id === 'dar') {
    const T = TAREAS.find((t) => t.id === S.tarea);
    const pts = T ? T.p : (S.restar ? -1 : 1) * Math.abs(parseInt(S.extra, 10) || 0), nom = T ? T.n : (S.motivo || 'Puntos extra');
    b.disabled = true;
    try { await D.dar([...S.sel], nom, pts, S.users); toast(`${signo(pts)} a ${S.sel.size} persona${S.sel.size > 1 ? 's' : ''}`); S.sel = new Set(); S.tarea = null; S.extra = ''; S.motivo = ''; S.restar = false; render(); }
    catch (x) { toast('No se pudo guardar. Revisa tu conexión.'); b.disabled = false; }
  } else if (b.dataset.undo) {
    const m = S.movs.find((x) => x.id === b.dataset.undo);
    if (m) { try { await D.deshacer(m); toast('Movimiento deshecho'); } catch { toast('No se pudo deshacer'); } }
  }
});
document.addEventListener('toggle', (e) => { if (e.target.id === 'misiones') S.misiones = e.target.open; if (e.target.id === 'juegos') S.juegosAb = e.target.open; if (e.target.id === 'pregs') S.pregsAb = e.target.open; if (e.target.id === 'trivs') S.trivsAb = e.target.open; if (e.target.id === 'versos') S.versosAb = e.target.open; if (e.target.id === 'perss') S.perssAb = e.target.open; if (e.target.id === 'reps') S.repsAb = e.target.open; if (e.target.id === 'nomrev') S.nomAb = e.target.open; }, true);
document.addEventListener('change', (e) => {
  if (e.target.dataset.sel) { const id = e.target.dataset.sel; e.target.checked ? S.sel.add(id) : S.sel.delete(id); const y = scrollY, q = $('.sel').scrollTop; render(); scrollTo(0, y); $('.sel').scrollTop = q; }
});
let revisarU = 0;
document.addEventListener('input', (e) => {
  if (['ln', 'pn'].includes(e.target.id)) { const m = $('#' + e.target.id + 'err'); if (m) { const x = validarNombre(e.target.value); m.textContent = x; m.classList.toggle('mal', !!x); } return; }
  if (['lu', 'pu'].includes(e.target.id)) {
    const m = $('#' + e.target.id + 'err'), x = validarUsuario(e.target.value), u = limpiarUsuario(e.target.value); if (!m) return;
    m.textContent = x || (u !== e.target.value.trim() ? `Se guardará como: ${u}` : ''); m.classList.toggle('mal', !!x); m.classList.remove('bien');
    clearTimeout(revisarU);
    if (!x && S.yo && u !== S.yo.usuario) revisarU = setTimeout(async () => { try { const ok = await D.usuarioLibre(u); if (limpiarUsuario(e.target.value) !== u) return; m.textContent = ok ? `✓ ${u} está disponible` : '✗ Ese nombre ya está ocupado'; m.classList.toggle('mal', !ok); m.classList.toggle('bien', ok); } catch {} }, 400);
    return;
  }
  if (e.target.id === 'cmbuscar') { S.buscar = e.target.value; const r = $('#cmres'); if (r) r.innerHTML = vBuscar(); return; }
  if (e.target.id === 'extra' || e.target.id === 'motivo' || e.target.id === 'buscar') {
    S[e.target.id === 'buscar' ? 'q' : e.target.id] = e.target.value;
    if (e.target.id !== 'motivo') { const id = e.target.id, pos = e.target.selectionStart; render(); const el = $('#' + id); el.focus(); try { el.setSelectionRange(pos, pos); } catch {} }
  }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'ftriv') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim();
    try { await D.agregarTrivia({ q: v('tq'), ok: v('tok'), m: [v('tm1'), v('tm2'), v('tm3')].filter(Boolean), cita: v('tcita'), nivel: +v('tniv') }); toast('Pregunta agregada a la trivia'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id === 'fverso') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim(), txt = v('vtxt').replace(/\s+/g, ' '), ok = v('vok');
    if (!new RegExp(`(^|[^\\p{L}])${ok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u').test(txt)) return toast('La palabra que falta debe estar escrita igual dentro del versículo');
    try { await D.agregarBanco('versos', { cita: v('vcita'), txt, ok, m: [v('vm1'), v('vm2'), v('vm3')], nivel: +v('vniv') }); toast('Versículo agregado'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id === 'fquien') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim();
    try { await D.agregarBanco('personajes', { n: v('pn'), p: [v('pp1'), v('pp2'), v('pp3')], m: [v('pm1'), v('pm2'), v('pm3')], cita: v('pcita'), nivel: +v('pniv') }); toast('Personaje agregado'); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id === 'fpreg') {
    e.preventDefault();
    const v = (id) => $('#' + id).value.trim(), cap = parseInt(v('pcap'), 10), lib = CAPS.find(([l]) => l === v('plibro'));
    if (!lib || !(cap >= 1 && cap <= lib[1])) return toast(`${v('plibro') || 'Ese libro'} tiene ${lib ? lib[1] : '?'} capítulos`);
    const q = { q: v('pq'), ok: v('pok'), m: [v('pm1'), v('pm2'), v('pm3')].filter(Boolean) };
    try { await D.agregarPregunta(clave(lib[0], cap), q); toast(`Pregunta agregada a ${lib[0]} ${cap}`); ['pq', 'pok', 'pm1', 'pm2', 'pm3'].forEach((id) => { $('#' + id).value = ''; }); } catch (x) { console.error(x); toast('No se pudo guardar'); }
    return;
  }
  if (e.target.id !== 'fperfil') return;
  e.preventDefault();
  const pn = prohibido($('#pn').value), pf = prohibido($('#pf').value);
  if (pn || pf) { marcarRojo([pn && 'pn', pf && 'pf'].filter(Boolean)); return advertenciaRoja(pn || pf); }
  const en = validarNombre($('#pn').value);
  if (en) { toast(en); return; }
  try {
    const nombre = $('#pn').value.trim().replace(/\s+/g, ' '), cambia = nombre !== S.yo.nombre && !esperaNombre(S.yo);
    if (cambia) D.nombreNuevo({ nombre, usuario: S.yo.usuario || '', antes: S.yo.nombre }).catch(() => {});
    await D.perfil(S.yo.uid, { ...(cambia ? { nombre, nombreFecha: Date.now(), nombreQuitado: false } : {}), frase: $('#pf').value.trim(), color: S.color || S.yo.color, emoji: S.emoji ?? S.yo.emoji ?? '' });
    toast('Perfil guardado');
  } catch (x) { console.error(x); toast(x?.code === 'usuario-ocupado' ? MSG['usuario-ocupado'] : 'No se pudo guardar'); }
});

// ---------- Bloquear la pantalla de atrás cuando hay una ventana abierta ----------
let scrollGuardado = 0;
new MutationObserver(() => {
  const abierta = !!document.querySelector('.sheet'), b = document.body;
  if (abierta && !b.classList.contains('lock')) { scrollGuardado = scrollY; b.style.top = `-${scrollGuardado}px`; b.classList.add('lock'); }
  else if (!abierta && b.classList.contains('lock')) { b.classList.remove('lock'); b.style.top = ''; scrollTo(0, scrollGuardado); }
}).observe(document.body, { childList: true });

// ---------- Arranque ----------
(async () => {
  try { D = firebaseConfig ? await crearFirebase() : crearDemo(); }
  catch (x) { $('#app').innerHTML = '<div class="login"><h1>Liga IBF</h1><p>No se pudo conectar. Revisa tu internet y vuelve a abrir.</p></div>'; return; }
  // Vista previa: empieza con 3 estrellas para poder probarlos
  if (D?.demo && !localStorage.getItem('comodines_v1')) localStorage.setItem('comodines_v1', JSON.stringify({ n: 3 }));
  let unsub = [];
  configurarReportes((r) => D.reportar(r));
  D.onUser((u) => {
    const antes = S.yo; S.yo = u || null;
    if (u && !antes && !D.demo) { configurarMemoria((k, v) => D.guardarMemoria(k, v)); D.leerMemoria().then((m) => (m ? cargarMemoria(m) : Object.entries(memoriaLocal()).forEach(([k, v]) => D.guardarMemoria(k, v)))).catch((x) => console.error(x)); }
    if (u && !antes) { unsub = [D.onUsers((l) => { S.users = l; render(); }), D.onMovs((l) => { S.movs = l; render(); }), D.onMisEnvios((l) => { S.envios = l; render(); }), D.onPendientes((l) => { S.pendientes = l; render(); }), D.onMisJuegos((l, dias) => { S.juegos = l; S.diasJugados = dias; render(); }), D.onPreguntas((l) => { S.preguntas = l; render(); }), D.onTrivia((l) => { S.trivia = l; render(); }), D.onBanco('versos', (l) => { S.versos = l; render(); }), D.onBanco('personajes', (l) => { S.personajes = l; render(); }), D.onReportes((l) => { S.reportes = l; render(); }), D.onAmistades((l) => { S.amistades = l; render(); }), ...(RETOS_ON() ? [D.onRetos((l) => { S.retos = l; render(); })] : []), D.onNombres((l) => { S.nombresRev = l; render(); })]; }
    if (!u && antes && !D.demo) { configurarMemoria(null); cargarMemoria({}); }
    if (!u && antes) { unsub.forEach((f) => typeof f === 'function' && f()); unsub = []; S.users = []; S.movs = []; S.envios = []; S.pendientes = []; S.juegos = {}; S.preguntas = {}; S.trivia = []; S.versos = []; S.personajes = []; S.reportes = []; S.amistades = []; S.retos = []; S.nombresRev = []; }
    render();
  });
  if ('serviceWorker' in navigator && !D.demo) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
})();
