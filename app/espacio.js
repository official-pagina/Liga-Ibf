// ---------- Espacio de colores para los premios chidos (Obed 2026-12-25) ----------
// Nubes de colores que se acercan y estrellas redondas que vienen hacia ti. Sin rayos ni líneas: a Obed no le gustan.
const COLORES = {
  mayor: ['#ffb52a', '#ff6a3d', '#ff2f8e', '#ffe27a', '#b43dff'],
  estrella: ['#7a35f0', '#3b6dff', '#c86bff', '#2fb6ff', '#e0c8ff'],
  dia: ['#22c1ff', '#a03dff', '#ff3da8', '#3dffb0', '#ffd84a'],
};
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function punto(color, n = 48) { // bolita con brillo suave
  const c = lienzo(n, n), g = c.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  r.addColorStop(0, '#fff'); r.addColorStop(0.22, '#fff'); r.addColorStop(0.34, `${color}aa`); r.addColorStop(1, `${color}00`);
  g.fillStyle = r; g.fillRect(0, 0, n, n); return c;
}
function nube(cols, giro) { // nubes de colores repartidas alrededor, con el centro más despejado
  const n = 320, c = lienzo(n, n), g = c.getContext('2d'); // sin sumar luz, para que los colores salgan vivos y no blancos
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4 + giro, d = 40 + ((i * 53) % 84), x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, m = Math.min(n / 2 - d, 20 + ((i * 29) % 44)), r = g.createRadialGradient(x, y, 0, x, y, m), k = cols[i % cols.length];
    r.addColorStop(0, `${k}8c`); r.addColorStop(0.45, `${k}40`); r.addColorStop(1, `${k}00`); g.fillStyle = r; g.fillRect(0, 0, n, n);
  }
  return c;
}
export function espacio(caja, antes, tipo) {
  const cols = COLORES[tipo], W = innerWidth, H = innerHeight, e = Math.min(1.5, devicePixelRatio || 1), calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fondo = lienzo(W * e, H * e), frente = lienzo(W * e, H * e), f = fondo.getContext('2d'), t = frente.getContext('2d');
  fondo.className = 'ab-esp'; frente.className = 'ab-conf'; caja.insertBefore(fondo, antes); caja.append(frente);
  const cx = W / 2, cy = H * 0.49, lado = Math.hypot(W, H) * 1.15, bolas = cols.map((c) => punto(c)), nub = tipo === 'dia' ? ['#22b8ff', '#9a35ff', '#ff2f9d', '#3a55ff'] : cols.slice(0, 3), nubes = [nube(nub, 0), nube([...nub].reverse(), 1.3), nube(nub, 2.6)];
  const sol = lienzo(128, 128), gs = sol.getContext('2d'), rs = gs.createRadialGradient(64, 64, 0, 64, 64, 64); rs.addColorStop(0, '#ffffffee'); rs.addColorStop(0.35, `${cols[0]}99`); rs.addColorStop(1, `${cols[0]}00`); gs.fillStyle = rs; gs.fillRect(0, 0, 128, 128);
  const estrellas = Array.from({ length: 170 }, (_, i) => { const a = Math.random() * 6.283, d = 0.12 + Math.random() * 0.9; return { x: Math.cos(a) * d, y: Math.sin(a) * d, z: Math.random(), b: i % bolas.length }; });
  let papeles = [], vel = 0.15, meta = 0.15, halo = 0, metaHalo = 0.35, viaje = 0, ant = 0;
  function cuadro(ahora) {
    if (!caja.isConnected || !fondo.isConnected) return;
    const dt = Math.min(0.05, ant ? (ahora - ant) / 1000 : 0.016); ant = ahora;
    vel += (meta - vel) * Math.min(1, dt * 2.6); halo += (metaHalo - halo) * Math.min(1, dt * 3); const v = calma ? 0.08 : vel; viaje += dt * v * 0.42;
    f.setTransform(e, 0, 0, e, 0, 0); f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1; f.fillStyle = '#07041a'; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'screen';
    nubes.forEach((n, i) => { const p = (viaje + i / 3) % 1, l = lado * (0.55 + p * p * 2.3); f.globalAlpha = Math.sin(p * Math.PI) * (0.82 + halo * 0.15); f.save(); f.translate(cx, cy); f.rotate(i * 2 + viaje * 0.5); f.drawImage(n, -l / 2, -l / 2, l, l); f.restore(); });
    f.globalAlpha = halo * 0.85; const h = 250 + halo * 270; f.drawImage(sol, cx - h / 2, cy - h / 2, h, h);
    for (const s of estrellas) {
      s.z -= dt * v * 0.62; if (s.z <= 0.04) s.z += 0.96;
      const k = 0.34 / s.z, x = cx + s.x * k * W * 0.62, y = cy + s.y * k * W * 0.62; if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
      const m = Math.min(34, 3.4 + (1 - s.z) ** 3 * 26); f.globalAlpha = Math.min(1, (1 - s.z) * 1.6); f.drawImage(bolas[s.b], x - m / 2, y - m / 2, m, m);
    }
    t.setTransform(e, 0, 0, e, 0, 0); t.clearRect(0, 0, W, H);
    papeles = papeles.filter((p) => p.y < H + 20 && p.vida > 0);
    for (const p of papeles) {
      p.vida -= dt; const roce = Math.exp(-dt * 2.1); p.vx *= roce; p.vy = p.vy * roce + 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.vg * dt;
      t.save(); t.translate(p.x, p.y); t.rotate(p.g); t.scale(1, Math.cos(p.g * 1.7)); t.globalAlpha = Math.min(1, p.vida); t.fillStyle = p.c; t.beginPath(); t.roundRect(-p.l / 2, -3.5, p.l, 7, 3); t.fill(); t.restore();
    }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
  return {
    va(v, h) { meta = v; metaHalo = h; },
    confeti() { if (calma) return; papeles = Array.from({ length: 90 }, (_, i) => { const a = Math.random() * 6.283, q = 260 + Math.random() * 900; return { x: cx, y: cy, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 160, g: a, vg: (Math.random() - 0.5) * 9, l: 9 + Math.random() * 8, c: ['#ffd84a', '#ff4fa3', '#35d0ff', '#5dff9b', '#b06bff', '#ff8a3d'][i % 6], vida: 2.6 + Math.random() }; }); },
    quita() { fondo.classList.add('fuera'); setTimeout(() => { fondo.remove(); frente.remove(); }, 500); },
  };
}
