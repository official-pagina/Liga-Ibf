// Duelo de luz (prueba). Cámara + códigos ArUco en el pecho + sala en Firestore (colección "disparo").
const $ = (i) => document.getElementById(i);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CODIGOS = 20, VIDA = 100, DANO = 20, BALAS = 8, ESCUDO_MS = 3000, ESCUDO_ESPERA = 12000, RECARGA_MS = 1800;

// ---------- Firebase (misma cuenta que la app) ----------
let F = null, db = null, yo = null, miNombre = 'Jugador';
(async () => {
  try {
    const { firebaseConfig } = await import('../config.js');
    if (!firebaseConfig) throw 0;
    const base = 'https://www.gstatic.com/firebasejs/13.5.0/';
    const [{ initializeApp }, A, FF] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
    const app = initializeApp(firebaseConfig);
    F = FF; db = F.getFirestore(app);
    A.onAuthStateChanged(A.getAuth(app), async (u) => {
      yo = u;
      if (!u) { $('cuenta').innerHTML = 'Para jugar con amigos, primero <a href="../">entra a Liga IBF</a> con tu cuenta en este teléfono.'; return; }
      try { miNombre = (await F.getDoc(F.doc(db, 'miembros', u.uid))).data()?.nombre || 'Jugador'; } catch (e) {}
      $('cuenta').innerHTML = 'Jugarás como <b>' + esc(miNombre) + '</b>';
    });
  } catch (e) {
    $('cuenta').innerHTML = 'Sin conexión a Liga IBF: solo está el modo práctica.';
  }
})();

// ---------- Inicio ----------
$('micod').innerHTML = Array.from({ length: CODIGOS }, (_, i) => `<option value="${i + 1}">Código ${i + 1}</option>`).join('');
try { $('micod').value = localStorage.getItem('disparo_cod') || '1'; } catch (e) {}
$('micod').onchange = () => { try { localStorage.setItem('disparo_cod', $('micod').value); } catch (e) {} };
const miCod = () => +$('micod').value;
const ver = (id) => document.querySelectorAll('.pant').forEach((p) => p.classList.toggle('ver', p.id === id));
const necesitaCuenta = () => { if (!yo || !db) { aviso('Primero entra a Liga IBF', 2500); alertaInicio('Primero entra a Liga IBF con tu cuenta.'); return true; } return false; };
function alertaInicio(t) { $('cuenta').innerHTML = esc(t) + ' <a href="../">Ir a Liga IBF</a>'; }

// ---------- Sala ----------
let sala = null, salaId = null, offSala = null, modo = 'practica';
const jugadorNuevo = () => ({ nombre: miNombre, cod: miCod(), vida: VIDA, escudo: false, aciertos: 0, fuera: 0 });

$('crear').onclick = async () => {
  if (necesitaCuenta()) return;
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  salaId = Array.from({ length: 4 }, () => letras[Math.floor(Math.random() * letras.length)]).join('');
  await F.setDoc(F.doc(db, 'disparo', salaId), { creador: yo.uid, estado: 'espera', creado: Date.now(), jugadores: { [yo.uid]: jugadorNuevo() }, ultimo: null });
  entrarSala();
};
$('unirme').onclick = async () => {
  if (necesitaCuenta()) return;
  const id = $('codSala').value.trim().toUpperCase();
  if (id.length !== 4) return alertaInicio('Escribe el código de 4 letras.');
  const ref = F.doc(db, 'disparo', id);
  try {
    await F.runTransaction(db, async (t) => {
      const s = await t.get(ref);
      if (!s.exists()) throw new Error('No existe esa sala.');
      const d = s.data();
      if (d.estado !== 'espera' && !d.jugadores[yo.uid]) throw new Error('Esa partida ya empezó.');
      const usado = Object.entries(d.jugadores).find(([u, j]) => u !== yo.uid && j.cod === miCod());
      if (usado) throw new Error(`El código ${miCod()} ya lo tiene ${usado[1].nombre}. Escoge otro.`);
      t.update(ref, { ['jugadores.' + yo.uid]: d.jugadores[yo.uid] || jugadorNuevo() });
    });
    salaId = id; entrarSala();
  } catch (e) { alertaInicio(e.message || 'No se pudo entrar.'); }
};

function entrarSala() {
  modo = 'sala';
  $('salaCod').textContent = salaId;
  ver('sala');
  offSala = F.onSnapshot(F.doc(db, 'disparo', salaId), (s) => {
    if (!s.exists()) { salir(); return; }
    const antes = sala; sala = s.data();
    pintarSala();
    if (sala.estado === 'juego' && (!antes || antes.estado !== 'juego')) empezarJuego();
    if (sala.estado === 'juego') revisarJuego(antes);
    if (sala.estado === 'fin') terminar();
  });
}
function pintarSala() {
  const js = Object.entries(sala.jugadores).sort((a, b) => a[1].cod - b[1].cod);
  $('lista').innerHTML = js.map(([u, j]) => `<li><span>${esc(j.nombre)}${u === sala.creador ? ' (creador)' : ''}</span><b>Código ${+j.cod}</b></li>`).join('');
  const soyCreador = yo && sala.creador === yo.uid;
  $('empezar').style.display = soyCreador ? '' : 'none';
  $('empezar').disabled = js.length < 2;
  $('esperaNota').textContent = soyCreador ? (js.length < 2 ? 'Se necesitan al menos 2 jugadores.' : '') : 'Esperando a que el creador empiece…';
}
$('empezar').onclick = () => F.updateDoc(F.doc(db, 'disparo', salaId), { estado: 'juego', inicio: Date.now() });
$('salir1').onclick = () => salir();
$('practica').onclick = () => { modo = 'practica'; sala = null; empezarJuego(); };
$('otra').onclick = () => salir();
$('bSalir').onclick = () => salir();

async function salir() {
  offSala && offSala(); offSala = null;
  if (modo === 'sala' && salaId && yo && sala && sala.estado === 'espera') {
    try { await F.updateDoc(F.doc(db, 'disparo', salaId), { ['jugadores.' + yo.uid]: F.deleteField() }); } catch (e) {}
  }
  pararCamara(); sala = null; salaId = null; modo = 'practica'; ver('inicio');
}

// ---------- Cámara y detección ----------
const video = $('cam'), lienzo = $('marcas'), ctx = lienzo.getContext('2d');
const mini = document.createElement('canvas'), mctx = mini.getContext('2d', { willReadFrequently: true });
const detector = new AR.Detector({ dictionaryName: 'IBF', maxHammingDistance: 1 });
let flujo = null, vivo = false, enMira = null, marcas = [];

async function prenderCamara() {
  flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
  video.srcObject = flujo; await video.play();
}
function pararCamara() { vivo = false; flujo && flujo.getTracks().forEach((t) => t.stop()); flujo = null; }

// Lo que se ve en pantalla (object-fit: cover) → coordenadas del video
function encuadre() {
  const W = innerWidth, H = innerHeight, vw = video.videoWidth, vh = video.videoHeight;
  const k = Math.max(W / vw, H / vh);
  return { W, H, k, ox: (W - vw * k) / 2, oy: (H - vh * k) / 2 };
}
function detectar() {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw) return [];
  const e = 640 / Math.max(vw, vh); // trabajar en chico = más rápido
  mini.width = Math.round(vw * e); mini.height = Math.round(vh * e);
  mctx.drawImage(video, 0, 0, mini.width, mini.height);
  const img = mctx.getImageData(0, 0, mini.width, mini.height);
  const f = encuadre();
  return detector.detect(img).filter((m) => m.id < CODIGOS).map((m) => {
    const p = m.corners.map((c) => ({ x: c.x / e * f.k + f.ox, y: c.y / e * f.k + f.oy }));
    const cx = p.reduce((s, c) => s + c.x, 0) / 4, cy = p.reduce((s, c) => s + c.y, 0) / 4;
    const lado = Math.max(Math.hypot(p[0].x - p[2].x, p[0].y - p[2].y), Math.hypot(p[1].x - p[3].x, p[1].y - p[3].y)) / Math.SQRT2;
    return { cod: m.id + 1, p, cx, cy, lado };
  });
}
// Le das si la mira cae sobre el código o muy cerca (el cuerpo alrededor del pecho)
function blanco(ms) {
  const W = innerWidth / 2, H = innerHeight / 2;
  let mejor = null;
  for (const m of ms) {
    const d = Math.hypot(m.cx - W, m.cy - H), alcance = Math.max(m.lado * 1.1, 30);
    if (d <= alcance && (!mejor || d < mejor.d)) mejor = { ...m, d };
  }
  return mejor;
}
function ciclo() {
  if (!vivo) return;
  try { marcas = detectar(); } catch (e) { marcas = []; }
  enMira = blanco(marcas);
  lienzo.width = innerWidth * devicePixelRatio; lienzo.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  for (const m of marcas) {
    const mio = m.cod === miCod() && modo === 'sala';
    ctx.strokeStyle = m === enMira || (enMira && m.cod === enMira.cod) ? '#ff3355' : mio ? '#ffc43d' : '#29f0ff';
    ctx.lineWidth = 3; ctx.beginPath(); m.p.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y))); ctx.closePath(); ctx.stroke();
  }
  $('mira').classList.toggle('fijo', !!enMira);
  $('objetivo').textContent = enMira ? nombreDe(enMira.cod) : '';
  setTimeout(() => requestAnimationFrame(ciclo), 60);
}
function nombreDe(cod) {
  if (!sala) return 'Código ' + cod;
  const j = Object.values(sala.jugadores).find((x) => x.cod === cod);
  return j ? j.nombre : 'Código ' + cod;
}

// ---------- Sonido ----------
let ac = null;
function sonido(tipo) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    const s = { disparo: [880, 160, 0.18, 'sawtooth'], acierto: [520, 1040, 0.15, 'square'], dano: [200, 60, 0.35, 'sawtooth'], escudo: [300, 900, 0.3, 'sine'], recarga: [200, 400, 0.25, 'triangle'], vacio: [120, 100, 0.08, 'square'] }[tipo];
    o.type = s[3]; o.frequency.setValueAtTime(s[0], t); o.frequency.exponentialRampToValueAtTime(s[1], t + s[2]);
    g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + s[2]);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + s[2]);
  } catch (e) {}
}
const vibrar = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
function flash(c) { const f = $('flash'); f.className = c; requestAnimationFrame(() => setTimeout(() => (f.className = escudoActivo ? 'escudo' : ''), 30)); }
let tAviso = 0;
function aviso(t, ms = 1600) { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), ms); }

// ---------- Juego ----------
let balas = BALAS, recargando = false, escudoActivo = false, escudoListo = 0, miVidaAntes = VIDA;
async function empezarJuego() {
  balas = BALAS; recargando = false; escudoActivo = false; escudoListo = 0; miVidaAntes = VIDA;
  $('hudCod').textContent = modo === 'sala' ? miCod() : '—';
  pintarHud(); ver('juego');
  try { await prenderCamara(); } catch (e) { aviso('No se pudo abrir la cámara. Revisa el permiso.', 5000); return; }
  vivo = true; ciclo();
  aviso(modo === 'sala' ? '¡A jugar!' : 'Práctica: apunta a un código', 2200);
}
function yoJugador() { return sala && yo ? sala.jugadores[yo.uid] : null; }
function pintarHud() {
  const v = modo === 'sala' ? yoJugador()?.vida ?? VIDA : VIDA;
  $('vidaI').style.width = v + '%'; $('barra').classList.toggle('baja', v <= 40);
  $('vidaT').innerHTML = `${v} de vida · Código <b>${modo === 'sala' ? miCod() : '—'}</b>`;
  $('balas').textContent = recargando ? '…' : balas;
  $('bRecarga').classList.toggle('gastado', recargando || balas === BALAS);
  $('bEscudo').classList.toggle('gastado', escudoActivo || Date.now() < escudoListo);
}
function revisarJuego(antes) {
  const mi = yoJugador(); if (!mi) return;
  if (mi.vida < miVidaAntes) {
    flash('dano'); sonido('dano'); vibrar([80, 40, 80]);
    const u = sala.ultimo; aviso(u && u.a === yo.uid ? `${u.deNombre} te dio` : '¡Te dieron!');
  }
  if (sala.ultimo && antes?.ultimo?.t !== sala.ultimo.t && sala.ultimo.tipo === 'bloqueo' && sala.ultimo.a === yo.uid) aviso('¡Tu escudo te salvó!');
  miVidaAntes = mi.vida;
  if (mi.vida <= 0) aviso('Quedaste fuera. Espera el final.', 4000);
  pintarHud();
}

$('bDisparo').onpointerdown = async (ev) => {
  ev.preventDefault();
  if (recargando) return;
  if (modo === 'sala' && (yoJugador()?.vida ?? 0) <= 0) return aviso('Estás fuera');
  if (balas <= 0) { sonido('vacio'); return aviso('Sin tiros: Recargar'); }
  balas--; pintarHud(); sonido('disparo'); flash('disp');
  $('arma').classList.add('patea'); setTimeout(() => $('arma').classList.remove('patea'), 90);
  let m = enMira;
  try { m = blanco(detectar()) || enMira; } catch (e) {} // revisar en el momento exacto del disparo
  if (!m) return;
  if (modo === 'practica') { sonido('acierto'); vibrar(40); return aviso(`¡Le diste al código ${m.cod}!`); }
  if (m.cod === miCod()) return;
  const ref = F.doc(db, 'disparo', salaId);
  try {
    const r = await F.runTransaction(db, async (t) => {
      const d = (await t.get(ref)).data();
      if (d.estado !== 'juego') return null;
      const ent = Object.entries(d.jugadores).find(([, j]) => j.cod === m.cod);
      if (!ent) return { nadie: true };
      const [uid, j] = ent;
      if (j.vida <= 0) return { fuera: j.nombre };
      if (j.escudo) { t.update(ref, { ultimo: { de: yo.uid, deNombre: miNombre, a: uid, tipo: 'bloqueo', t: Date.now() } }); return { bloqueo: j.nombre }; }
      const vida = Math.max(0, j.vida - DANO), cambios = { ['jugadores.' + uid + '.vida']: vida, ['jugadores.' + yo.uid + '.aciertos']: (d.jugadores[yo.uid].aciertos || 0) + 1, ultimo: { de: yo.uid, deNombre: miNombre, a: uid, tipo: 'tiro', t: Date.now() } };
      if (vida === 0) {
        cambios['jugadores.' + uid + '.fuera'] = Date.now();
        const vivos = Object.entries(d.jugadores).filter(([u, x]) => u !== uid && x.vida > 0);
        if (vivos.length <= 1) { cambios.estado = 'fin'; cambios.ganador = vivos[0]?.[0] || yo.uid; }
      }
      t.update(ref, cambios);
      return { dio: j.nombre, vida };
    });
    if (!r) return;
    if (r.dio) { sonido('acierto'); vibrar(40); aviso(r.vida === 0 ? `¡Eliminaste a ${r.dio}!` : `¡Le diste a ${r.dio}!`); }
    else if (r.bloqueo) aviso(`${r.bloqueo} tenía escudo`);
    else if (r.fuera) aviso(`${r.fuera} ya está fuera`);
    else if (r.nadie) aviso(`Nadie trae el código ${m.cod}`);
  } catch (e) { aviso('Sin conexión, el tiro no contó'); }
};
$('bRecarga').onclick = () => {
  if (recargando || balas === BALAS) return;
  recargando = true; pintarHud(); sonido('recarga');
  setTimeout(() => { balas = BALAS; recargando = false; pintarHud(); }, RECARGA_MS);
};
$('bEscudo').onclick = async () => {
  if (escudoActivo || Date.now() < escudoListo) return aviso('Escudo cargando');
  escudoActivo = true; escudoListo = Date.now() + ESCUDO_MS + ESCUDO_ESPERA; sonido('escudo'); $('flash').className = 'escudo'; pintarHud();
  const poner = (v) => modo === 'sala' && F.updateDoc(F.doc(db, 'disparo', salaId), { ['jugadores.' + yo.uid + '.escudo']: v }).catch(() => {});
  poner(true);
  setTimeout(() => { escudoActivo = false; $('flash').className = ''; poner(false); pintarHud(); }, ESCUDO_MS);
};
setInterval(() => vivo && pintarHud(), 1000);

function terminar() {
  pararCamara();
  const js = Object.entries(sala.jugadores).sort((a, b) => (b[1].vida > 0) - (a[1].vida > 0) || (b[1].fuera || 0) - (a[1].fuera || 0));
  const gan = sala.jugadores[sala.ganador];
  $('finT').textContent = sala.ganador === yo?.uid ? '¡Ganaste!' : `Ganó ${gan ? gan.nombre : '—'}`;
  $('lista2').innerHTML = js.map(([u, j], i) => `<li style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1d2c44"><span>${i + 1}. ${esc(j.nombre)}</span><span>${+j.aciertos || 0} aciertos</span></li>`).join('');
  ver('fin');
}
document.addEventListener('gesturestart', (e) => e.preventDefault());
