import { firebaseConfig, LIDERES } from './config.js';
import { JUEGOS, abrirJuego, hoy, contarTrivia, contarBanco, puntosDif, tope, DIFS, reloj, ponerReporte, configurarReportes, configurarMemoria, cargarMemoria, memoriaLocal } from './juegos.js';
import { CAPS, QUIZ, clave } from './capitulos.js';
import { dibujo } from './arte.js';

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
const ini = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const av = (u, big) => `<div class="av${big ? ' big' : ''}${u.emoji ? ' emo' : ''}" style="background:${esc(u.color || COLORES[0])}">${esc(u.emoji || ini(u.nombre))}</div>`;
const img = (L, cls = '') => L.img === 'leyenda'
  ? `<span class="ley-wrap ${cls}"><img class="${cls} ley" src="escudos/leyenda.png" decoding="sync" alt="${esc(L.n)}"><i class="ley-brillo"></i></span>`
  : `<img class="${cls}" src="escudos/${L.img}.png" decoding="sync" alt="${esc(L.n)}">`;
// Los escudos se cargan una vez y se quedan en memoria, para que no parpadeen al cambiar de sección
const ESCUDOS_LISTOS = LIGAS.map((L) => { const i = new Image(); i.src = `escudos/${L.img}.png`; i.decode?.().catch(() => {}); return i; });
const signo = (p) => (p > 0 ? `+${p}` : `${p}`);
const fecha = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

// ---------- Datos: modo vista previa (sin Firebase) ----------
function crearDemo() {
  const nombres = [['Obed Ochoa', 2480, 'A darlo todo por Cristo'], ['Ana Ruiz', 3620, 'Fiel en lo poco'], ['Daniel Pérez', 1890, ''], ['Sofía Martínez', 1420, 'Josué 1:9', '☀️'], ['Jonatán Gómez', 960, ''], ['Valeria Torres', 760, 'Siempre gozosos'], ['Caleb Hernández', 540, '', '🦁'], ['Ruth López', 410, ''], ['Esteban Díaz', 285, ''], ['Abigail Castro', 190, ''], ['Isaac Morales', 120, ''], ['Noemí Vargas', 45, 'Nueva en la liga'], ['Samuel Reyes', 3920, 'Corre la carrera', '👑']];
  const users = nombres.map(([nombre, puntos, frase, emoji], k) => ({ uid: 'u' + k, nombre, puntos, frase, emoji: emoji || '', color: COLORES[k % COLORES.length] }));
  const movs = [];
  let t = Date.now();
  users.forEach((u, k) => [0, 1, 2].forEach((j) => { const T = TAREAS[(k + j * 2) % TAREAS.length]; movs.push({ id: 'm' + k + j, uid: u.uid, nombre: u.nombre, tarea: T.n, puntos: T.p, fecha: t - (k * 3 + j) * 36e5 * 9 }); }));
  const envios = [
    { id: 'e1', uid: 'u3', nombre: 'Sofía Martínez', tarea: 'amigo', puntos: 15, foto: '', nota: 'Traje a mi prima Karla', estado: 'aprobado', fecha: t - 36e5 },
    { id: 'e2', uid: 'u4', nombre: 'Jonatán Gómez', tarea: 'alma', puntos: 20, foto: '', nota: 'Le testifiqué a un compañero', estado: 'aprobado', fecha: t - 72e5 },
    { id: 'e3', uid: 'u0', nombre: 'Obed Ochoa', tarea: 'iglesia', foto: '', nota: '', estado: 'aprobado', fecha: t - 864e5 },
  ];
  let yo = 'u0', lider = true, subs = [];
  const jugados = { [hoy() - 1]: { trivia: { puntos: 2 } }, [hoy() - 2]: { quien: { puntos: 3 } } }, preguntas = {}, trivia = [], reportes = [], bancos = { versos: [], personajes: [] };
  const emit = () => subs.forEach((f) => f());
  return {
    demo: true,
    get lider() { return lider; },
    toggleLider() { lider = !lider; emit(); },
    onUser(cb) { subs.push(() => cb(users.find((u) => u.uid === yo))); cb(users.find((u) => u.uid === yo)); },
    onUsers(cb) { subs.push(() => cb([...users])); cb([...users]); },
    onMovs(cb) { subs.push(() => cb([...movs].sort((a, b) => b.fecha - a.fecha))); cb([...movs].sort((a, b) => b.fecha - a.fecha)); },
    async login() {}, async registro() {}, async salir() { toast('En la vista previa no se cierra sesión'); }, async recuperar() {},
    async perfil(uid, d) { Object.assign(users.find((u) => u.uid === uid), d); emit(); },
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
    async jugar(J, p, resumen, dif) {
      const u = users.find((x) => x.uid === yo); (jugados[hoy()] ||= {})[J.id] = { puntos: p, resumen, dif };
      if (p > 0) { u.puntos += p; movs.push({ id: 'm' + Math.random(), uid: yo, nombre: u.nombre, tarea: `Juego: ${J.n}`, puntos: p, fecha: Date.now() }); }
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
          if (!s.exists()) { await F.setDoc(F.doc(db, 'miembros', fu.uid), { nombre: fu.displayName || fu.email.split('@')[0], puntos: 0, frase: '', color: COLORES[0], creado: Date.now() }); return; }
          cb({ uid: fu.uid, ...s.data() });
        });
      });
    },
    onUsers(cb) { return F.onSnapshot(F.collection(db, 'miembros'), (q) => cb(q.docs.map((d) => ({ uid: d.id, ...d.data() })))); },
    onMovs(cb) { return F.onSnapshot(F.query(F.collection(db, 'movimientos'), F.orderBy('fecha', 'desc'), F.limit(300)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async login(e, p) { await A.signInWithEmailAndPassword(auth, e, p); },
    async registro(e, p, nombre, color) {
      const c = await A.createUserWithEmailAndPassword(auth, e, p);
      await A.updateProfile(c.user, { displayName: nombre });
      await F.setDoc(F.doc(db, 'miembros', c.user.uid), { nombre, color, frase: '', puntos: 0, creado: Date.now() });
    },
    async salir() { await A.signOut(auth); },
    async recuperar(e) { await A.sendPasswordResetEmail(auth, e); },
    async perfil(uid, d) { await F.updateDoc(F.doc(db, 'miembros', uid), d); },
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
    async jugar(J, p, resumen, dif) {
      const me = auth.currentUser, dia = hoy(), id = `${me.uid}_${J.id}_${dia}`, ahora = Date.now();
      const nombre = S.yo?.nombre || '', b = F.writeBatch(db);
      b.set(F.doc(db, 'juegos', id), { uid: me.uid, nombre, juego: J.id, dia, puntos: p, resumen, fecha: ahora, ...(dif ? { dif } : {}) });
      if (p > 0) {
        b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: `Juego: ${J.n}`, puntos: p, fecha: ahora, por: me.email, juego: id });
        b.update(F.doc(db, 'miembros', me.uid), { puntos: F.increment(p), ultimoJuego: id });
      }
      await b.commit();
    },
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
const NOMBRES = { liga: 'Mi liga', ranking: 'Ranking', miembros: 'Miembros', perfil: 'Perfil', lider: 'Líder' };

const ordenados = () => [...S.users].sort((a, b) => (b.puntos || 0) - (a.puntos || 0));
const puesto = (uid) => ordenados().findIndex((u) => u.uid === uid) + 1;

function render() {
  setTimeout(pintarMJ);
  const app = $('#app');
  if (!S.yo) { app.innerHTML = vLogin(); return bindLogin(); }
  const tabs = ['liga', 'ranking', 'miembros', 'perfil', ...(D.lider ? ['lider'] : [])];
  if (!tabs.includes(S.tab)) S.tab = 'liga';
  const demo = D.demo ? `<div class="demo">Vista previa con datos de ejemplo <button id="rol">${D.lider ? 'Ver como miembro' : 'Ver como líder'}</button></div>` : '';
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
  <div class="top"><div><h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1><small>Liga IBF</small></div>${av(u)}</div>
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
    <span class="mj-dots">${JUEGOS.map((x) => `<i class="${S.juegos[x.id] ? 'on' : ''}"></i>`).join('')}</span></span><span class="mj-go">›</span></button>`;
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
  if (c) return `<div class="ar-cofre abierto"><span class="cf-ico">🎉</span><div><b>¡Cofre abierto!</b><small>Ganaste +${c.puntos} pts extra hoy. Mañana hay otro.</small></div></div>`;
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
// Ventanita para elegir el nivel de dificultad del día
function elegirNivel() {
  if (JUEGOS.some((x) => S.juegos[x.id]?.dif) && !D.demo) return toast(`Hoy ya empezaste a jugar en ${DIFS.find((d) => d.id === difDeHoy()).n}. Mañana puedes cambiarlo.`);
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="np-caja"><b>Nivel de dificultad</b><small>Se usa en todos los minijuegos de hoy. Al jugar el primero ya no se puede cambiar hasta mañana.</small>
    ${DIFS.map((d) => `<button data-nv="${d.id}" class="d-${d.id}${d.id === difDeHoy() ? ' on' : ''}"><div><b>${d.n}</b><small>${d.d}</small></div></button>`).join('')}
    <button class="np-x">Cancelar</button></div>`;
  v.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nv]');
    if (b) { localStorage.setItem('dif_' + hoy(), b.dataset.nv); pintarMJ(); return v.remove(); }
    if (e.target === v || e.target.closest('.np-x')) v.remove();
  });
  document.body.append(v);
}
function pintarMJ() {
  const s = $('#mj'); if (!s) return;
  const ganados = Object.values(S.juegos).reduce((a, x) => a + (x.puntos || 0), 0), hechos = JUEGOS.filter((x) => S.juegos[x.id]).length, R = racha();
  const dif = difDeHoy(), fija = hechos > 0 && !D.demo && JUEGOS.some((x) => S.juegos[x.id]?.dif);
  const f = S.mjFiltro || 'todos', lista = JUEGOS.filter((x) => f === 'todos' || (f === 'faltan' ? !S.juegos[x.id] : S.juegos[x.id]));
  s.firstElementChild.innerHTML = `<div class="ar-top"><button class="mj-back" id="mjcerrar" aria-label="Volver">‹</button><span class="ar-migas"><b>Mi liga</b> › Minijuegos</span></div>
    <h2 class="ar-tit">Minijuegos</h2><p class="ar-sub">¿Tienes 5 minutos? Juega y gana puntos para tu liga.</p>
    <div class="ar-stats">
      <div class="ar-racha${R.hoy ? '' : ' apagada'}"><span>🔥</span><b>${R.n}</b><small>${R.n === 1 ? 'día' : 'días'} de racha</small></div>
      <div class="ar-pts"><span>⭐</span><b>+${ganados}</b><small>puntos hoy</small></div>
      <div class="ar-jug"><span>🎮</span><b>${hechos}/${JUEGOS.length}</b><small>jugados</small></div>
    </div>
    ${R.hoy ? '' : `<p class="ar-aviso">${R.n ? `¡Juega hoy para no perder tu racha de ${R.n} ${R.n === 1 ? 'día' : 'días'}!` : 'Juega hoy y empieza tu racha 🔥'}</p>`}
    ${vCofre(hechos)}
    <div class="ar-chips">${[['todos', '🎮 Todos', JUEGOS.length], ['faltan', '⏳ Por jugar', JUEGOS.length - hechos], ['jugados', '✅ Jugados', hechos]].map(([k, t, n]) => `<button data-mjf="${k}" class="ch-${k}${f === k ? ' on' : ''}">${t} <i>${n}</i></button>`).join('')}</div>
    ${(() => { const D0 = DIFS.find((d) => d.id === dif); return `<button class="ar-nivel d-${dif}" id="mjdif"><b>Nivel de dificultad <em>${esc(D0.n)}</em></b><i>${fija ? '🔒' : '›'}</i></button>`; })()}
    <div class="ar-lista d-${dif}${dif === 'experto' ? ' experto' : ''}">
    ${lista.length ? lista.map((x, k) => { const h = S.juegos[x.id]; return `<div class="ar-card${h ? ' hecho' : ''}" ${!h || D.demo ? `data-mj="${x.id}" role="button" tabindex="0"` : ''} style="animation-delay:${k * 60}ms">${!h && k === 0 && f !== 'jugados' ? '<span class="ar-fuego">🔥</span>' : ''}${dibujo(x.id)}
      <div class="ar-pie"><span class="ar-mini">${dibujo(x.id)}</span><div><b>${esc(x.n)}</b><small>hasta +${tope(x, dif)} pts · ${esc(x.d)}</small></div>
      ${h ? `<button class="ar-jugar ok" ${D.demo ? `data-mj="${x.id}"` : 'disabled'}>✓ ${signo(h.puntos)}</button>` : `<button class="ar-jugar" data-mj="${x.id}">Jugar</button>`}</div></div>`; }).join('')
      : `<p class="ar-vacio">${f === 'faltan' ? '¡Ya jugaste todos los de hoy! 🎉 Vuelve mañana.' : 'Todavía no juegas ninguno hoy.'}</p>`}
    </div>
    <p class="ar-pie-txt">⏳ Nuevos juegos en ${faltaReinicio()} · Un intento al día por juego${D.demo ? ' · En la vista previa puedes repetir' : ''}</p>`;
}
function abrirMinijuegos() {
  const s = document.createElement('div'); s.className = 'sheet full arcade'; s.id = 'mj';
  s.innerHTML = '<div role="dialog" aria-modal="true"></div>';
  s.addEventListener('click', (e) => {
    if (e.target.closest('#mjcerrar')) return s.remove();
    const fl = e.target.closest('[data-mjf]'); if (fl) { S.mjFiltro = fl.dataset.mjf; return pintarMJ(); }
    if (e.target.closest('#mjdif')) return elegirNivel();
    if (e.target.closest('#abrircofre')) return abrirCofre();
    const c = e.target.closest('[data-mj]'); if (!c) return;
    const J = JUEGOS.find((x) => x.id === c.dataset.mj);
    abrirJuego(J.id, (p, r, d) => D.jugar(J, p, r, d), { demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes }, dif: difDeHoy(), full: true, estilo: ESTILO_J[J.id], arte: dibujo(J.id) });
  });
  document.body.append(s); pintarMJ();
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
  let lista = ordenados().map((u, k) => ({ ...u, k: k + 1 }));
  if (S.filtro === 'liga') lista = lista.filter((u) => liga(u.puntos).i === miL);
  const top = lista.slice(0, 3);
  const pod = [top[1], top[0], top[2]].map((u, j) => u ? `<div class="p${[2, 1, 3][j]}">${av(u)}<div class="n">${esc(u.nombre.split(' ')[0])}</div><small>${u.puntos} pts</small><div class="base">${[2, 1, 3][j]}</div></div>` : '<div></div>').join('');
  return `<div class="top"><h1>Ranking</h1><small>${S.users.length} participantes</small></div>
  <div class="chips"><button data-f="todos" class="${S.filtro === 'todos' ? 'on' : ''}">Todos</button><button data-f="liga" class="${S.filtro === 'liga' ? 'on' : ''}">Mi liga: ${esc(LIGAS[miL].n)}</button></div>
  ${lista.length >= 3 ? `<div class="podio">${pod}</div>` : ''}
  ${lista.map((u) => fila(u)).join('') || '<p class="empty">Nadie en esta liga todavía.</p>'}`;
}

function fila(u) {
  const L = liga(u.puntos);
  return `<button class="row${u.uid === S.yo.uid ? ' yo' : ''}" data-ver="${esc(u.uid)}"><span class="num">${u.k}</span>${av(u)}<span class="who"><b>${esc(u.nombre)}</b><small>${esc(L.nombre)}</small></span>${img(L, 'e')}<span class="p">${u.puntos || 0}</span></button>`;
}

function vJovenes() {
  return `<div class="top"><h1>Miembros</h1><small>${S.users.length} perfiles</small></div>
  <div class="grid">${[...S.users].sort((a, b) => a.nombre.localeCompare(b.nombre)).map((u) => { const L = liga(u.puntos); return `<button data-ver="${esc(u.uid)}">${img(L)}<b>${esc(u.nombre)}</b><small>${esc(L.nombre)} · ${u.puntos || 0} pts</small></button>`; }).join('')}</div>`;
}

function vPerfil() {
  const u = S.yo;
  return `<div class="top"><h1>Mi perfil</h1></div>
  <div class="card" style="text-align:center"><div style="display:flex;justify-content:center;margin-bottom:8px">${av(u, true)}</div><h2>${esc(u.nombre)}</h2><p style="color:var(--mute);margin:6px 0 0">${esc(u.frase || 'Sin frase todavía')}</p></div>
  <form id="fperfil" class="card">
    <label for="pn">Nombre</label><input id="pn" maxlength="40" required value="${esc(u.nombre)}">
    <label for="pf">Mi frase o versículo</label><input id="pf" maxlength="80" value="${esc(u.frase || '')}" placeholder="Ej. Filipenses 4:13">
    <label>Color</label><div class="colors">${COLORES.map((c) => `<button type="button" data-color="${c}" class="${c === u.color ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
    <label>Avatar (emoji o tus iniciales)</label><div class="emojis">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}" class="${e === (S.emoji ?? u.emoji ?? '') ? 'on' : ''}">${e || esc(ini(u.nombre))}</button>`).join('')}</div>
    <button class="btn">Guardar</button>
  </form>
  <button class="btn sec" id="salir">Cerrar sesión</button>
  <div style="margin-top:12px">${btnInstalar()}</div>`;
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
  ${vReportes()}
  ${vTrivia()}
  ${vVersos()}
  ${vPersonajes()}
  ${vPreguntas()}
  <h3 class="sec-t">Últimos movimientos</h3>${hist(S.movs.slice(0, 25), true)}`;
}

function vReportes() {
  const rs = S.reportes;
  return `<details class="misiones${rs.length ? ' alerta' : ''}" id="reps"${S.repsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Reportes de preguntas</span><small>${rs.length ? `⚑ ${rs.length} sin revisar` : 'Ninguno'}</small></summary><div class="tareas">
  ${rs.length ? rs.map((r) => `<div class="card reporte"><b>${esc(r.motivo)}</b><small>${esc(r.nombre)} · ${esc(r.juego)} · ${fecha(r.fecha)}</small>
    <p>${esc(r.pregunta)}</p><small>Eligió: <b>${esc(r.elegida)}</b> · Respuesta guardada: <b>${esc(r.correcta)}</b> · Cita: ${esc(r.cita)}</small>${r.texto ? `<p>"${esc(r.texto)}"</p>` : ''}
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
    <section class="hero${L.img === 'leyenda' ? ' ley' : ''}">${L.img === 'leyenda' ? '<div class="rayos"></div>' : ''}<div class="glow" style="background:${L.c}"></div>${img(L)}<div style="display:flex;justify-content:center;margin-top:-30px;position:relative">${av(u, true)}</div><h2 style="font-size:30px;margin-top:8px">${esc(u.nombre)}</h2><p style="color:${L.c};font-weight:800;margin:4px 0">${esc(L.nombre)} · #${puesto(uid)}</p><p style="color:var(--mute);margin:0">${esc(u.frase || '')}</p></section>
    <div class="stats"><div><b>${u.puntos || 0}</b><span>puntos</span></div><div><b>#${puesto(uid)}</b><span>ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div></div>
    <h3 class="sec-t">Últimos puntos</h3>${hist(S.movs.filter((m) => m.uid === uid).slice(0, 8))}</div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); });
  document.body.append(s);
}

// ---------- Login ----------
let modo = 'entrar', colorReg = COLORES[0];
function vLogin() {
  const reg = modo === 'registro';
  return `<div class="login">${img(LIGAS[7])}<h1>Liga IBF</h1><p>Sube de liga sirviendo a Dios con tu iglesia.</p>
  <form id="flogin">
    ${reg ? `<label for="ln">Tu nombre</label><input id="ln" required maxlength="40" autocomplete="name"><label>Tu color</label><div class="colors">${COLORES.map((c) => `<button type="button" data-color="${c}" class="${c === colorReg ? 'on' : ''}" style="background:${c}" aria-label="Color"></button>`).join('')}</div>` : ''}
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
};
const errMsg = (x) => (MSG[x?.code] || 'Algo salió mal. Intenta otra vez.') + (x?.code ? ` (${x.code})` : '');
function bindLogin() {
  $('#cambiar').onclick = () => { modo = modo === 'entrar' ? 'registro' : 'entrar'; render(); };
  $('#olvide') && ($('#olvide').onclick = async () => {
    const e = $('#le').value.trim(); if (!e) return ($('#lerr').textContent = 'Escribe tu correo primero.');
    try { await D.recuperar(e); toast('Te mandamos un correo para cambiar tu contraseña'); } catch (x) { $('#lerr').textContent = errMsg(x); }
  });
  document.querySelectorAll('#flogin [data-color]').forEach((b) => (b.onclick = () => { colorReg = b.dataset.color; document.querySelectorAll('#flogin [data-color]').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#flogin').onsubmit = async (ev) => {
    ev.preventDefault(); $('#lerr').textContent = '';
    const e = $('#le').value.trim(), p = $('#lp').value;
    try { modo === 'registro' ? await D.registro(e, p, $('#ln').value.trim(), colorReg) : await D.login(e, p); }
    catch (x) { console.error(x); $('#lerr').textContent = errMsg(x); }
  };
}

// ---------- Eventos ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !S.yo || b.closest('.sheet') && !b.dataset.ver) return;
  if (b.dataset.tab) { S.tab = b.dataset.tab; render(); scrollTo(0, 0); }
  else if (b.id === 'rol') { D.toggleLider(); }
  else if (b.dataset.f) { S.filtro = b.dataset.f; render(); }
  else if (b.dataset.ver) { verPerfil(b.dataset.ver); }
  else if (b.id === 'rangos') { verRangos(); }
  else if (b.id === 'instalar') { instalar(); }
  else if (b.dataset.completar) { completarMision(b.dataset.completar); }
  else if (b.id === 'minijuegos') { abrirMinijuegos(); }
  else if (b.dataset.jugar) { const J = JUEGOS.find((x) => x.id === b.dataset.jugar); abrirJuego(J.id, (p, r, d) => D.jugar(J, p, r, d), { demo: D.demo, extra: { trivia: S.trivia, versos: S.versos, quien: S.personajes } }); }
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
  else if (b.id === 'salir') { await D.salir(); }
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
document.addEventListener('toggle', (e) => { if (e.target.id === 'misiones') S.misiones = e.target.open; if (e.target.id === 'juegos') S.juegosAb = e.target.open; if (e.target.id === 'pregs') S.pregsAb = e.target.open; if (e.target.id === 'trivs') S.trivsAb = e.target.open; if (e.target.id === 'versos') S.versosAb = e.target.open; if (e.target.id === 'perss') S.perssAb = e.target.open; if (e.target.id === 'reps') S.repsAb = e.target.open; }, true);
document.addEventListener('change', (e) => {
  if (e.target.dataset.sel) { const id = e.target.dataset.sel; e.target.checked ? S.sel.add(id) : S.sel.delete(id); const y = scrollY, q = $('.sel').scrollTop; render(); scrollTo(0, y); $('.sel').scrollTop = q; }
});
document.addEventListener('input', (e) => {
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
  try { await D.perfil(S.yo.uid, { nombre: $('#pn').value.trim(), frase: $('#pf').value.trim(), color: S.color || S.yo.color, emoji: S.emoji ?? S.yo.emoji ?? '' }); toast('Perfil guardado'); } catch { toast('No se pudo guardar'); }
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
  let unsub = [];
  configurarReportes((r) => D.reportar(r));
  D.onUser((u) => {
    const antes = S.yo; S.yo = u || null;
    if (u && !antes && !D.demo) { configurarMemoria((k, v) => D.guardarMemoria(k, v)); D.leerMemoria().then((m) => (m ? cargarMemoria(m) : Object.entries(memoriaLocal()).forEach(([k, v]) => D.guardarMemoria(k, v)))).catch((x) => console.error(x)); }
    if (u && !antes) { unsub = [D.onUsers((l) => { S.users = l; render(); }), D.onMovs((l) => { S.movs = l; render(); }), D.onMisEnvios((l) => { S.envios = l; render(); }), D.onPendientes((l) => { S.pendientes = l; render(); }), D.onMisJuegos((l, dias) => { S.juegos = l; S.diasJugados = dias; render(); }), D.onPreguntas((l) => { S.preguntas = l; render(); }), D.onTrivia((l) => { S.trivia = l; render(); }), D.onBanco('versos', (l) => { S.versos = l; render(); }), D.onBanco('personajes', (l) => { S.personajes = l; render(); }), D.onReportes((l) => { S.reportes = l; render(); })]; }
    if (!u && antes && !D.demo) { configurarMemoria(null); cargarMemoria({}); }
    if (!u && antes) { unsub.forEach((f) => typeof f === 'function' && f()); unsub = []; S.users = []; S.movs = []; S.envios = []; S.pendientes = []; S.juegos = {}; S.preguntas = {}; S.trivia = []; S.versos = []; S.personajes = []; S.reportes = []; }
    render();
  });
  if ('serviceWorker' in navigator && !D.demo) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
})();
