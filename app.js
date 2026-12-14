import { firebaseConfig, LIDERES } from './config.js';

// ---------- Reglas del juego ----------
const LIGAS = [
  { n: 'Bronce', min: 0, img: 'bronce', c: '#e08a4a' },
  { n: 'Plata', min: 100, img: 'plata', c: '#c9ccdb' },
  { n: 'Oro', min: 300, img: 'oro', c: '#ffc83d' },
  { n: 'Cristal', min: 700, img: 'cristal', c: '#a77bff' },
  { n: 'Maestro', min: 1300, img: 'maestro', c: '#b6b9cc' },
  { n: 'Campeón', min: 2200, img: 'campeon', c: '#ff5a3c' },
  { n: 'Titán', min: 3500, img: 'titan', c: '#ffcf33' },
  { n: 'Leyenda', min: 5500, img: 'leyenda', c: '#c04bff' },
];
const TAREAS = [
  { id: 'biblia', n: 'Leer la Biblia', p: 5 },
  { id: 'iglesia', n: 'Asistir a la iglesia', p: 10 },
  { id: 'servicio', n: 'Participar en el servicio', p: 10 },
  { id: 'amigo', n: 'Traer a un amigo', p: 15 },
  { id: 'evangelizar', n: 'Salir a ganar almas', p: 20 },
  { id: 'alma', n: 'Un alma ganada', p: 20 },
  { id: 'falta', n: 'Faltar sin avisar', p: -5 },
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
const img = (L, cls = '') => `<img class="${cls}" src="escudos/${L.img}.png" alt="${esc(L.n)}">`;
const signo = (p) => (p > 0 ? `+${p}` : `${p}`);
const fecha = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

// ---------- Datos: modo vista previa (sin Firebase) ----------
function crearDemo() {
  const nombres = [['Obed Ochoa', 2480, 'A darlo todo por Cristo'], ['Ana Ruiz', 3620, 'Fiel en lo poco'], ['Daniel Pérez', 1890, ''], ['Sofía Martínez', 1420, 'Josué 1:9', '☀️'], ['Jonatán Gómez', 960, ''], ['Valeria Torres', 760, 'Siempre gozosos'], ['Caleb Hernández', 540, '', '🦁'], ['Ruth López', 410, ''], ['Esteban Díaz', 285, ''], ['Abigail Castro', 190, ''], ['Isaac Morales', 120, ''], ['Noemí Vargas', 45, 'Nueva en la liga'], ['Samuel Reyes', 5720, 'Corre la carrera', '👑']];
  const users = nombres.map(([nombre, puntos, frase, emoji], k) => ({ uid: 'u' + k, nombre, puntos, frase, emoji: emoji || '', color: COLORES[k % COLORES.length] }));
  const movs = [];
  let t = Date.now();
  users.forEach((u, k) => [0, 1, 2].forEach((j) => { const T = TAREAS[(k + j * 2) % TAREAS.length]; movs.push({ id: 'm' + k + j, uid: u.uid, nombre: u.nombre, tarea: T.n, puntos: T.p, fecha: t - (k * 3 + j) * 36e5 * 9 }); }));
  let yo = 'u0', lider = true, subs = [];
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
  };
}

// ---------- Estado y vistas ----------
const S = { yo: null, users: [], movs: [], tab: 'liga', filtro: 'todos', sel: new Set(), tarea: null, extra: '' };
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
  const app = $('#app');
  if (!S.yo) { app.innerHTML = vLogin(); return bindLogin(); }
  const tabs = ['liga', 'ranking', 'miembros', 'perfil', ...(D.lider ? ['lider'] : [])];
  if (!tabs.includes(S.tab)) S.tab = 'liga';
  const demo = D.demo ? `<div class="demo">Vista previa con datos de ejemplo <button id="rol">${D.lider ? 'Ver como miembro' : 'Ver como líder'}</button></div>` : '';
  const V = { liga: vLiga, ranking: vRanking, miembros: vJovenes, perfil: vPerfil, lider: vLider }[S.tab];
  app.innerHTML = `${demo}<main>${V()}</main><nav>${tabs.map((t) => `<button data-tab="${t}" class="${t === S.tab ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICON[t]}</svg>${NOMBRES[t]}</button>`).join('')}</nav>`;
}

function vLiga() {
  const u = S.yo, L = liga(u.puntos), pos = puesto(u.uid);
  const mios = S.movs.filter((m) => m.uid === u.uid).slice(0, 10);
  return `
  <div class="top"><div><h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1><small>Liga IBF</small></div>${av(u)}</div>
  ${instalada() ? '' : '<button class="instalar-mini" id="instalar">Instalar la app en tu celular</button>'}
  <section class="hero"><div class="glow" style="background:${L.c}"></div>${img(L)}<h2 style="color:${L.c}">${esc(L.nombre)}</h2><div class="pts"><b>${u.puntos || 0}</b> puntos</div></section>
  <div class="card">${L.sig ? `<div class="bar"><i style="width:${L.pct}%;background:${L.c}"></i></div><div class="prog"><span>${esc(L.nombre)}</span><span>Faltan <b>${L.falta}</b> para ${esc(L.sig)}</span></div>` : '<b>¡Llegaste a la liga más alta!</b>'}</div>
  <div class="stats"><div><b>#${pos}</b><span>en el ranking</span></div><div><b>${L.i + 1}/8</b><span>liga</span></div><div><b>${S.movs.filter((m) => m.uid === u.uid && m.puntos > 0).length}</b><span>actividades</span></div></div>
  <h3 class="sec-t">Camino de ligas</h3>
  <div class="ladder" id="ladder">${[L.i - 1, L.i, L.i + 1].map((i) => { const x = LIGAS[i]; if (!x) return '<div></div>'; return i === L.i ? `<div class="on" style="--lc:${x.c}"><span class="tag">Estás aquí</span>${img(x)}<b>${esc(L.nombre)}</b>${x.min} pts</div>` : `<div><small>${i < L.i ? 'Anterior' : 'Siguiente'}</small>${img(x)}${esc(x.n)}<br>${x.min} pts</div>`; }).join('')}</div>
  <button class="btn sec" id="rangos" style="margin-top:10px">Ver todos los rangos</button>

  <h3 class="sec-t">Cómo ganar puntos</h3>
  <div class="tareas">${TAREAS.map((t) => `<div class="tarea"><span>${esc(t.n)}</span><span class="${t.p > 0 ? 'pos' : 'neg'}">${signo(t.p)}</span></div>`).join('')}</div>
  <h3 class="sec-t">Mis últimos puntos</h3>${hist(mios)}`;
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
  const pts = T === 'otro' ? parseInt(S.extra, 10) || 0 : T ? TAREAS.find((t) => t.id === T).p : 0;
  const n = S.sel.size;
  return `<div class="top"><h1>Dar puntos</h1><small>Solo líderes</small></div>
  <div class="card">
    <label>1. ¿A quién?</label>
    <div style="display:flex;gap:8px;margin:6px 0"><input id="buscar" placeholder="Buscar persona" style="margin:0" value="${esc(S.q || '')}"><button class="btn sec" id="todos" type="button" style="width:auto">${n === S.users.length ? 'Ninguno' : 'Todos'}</button></div>
    <div class="sel">${[...S.users].sort((a, b) => a.nombre.localeCompare(b.nombre)).filter((u) => !S.q || u.nombre.toLowerCase().includes(S.q.toLowerCase())).map((u) => `<label><input type="checkbox" data-sel="${esc(u.uid)}" ${S.sel.has(u.uid) ? 'checked' : ''}>${av(u)}<span style="flex:1">${esc(u.nombre)}</span><small style="color:var(--mute)">${u.puntos}</small></label>`).join('')}</div>
    <label>2. ¿Por qué?</label>
    <div class="tbtns">${TAREAS.map((t) => `<button type="button" data-t="${t.id}" class="${T === t.id ? 'on' : ''}"><span class="${t.p > 0 ? 'pos' : 'neg'}">${signo(t.p)}</span>${esc(t.n)}</button>`).join('')}<button type="button" data-t="otro" class="${T === 'otro' ? 'on' : ''}"><span>±</span>Otro</button></div>
    ${T === 'otro' ? `<input id="extra" type="number" inputmode="numeric" placeholder="Puntos (usa - para restar)" value="${esc(S.extra)}"><input id="motivo" placeholder="Motivo" value="${esc(S.motivo || '')}">` : ''}
    <button class="btn" id="dar" ${n && pts ? '' : 'disabled'}>${n && pts ? `Dar ${signo(pts)} a ${n} persona${n > 1 ? 's' : ''}` : 'Elige personas y actividad'}</button>
  </div>
  <h3 class="sec-t">Últimos movimientos</h3>${hist(S.movs.slice(0, 25), true)}`;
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

function verRangos() {
  const yo = liga(S.yo.puntos);
  const divs = (i) => { const L = LIGAS[i]; if (i === LIGAS.length - 1) return `Desde ${L.min} pts`; const span = (LIGAS[i + 1].min - L.min) / 3; return DIVS.map((d, k) => `${d} ${Math.round(L.min + span * k)}`).join(' · ') + ' pts'; };
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">Rangos</h2><p style="color:var(--mute);margin:6px 0 0">Sube desde Bronce hasta Leyenda.</p>
    <div class="escalera">${LIGAS.map((x, i) => i).reverse().map((i) => { const x = LIGAS[i], on = i === yo.i; return `<div class="esc${on ? ' on' : ''}${i % 2 ? ' der' : ''}" style="--lc:${x.c}">${img(x)}<span>${on ? '<i class="tag">Estás aquí</i>' : ''}<b>${esc(on ? yo.nombre : x.n)}</b><small>${divs(i)}</small></span></div>`; }).join('')}</div></div>`;
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.x')) s.remove(); });
  document.body.append(s);
  const on = s.querySelector('.esc.on'); if (on) on.scrollIntoView({ block: 'center' });
}

function verPerfil(uid) {
  const u = S.users.find((x) => x.uid === uid); if (!u) return;
  const L = liga(u.puntos);
  const s = document.createElement('div'); s.className = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button>
    <section class="hero"><div class="glow" style="background:${L.c}"></div>${img(L)}<div style="display:flex;justify-content:center;margin-top:-30px;position:relative">${av(u, true)}</div><h2 style="font-size:30px;margin-top:8px">${esc(u.nombre)}</h2><p style="color:${L.c};font-weight:800;margin:4px 0">${esc(L.nombre)} · #${puesto(uid)}</p><p style="color:var(--mute);margin:0">${esc(u.frase || '')}</p></section>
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
  else if (b.dataset.color && b.closest('#fperfil')) { S.color = b.dataset.color; document.querySelectorAll('#fperfil [data-color]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.dataset.emoji !== undefined && b.closest('#fperfil')) { S.emoji = b.dataset.emoji; document.querySelectorAll('#fperfil [data-emoji]').forEach((x) => x.classList.toggle('on', x === b)); }
  else if (b.id === 'salir') { await D.salir(); }
  else if (b.dataset.t) { S.tarea = b.dataset.t; render(); }
  else if (b.id === 'todos') { S.sel = S.sel.size === S.users.length ? new Set() : new Set(S.users.map((u) => u.uid)); render(); }
  else if (b.id === 'dar') {
    const T = TAREAS.find((t) => t.id === S.tarea);
    const pts = T ? T.p : parseInt(S.extra, 10) || 0, nom = T ? T.n : (S.motivo || 'Puntos extra');
    b.disabled = true;
    try { await D.dar([...S.sel], nom, pts, S.users); toast(`${signo(pts)} a ${S.sel.size} persona${S.sel.size > 1 ? 's' : ''}`); S.sel = new Set(); S.tarea = null; S.extra = ''; S.motivo = ''; render(); }
    catch (x) { toast('No se pudo guardar. Revisa tu conexión.'); b.disabled = false; }
  } else if (b.dataset.undo) {
    const m = S.movs.find((x) => x.id === b.dataset.undo);
    if (m) { try { await D.deshacer(m); toast('Movimiento deshecho'); } catch { toast('No se pudo deshacer'); } }
  }
});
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
  D.onUser((u) => {
    const antes = S.yo; S.yo = u || null;
    if (u && !antes) { unsub = [D.onUsers((l) => { S.users = l; render(); }), D.onMovs((l) => { S.movs = l; render(); })]; }
    if (!u && antes) { unsub.forEach((f) => typeof f === 'function' && f()); unsub = []; S.users = []; S.movs = []; }
    render();
  });
  if ('serviceWorker' in navigator && !D.demo) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
})();
