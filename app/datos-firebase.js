import { miembroLimpio, envioLimpio } from './seguridad.js';
import { buscarPerfil, recuperarPerfil } from './datos-recuperar.js';
import { buscarCorreos, borrarCorreos } from './datos-correos.js';
import { hoy } from '../juegos.js';
import { COLORES, TAREAS } from './reglas.js';
import { S } from './estado.js';
import { MODO_TXT } from './anuncios.js';
import { firebaseConfig, LIDERES } from '../config.js';
// ---------- Datos: Firebase ----------
export async function crearFirebase() {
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
          if (!s.exists() && s.metadata.fromCache) return; // sin internet no se sabe si existe: no crear un perfil vacío encima del bueno (le pasaba al líder)
          if (!s.exists()) { await F.setDoc(F.doc(db, 'miembros', fu.uid), { nombre: 'Miembro', puntos: 0, frase: '', color: COLORES[0], creado: Date.now() }); return; }
          cb(miembroLimpio({ uid: fu.uid, ...s.data() }));
        });
      });
    },
    onUsers(cb) { return F.onSnapshot(F.collection(db, 'miembros'), (q) => cb(q.docs.map((d) => miembroLimpio({ uid: d.id, ...d.data() })))); },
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
      const b = F.writeBatch(db), por = auth.currentUser.uid;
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
    onMisEnvios(cb) { return F.onSnapshot(F.query(F.collection(db, 'envios'), F.where('uid', '==', auth.currentUser.uid)), (q) => cb(q.docs.map((d) => envioLimpio({ id: d.id, ...d.data() })).sort((a, b) => b.fecha - a.fecha))); },
    onPendientes(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'envios'), F.orderBy('fecha', 'desc'), F.limit(30)), (q) => cb(q.docs.map((d) => envioLimpio({ id: d.id, ...d.data() })))); },
    async enviar(d) {
      const me = auth.currentUser, T = TAREAS.find((x) => x.id === d.tarea), ahora = Date.now();
      const s = await F.getDoc(F.doc(db, 'miembros', me.uid)), nombre = s.data()?.nombre || '';
      const env = F.doc(F.collection(db, 'envios')), b = F.writeBatch(db);
      b.set(env, { uid: me.uid, nombre, tarea: T.id, puntos: T.p, foto: d.foto || '', audio: '', partes: (d.audios || []).length, nota: d.nota, huella: d.huella || '', ...(d.repetida ? { repetida: true } : {}), ...(d.quiz ? { quiz: d.quiz } : {}), estado: 'aprobado', fecha: ahora });
      (d.audios || []).forEach((a, k) => b.set(F.doc(db, 'envios', env.id, 'audios', String(k + 1)), { uid: me.uid, n: k + 1, audio: a }));
      b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: T.n, puntos: T.p, fecha: ahora, por: me.uid, envio: env.id });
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
        b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: `Juego: ${J.n}${modo ? ` (${MODO_TXT[modo]})` : ''}`, puntos: suma, fecha: ahora, por: me.uid, juego: id });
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
    buscarPerfil: () => buscarPerfil(F, db, auth.currentUser.uid),
    recuperarPerfil: (p) => recuperarPerfil(F, db, auth.currentUser.uid, p),
    buscarCorreos: () => buscarCorreos(F, db),
    borrarCorreos: (ids) => borrarCorreos(F, db, ids),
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
      b.set(F.doc(F.collection(db, 'movimientos')), { uid: e.uid, nombre: e.nombre, tarea: `Quitado: ${T.n}`, puntos: -e.puntos, fecha: ahora, por: auth.currentUser.uid, envio: e.id });
      b.update(F.doc(db, 'miembros', e.uid), { puntos: F.increment(-e.puntos) });
      await b.commit();
    },
  };
}
