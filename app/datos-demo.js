import { hoy } from '../juegos.js';
import { COLORES, TAREAS } from './reglas.js';
import { MODO_TXT } from './anuncios.js';
import { limpiarUsuario } from '../filtro.js';
// ---------- Datos: modo vista previa (sin Firebase) ----------
export function crearDemo() {
  const nombres = [['Obed Ochoa', 2480, 'A darlo todo por Cristo'], ['Ana Ruiz', 3620, 'Fiel en lo poco'], ['Daniel Pérez', 1890, ''], ['Sofía Martínez', 1420, 'Josué 1:9', '☀️'], ['Jonatán Gómez', 960, ''], ['Valeria Torres', 760, 'Siempre gozosos'], ['Caleb Hernández', 540, '', '🦁'], ['Ruth López', 410, ''], ['Esteban Díaz', 285, ''], ['Abigail Castro', 190, ''], ['Isaac Morales', 120, ''], ['Noemí Vargas', 45, 'Nueva en la liga'], ['Samuel Reyes', 3920, 'Corre la carrera', '👑']];
  const users = nombres.map(([nombre, puntos, frase, emoji], k) => ({ uid: 'u' + k, nombre, usuario: limpiarUsuario(nombre), puntos, frase, emoji: emoji || '', color: COLORES[k % COLORES.length] }));
  const movs = [];
  let t = Date.now();
  users.forEach((u, k) => [0, 1, 2].forEach((j) => { const T = TAREAS[(k + j * 2) % TAREAS.length]; movs.push({ id: 'm' + k + j, por: 'ejemplo@correo.com', uid: u.uid, nombre: u.nombre, tarea: T.n, puntos: T.p, fecha: t - (k * 3 + j) * 36e5 * 9 }); }));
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
    async buscarCorreos() { await new Promise((r) => setTimeout(r, 700)); return movs.filter((m) => String(m.por || '').includes('@')).map((m) => m.id); },
    async borrarCorreos(ids) { await new Promise((r) => setTimeout(r, 700)); movs.forEach((m) => { if (ids.includes(m.id)) delete m.por; }); emit(); },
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
