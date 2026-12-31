import { toast } from './utiles.js';
import { puntosLectura, mmss } from './reglas.js';
// ---------- Tiempo de lectura: pantalla oscura, grabación por partes y sonido de fondo relajante ----------
// Los sonidos (lluvia, agua, fuego) se generan con Web Audio: no hay archivos que descargar.
const AMB = [['lluvia', '⛈️', 'Lluvia'], ['agua', '🏞️', 'Río'], ['oceano', '🌊', 'Océano'], ['fuego', '🔥', 'Fogata'], ['nada', '🔇', 'Silencio']];
// Sonidos reales de Pixabay (licencia libre), recortados para repetirse sin corte; si no cargan, se usa el sonido generado
const ARCH = { lluvia: 'sonidos/lluvia.mp3', agua: 'sonidos/rio.mp3', oceano: 'sonidos/oceano.mp3', fuego: 'sonidos/fogata.mp3' };

function ruido(ctx, tipo) {
  const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  let ult = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (tipo === 'cafe') { ult = (ult + 0.02 * w) / 1.02; d[i] = ult * 3.5; } else d[i] = w; }
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s;
}

// Dibuja el sonido en un contexto "fuera de línea" (dur segundos) para luego tocarlo como audio normal en bucle.
// En iPhone el audio normal sí suena (aunque el switch esté en silencio) y no se corta al grabar.
function ambiente(ctx, cual, salida, dur, parte) {
  const filtro = (tipo, f, q) => { const x = ctx.createBiquadFilter(); x.type = tipo; x.frequency.value = f; if (q) x.Q.value = q; return x; };
  const ganancia = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  if (cual === 'lluvia') {
    // Intensidad: intro = empieza bajita con un trueno, sube a fuerte en 30 s y se queda 30 s; bucle = sube y baja al azar (empieza y termina fuerte)
    const pts = parte === 'intro' ? [[0, 0.12], [30, 1], [dur, 1]] : (() => { const l = [[0, 1]]; let t = 0; while ((t += 8 + Math.random() * 10) < dur - 12) l.push([t, 0.3 + Math.random() * 0.7]); l.push([dur - 6, 1], [dur, 1]); return l; })();
    const nivel = (t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return v0 + (v1 - v0) * (t - t0) / (t1 - t0 || 1); } return 1; };
    const s = ruido(ctx, 'blanco'), hp = filtro('highpass', 380), lp = filtro('lowpass', 5200), lp2 = filtro('lowpass', 9000), medio = filtro('peaking', 1400), g = ganancia(0);
    medio.gain.value = 5; medio.Q.value = 0.7; // lluvia sobre hojas y agua: más cuerpo en medios, menos siseo
    s.connect(hp).connect(lp).connect(lp2).connect(medio).connect(g).connect(salida); s.start(0);
    const s2 = ruido(ctx, 'blanco'), grave = filtro('bandpass', 650, 0.6), g2 = ganancia(0.9), s3 = ruido(ctx, 'blanco'), aire = filtro('highpass', 6500), g3 = ganancia(0.45);
    s2.connect(grave).connect(g2).connect(g); s3.connect(aire).connect(g3).connect(g); s2.start(0); s3.start(0); // cuerpo grave del aguacero y brillo de las gotas
    pts.forEach(([t, v], i) => (i ? g.gain.linearRampToValueAtTime(v * 0.28, t) : g.gain.setValueAtTime(v * 0.28, t)));
    for (let t = 0.05; t < dur - 0.1; t += (0.03 + Math.random() * 0.12) / Math.max(0.25, nivel(t))) { // gotitas: más seguidas cuando llueve fuerte
      const o = ctx.createOscillator(), gg = ganancia(0); o.frequency.value = 700 + Math.random() * 2000; o.connect(gg).connect(salida);
      gg.gain.setValueAtTime((0.02 + Math.random() * 0.04) * (0.4 + nivel(t)), t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.start(t); o.stop(t + 0.06);
    }
    // truenos lejanos, como desde dentro de la casa: graves pero con algo de medios para que se oigan en la bocina del celular
    const truenos = parte === 'intro' ? [1, 18 + Math.random() * 6, 36 + Math.random() * 6, 50 + Math.random() * 3] : (() => { const l = []; let t = 3 + Math.random() * 5; while (t < dur - 8) { l.push(t); t += 9 + Math.random() * 11; } return l; })();
    truenos.forEach((t) => {
      const largo = 5 + Math.random() * 3, fuerza = (0.9 + Math.random() * 0.5) * (0.6 + 0.4 * nivel(t));
      const r = ruido(ctx, 'cafe'), hp2 = filtro('highpass', 45), lp1 = filtro('lowpass', 380 + Math.random() * 150), cuerpo = filtro('peaking', 160), gg = ganancia(0);
      cuerpo.gain.value = 9; cuerpo.Q.value = 0.8;
      r.connect(hp2).connect(lp1).connect(cuerpo).connect(gg).connect(salida);
      gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(fuerza * 0.5, t + 0.5 + Math.random() * 0.5);
      let k = t + 1; while (k < t + largo * 0.6) { gg.gain.linearRampToValueAtTime(fuerza * (0.35 + Math.random() * 0.65), k); k += 0.25 + Math.random() * 0.5; } // retumbos
      gg.gain.exponentialRampToValueAtTime(0.0001, t + largo); r.start(t); r.stop(t + largo + 0.1);
    });
  } else if (cual === 'agua') {
    const s = ruido(ctx, 'cafe'), lp = filtro('lowpass', 900), g = ganancia(0.9), lfo = ctx.createOscillator(), lg = ganancia(350);
    lfo.frequency.value = 1 / dur * 2; lfo.connect(lg).connect(lp.frequency);
    const s2 = ruido(ctx, 'blanco'), bp = filtro('bandpass', 2500, 0.8), g2 = ganancia(0.05), lfo2 = ctx.createOscillator(), lg2 = ganancia(0.04);
    lfo2.frequency.value = 1 / dur * 5; lfo2.connect(lg2).connect(g2.gain);
    s.connect(lp).connect(g).connect(salida); s2.connect(bp).connect(g2).connect(salida);
    [s, s2, lfo, lfo2].forEach((x) => x.start(0));
  } else if (cual === 'fuego') {
    const s = ruido(ctx, 'cafe'), lp = filtro('lowpass', 500), g = ganancia(0.8);
    s.connect(lp).connect(g).connect(salida); s.start(0);
    for (let t = 0.1; t < dur - 0.2; t += Math.random() < 0.3 ? 0.03 + Math.random() * 0.08 : 0.2 + Math.random() * 0.9) { // chasquidos de la leña
      const c = ruido(ctx, 'blanco'), hp = filtro('highpass', 1500 + Math.random() * 3000), gg = ganancia(0); c.connect(hp).connect(gg).connect(salida);
      gg.gain.setValueAtTime(0.15 + Math.random() * 0.35, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.02 + Math.random() * 0.05); c.start(t); c.stop(t + 0.1);
    }
  }
}

// WAV mono 16 bits; el volumen va "horneado" porque iPhone no deja cambiar el volumen de un audio desde la página
function wav(buf, vol, unir = true) {
  const d = buf.getChannelData(0), sr = buf.sampleRate, n = d.length, fade = Math.min(Math.round(sr * 0.3), n >> 1), out = new DataView(new ArrayBuffer(44 + n * 2));
  const txt = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  txt(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); txt(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, sr, true); out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); txt(36, 'data'); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    let v = d[i]; if (unir && i > n - fade) v = v * ((n - i) / fade) + d[i - (n - fade)] * (1 - (n - i) / fade); // une el final con el principio (bucle sin salto)
    out.setInt16(44 + i * 2, Math.tanh(v * vol) * 0x7fff, true); // tanh: los truenos fuertes no truenan la bocina
  }
  return new Blob([out], { type: 'audio/wav' });
}
const cache = {};
export async function sonido(cual, parte = 'bucle') {
  const k = cual + parte; if (cache[k]) return cache[k];
  if (ARCH[cual]) {
    try { const ab = await (await fetch(ARCH[cual])).arrayBuffer(); return (cache[k] = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 32000).decodeAudioData(ab)); }
    catch (x) { console.error(x); if (cual === 'oceano') cual = 'agua'; }
  }
  const sr = 22050, dur = cual === 'lluvia' ? (parte === 'intro' ? 60 : 90) : 12, oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, sr * dur, sr), g = oc.createGain();
  g.connect(oc.destination); ambiente(oc, cual, g, dur, parte);
  return (cache[k] = await oc.startRendering());
}

// abre la pantalla; onParte(dataURL) recibe cada parte grabada (máx. 3 min cada una); quedan = partes que aún caben
export function abrirLectura({ quedan, onParte, leer, yaSeg = 0 }) {
  let pararAmb = null, amb = localStorage.getItem('lecturaAmb') || 'lluvia', vol = +(localStorage.getItem('lecturaVol') || 0.5);
  let st = null, rec = null, tic = null, seg = 0, total = Math.round(yaSeg), partes = 0, grabando = false, cerrando = false;
  const v = document.createElement('div'); v.className = 'lectura';
  v.innerHTML = `<button class="lt-x" aria-label="Cerrar">×</button>
    <div class="lt-centro"><small class="lt-tit">📖 Tiempo de lectura</small>
      <div class="lt-reloj" id="ltreloj">${mmss(total)}</div><div class="lt-pts" id="ltpts"></div><small id="ltestado">Pon tu Biblia RVR1960 enfrente. Di el libro y capítulo, y lee en voz alta.</small>
      <button class="lt-mic" id="ltmic" aria-label="Empezar a leer">●</button><small id="ltpartes"></small></div>
    <div class="lt-abajo"><div class="lt-amb">${AMB.map(([id, e, n]) => `<button data-amb="${id}"${id === amb ? ' class="on"' : ''}><span>${e}</span>${n}</button>`).join('')}</div>
      <label class="lt-vol">🔈<input type="range" id="ltvol" min="0" max="1" step="0.05" value="${vol}">🔊</label>
      <button class="lt-nm" id="ltnm">🔕 Activar No molestar</button><div class="lt-guia" id="ltguia" hidden></div>
      <small class="lt-nota">Con audífonos tu voz se escucha más clara.</small>
      <button class="btn lt-fin" id="ltfin" disabled>Terminar lectura</button></div>`;
  const $ = (q) => v.querySelector(q), mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const el = new Audio(); el.loop = true; el.setAttribute('playsinline', ''); let url = '', pedido = 0;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* Safari viejo */ }
  let listo = false;
  const sonar = async () => {
    if (!listo) { // iPhone: el primer play() tiene que ser en el mismo toque; se "desbloquea" con un audio mudo
      listo = true; const mudo = new OfflineAudioContext(1, 2205, 22050).createBuffer(1, 2205, 22050);
      el.src = URL.createObjectURL(wav(mudo, 0)); el.play().catch(() => {});
    }
    const yo = ++pedido;
    if (amb === 'nada' || vol === 0) { el.pause(); return; }
    try {
      const intro = false; // la lluvia empieza bajita la primera vez; después sigue con el bucle
      const buf = await sonido(amb, intro ? 'intro' : 'bucle'); if (yo !== pedido) return;
      const nuevo = URL.createObjectURL(wav(buf, vol * 1.6, !intro)); el.loop = !intro; el.src = nuevo; url && URL.revokeObjectURL(url); url = nuevo;
      if (intro) { el.dataset.ya = '1'; sonido('lluvia', 'bucle'); el.onended = () => { el.onended = null; if (amb === 'lluvia') sonar(); }; } else el.onended = null;
      await el.play();
    } catch (x) { console.error(x); }
  };
  pararAmb = () => { el.pause(); url && URL.revokeObjectURL(url); };
  const metas = () => { const b = puntosLectura(total); $('#ltpts').innerHTML = `${b ? `⭐ +${b} pts` : '⭐ 0 pts'}${total < 600 ? ` <small>· a los ${total < 180 ? '3:00 → +3' : total < 360 ? '6:00 → +6' : '10:00 → +12'}</small>` : ' 🏆'}`; };
  const pintar = () => {
    $('#ltmic').textContent = grabando ? '❚❚' : '●'; $('#ltmic').classList.toggle('on', grabando);
    $('#ltestado').textContent = grabando ? 'Leyendo… toca para pausar' : partes ? 'En pausa. Toca para seguir leyendo' : 'Pon tu Biblia RVR1960 enfrente. Di el libro y capítulo, y lee en voz alta.';
    $('#ltpartes').textContent = partes ? `${partes} ${partes === 1 ? 'parte guardada' : 'partes guardadas'}` : '';
    $('#ltfin').disabled = grabando || !partes;
  };
  const nuevaParte = () => {
    const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    rec = new MediaRecorder(st, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 16000 });
    const trozos = []; seg = 0;
    rec.ondataavailable = (e) => e.data.size && trozos.push(e.data);
    rec.onstop = async () => {
      const blob = new Blob(trozos, { type: rec.mimeType || 'audio/mp4' });
      if (blob.size > 730000) toast('Esa parte quedó muy pesada y no se guardó.');
      else if (blob.size) { onParte(await leer(blob), seg); partes++; }
      if (grabando && !cerrando && partes < quedan) return nuevaParte(); // a los 3 min sigue solo en otra parte
      if (partes >= quedan && grabando) toast('Llegaste al máximo de partes.');
      grabando = false; clearInterval(tic); pintar();
    };
    rec.start();
  };
  const empezar = async () => {
    try {
      st = st || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      grabando = true; nuevaParte(); pintar(); despierta(); if (amb !== 'nada' && el.paused) el.play().catch(() => {});
      clearInterval(tic); tic = setInterval(() => { seg++; total++; $('#ltreloj').textContent = mm(total); metas(); if (seg >= 180 && rec.state === 'recording') rec.stop(); }, 1000);
    } catch (x) { console.error(x); toast('No se pudo usar el micrófono. Revisa el permiso.'); }
  };
  let candado = null; // la pantalla no se apaga mientras lees
  const despierta = async () => { try { if (!candado && navigator.wakeLock) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } } catch { /* no soportado */ } };
  document.addEventListener('visibilitychange', () => { if (grabando && document.visibilityState === 'visible') despierta(); });
  const pausar = () => { grabando = false; clearInterval(tic); if (rec && rec.state === 'recording') rec.stop(); };
  const cerrar = () => {
    cerrando = true; pausar(); candado && candado.release().catch(() => {}); pararAmb && pararAmb(); setTimeout(() => { st && st.getTracks().forEach((t) => t.stop()); }, 400); v.remove();
  };
  v.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('lt-x') || b.id === 'ltfin') return cerrar();
    if (b.id === 'ltmic') { if (el.paused) sonar(); return grabando ? pausar() : partes >= quedan ? toast('Ya no caben más partes.') : empezar(); }
    if (b.id === 'ltnm') {
      const g = $('#ltguia'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      g.innerHTML = ios
        ? '<b>En iPhone (5 segundos):</b><ol><li>Desliza hacia abajo desde la <b>esquina de arriba a la derecha</b>.</li><li>Toca <b>Enfoque</b> (el botón con la luna 🌙).</li><li>Toca <b>No molestar</b>. Listo.</li></ol><small>Las llamadas de tus favoritos y las que insisten sí entran.</small>'
        : '<b>En Android (5 segundos):</b><ol><li>Desliza <b>dos veces</b> hacia abajo desde arriba de la pantalla.</li><li>Toca <b>No molestar</b> 🔕. Listo.</li></ol><small>Si no lo ves, desliza los botones a la izquierda. Al terminar, quítalo igual.</small>';
      g.hidden = !g.hidden; return;
    }
    if (b.dataset.amb) { amb = b.dataset.amb; localStorage.setItem('lecturaAmb', amb); v.querySelectorAll('[data-amb]').forEach((x) => x.classList.toggle('on', x === b)); sonar(); }
  });
  $('#ltvol').addEventListener('change', (e) => { vol = +e.target.value; localStorage.setItem('lecturaVol', vol); sonar(); });
  document.body.append(v); pintar(); metas(); sonar();
}
