import { miembroLimpio, envioLimpio } from './seguridad.js';
import { buscarCorreos, borrarCorreos } from './datos-correos.js';
import { hoy } from '../juegos.js';
import { conDoble, periodo } from './dias-dobles.js';
import { PUB_MISION, COLORES, TAREAS, bibSuma, bibQuita, diaMx, T_SEM, T_LEY, ajuste, semanaMx, claveMes } from './reglas.js';
import { S } from './estado.js';
import { MODO_TXT } from './anuncios.js';
import * as CFG from '../config.js';
import { chatFirebase } from './datos-chat.js';
import { liderFirebase } from './datos-lider.js';
import { txtPuntos, txtQuitar } from './historial.js';
// ---------- Datos: Firebase ----------
export async function crearFirebase() {
  const V = '13.5.0', base = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{ initializeApp }, A, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = initializeApp(CFG.firebaseConfig);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  const minus = (l) => (l || []).map((e) => e.toLowerCase()), admins = minus(CFG.LIDERES), conModos = minus(CFG.CON_MODO);
  // admin: su correo es el del administrador. candidato: es admin o un líder activo. lider: además entró con Google, no está congelado y su sesión sigue valiendo (lo mismo piden las reglas).
  let lider = false, admin = false, candidato = false, conGoogle = false, hora = 0, cuenta = null, dueno = false, reloj = 0, seguro = false, pausa = false, yo = null, nadie = () => {};
  const huella = async (e) => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(e || '').trim().toLowerCase())); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); };
  const esCorreoLider = async (e) => { const h = await huella(e); return admins.includes(h) || (await F.getDoc(F.doc(db, 'huellas', h))).exists(); };
  const puedeModo = () => !admin && (cuenta ? !!cuenta.activo && 'modo' in cuenta : dueno && seguro), encendido = () => !cuenta || !('modo' in cuenta) || cuenta.modo > Date.now();
  // Al cumplirse la hora se cierra el panel, también si el teléfono estaba dormido
  const vencer = () => { clearTimeout(reloj); if (!lider || admin || !cuenta?.modo) return; const f = cuenta.modo - Date.now(); if (f <= 0) location.reload(); else reloj = setTimeout(vencer, f + 500); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) vencer(); });
  const L = liderFirebase({ F, A, db, auth, ctx: { esLider: () => lider, esAdmin: () => admin, dueno: () => dueno, huella, hora: () => hora, ponerHora: (x) => { hora = x; }, nombre: () => yo?.nombre || '' } });
  let ext = null, pintaJuegos = () => {}; const vueltaDe = (dia) => (ext?.dia === dia ? ext.v : 1); // vuelta del día: 2 o más con un Día extra
  return {
    demo: false,
    ...L,
    ...chatFirebase({ F, db, auth, esLider: () => lider, nota: L.nota }),
    get lider() { return lider; },
    get admin() { return admin; },
    get directo() { return admin; }, // sus fotos y eventos no pasan por revisión
    get candidato() { return candidato; },
    get faltaLider() { return !candidato || lider ? '' : cuenta?.congelado ? 'congelado' : 'google'; },
    get dentro() { return admin ? lider : ['ok', 'nueva'].includes(yo?.acc); },
    get aprobado() { return admin ? lider : yo?.acc === 'ok'; },
    // Modo líder: cuenta que juega y puede encender el panel por una hora
    get modo() { return { puede: puedeModo(), hasta: cuenta?.modo || 0, congelado: !!cuenta?.congelado, google: conGoogle }; },
    esCorreoLider,
    // Solo líderes. Se revisa el correo ANTES de abrir Google: a un miembro, entrar con Google le quitaría su contraseña.
    async entrarGoogle(correo) {
      const p = new A.GoogleAuthProvider(); const mio = auth.currentUser?.email; p.setCustomParameters({ login_hint: correo || mio || '' }); pausa = true;
      try {
        const r = await A.signInWithPopup(auth, p);
        if (r.user.email !== mio && !(await esCorreoLider(r.user.email))) { if (A.getAdditionalUserInfo(r)?.isNewUser) await r.user.delete(); else await A.signOut(auth); nadie(); throw Object.assign(new Error('no es administrador'), { code: 'no-lider' }); }
        location.reload();
      } finally { pausa = false; }
    },
    onUser(cb) {
      let offs = [], turno = 0;
      const fuera = () => { offs.forEach((f) => f()); offs = []; turno++; clearTimeout(reloj); lider = admin = candidato = conGoogle = dueno = seguro = false; cuenta = yo = null; cb(null); };
      nadie = fuera;
      A.onAuthStateChanged(auth, async (fu) => {
        if (pausa) return;
        if (!fu || fu.isAnonymous) return fuera(); // quien entró a la rifa sin cuenta (acceso Anónimo) ve la pantalla de entrar
        offs.forEach((f) => f()); offs = []; const mio = ++turno;
        lider = conGoogle = seguro = false; cuenta = null; const hu = await huella(fu.email); admin = candidato = admins.includes(hu); dueno = conModos.includes(hu);
        try { const r = await fu.getIdTokenResult(); conGoogle = r.signInProvider === 'google.com'; hora = +r.claims.auth_time || 0; } catch (x) { console.error(x); }
        if (mio !== turno) return;
        const vale = () => conGoogle && candidato && encendido() && !cuenta?.congelado && hora >= (cuenta?.desde || 0); let primera = true;
        const leida = new Promise((listo) => {
          offs.push(F.onSnapshot(F.doc(db, 'lideres', fu.uid), (s) => {
            if (mio !== turno) return; cuenta = s.exists() ? s.data() : null; seguro = !s.metadata.fromCache; candidato = admin || (!!cuenta?.activo && encendido());
            if (primera && conGoogle) lider = vale();
            else if (vale() !== lider) return location.reload(); // lo pusieron o lo quitaron de líder, lo congelaron o sacaron este equipo
            else if (yo) cb(yo);
            primera = false; vencer(); listo();
          }, (x) => { console.error(x); if (primera) { primera = false; lider = vale(); } listo(); }));
        });
        if (conGoogle) await leida; // con contraseña nadie usa el panel: no hace falta esperar
        if (mio !== turno) return;
        let anotado = false; // el equipo se registra una vez, y solo si de verdad se leyó la cuenta de líder
        offs.push(F.onSnapshot(F.doc(db, 'miembros', fu.uid), async (s) => {
          if (!s.exists() && s.metadata.fromCache) return; // sin internet no se sabe si existe: no crear un perfil vacío encima del bueno (le pasaba al líder)
          if (!s.exists()) { await F.setDoc(F.doc(db, 'miembros', fu.uid), { nombre: 'Miembro', puntos: 0, frase: '', color: COLORES[0], creado: Date.now() }); return; }
          yo = miembroLimpio({ uid: fu.uid, ...s.data() }); cb(yo);
          if (lider && seguro && !anotado) { anotado = true; L.registrarEquipo(!!cuenta?.reg).catch((x) => console.error(x)); }
        }));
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
    // Fotos de perfil (fotos/{uid}): la ve solo el líder hasta que la aprueba; entonces pasa a miembros/{uid}.foto
    // Privilegios en la iglesia
    // Insignia del perfil: solo ministerio y hasta (las fotos van aparte)
    async privDe(uid) { const s = await F.getDoc(F.doc(db, 'privilegios', uid)); return s.exists() ? s.data() : null; },
    onMiPriv(cb) {
      const uid = auth.currentUser.uid; let doc = null, fotos = [];
      const out = () => cb(doc ? { ...doc, fotos } : { fotos });
      const a = F.onSnapshot(F.doc(db, 'privilegios', uid), (s) => { doc = s.exists() ? s.data() : null; out(); }, () => out());
      const b = F.onSnapshot(F.collection(db, 'privilegios', uid, 'fotos'), (q) => { fotos = q.docs.map((d) => d.data()); out(); }, () => out());
      return () => { a(); b(); };
    },
    onPrivilegios(cb) {
      if (!lider) { cb([]); return null; }
      return F.onSnapshot(F.collection(db, 'privilegios'), async (q) => {
        cb(await Promise.all(q.docs.map(async (d) => { const p = { uid: d.id, ...d.data() }; if (p.estado === 'pendiente') p.fotos = (await F.getDocs(F.collection(db, 'privilegios', d.id, 'fotos'))).docs.map((x) => ({ id: x.id, ...x.data() })); return p; })));
      });
    },
    async privFoto(d) {
      const uid = auth.currentUser.uid, ahora = Date.now(), nombre = (await F.getDoc(F.doc(db, 'miembros', uid))).data()?.nombre || '', b = F.writeBatch(db);
      b.set(F.doc(db, 'privilegios', uid, 'fotos', d.dia), { uid, dia: d.dia, foto: d.foto, huella: d.huella || '', fecha: ahora });
      b.set(F.doc(db, 'privilegios', uid), { uid, nombre, ministerio: d.ministerio, estado: d.completo ? 'pendiente' : 'juntando', pedido: ahora }, { merge: true });
      await b.commit();
    },
    async revisarPriv(p, ok, motivo) {
      const b = F.writeBatch(db), ahora = Date.now();
      const fs = (await F.getDocs(F.collection(db, 'privilegios', p.uid, 'fotos'))).docs; fs.forEach((x) => b.delete(x.ref));
      const hs = fs.map((x) => x.data().huella).filter(Boolean); // se guarda solo la huella (16 letras) para detectar fotos repetidas después
      const hasta = Math.max(ahora, p.hasta || 0) + 15 * 864e5;
      b.update(F.doc(db, 'privilegios', p.uid), { ...(ok ? { estado: 'activo', hasta, motivo: '' } : { estado: 'no', motivo: motivo || '' }), revisado: ahora, ...(hs.length ? { huellas: F.arrayUnion(...hs) } : {}) });
      if (ok) b.update(F.doc(db, 'miembros', p.uid), { privilegio: p.ministerio || '', privilegioHasta: hasta }); // insignia del perfil
      await b.commit();
    },
    async quitarPriv(p) { const b = F.writeBatch(db); b.update(F.doc(db, 'privilegios', p.uid), { estado: 'no', hasta: 0, motivo: 'Un administrador quitó el privilegio' }); b.update(F.doc(db, 'miembros', p.uid), { privilegio: '', privilegioHasta: 0 }); await b.commit(); },
    // Eventos especiales: el líder ve todos; un miembro ve los activos y los que él propuso
    onEspeciales(cb) {
      const col = F.collection(db, 'especiales'), uid = auth.currentUser.uid, lista = (q) => q.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (lider) return F.onSnapshot(F.query(col, F.orderBy('creado', 'desc'), F.limit(60)), (q) => cb(lista(q)), () => cb([]));
      let a = [], b = []; const out = () => cb([...a, ...b.filter((x) => !a.some((y) => y.id === x.id))]);
      const x = F.onSnapshot(F.query(col, F.where('estado', '==', 'activo')), (q) => { a = lista(q); out(); }, () => out());
      const y = F.onSnapshot(F.query(col, F.where('creador', '==', uid)), (q) => { b = lista(q); out(); }, () => out());
      return () => { x(); y(); };
    },
    // Cultos y salidas que no se hicieron: '2026-12-27-dom-am', '2026-12-26-sab'. No cortan las misiones seguidas (app/logros.js)
    onCancelados(cb) { return F.onSnapshot(F.collection(db, 'cancelados'), (q) => cb(q.docs.map((x) => x.id)), () => cb([])); },
    async cancelarCulto(clave, si) { const r = F.doc(db, 'cancelados', clave); if (si) await F.setDoc(r, { por: auth.currentUser.uid, fecha: Date.now() }); else await F.deleteDoc(r); },
    async crearEspecial(d) {
      const uid = auth.currentUser.uid, s = await F.getDoc(F.doc(db, 'miembros', uid));
      await F.addDoc(F.collection(db, 'especiales'), { ...d, estado: admin ? 'activo' : 'pendiente', porLider: admin, creador: uid, creadorNombre: s.data()?.nombre || '', creado: Date.now() });
    },
    async revisarEspecial(e, ok, motivo) { await F.updateDoc(F.doc(db, 'especiales', e.id), { ...(ok ? { estado: 'activo', motivo: '' } : { estado: 'no', motivo: motivo || '' }), revisado: Date.now() }); },
    // Publicaciones y estados: la foto va aparte ({id}/foto/f) y se descarga una sola vez por celular
    onPubs(cb, n) { return F.onSnapshot(F.query(F.collection(db, 'publicaciones'), F.where('pub', '>', 0), F.orderBy('pub', 'desc'), F.limit(n)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() }))), (x) => { console.error(x); cb([]); }); },
    // Todas las aprobadas de una persona, para su perfil (dos igualdades: no necesita índice en Firebase)
    async pubsDeUid(uid) { const q = await F.getDocs(F.query(F.collection(db, 'publicaciones'), F.where('uid', '==', uid), F.where('estado', '==', 'activo'), F.limit(60))); return q.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.pub - a.pub); },
    onMisPubs(cb) { return F.onSnapshot(F.query(F.collection(db, 'publicaciones'), F.where('uid', '==', auth.currentUser.uid)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() }))), () => cb([])); },
    onEstados(cb) {
      const col = F.collection(db, 'estados'), me = auth.currentUser.uid; let a = [], b = [];
      const lista = (q) => q.docs.map((d) => ({ id: d.id, ...d.data() })).filter((e) => { if (e.hasta > 0 && e.hasta < Date.now() - 6e4) { this.borrarPub('estados', e.id).catch(() => {}); return false; } return true; });
      const x = F.onSnapshot(F.query(col, F.where('ver', 'array-contains', me)), (q) => { a = lista(q); cb([...a, ...b]); }, () => cb(b));
      const y = F.onSnapshot(F.query(col, F.where('uid', '==', me)), (q) => { b = lista(q); cb([...a, ...b]); }, () => cb(a));
      return () => { x(); y(); };
    },
    onPubRev(cb) {
      if (!lider) { cb([]); return null; }
      const r = {}, offs = ['publicaciones', 'estados'].map((k) => F.onSnapshot(F.query(F.collection(db, k), F.where('estado', '==', 'revision'), F.limit(30)), (q) => { r[k] = q.docs.map((d) => ({ id: d.id, k, ...d.data() })); cb(Object.values(r).flat().sort((a, b) => a.fecha - b.fecha)); }, () => {}));
      return () => offs.forEach((f) => f());
    },
    async fotoPub(k, id) {
      const url = `https://fotos.ibf/${k}/${id}`; let c = null;
      try { c = await caches.open('ibf-fotos'); const g = await c.match(url); if (g) return await g.text(); } catch { /* sin caché */ }
      const s = await F.getDoc(F.doc(db, k, id, 'foto', 'f')), f = s.exists() ? s.data().foto : '';
      if (f && c) c.put(url, new Response(f)).catch(() => {});
      return f;
    },
    async publicar({ k, texto, fondo, esc, fondoLiga, fondoCofre, foto, amigos }) {
      const uid = auth.currentUser.uid, ahora = Date.now(), ok = !foto || admin, r = F.doc(F.collection(db, k)), b = F.writeBatch(db);
      b.set(r, { uid, texto, foto: !!foto, fecha: ahora, pub: ok ? ahora : 0, estado: ok ? 'activo' : 'revision', reac: {}, ...(k === 'estados' ? { fondo, amigos, ver: ok ? amigos : [], hasta: ok ? ahora + 864e5 : 0 } : { esc: !!esc, ...(Number.isInteger(fondoLiga) ? { fondoLiga } : {}), ...(fondoCofre ? { fondoCofre: { id: fondoCofre.id, c: fondoCofre.c } } : {}) }) });
      if (foto) b.set(F.doc(db, k, r.id, 'foto', 'f'), { uid, foto });
      await b.commit();
    },
    async borrarPub(k, id) { const b = F.writeBatch(db); b.delete(F.doc(db, k, id, 'foto', 'f')); b.delete(F.doc(db, k, id)); await b.commit(); try { (await caches.open('ibf-fotos')).delete(`https://fotos.ibf/${k}/${id}`); } catch { /* sin caché */ } },
    async reacPub(k, id, r) { await F.updateDoc(F.doc(db, k, id), { [`reac.${auth.currentUser.uid}`]: r === null ? F.deleteField() : r }); },
    async revisarPub(p, ok, motivo, faltas) {
      if (ok && p.mision) return this.aprobarMision(p);
      const b = F.writeBatch(db), ahora = Date.now();
      (p.ks || [p.k]).forEach((k) => b.update(F.doc(db, k, p.id), ok ? { estado: 'activo', pub: ahora, ...(k === 'estados' ? { ver: p.amigos || [], hasta: ahora + 864e5 } : {}) } : { estado: 'no', motivo }));
      if (!ok && faltas !== null) b.update(F.doc(db, 'miembros', p.uid), { faltas: faltas + 1, ...((faltas + 1) % 3 === 0 ? { bloqueoFoto: ahora + 3 * 864e5 } : {}) });
      await b.commit();
    },
    // Foto de una misión: al aprobarla gana +1, uno solo aunque vaya en publicación y estado (movimiento pub_{id}). En transacción, para que dos líderes a la vez no lo den doble
    async aprobarMision(p) {
      const ahora = Date.now(), mia = p.uid === auth.currentUser.uid, u = S.users.find((x) => x.uid === p.uid), rs = (p.ks || [p.k]).map((k) => [k, F.doc(db, k, p.id)]), mov = F.doc(db, 'movimientos', `pub_${p.id}`);
      await F.runTransaction(db, async (t) => {
        const ss = await Promise.all(rs.map(([, r]) => t.get(r))), ya = (await t.get(mov)).exists(), van = rs.filter((_, i) => ss[i].data()?.estado === 'revision'); if (!van.length) return;
        rs.forEach(([k, r], i) => { if (ss[i].data()?.estado === 'revision') t.update(r, { estado: 'activo', pub: ahora, ...(k === 'estados' ? { ver: ss[i].data().amigos || [], hasta: ahora + 864e5 } : {}) }); });
        if (ya) return;
        t.set(mov, { uid: p.uid, nombre: u?.nombre || '', tarea: PUB_MISION, puntos: 1, fecha: ahora, por: auth.currentUser.uid, ...(mia ? { pub: p.id } : {}) });
        t.update(F.doc(db, 'miembros', p.uid), { ...(mia ? { ultimoPub: p.id } : {}), puntos: F.increment(1), [`meses.${claveMes()}`]: F.increment(1) });
      });
    },
    onFotos(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'fotos'), F.orderBy('fecha', 'desc'), F.limit(50)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async miFoto() { const s = await F.getDoc(F.doc(db, 'fotos', auth.currentUser.uid)); return s.exists() ? s.data().foto : null; },
    async subirFoto(foto) {
      const uid = auth.currentUser.uid, ahora = Date.now(), b = F.writeBatch(db);
      b.set(F.doc(db, 'fotos', uid), { uid, nombre: (await F.getDoc(F.doc(db, 'miembros', uid))).data()?.nombre || '', foto, fecha: ahora });
      b.update(F.doc(db, 'miembros', uid), { fotoPend: true, fotoFecha: ahora }); await b.commit();
    },
    async revisarFoto(f, ok, motivo, faltas) {
      const b = F.writeBatch(db); b.delete(F.doc(db, 'fotos', f.uid));
      b.update(F.doc(db, 'miembros', f.uid), ok ? { foto: f.foto, fotoPend: false, fotoMotivo: '' }
        : { fotoPend: false, fotoMotivo: motivo, faltas: faltas + 1, ...((faltas + 1) % 3 === 0 ? { bloqueoFoto: Date.now() + 3 * 864e5 } : {}) });
      await b.commit();
    },
    async quitarFoto(uid) { await F.updateDoc(F.doc(db, 'miembros', uid), { foto: '' }); },
    onNombres(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'nombres'), F.orderBy('fecha', 'desc'), F.limit(50)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
    async revisarNombre(n, ok) {
      const b = F.writeBatch(db); b.delete(F.doc(db, 'nombres', n.id));
      if (!ok) { b.update(F.doc(db, 'miembros', n.uid), { nombre: 'Miembro', usuario: '', nombreQuitado: true }); if (n.usuario) b.delete(F.doc(db, 'usuarios', n.usuario)); }
      await b.commit();
    },
    // Términos aceptados: aceptaciones/{uid}, solo los ven la persona y el líder
    async leerAceptacion() { const s = await F.getDoc(F.doc(db, 'aceptaciones', auth.currentUser.uid)); return s.exists() ? s.data() : null; },
    async aceptar(a) { const uid = auth.currentUser.uid; await F.setDoc(F.doc(db, 'aceptaciones', uid), { uid, ...a, fecha: Date.now() }); },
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
    // Temporadas: descuenta las semanas sin misiones y el reinicio de Leyenda. Lo hace el celular de cada quien al abrir; las reglas revisan la cuenta exacta
    async ponerAlDia(uid = auth.currentUser.uid) {
      const mio = uid === auth.currentUser.uid; if (mio && admin) return null;
      const a = await F.runTransaction(db, async (t) => {
        const r = F.doc(db, 'miembros', uid), d = (await t.get(r)).data(), x = d && ajuste(d); if (!x?.cambia) return null;
        t.update(r, { puntos: x.puntos, semMis: x.semMis, mesLey: x.mesLey });
        [[T_SEM, x.perdio], [T_LEY, x.ley]].forEach(([tarea, n]) => { if (n) t.set(F.doc(F.collection(db, 'movimientos')), { uid, nombre: d.nombre || '', tarea, puntos: -n, fecha: Date.now(), por: auth.currentUser.uid }); });
        return { ...x, uid, antes: d.puntos || 0 };
      });
      if (a && mio && (a.perdio || a.ley)) this.avisoTemp = a;
      return a;
    },
    // Perdona lo que no se ha descontado y también esta semana
    async perdonar(u) { await F.updateDoc(F.doc(db, 'miembros', u.uid), { semMis: semanaMx(Date.now()) }); },
    async dar(uids, tarea, puntos, todos) {
      for (const uid of uids) if (todos.find((x) => x.uid === uid)?.deuda) await this.ponerAlDia(uid);
      const esMision = puntos > 0 && TAREAS.some((x) => x.n === tarea);
      const b = F.writeBatch(db), por = auth.currentUser.uid, log = puntos < 0 ? L.nota(b, 'puntos', txtPuntos(uids, puntos), tarea) : '';
      uids.forEach((uid) => {
        const u = todos.find((x) => x.uid === uid);
        b.set(F.doc(F.collection(db, 'movimientos')), { uid, nombre: u?.nombre || '', tarea, puntos, fecha: Date.now(), por, ...(log ? { log } : {}) });
        b.update(F.doc(db, 'miembros', uid), { puntos: F.increment(puntos), [`meses.${claveMes()}`]: F.increment(puntos), ...(esMision && Number.isInteger(u?.semMis) ? { semMis: Math.max(u.semMis, semanaMx(Date.now())) } : {}) });
      });
      await b.commit();
    },
    async deshacer(m) {
      const b = F.writeBatch(db); L.nota(b, 'puntos', `deshizo ${m.puntos > 0 ? '+' : ''}${m.puntos} puntos de ${m.nombre}`, m.tarea);
      b.delete(F.doc(db, 'movimientos', m.id));
      b.update(F.doc(db, 'miembros', m.uid), { puntos: F.increment(-m.puntos), ...([T_SEM, T_LEY].includes(m.tarea) ? {} : { [`meses.${claveMes(m.fecha)}`]: F.increment(-m.puntos) }) });
      await b.commit();
    },
    onMisEnvios(cb) { return F.onSnapshot(F.query(F.collection(db, 'envios'), F.where('uid', '==', auth.currentUser.uid)), (q) => cb(q.docs.map((d) => envioLimpio({ id: d.id, ...d.data() })).sort((a, b) => b.fecha - a.fecha))); },
    onPendientes(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'envios'), F.orderBy('fecha', 'desc'), F.limit(30)), (q) => cb(q.docs.map((d) => envioLimpio({ id: d.id, ...d.data() })))); },
    async enviar(d, sinBib) {
      await this.ponerAlDia();
      const me = auth.currentUser, T = TAREAS.find((x) => x.id === d.tarea), ahora = Date.now();
      const s = await F.getDoc(F.doc(db, 'miembros', me.uid)), nombre = s.data()?.nombre || '';
      const env = F.doc(F.collection(db, 'envios')), b = F.writeBatch(db);
      const P = (T.porTiempo ? d.base : T.p) + (d.bono || 0);
      b.set(env, { uid: me.uid, nombre, tarea: T.id, sem: semanaMx(ahora), puntos: P, ...(T.porTiempo ? { seg: d.seg || 0 } : {}), ...(d.bono ? { bono: d.bono } : {}), foto: d.foto || '', audio: '', partes: (d.audios || []).length, nota: d.nota, huella: d.huella || '', ...(d.repetida ? { repetida: true } : {}), ...(d.culto ? { culto: d.culto } : {}), ...(d.evento ? { evento: d.evento } : {}), ...(d.quiz ? { quiz: d.quiz } : {}), estado: 'aprobado', fecha: ahora });
      (d.audios || []).forEach((a, k) => b.set(F.doc(db, 'envios', env.id, 'audios', String(k + 1)), { uid: me.uid, n: k + 1, audio: a }));
      if (T.cofre) return b.commit(); // sin puntos: solo cuenta para el cofre del mes
      b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: T.n + (d.bono ? ' (+🎖️)' : ''), puntos: P, fecha: ahora, por: me.uid, envio: env.id });
      // Publicar la foto (opcional) en el perfil, en el estado o en los dos: llevan el mismo id del envío, así se revisan juntas y dan un solo punto
      if (d.pub) for (const k of d.pub.ks) {
        const { texto, foto, amigos } = d.pub;
        b.set(F.doc(db, k, env.id), { uid: me.uid, texto, foto: true, fecha: ahora, pub: 0, estado: 'revision', reac: {}, mision: T.id, ...(k === 'estados' ? { fondo: 1, amigos, ver: [], hasta: 0 } : { esc: true }) });
        b.set(F.doc(db, k, env.id, 'foto', 'f'), { uid: me.uid, foto });
      }
      b.update(F.doc(db, 'miembros', me.uid), { puntos: F.increment(P), [`meses.${claveMes(ahora)}`]: F.increment(P), semMis: Math.max(s.data()?.semMis || 0, semanaMx(ahora)), ultimoEnvio: env.id, ...(T.id === 'biblia' && !sinBib ? { bib: bibSuma(s.data()?.bib, diaMx(ahora)) } : {}) });
      try { await b.commit(); } catch (x) {
        // Teléfono con la fecha mal: las reglas no aceptan el día de la racha; la lectura se manda sin contarla
        if (T.id !== 'biblia' || sinBib || x.code !== 'permission-denied') throw x;
        await this.enviar(d, true);
      }
    },
    onMisJuegos(cb) {
      const d = hoy(), dias = Array.from({ length: 30 }, (_, i) => d - i);
      return F.onSnapshot(F.query(F.collection(db, 'juegos'), F.where('uid', '==', auth.currentUser.uid), F.where('dia', 'in', dias)), (q) => {
        const l = q.docs.map((x) => x.data()), de = l.filter((x) => x.dia === d), dias = new Set(l.map((x) => x.dia));
        // Con un Día extra se ve solo la vuelta de ahora; antes: puntos de las vueltas anteriores
        pintaJuegos = () => { const v = vueltaDe(d); cb(Object.fromEntries(de.filter((x) => (x.v || 1) === v).map((x) => [x.juego, x])), dias, de.filter((x) => (x.v || 1) < v).reduce((a, x) => a + (x.puntos || 0) + (x.extra || 0), 0)); };
        pintaJuegos();
      });
    },
    // Día extra (app/dia-extra.js)
    onExtras(cb) { return F.onSnapshot(F.doc(db, 'diaextra', auth.currentUser.uid), (q) => { ext = q.data() || null; cb(ext || { n: 0, dia: 0, v: 1 }); pintaJuegos(); }, (x) => { console.error(x); }); },
    // Si hoy le toca: sale de su cuenta y del día (1 de cada 100), y las reglas hacen la misma cuenta, así nadie puede inventarlo
    async tocaExtra(dia) { return (await huella(`extra_${auth.currentUser.uid}_${dia}`)) < '028f'; },
    async usarExtra() { const dia = hoy(); await F.updateDoc(F.doc(db, 'diaextra', auth.currentUser.uid), { n: ext.n - 1, dia, v: vueltaDe(dia) + 1 }); },
    // Cofres abiertos (app/cofre-mes.js): cofres/{uid}_{m202701 | l4} = { uid, mes (0 si es el de llegar a la liga), liga, cartas, dias, est, fecha }. Se crean una vez y no se cambian
    onCofres(cb) { return F.onSnapshot(F.query(F.collection(db, 'cofres'), F.where('uid', '==', auth.currentUser.uid)), (q) => cb(q.docs.map((x) => x.data())), (x) => { console.error(x); }); },
    async guardarCofre({ mes, liga, cartas, dias, est }) {
      const uid = auth.currentUser.uid, b = F.writeBatch(db); b.set(F.doc(db, 'cofres', `${uid}_${mes ? `m${mes}` : `l${liga}`}`), { uid, mes, liga, cartas, dias, est, fecha: Date.now() });
      if (dias) { const ref = F.doc(db, 'diaextra', uid), cof = mes ? `m${mes}` : `l${liga}`; if (ext) b.update(ref, { n: ext.n + dias, cof }); else b.set(ref, { uid, n: dias, dia: 0, v: 1, gan: 0, cof }); }
      await b.commit();
    },
    // Repeticiones con estrellas ya usadas: { s2969: 1, d202612: 3 } (semana normal y Días dobles)
    onRepes(cb) { return F.onSnapshot(F.query(F.collection(db, 'repeticiones'), F.where('uid', '==', auth.currentUser.uid)), (q) => cb(Object.fromEntries(q.docs.map((x) => [x.data().per, x.data().n])))); },
    // dia: el día en que empezó una partida extra (si pasó la medianoche, cuenta para ese día)
    async jugar(J, p0, resumen, dif, modo, dia = hoy(), ganaExtra = false) {
      const p = conDoble(p0, modo, dia);
      if (p > 0) await this.ponerAlDia();
      const me = auth.currentUser, v = vueltaDe(dia), id = `${me.uid}_${J.id}_${dia}${v > 1 ? `_${v}` : ''}`, ahora = Date.now();
      const nombre = S.yo?.nombre || '', b = F.writeBatch(db), prev = S.juegos[J.id];
      // Partidas extra por anuncio (Obed): repetir = cuenta el mejor resultado; otra vez y cofre doble = se suman
      const suma = modo === 'repetir' && prev ? Math.max(0, p - prev.puntos) : p;
      if (modo === 'repetir' && prev) b.update(F.doc(db, 'juegos', id), { puntos: Math.max(prev.puntos, p), rep: true });
      else if (modo === 'otra' && prev) b.update(F.doc(db, 'juegos', id), { extra: F.increment(p), otras: F.increment(1) });
      else if (modo === 'doble' && prev) b.update(F.doc(db, 'juegos', id), { extra: F.increment(p), doble: true });
      else if (modo === 'estrella' && prev) {
        const per = periodo(dia);
        b.update(F.doc(db, 'juegos', id), { extra: F.increment(p), est: F.increment(1) });
        b.set(F.doc(db, 'repeticiones', `${me.uid}_${per}`), { uid: me.uid, per, n: (S.repes?.[per] || 0) + 1, fecha: ahora });
      } else b.set(F.doc(db, 'juegos', id), { uid: me.uid, nombre, juego: J.id, dia, puntos: p, resumen, fecha: ahora, ...(dif ? { dif } : {}), ...(v > 1 ? { v } : {}) });
      if (ganaExtra) b.set(F.doc(db, 'diaextra', me.uid), { uid: me.uid, n: (ext?.n || 0) + 1, dia: ext?.dia || 0, v: ext?.v || 1, gan: dia });
      if (suma > 0) {
        b.set(F.doc(F.collection(db, 'movimientos')), { uid: me.uid, nombre, tarea: `Juego: ${J.n}${modo ? ` (${MODO_TXT[modo]})` : ''}`, puntos: suma, fecha: ahora, por: me.uid, juego: id });
        b.update(F.doc(db, 'miembros', me.uid), { puntos: F.increment(suma), [`meses.${claveMes(ahora)}`]: F.increment(suma), ultimoJuego: id });
      }
      await b.commit();
    },
    // Amistades: un documento por pareja (id = los dos uid ordenados). Pendiente hasta que el otro acepte.
    onAmistades(cb) { const me = auth.currentUser.uid; return F.onSnapshot(F.query(F.collection(db, 'amistades'), F.where('uids', 'array-contains', me)), (q) => cb(q.docs.map((d) => d.data()))); },
    async pedirAmistad(uid) { const me = auth.currentUser.uid, id = [me, uid].sort().join('_'); await F.setDoc(F.doc(db, 'amistades', id), { uids: [me, uid].sort(), de: me, para: uid, estado: 'pendiente', fecha: Date.now() }); },
    async responderAmistad(uid, ok) { const id = [auth.currentUser.uid, uid].sort().join('_'); ok ? await F.updateDoc(F.doc(db, 'amistades', id), { estado: 'aceptada' }) : await F.deleteDoc(F.doc(db, 'amistades', id)); },
    async quitarAmistad(uid) { await F.deleteDoc(F.doc(db, 'amistades', [auth.currentUser.uid, uid].sort().join('_'))); },
    // Arena y Con un amigo: cada quien escucha solo lo suyo (las medallas van en miembros.med y los récords en records)
    onRetos(cb) { return F.onSnapshot(F.query(F.collection(db, 'retos'), F.where('uids', 'array-contains', auth.currentUser.uid)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() }))), (x) => { console.error(x); cb([]); }); },
    onRecords(cb) { return F.onSnapshot(F.collection(db, 'records'), (q) => cb(Object.fromEntries(q.docs.map((d) => [d.id, d.data()]))), () => cb({})); },
    async ponerRecord(r) { await F.setDoc(F.doc(db, 'records', `${r.juego}_${r.dif}`), { uids: r.uids, r: r.final.r, ms: r.final.ms, id: r.id }); },
    async borrarReto(id) { await F.deleteDoc(F.doc(db, 'retos', id)); },
    async retoSet(id, patch) {
      // Chat del equipo: 'ult' dice cuál mensaje es el nuevo, para que las reglas lo puedan revisar
      const m = Object.keys(patch).find((k) => k.startsWith('chat.'));
      await F.updateDoc(F.doc(db, 'retos', id), m ? { ...patch, ult: m.slice(5) } : patch);
    },
    // El duelo descuenta la entrada en la misma escritura; el equipo no mueve puntos de aquí
    async crearReto(r) {
      const ref = F.doc(F.collection(db, 'retos')); if (r.tipo !== '1v1') { await F.setDoc(ref, r); return ref.id; }
      await this.moverReto(ref, (t) => { t.set(ref, r); return { n: -r.pts, q: 'e', tarea: 'Entrada a un reto' }; }, true); return ref.id;
    },
    // Pagar mi entrada junto con el cambio del reto (aceptar o proponer otro plazo)
    async ponerReto(id, n, patch) {
      const ref = F.doc(db, 'retos', id), me = auth.currentUser.uid;
      await this.moverReto(ref, (t, r) => { const pagado = !!r.puesto?.[me]; t.update(ref, { ...patch, ...(pagado ? {} : { [`puesto.${me}`]: n }) }); return pagado ? null : { n: -n, q: 'e', tarea: 'Entrada a un reto' }; });
    },
    // Cobrar el premio o la devolución, una sola vez. n = 0: perdió, solo se marca
    async cobrarReto(id, n, tarea, uid, que) {
      const ref = F.doc(db, 'retos', id), me = auth.currentUser.uid;
      await this.moverReto(ref, (t, r) => { if (!r || r.cobrado?.[me]) return null; t.update(ref, { [`cobrado.${me}`]: true }); return n ? { n, q: 'c', tarea, med: { gano: 3, empate: 1 }[que] || 0 } : null; });
    },
    async moverReto(ref, f, nuevo) { // nuevo: el reto todavía no existe, así que no se puede leer
      await this.ponerAlDia();
      const me = auth.currentUser.uid, yoRef = F.doc(db, 'miembros', me), mes = claveMes();
      await F.runTransaction(db, async (t) => {
        const r = nuevo ? null : (await t.get(ref)).data(), yo1 = (await t.get(yoRef)).data(), x = f(t, r); if (!x) return;
        if ((yo1.puntos || 0) + x.n < 0) throw Object.assign(new Error('sin puntos'), { code: 'sin-puntos' });
        t.update(yoRef, { puntos: F.increment(x.n), [`meses.${mes}`]: F.increment(x.n), ultimoReto: { id: ref.id, q: x.q }, ...(x.med ? { med: F.increment(x.med) } : {}) });
        t.set(F.doc(F.collection(db, 'movimientos')), { uid: me, nombre: yo1.nombre || '', tarea: x.tarea, puntos: x.n, fecha: Date.now(), por: me, reto: ref.id });
      });
    },
    async reportar(r) { const me = auth.currentUser; await F.addDoc(F.collection(db, 'reportes'), { uid: me.uid, nombre: S.yo?.nombre || '', ...r, fecha: Date.now() }); },
    onReportes(cb) { if (!lider) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'reportes'), F.orderBy('fecha', 'desc'), F.limit(50)), (q) => cb(q.docs.map((d) => ({ id: d.id, ...d.data() })))); },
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
      // Si era su única misión de la semana, esa semana queda sin misiones
      const sem = semanaMx(e.fecha), u = S.users.find((x) => x.uid === e.uid);
      const sola = u?.semMis === sem && e.sem === sem && (await F.getCountFromServer(F.query(F.collection(db, 'envios'), F.where('uid', '==', e.uid), F.where('sem', '==', sem), F.where('estado', '==', 'aprobado')))).data().count <= 1;
      const log = L.nota(b, 'puntos', ...txtQuitar(e));
      b.update(F.doc(db, 'envios', e.id), { estado: 'rechazado', revisado: ahora });
      if (T.cofre) return b.commit(); // no daba puntos
      b.set(F.doc(F.collection(db, 'movimientos')), { uid: e.uid, nombre: e.nombre, tarea: `Quitado: ${T.n}`, puntos: -e.puntos, fecha: ahora, por: auth.currentUser.uid, envio: e.id, log });
      b.update(F.doc(db, 'miembros', e.uid), { puntos: F.increment(-e.puntos), [`meses.${claveMes(e.fecha)}`]: F.increment(-e.puntos), ...(sola ? { semMis: sem - 1 } : {}), ...(e.tarea === 'biblia' && u?.bib ? { bib: bibQuita(u.bib, diaMx(e.fecha)) } : {}) });
      await b.commit();
    },
  };
}
