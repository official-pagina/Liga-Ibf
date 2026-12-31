import { hoy } from '../juegos.js';
import { conDoble, periodo } from './dias-dobles.js';
import { PUB_MISION, COLORES, TAREAS, bibSuma, bibQuita, diaMx, semanaMx, T_SEM, T_LEY, ajuste, mesMx, mesAntes, claveMes } from './reglas.js';
import { MODO_TXT } from './anuncios.js';
import { limpiarUsuario } from '../filtro.js';
import { pubsDemo } from './demo-publicaciones.js';
import { chatDemo } from './datos-chat.js';
import { liderDemo } from './datos-lider.js';
import { txtPuntos, txtQuitar } from './historial.js';
import { APROBAR_ON, ROLES_ON } from './acceso.js';
// ---------- Datos: modo vista previa (sin Firebase) ----------
// Vista previa: caritas dibujadas para ver cómo se ven las fotos (no son personas reales)
function fotoEjemplo(fondo, piel, ropa) {
  const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d');
  g.fillStyle = fondo; g.fillRect(0, 0, 192, 192);
  g.fillStyle = ropa; g.beginPath(); g.ellipse(96, 200, 70, 60, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = piel; g.beginPath(); g.arc(96, 82, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#222'; g.beginPath(); g.arc(82, 78, 4, 0, 7); g.arc(110, 78, 4, 0, 7); g.fill();
  g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.arc(96, 90, 14, 0.2, Math.PI - 0.2); g.stroke();
  return c.toDataURL('image/jpeg', 0.75);
}
export function crearDemo() {
  const nombres = [['Obed Ochoa', 4960, 'A darlo todo por Cristo'], ['Ana Ruiz', 7240, 'Fiel en lo poco'], ['Daniel Pérez', 3780, ''], ['Sofía Martínez', 2840, 'Josué 1:9', '☀️'], ['Jonatán Gómez', 2820, ''], ['Valeria Torres', 1520, 'Siempre gozosos'], ['Caleb Hernández', 2810, '', '🦁'], ['Ruth López', 820, ''], ['Esteban Díaz', 570, ''], ['Abigail Castro', 380, ''], ['Isaac Morales', 240, ''], ['Noemí Vargas', 90, 'Nueva en la liga'], ['Samuel Reyes', 7840, 'Corre la carrera', '👑'],
    // De ejemplo, para ver los fondos de las ligas más altas
    ['Marcos Rivera', 9600, ''], ['Débora Luna', 16400, 'Esfuérzate'], ['Josías Mora', 22800, 'Hasta la meta']];
  const users = nombres.map(([nombre, puntos, frase, emoji], k) => ({ uid: 'u' + k, nombre, usuario: limpiarUsuario(nombre), puntos, frase, emoji: emoji || '', color: COLORES[k % COLORES.length], creado: Date.now() - (60 + k * 9) * 864e5 }));
  // Todas las ligas abiertas para probarlas (Obed 2026-12-23): sus cuentas de ejemplo quedan en Leyenda; el botón de arriba las regresa a su liga
  const extra = {}; let ligas = true; try { ligas = localStorage.getItem('demoLigas') !== '0'; } catch { /* sin almacenamiento */ }
  const abrirLigas = (si) => ['u0', 'u12'].forEach((id) => { const u = users.find((x) => x.uid === id); if (si) { extra[id] = Math.max(0, 22200 - u.puntos); u.puntos += extra[id]; } else { u.puntos = Math.max(0, u.puntos - (extra[id] || 0)); extra[id] = 0; } });
  if (ligas) abrirLigas(true);
  ['u0', 'u12'].forEach((id) => { const u = users.find((x) => x.uid === id); if (u) u.bib = { dia: diaMx() - 1, n: 9, max: 9 }; }); // ejemplo: lleva 9 días seguidos leyendo
  // Salvos de ejemplo (Ganancia de almas): 5 en total esta semana
  { const f = new Date().toLocaleDateString('en-CA'), base = { dia: diaMx(), sem: semanaMx(), mes: f.slice(0, 7), anio: +f.slice(0, 4) };
    if (users[1]) users[1].salvos = { ...base, nt: 9, nd: 3, n: 3, nm: 6, na: 9 }; if (users[2]) users[2].salvos = { ...base, nt: 4, nd: 2, n: 2, nm: 3, na: 4 }; }
  users[1].lectura = { dia: Math.floor((Date.now() - 6 * 36e5) / 864e5), caps: ['Salmos 23', 'Juan 3'], verso: 'Juan 3:16', txt: 'Dios me amó tanto que dio a su Hijo por mí.', racha: 4 }; users[1].versoFav = { libro: 'Filipenses', cap: 4, v: 13, ref: 'Filipenses 4:13', txt: 'Todo lo puedo en Cristo que me fortalece.' }; // ejemplo de lectura compartida
  // Temporadas de ejemplo: puntos de este mes y del pasado; Ruth, Isaac y Noemí no llevan misiones esta semana
  const SEM = semanaMx(Date.now()), ESTE = [240, 300, 185, 265, 150, 420, 210, 95, 60, 130, 25, 10, 280, 175, 230, 205], ANTES = [310, 280, 190, 450, 160, 220, 390, 120, 85, 60, 40, 0, 340, 205, 260, 180];
  users.forEach((u, k) => Object.assign(u, { semMis: [7, 10, 11].includes(k) ? SEM - 1 : SEM, mesLey: mesMx(), meses: { [`m${mesMx()}`]: ESTE[k] } }));
  // Nueve meses atrás de ejemplo, para la premiación y la vitrina: Obed quedó varias veces entre los tres primeros
  [480, 520, 389, 440, 500, 60, 395, 470, 430].reduce((m, mio, b) => { users.forEach((u, k) => { u.meses[`m${m}`] = k ? ANTES[1 + ((k + b * 4 + 1) % 15)] : mio; }); return mesAntes(m); }, mesAntes());
  const mesMas = (u, n, ms) => { const k = claveMes(ms); u.meses = { ...u.meses, [k]: (u.meses?.[k] || 0) + n }; };
  const movs = [];
  let t = Date.now();
  users.forEach((u, k) => [0, 1, 2].forEach((j) => { const T = TAREAS[(k + j * 2) % TAREAS.length]; movs.push({ id: 'm' + k + j, por: 'ejemplo@correo.com', uid: u.uid, nombre: u.nombre, tarea: T.n, puntos: T.p, fecha: t - (k * 3 + j) * 36e5 * 9 }); }));
  movs.push({ id: 'mq', uid: 'u0', nombre: users[0].nombre, tarea: `Quitado: ${TAREAS.find((x) => x.id === 'amigo').n}`, puntos: -15, fecha: t - 3 * 864e5 }); // ejemplo para Notificaciones
  movs.push({ id: 'mt1', uid: 'u11', nombre: users[11].nombre, tarea: T_SEM, puntos: -100, fecha: t - 2 * 864e5 }); // ejemplo: perdió la semana pasada
  const envios = [
    { id: 'e1', uid: 'u3', nombre: 'Sofía Martínez', tarea: 'amigo', puntos: 15, foto: '', nota: 'Traje a mi prima Karla', estado: 'aprobado', fecha: t - 36e5 },
    { id: 'e2', uid: 'u4', nombre: 'Jonatán Gómez', tarea: 'alma', puntos: 20, foto: '', nota: 'Le testifiqué a un compañero', estado: 'aprobado', fecha: t - 72e5 },
    { id: 'e3', uid: 'u0', nombre: 'Obed Ochoa', tarea: 'iglesia', foto: '', nota: '', estado: 'aprobado', fecha: t - 864e5 },
  ];
  // Con ROLES_ON: el administrador es una cuenta aparte y oculta (adm); Samuel (u12) es líder y juega; Obed (u0) es miembro
  const dueno = ROLES_ON ? 'adm' : 'u0', cuenta = (k) => { rol = k; yo = !ROLES_ON ? 'u0' : { admin: 'adm', lider: 'u12', miembro: 'u0' }[k]; lider = k !== 'miembro'; modoT = 0; };
  if (ROLES_ON) users.push({ uid: 'adm', nombre: 'Administrador principal', usuario: 'admin.ibf', puntos: 0, frase: '', emoji: '🛡️', color: COLORES[0], creado: Date.now() - 9 * 864e5, oculta: true });
  let modoT = 0, modoG = false, yo = dueno, rol = 'admin', lider = true, subs = [], sinSesion = false;
  let cofres = []; // cofres ya abiertos (app/cofre-mes.js)
  let ext = { n: 0, dia: 0, v: 1 }, antesHoy = 0; // Día extra: guardados, vuelta de hoy y puntos de las vueltas anteriores
  const repes = {}, jugados = { [hoy() - 1]: { trivia: { puntos: 2 } }, [hoy() - 2]: { quien: { puntos: 3 } } }, preguntas = {}, trivia = [], reportes = [], nombresRev = [{ id: 'n1', uid: 'u8', nombre: 'Samuel Reyes', usuario: 'samuel.reyes', fecha: Date.now() - 36e5 }], bancos = { versos: [], personajes: [] }, fotosRev = [{ uid: 'u5', nombre: 'Valeria Torres', foto: fotoEjemplo('#7dd3fc', '#e0ac69', '#db2777'), fecha: Date.now() - 2e6 }];
  Object.assign(users[1], { foto: fotoEjemplo('#fde68a', '#c68642', '#2563eb') }); Object.assign(users[12], { foto: fotoEjemplo('#bbf7d0', '#f1c27d', '#16a34a') }); Object.assign(users[5], { fotoPend: true });
  // Amistades de ejemplo: Ana es tu amiga, Sofía te mandó solicitud y tú le mandaste a Valeria
  const amistades = [{ de: 'u1', para: 'u0', estado: 'aceptada' }, { de: 'u3', para: 'u0', estado: 'pendiente', fecha: Date.now() - 3e5 }, { de: 'u0', para: 'u5', estado: 'pendiente' }, { de: 'u1', para: 'u2', estado: 'aceptada' },
    { de: 'u0', para: 'u4', estado: 'aceptada' }, { de: 'u6', para: 'u0', estado: 'aceptada' }, { de: 'u0', para: 'u9', estado: 'aceptada' }, { de: 'u1', para: 'u7', estado: 'aceptada' }, { de: 'u1', para: 'u8', estado: 'aceptada' }];
  // Retos de ejemplo: Ana te retó, un duelo ganado, un 3 vs 3 en curso y otros entre ellos (para el ranking de medallas)
  const h = 36e5, res = (p, ms, hace = h) => ({ p, ms, fecha: t - hace });
  const retos = [
    { id: 'r1', tipo: '1v1', juego: 'trivia', dif: 'medio', semilla: 11, creador: 'u1', para: 'u0', equipos: { A: ['u1'], B: ['u0'] }, uids: ['u1', 'u0'], estado: 'pendiente', plazo: 1, propone: 'u1', pts: 10, puesto: { u1: 10 }, res: { u1: res(5, 52000) }, creado: t - 600000, vence: t + 24 * h - 600000 },
    { id: 'r2', tipo: '1v1', juego: 'libros', dif: 'dificil', semilla: 22, creador: 'u0', para: 'u4', equipos: { A: ['u0'], B: ['u4'] }, uids: ['u0', 'u4'], estado: 'jugando', pts: 15, puesto: { u0: 15, u4: 15 }, cobrado: { u0: true, u4: true }, res: { u0: res(7, 61000, 20 * h), u4: res(5, 70000, 19 * h) }, creado: t - 22 * h, vence: t + 2 * h },
    { id: 'r3', tipo: '3v3', juego: 'quien', dif: 'medio', semilla: 33, creador: 'u6', para: 'u1', equipos: { A: ['u6', 'u0', 'u9'], B: ['u1', 'u7', 'u8'] }, uids: ['u6', 'u0', 'u9', 'u1', 'u7', 'u8'], estado: 'juntando', plazo: 24, pts: 10, puesto: { u6: 10, u9: 10, u1: 10, u7: 10, u8: 10 }, res: {}, creado: t - 5 * h, vence: t + 19 * h },
    { id: 'r4', tipo: '1v1', juego: 'versiculo', dif: 'medio', semilla: 44, creador: 'u12', para: 'u1', equipos: { A: ['u12'], B: ['u1'] }, uids: ['u12', 'u1'], estado: 'jugando', res: { u12: res(6, 50000, 30 * h), u1: res(4, 60000, 30 * h) }, creado: t - 40 * h, vence: t - 16 * h },
    // Un duelo perdido (ya visto) y otro donde ya jugaste y falta Ana, para ver las tres partes de la lista de Retos
    { id: 'r6', tipo: '1v1', juego: 'quien', dif: 'medio', semilla: 66, creador: 'u6', para: 'u0', equipos: { A: ['u6'], B: ['u0'] }, uids: ['u6', 'u0'], estado: 'jugando', plazo: 24, pts: 10, puesto: { u0: 10, u6: 10 }, cobrado: { u0: true, u6: true }, visto: { u0: true }, res: { u6: res(6, 58000, 26 * h), u0: res(4, 61000, 25 * h) }, creado: t - 27 * h, vence: t - 3 * h },
    { id: 'r7', tipo: '1v1', juego: 'memorama', dif: 'medio', semilla: 67, creador: 'u0', para: 'u1', equipos: { A: ['u0'], B: ['u1'] }, uids: ['u0', 'u1'], estado: 'jugando', plazo: 1, pts: 10, puesto: { u0: 10, u1: 10 }, res: { u0: res(5, 63000, h / 3) }, creado: t - 26 * h, vence: t + 40 * 60000 },
    // Minijuegos en equipo: Ana te invitó, y partidas pasadas (racha con Ana y récords)
    { id: 'q1', tipo: 'equipo', juego: 'quien', dif: 'medio', semilla: 77, creador: 'u1', para: 'u0', uids: ['u1', 'u0'], listos: ['u1'], modo: { u1: '' }, fase: 'sala', creado: t - 300000 },
    // Una invitación por cada minijuego, para revisar cómo se ve cada uno en equipo (Obed)
    { id: 'q6', tipo: 'equipo', juego: 'trivia', dif: 'medio', semilla: 91, creador: 'u4', para: 'u0', uids: ['u4', 'u0'], listos: ['u4'], modo: { u4: '' }, fase: 'sala', creado: t - 240000 },
    { id: 'q7', tipo: 'equipo', juego: 'versiculo', dif: 'medio', semilla: 92, creador: 'u6', para: 'u0', uids: ['u6', 'u0'], listos: ['u6'], modo: { u6: '' }, fase: 'sala', creado: t - 180000 },
    { id: 'q8', tipo: 'equipo', juego: 'libros', dif: 'medio', semilla: 93, creador: 'u9', para: 'u0', uids: ['u9', 'u0'], listos: ['u9'], modo: { u9: '' }, fase: 'sala', creado: t - 120000 },
    { id: 'q9', tipo: 'equipo', juego: 'memorama', dif: 'medio', semilla: 94, creador: 'u1', para: 'u0', uids: ['u1', 'u0'], listos: ['u1'], modo: { u1: '' }, fase: 'sala', creado: t - 60000 },
    { id: 'q2', tipo: 'equipo', juego: 'trivia', dif: 'medio', semilla: 78, creador: 'u0', para: 'u1', uids: ['u0', 'u1'], listos: ['u0', 'u1'], fase: 'fin', final: { r: 0.9, ms: 95000, dia: hoy() - 1, salvo: { u0: 1, u1: 1 } }, creado: t - 26 * h },
    { id: 'q3', tipo: 'equipo', juego: 'libros', dif: 'medio', semilla: 79, creador: 'u1', para: 'u0', uids: ['u1', 'u0'], listos: ['u1', 'u0'], fase: 'fin', final: { r: 0.8, ms: 70000, dia: hoy() - 2, salvo: { u0: 0, u1: 2 } }, creado: t - 50 * h },
    { id: 'q4', tipo: 'equipo', juego: 'trivia', dif: 'facil', semilla: 80, creador: 'u4', para: 'u6', uids: ['u4', 'u6'], listos: ['u4', 'u6'], fase: 'fin', final: { r: 1, ms: 82000, dia: hoy() - 1, salvo: { u4: 0, u6: 0 }, todos: true }, creado: t - 30 * h },
    { id: 'q5', tipo: 'equipo', juego: 'quien', dif: 'facil', semilla: 81, creador: 'u2', para: 'u7', uids: ['u2', 'u7'], listos: ['u2', 'u7'], fase: 'fin', final: { r: 0.87, ms: 101000, dia: hoy() - 3, salvo: { u2: 1, u7: 0 } }, creado: t - 75 * h },
    { id: 'r5', tipo: '3v3', juego: 'trivia', dif: 'dificil', semilla: 55, creador: 'u12', para: 'u3', equipos: { A: ['u12', 'u5', 'u2'], B: ['u3', 'u10', 'u11'] }, uids: ['u12', 'u5', 'u2', 'u3', 'u10', 'u11'], estado: 'jugando', res: { u12: res(8, 1, 60 * h), u5: res(6, 1, 60 * h), u2: res(4, 1, 60 * h), u3: res(5, 1, 60 * h), u10: res(5, 1, 60 * h), u11: res(2, 1, 60 * h) }, creado: t - 70 * h, vence: t - 22 * h },
  ];
  const ponerRuta = (o, ruta, val) => { const k = ruta.split('.'); let x = o; k.slice(0, -1).forEach((c) => { x[c] = x[c] && typeof x[c] === 'object' ? x[c] : {}; x = x[c]; }); x[k.at(-1)] = val; };
  const conPunto = new Set(); // fotos de misión que ya dieron su +1
  const mover = (uid, n, tarea) => { const u = users.find((x) => x.uid === uid); if (!u) return; u.puntos = Math.max(0, u.puntos + n); mesMas(u, n); movs.push({ id: 'm' + Math.random(), uid, nombre: u.nombre, tarea, puntos: n, fecha: Date.now() }); };
  const emit = () => subs.forEach((f) => f());
  Object.assign(users[2], { privilegio: '🧒 Dar clases a niños', privilegioHasta: Date.now() + 9 * 864e5 });
  const privs = { u0: { uid: 'u0', nombre: users[0].nombre, ministerio: '🎸 Tocar un instrumento o alabanza', estado: 'juntando', fotos: [1, 4].map((k) => ({ dia: new Date(Date.now() - k * 864e5).toLocaleDateString('en-CA'), foto: fotoEjemplo('#fde68a', '#c68642', '#2563eb'), fecha: Date.now() - k * 864e5 })) }, u4: { uid: 'u4', nombre: users[4].nombre, ministerio: '🚐 Recoger la ruta', estado: 'pendiente', huellas: ['ffff0000ffff0000'], fotos: [1, 3, 5, 8, 10].map((k) => ({ dia: new Date(Date.now() - k * 864e5).toLocaleDateString('en-CA'), foto: fotoEjemplo(['#bbf7d0', '#7dd3fc', '#fde68a', '#fecaca', '#ddd6fe'][k % 5], '#e0ac69', '#16a34a'), huella: k === 5 ? 'ffff0000ffff0000' : '', fecha: Date.now() - k * 864e5 })) }, u2: { uid: 'u2', nombre: users[2].nombre, ministerio: '🧒 Dar clases a niños', estado: 'activo', hasta: Date.now() + 9 * 864e5, fotos: [] } };
  // Eventos especiales de ejemplo: un campamento activo (empezó ayer) y uno que propuso Daniel, por aprobar
  const dd = (k) => new Date(Date.now() + k * 864e5).toLocaleDateString('en-CA');
  let cancelados = []; // cultos que no se hicieron
  const especiales = [
    { id: 'ev1', nombre: 'Campamento de jóvenes', tipo: '⛺ Campamento', lugar: 'Rancho El Encino', dias: [dd(-1), dd(0), dd(1)], ini: 0, fin: 1440, estado: 'activo', porLider: true, creador: 'u0', creadorNombre: users[0].nombre, creado: Date.now() - 3 * 864e5 },
    { id: 'ev2', nombre: 'Conferencia "Firmes en la fe"', tipo: '🎤 Conferencia', lugar: 'Iglesia Bautista Monte Sion', dias: [dd(5), dd(6), dd(7), dd(8)], ini: 1080, fin: 1260, estado: 'pendiente', creador: 'u2', creadorNombre: users[2].nombre, prueba: { foto: fotoEjemplo('#e2e8f0', '#c68642', '#475569'), red: 'https://www.facebook.com/iglesia.monte.sion', post: 'https://www.facebook.com/iglesia.monte.sion/posts/123', captura: '' }, creado: Date.now() - 2 * 36e5 },
  ];
  especiales.push({ id: 'ev3', nombre: 'Noche de jóvenes', tipo: '🎉 Otro evento', lugar: 'En la iglesia', dias: [dd(6)], ini: 1140, fin: 1290, estado: 'activo', creador: 'u2', creadorNombre: users[2].nombre, creado: Date.now() - 2 * 36e5 });
  const { pubs, estados, fotosPub } = pubsDemo(), tabla = (k) => (k === 'estados' ? estados : pubs);
  const buscarAm = (a, b) => amistades.findIndex((x) => (x.de === a && x.para === b) || (x.de === b && x.para === a));
  if (APROBAR_ON) { // ejemplo: una persona esperando aprobación
    users.push({ uid: 'u90', nombre: 'Mateo Salas', usuario: 'mateo.salas', puntos: 25, frase: '', emoji: '', color: COLORES[2], creado: Date.now() - 26 * 36e5, espera: true, ciudad: { k: 'chis-tapachula', n: 'Tapachula', e: 'Chiapas' } });
  }
  const oir = (f) => { subs.push(f); return () => { subs = subs.filter((x) => x !== f); }; };
  const C = chatDemo({ yo: () => yo, users, emit, oir, anotar: (...a) => L.anotar(...a) });
  reportes.push({ id: 'rx', uid: 'u2', nombre: 'Daniel Pérez', chat: 'u1_u2', msj: 'c0', t: Date.now() - 864e5, de: 'u1', motivo: 'Me hace sentir incómodo', juego: 'mensaje privado', pregunta: '¿Dónde vives?', fecha: Date.now() - 864e5 });
  const L = liderDemo({ yo: () => yo, dueno, lider: () => lider, ponerModo: (x) => { modoT = x; lider = x > 0; }, users, emit, oir, alertasDe: C.alertasDe, reportesDe: (uid) => reportes.filter((r) => r.de === uid) });
  return {
    demo: true, ...C, ...L,
    get modo() { return { puede: ROLES_ON && yo === 'u0', hasta: modoT, congelado: false, google: modoG }; }, // la cuenta normal de Obed
    get candidato() { return lider; }, faltaLider: '', async esCorreoLider() { return true; }, async entrarGoogle() { await new Promise((r) => setTimeout(r, 600)); if (!sinSesion && yo === 'u0' && ROLES_ON) { modoG = true; return this.reconfirmar(); } this.faltaLider = ''; cuenta('admin'); sinSesion = false; emit(); },
    get admin() { return ROLES_ON && rol === 'admin'; }, get directo() { return ROLES_ON ? rol === 'admin' : lider; },
    get dentro() { return this.admin ? !this.faltaLider : !APROBAR_ON ? users.find((u) => u.uid === yo)?.acc !== 'sus' : ['ok', 'nueva'].includes(users.find((u) => u.uid === yo)?.acc); },
    get aprobado() { return this.admin || users.find((u) => u.uid === yo)?.acc === 'ok'; },
    onAmistades(cb) { const f = () => cb(amistades.map((x) => ({ ...x }))); subs.push(f); f(); },
    onRetos(cb) { const f = () => cb(retos.map((x) => structuredClone(x))); subs.push(f); f(); },
    onRecords(cb) { cb({}); },
    async crearReto(r) { const id = 'r' + Date.now(); retos.push({ id, ...structuredClone(r) }); if (r.puesto?.[yo]) mover(yo, -r.puesto[yo], 'Entrada a un reto'); emit(); return id; },
    // Puntos en juego: ponerReto los descuenta de la liga; cobrarReto los paga (ganador) o los regresa, una sola vez
    async ponerReto(id, n, patch, uid = yo) { const r = retos.find((x) => x.id === id); if (!r) return; if (!r.puesto?.[uid]) { mover(uid, -n, 'Entrada a un reto'); ponerRuta(r, `puesto.${uid}`, n); } Object.entries(patch || {}).forEach(([k, v]) => ponerRuta(r, k, structuredClone(v))); emit(); },
    async cobrarReto(id, n, txt, uid = yo) { const r = retos.find((x) => x.id === id); if (!r || r.cobrado?.[uid]) return; ponerRuta(r, `cobrado.${uid}`, true); if (n) mover(uid, n, txt); emit(); },
    async retoSet(id, patch) { const r = retos.find((x) => x.id === id); if (!r) return; Object.entries(patch).forEach(([k, v]) => ponerRuta(r, k, structuredClone(v))); emit(); },
    async pedirAmistad(uid) { if (buscarAm(yo, uid) < 0) amistades.push({ de: yo, para: uid, estado: 'pendiente', fecha: Date.now() }); emit(); },
    async responderAmistad(uid, ok) { const i = buscarAm(yo, uid); if (i < 0) return; if (ok) amistades[i].estado = 'aceptada'; else amistades.splice(i, 1); emit(); },
    async quitarAmistad(uid) { const i = buscarAm(yo, uid); if (i >= 0) amistades.splice(i, 1); emit(); },
    get lider() { return lider; },
    get todasLigas() { return ligas; },
    verLigas() { ligas = !ligas; try { localStorage.setItem('demoLigas', ligas ? '1' : '0'); } catch { /* sin almacenamiento */ } abrirLigas(ligas); emit(); },
    toggleLider() { cuenta(ROLES_ON ? { admin: 'lider', lider: 'miembro', miembro: 'admin' }[rol] : lider ? 'miembro' : 'admin'); emit(); },
    onUser(cb) { const f = () => cb(sinSesion ? null : users.find((u) => u.uid === yo)); subs.push(f); f(); },
    onUsers(cb) { subs.push(() => cb([...users])); cb([...users]); },
    onMovs(cb) { subs.push(() => cb([...movs].sort((a, b) => b.fecha - a.fecha))); cb([...movs].sort((a, b) => b.fecha - a.fecha)); },
    async login() { cuenta('admin'); sinSesion = false; emit(); },
    async registro() { const uid = 'u' + users.length; users.push({ uid, nombre: 'Miembro', usuario: '', puntos: 0, frase: '', emoji: '', color: COLORES[0], creado: Date.now(), ...(APROBAR_ON ? {} : { acc: 'ok' }) }); rol = 'miembro'; yo = uid; lider = false; sinSesion = false; emit(); },
    async leerAceptacion() { return null; }, async aceptar() {},
    async salir() { sinSesion = true; emit(); }, correo() { return 'tu-correo@ejemplo.com'; }, async recuperar() {},
    async perfil(uid, d) { Object.assign(users.find((u) => u.uid === uid), d); emit(); },
    async usuarioLibre(u) { return !users.some((x) => x.usuario === u && x.uid !== yo); },
    async nombreNuevo(d) { nombresRev.unshift({ id: 'n' + Math.random(), uid: yo, ...d, fecha: Date.now() }); emit(); },
    // Fotos de perfil: pendientes hasta que el líder las revisa
    async privDe(uid) { const p = privs[uid]; return p ? { ministerio: p.ministerio, estado: p.estado, hasta: p.hasta || 0 } : null; },
    onMiPriv(cb) { const f = () => cb(privs[yo] || { fotos: [] }); subs.push(f); f(); },
    onPrivilegios(cb) { const f = () => cb(lider ? Object.values(privs).filter((p) => p.uid !== yo || p.estado) : []); subs.push(f); f(); },
    async privFoto(d) { const u = users.find((x) => x.uid === yo), p = (privs[yo] ||= { uid: yo, fotos: [] }); p.fotos = p.fotos.filter((x) => x.dia !== d.dia).concat({ dia: d.dia, foto: d.foto, huella: d.huella, fecha: Date.now() }); Object.assign(p, { nombre: u.nombre, ministerio: d.ministerio, estado: d.completo ? 'pendiente' : 'juntando' }); emit(); },
    async revisarPriv(p, ok, motivo) { Object.assign(privs[p.uid], { huellas: [...(privs[p.uid].huellas || []), ...privs[p.uid].fotos.map((x) => x.huella).filter(Boolean)], fotos: [] }, ok ? { estado: 'activo', hasta: Math.max(Date.now(), p.hasta || 0) + 15 * 864e5, motivo: '' } : { estado: 'no', motivo: motivo || '' }); const u = users.find((x) => x.uid === p.uid); if (ok && u) Object.assign(u, { privilegio: p.ministerio, privilegioHasta: privs[p.uid].hasta }); emit(); },
    async quitarPriv(p) { Object.assign(privs[p.uid], { estado: 'no', hasta: 0, motivo: 'Un administrador quitó el privilegio' }); const u = users.find((x) => x.uid === p.uid); if (u) Object.assign(u, { privilegio: '', privilegioHasta: 0 }); emit(); },
    onEspeciales(cb) { const f = () => cb(especiales.filter((e) => lider || e.estado === 'activo' || e.creador === yo).map((e) => ({ ...e }))); subs.push(f); f(); },
    onCancelados(cb) { const f = () => cb([...cancelados]); subs.push(f); f(); },
    async cancelarCulto(clave, si) { cancelados = cancelados.filter((x) => x !== clave); if (si) cancelados.push(clave); emit(); },
    async crearEspecial(d) { const u = users.find((x) => x.uid === yo); especiales.push({ id: 'ev' + Date.now(), ...d, estado: this.directo ? 'activo' : 'pendiente', porLider: this.directo, creador: yo, creadorNombre: u.nombre, creado: Date.now() }); emit(); },
    async revisarEspecial(e, ok, motivo) { const x = especiales.find((y) => y.id === e.id); if (x) Object.assign(x, ok ? { estado: 'activo', motivo: '' } : { estado: 'no', motivo: motivo || '' }, { revisado: Date.now() }); emit(); },
    onPubs(cb, n) { const f = () => cb(pubs.filter((p) => p.pub > 0).sort((a, b) => b.pub - a.pub).slice(0, n).map((p) => structuredClone(p))); subs.push(f); f(); return () => { subs = subs.filter((x) => x !== f); }; },
    async pubsDeUid(uid) { return pubs.filter((p) => p.uid === uid && p.estado === 'activo').sort((a, b) => b.pub - a.pub).map((p) => structuredClone(p)); },
    onMisPubs(cb) { const f = () => cb(pubs.filter((p) => p.uid === yo).map((p) => structuredClone(p))); subs.push(f); f(); },
    onEstados(cb) { const f = () => cb(estados.filter((e) => e.uid === yo || (e.pub > 0 && buscarAm(yo, e.uid) >= 0 && amistades[buscarAm(yo, e.uid)].estado === 'aceptada')).map((e) => structuredClone(e))); subs.push(f); f(); },
    onPubRev(cb) { const f = () => cb(lider ? [...pubs.map((p) => ({ ...p, k: 'publicaciones' })), ...estados.map((p) => ({ ...p, k: 'estados' }))].filter((p) => p.estado === 'revision').sort((a, b) => a.fecha - b.fecha) : []); subs.push(f); f(); },
    async fotoPub(k, id) { return fotosPub[`${k}/${id}`] || ''; },
    async publicar({ k, texto, fondo, esc, fondoLiga, fondoCofre, foto }) { const ok = !foto || this.directo, id = 'x' + Date.now(), t = Date.now(); if (foto) fotosPub[`${k}/${id}`] = foto; tabla(k).push({ id, uid: yo, texto, fondo, esc, fondoLiga, fondoCofre, foto: !!foto, fecha: t, pub: ok ? t : 0, hasta: ok ? t + 864e5 : 0, estado: ok ? 'activo' : 'revision', reac: {} }); emit(); },
    async borrarPub(k, id) { const l = tabla(k), i = l.findIndex((x) => x.id === id); if (i >= 0) l.splice(i, 1); emit(); },
    async reacPub(k, id, r) { const p = tabla(k).find((x) => x.id === id); if (r === null) delete p.reac[yo]; else p.reac[yo] = r; emit(); },
    async revisarPub(p, ok, motivo, faltas) { const xs = (p.ks || [p.k]).map((k) => tabla(k).find((y) => y.id === p.id)).filter((y) => y?.estado === 'revision'), t = Date.now(); if (!xs.length) return; if (ok && xs[0].mision && !conPunto.has(p.id)) { conPunto.add(p.id); mover(p.uid, 1, PUB_MISION); } for (const x of xs) Object.assign(x, ok ? { estado: 'activo', pub: t, hasta: t + 864e5 } : { estado: 'no', motivo }); const u = users.find((y) => y.uid === p.uid); if (!ok && u && faltas !== null) Object.assign(u, { faltas: faltas + 1, ...((faltas + 1) % 3 === 0 ? { bloqueoFoto: t + 3 * 864e5 } : {}) }); emit(); },
    onFotos(cb) { const f = () => cb(lider ? [...fotosRev] : []); subs.push(f); f(); },
    async miFoto() { return fotosRev.find((x) => x.uid === yo)?.foto || null; },
    async subirFoto(foto) { const u = users.find((x) => x.uid === yo), i = fotosRev.findIndex((x) => x.uid === yo); if (i >= 0) fotosRev.splice(i, 1); fotosRev.unshift({ uid: yo, nombre: u.nombre, foto, fecha: Date.now() }); Object.assign(u, { fotoPend: true, fotoFecha: Date.now() }); emit(); },
    async revisarFoto(f, ok, motivo, faltas) { fotosRev.splice(fotosRev.findIndex((x) => x.uid === f.uid), 1); const u = users.find((x) => x.uid === f.uid); if (!u) return emit(); if (ok) Object.assign(u, { foto: f.foto, fotoPend: false, fotoMotivo: '' }); else Object.assign(u, { fotoPend: false, fotoMotivo: motivo, faltas: faltas + 1, ...((faltas + 1) % 3 === 0 ? { bloqueoFoto: Date.now() + 3 * 864e5 } : {}) }); emit(); },
    async quitarFoto(uid) { const u = users.find((x) => x.uid === uid); if (u) u.foto = ''; emit(); },
    onNombres(cb) { const f = () => cb(lider ? [...nombresRev] : []); subs.push(f); f(); },
    async revisarNombre(n, ok) { nombresRev.splice(nombresRev.findIndex((x) => x.id === n.id), 1); if (!ok) { const u = users.find((x) => x.uid === n.uid); if (u) Object.assign(u, { nombre: 'Miembro', usuario: '', nombreQuitado: true }); } emit(); },
    async ponerAlDia(uid = yo) {
      const u = users.find((x) => x.uid === uid), x = u && ajuste(u); if (!x?.cambia) return null; const antes = u.puntos;
      Object.assign(u, { puntos: x.puntos, semMis: x.semMis, mesLey: x.mesLey }); [[T_SEM, x.perdio], [T_LEY, x.ley]].forEach(([tarea, n]) => { if (n) movs.push({ id: 'm' + Math.random(), uid, nombre: u.nombre, tarea, puntos: -n, fecha: Date.now() }); });
      const a = { ...x, uid, antes }; if (uid === yo && (a.perdio || a.ley)) this.avisoTemp = a; emit(); return a;
    },
    async perdonar(u) { users.find((x) => x.uid === u.uid).semMis = semanaMx(Date.now()); emit(); },
    async dar(uids, tarea, puntos) { if (puntos < 0) L.anotar('puntos', txtPuntos(uids, puntos), tarea); uids.forEach((uid) => { const u = users.find((x) => x.uid === uid); u.puntos = Math.max(0, u.puntos + puntos); mesMas(u, puntos); if (puntos > 0 && TAREAS.some((x) => x.n === tarea)) u.semMis = Math.max(u.semMis || 0, semanaMx(Date.now())); movs.push({ id: 'm' + Math.random(), uid, nombre: u.nombre, tarea, puntos, fecha: Date.now() }); }); emit(); },
    async deshacer(m) { L.anotar('puntos', `deshizo ${m.puntos > 0 ? '+' : ''}${m.puntos} puntos de ${m.nombre}`, m.tarea); const u = users.find((x) => x.uid === m.uid); if (u) { u.puntos = Math.max(0, u.puntos - m.puntos); if (![T_SEM, T_LEY].includes(m.tarea)) mesMas(u, -m.puntos, m.fecha); } movs.splice(movs.findIndex((x) => x.id === m.id), 1); emit(); },
    onMisEnvios(cb) { const f = () => cb(envios.filter((e) => e.uid === yo).sort((a, b) => b.fecha - a.fecha)); subs.push(f); f(); },
    onPendientes(cb) { const f = () => cb(lider ? [...envios].sort((a, b) => b.fecha - a.fecha).slice(0, 30) : []); subs.push(f); f(); },
    async enviar({ pub, ...d }) {
      const id = 'x' + Date.now(); for (const k of pub?.ks || []) { fotosPub[`${k}/${id}`] = pub.foto; tabla(k).push({ id, uid: yo, texto: pub.texto, fondo: 1, esc: true, foto: true, fecha: Date.now(), pub: 0, hasta: 0, estado: 'revision', reac: {}, mision: d.tarea }); }
      const u = users.find((x) => x.uid === yo), T = TAREAS.find((x) => x.id === d.tarea);
      const P = (T.porTiempo ? d.base : T.p) + (d.bono || 0);
      envios.push({ id: 'e' + Math.random(), uid: yo, nombre: u.nombre, ...d, puntos: P, estado: 'aprobado', fecha: Date.now() });
      if (T.cofre) return emit();
      u.puntos += P; mesMas(u, P); u.semMis = Math.max(u.semMis || 0, semanaMx(Date.now())); if (T.id === 'biblia') u.bib = bibSuma(u.bib, diaMx()); movs.push({ id: 'm' + Math.random(), uid: yo, nombre: u.nombre, tarea: T.n + (d.bono ? ' (+🎖️)' : ''), puntos: P, fecha: Date.now() }); emit();
    },
    async audiosDe(e) { return e.audios || []; },
    onMisJuegos(cb) { const f = () => cb(jugados[hoy()] || {}, new Set(Object.keys(jugados).map(Number)), antesHoy); subs.push(f); f(); },
    onCofres(cb) { const f = () => cb([...cofres]); subs.push(f); f(); },
    async guardarCofre(c) { cofres = [...cofres.filter((x) => c.mes || x.mes || x.liga !== c.liga), { uid: yo, fecha: Date.now(), ...c }]; ext = { ...ext, n: ext.n + c.dias }; emit(); },
    onExtras(cb) { const f = () => cb({ ...ext }); subs.push(f); f(); },
    async tocaExtra() { return localStorage.getItem('dxProx') === 'dia' || Math.random() < 0.01; },
    async usarExtra() { antesHoy += Object.values(jugados[hoy()] || {}).reduce((a, x) => a + (x.puntos || 0) + (x.extra || 0), 0); jugados[hoy()] = {}; ext = { ...ext, n: ext.n - 1, dia: hoy(), v: (ext.dia === hoy() ? ext.v : 1) + 1 }; emit(); },
    onRepes(cb) { const f = () => cb({ ...repes }); subs.push(f); f(); },
    limpiarHoy() { delete jugados[hoy()]; antesHoy = 0; ext = { ...ext, v: 1 }; Object.keys(repes).forEach((k) => delete repes[k]); emit(); }, // solo vista previa
    async jugar(J, p0, resumen, dif, modo, _dia, ganaExtra) {
      if (ganaExtra) ext = { ...ext, n: ext.n + 1 };
      const p = conDoble(p0, modo);
      const u = users.find((x) => x.uid === yo), dia = (jugados[hoy()] ||= {}), prev = dia[J.id];
      const suma = modo === 'repetir' && prev ? Math.max(0, p - prev.puntos) : p;
      if (modo === 'repetir' && prev) Object.assign(prev, { puntos: Math.max(prev.puntos, p), rep: true });
      else if (modo === 'otra' && prev) Object.assign(prev, { extra: (prev.extra || 0) + p, otras: (prev.otras || 0) + 1 });
      else if (modo === 'doble' && prev) Object.assign(prev, { extra: (prev.extra || 0) + p, doble: true });
      else if (modo === 'estrella' && prev) { Object.assign(prev, { extra: (prev.extra || 0) + p, est: (prev.est || 0) + 1 }); repes[periodo()] = (repes[periodo()] || 0) + 1; }
      else dia[J.id] = { puntos: p, resumen, dif };
      if (suma > 0) { u.puntos += suma; mesMas(u, suma); movs.push({ id: 'm' + Math.random(), uid: yo, nombre: u.nombre, tarea: `Juego: ${J.n}${modo ? ` (${MODO_TXT[modo]})` : ''}`, puntos: suma, fecha: Date.now() }); }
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
      L.anotar('puntos', ...txtQuitar(e)); e.estado = 'rechazado'; if (e.tarea === 'biblia' && u.bib) u.bib = bibQuita(u.bib, diaMx(e.fecha)); u.puntos = Math.max(0, u.puntos - e.puntos); mesMas(u, -e.puntos, e.fecha); { const s = semanaMx(e.fecha); if (u.semMis === s && !envios.some((x) => x.uid === e.uid && x.estado === 'aprobado' && semanaMx(x.fecha) === s)) u.semMis = s - 1; } movs.push({ id: 'm' + Math.random(), uid: e.uid, nombre: e.nombre, tarea: `Quitado: ${T.n}`, puntos: -e.puntos, fecha: Date.now() }); emit();
    },
  };
}
