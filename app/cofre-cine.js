import { S } from './estado.js';
import { esc, ini } from './utiles.js';
import { sonar, cargarPaquete } from './sonidos.js';
import { cargarEscena, escenaInsignia } from './beta-escena.js';
import { numerito, fondoViene, ponerEstrella } from './cofre-dibujos.js';
import { nombreFondo, nombreMarco, urlFondo, urlMarco, vMarco } from './cofre-cartas.js';
// ---------- Abrir un cofre: el del mes y el de llegar a una liga (animación aprobada por Obed 2026-12-25) ----------
// Pasada de ideas-cofres-ligas/premios-video.cjs: aquí cada premio se queda hasta que lo tocan. Se descarga solo al abrir un cofre.
// Dos toques seguidos saltan al final (o a escoger, si falta escoger). SIN rayos ni líneas de atrás (Obed).
const LIGA = ['bronce', 'plata', 'oro', 'cristal', 'maestro', 'campeon', 'titan', 'leyenda'], NOM = ['Bronce', 'Plata', 'Oro', 'Cristal', 'Maestro', 'Campeón', 'Titán', 'Leyenda'];
const COL = [['#a8562a', '#5a2a12', '#e8935a'], ['#8f9cc4', '#39415e', '#e6ecff'], ['#e09a1c', '#6b4305', '#ffd257'], ['#9a55ff', '#3c1390', '#e0b8ff'], ['#7a5cd8', '#2a2352', '#c9b8ff'], ['#e0301c', '#5c0a08', '#ff9a3c'], ['#d9951a', '#3a2604', '#ffd257'], ['#b04aff', '#34106e', '#5fd0ff']];
const PI = Math.PI, cl = (a, b, t) => Math.min(1, Math.max(0, (t - a) / (b - a))), su = (v) => v * v * (3 - 2 * v), sal = (v) => 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2, az = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const L1 = '"Lilita One"', L2 = '"Nunito Sans"', W = 720, H = 1280, BX = W / 2, BY = 985; // escenario de 720 x 1280; BY = boca del cofre ya abajo
const NORMAL = 1.8, ESPECIAL = 5.4, REVELA = 3.1, SALEN = 2.6, DOS = 5.2, ABRE = 2.9; // segundos de cada tipo de premio
const foto = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };

// Todo lo que se descarga antes de empezar. Cuadros: ideas-cofres-ligas/empacar.py (cerrado 84 a 30 por segundo; abierto 1 o 168 a 15 por segundo)
async function cuadros(liga) {
  const r = await fetch(`cofre/cuadros/${LIGA[liga]}.bin`); if (!r.ok) throw Error('cuadros');
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  const corta = (l) => l.map((t) => { const c = new Blob([new Uint8Array(b, p, t)], { type: 'image/webp' }); p += t; return c; });
  return { cerrado: corta(j.cerrado), abierto: corta(j.abierto) };
}
async function cargar({ liga, cartas, marco, insignia }) {
  const F = { cu: await cuadros(liga), fondo: {}, marco: {} }, pon = async (k, id, u) => { F[k][id] = await foto(u); };
  await Promise.all([foto('cofre/estrella.webp').then((i) => { F.estrella = i; ponerEstrella(i); }), foto('cofre/dia-extra.webp').then((i) => { F.dia = i; }),
    ...cartas.flatMap((id) => [pon('fondo', id, urlFondo(id)), ...(liga >= 3 ? [pon('marco', id, urlMarco(id))] : [])]), ...(marco ? [pon('marco', marco, urlMarco(marco))] : []),
    /^data:image/.test(S.yo.foto || '') ? foto(S.yo.foto).then((i) => { F.yo = i; }).catch(() => {}) : null, insignia ? cargarEscena(insignia).then((ok) => { if (!ok) throw Error('insignia'); return foto(`beta/${insignia === 'l' ? 'l7' : insignia}.webp`); }).then((i) => { F.ins = i; }) : null,
    document.fonts?.load(`40px ${L1}`).catch(() => {}), document.fonts?.load(`800 40px ${L2}`).catch(() => {}), cargarPaquete('efectos/cofres.bin').catch(() => {})]);
  return F;
}
// Abre los cuadros poco antes de usarlos y suelta los que ya pasaron, para no llenar la memoria del celular
function rollo(fotos, cual) {
  const hay = new Map(); let vivo = true;
  return {
    pide(i) {
      const van = new Set(); for (let k = 0; k < 7; k++) van.add(cual(i + k));
      for (const k of van) if (!hay.has(k)) { hay.set(k, null); createImageBitmap(fotos[k]).then((b) => { if (vivo && hay.has(k)) hay.set(k, b); else b.close(); }, () => hay.delete(k)); }
      const q = hay.get(cual(i)) || this.ultimo; for (const [k, b] of hay) if (!van.has(k) && b !== q) { b?.close(); hay.delete(k); }
      if (q && this.ultimo !== q) this.ultimo = q; return q || null;
    },
    suelta() { vivo = false; hay.forEach((b) => b?.close()); hay.clear(); },
  };
}

// d: { liga, delMes, mesTxt, estrellas, dias, cartas: [ids], escoge, marco: id del marco de Leyenda, insignia: 'o'|'m'|'l', alEscoger(id): guarda, alCerrar(termino) }
// Devuelve null si no hay internet
export async function abrirCofre(d) {
  const espera = document.createElement('div'); espera.className = 'nivel-pop cfc-esp'; espera.innerHTML = `<div role="status"><i class="cfm-cofre" style="background-position:${(d.liga % 4) * 100 / 3}% ${d.liga < 4 ? 0 : 100}%"></i><b>Preparando tu cofre…</b></div>`; document.body.append(espera);
  let F = null; try { F = await Promise.race([cargar(d), new Promise((_, no) => { setTimeout(no, 60000, Error('tarda')); })]); } catch (x) { console.error(x); }
  espera.remove(); if (!F || !S.yo) return null; return escena(F, d);
}

function escena(F, d) {
  const l = d.liga, c = COL[l], ley = l === 7, conMarco = l >= 3, uno = d.cartas.length < 2;
  const v = document.createElement('div'); v.className = `nivel-pop cfc cfm-${LIGA[l]}`; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', `Cofre de ${NOM[l]}`);
  v.innerHTML = '<canvas></canvas><div class="cfc-h"></div><p class="cfc-p" role="status"></p><button type="button" class="cfc-fin" hidden>Entendido</button>'; document.body.append(v);
  const lz = v.querySelector('canvas'), x = lz.getContext('2d', { alpha: false }), hoja = v.querySelector('.cfc-h'), pista = v.querySelector('.cfc-p'), bFin = v.querySelector('.cfc-fin');
  const CE = rollo(F.cu.cerrado, (i) => Math.min(F.cu.cerrado.length - 1, Math.max(0, i))), n0 = F.cu.abierto.length, AB = rollo(F.cu.abierto, (i) => { if (n0 < 2) return 0; const m = 2 * n0 - 2, q = i % m; return q < n0 ? q : m - q; }); // va y viene: nunca se congela
  // Orden decidido por Obed: las estrellas al final con el fondo que viene hacia enfrente; en Leyenda, después, su marco; la insignia hasta el último
  const P = [...(d.dias ? [{ k: 'd', n: d.dias }] : []), ...(d.delMes ? (d.cartas.length ? [d.escoge ? { k: 'c' } : { k: ley ? 'c2' : 'f', id: d.cartas[0] }] : []) : [{ k: 'f', id: d.cartas[0] }, ...(conMarco ? [{ k: 'm', id: d.cartas[0] }] : [])]),
    { k: 'e', n: d.estrellas, esp: 1 }, ...(d.marco ? [{ k: 'm', id: d.marco, esp: 1 }] : []), ...(d.insignia ? [{ k: 'i' }] : [])];
  if (d.delMes && !d.escoge && conMarco && d.cartas.length === 1) P.splice(P.findIndex((p) => p.k === 'c2' || p.k === 'f') + 1, 0, { k: 'm', id: d.cartas[0] });
  P.forEach((p) => { if (p.k === 'c2' && uno) p.k = 'f'; });
  const dura = (p) => (p.esp ? ESPECIAL : p.k === 'c2' ? DOS : p.k === 'c' || p.k === 'i' ? Infinity : NORMAL), alto = (p) => (p.esp ? 4.95 : p.k === 'c2' ? 4.7 : NORMAL - 0.25); // alto: donde se queda esperando el toque
  let t = 0, cur = -1, u = 0, TF = 0, tE = 0, tM = 0, camino = 0, vivo = true, suelto = false, toco = -9, elegida = '', regresa = 0, si = 0, guardando = false, normal = 0, escala = 1, ox = 0, oy = 0, A = W, B = H, px = 1;
  let callas = []; const suena = (n) => { const f = sonar(n); if (f) callas.push(f); }, callar = () => { callas.forEach((f) => f()); callas = []; };

  function medir() {
    const w = v.clientWidth || innerWidth, h = v.clientHeight || innerHeight, r = Math.min(2, devicePixelRatio || 1); escala = Math.min(w / W, h / H); A = w / escala; B = h / escala; ox = (A - W) / 2; oy = (B - H) / 2;
    lz.width = Math.round(w * r); lz.height = Math.round(h * r); px = escala * r; hoja.style.cssText = `transform:translate(${ox * escala}px,${oy * escala}px) scale(${escala})`;
  }
  // ----- dibujos (carta de 300 x 360 centrada en 0,0) -----
  const rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  const tx = (s, X, Y, z, co = '#fff', f = L1) => { x.font = `${f === L2 ? '800 ' : ''}${z}px ${f},sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = '#0009'; x.lineWidth = z * .16; x.strokeText(s, X, Y); x.fillStyle = co; x.fillText(s, X, Y); };
  const gl = (X0, Y0, X1, Y1, q) => { const g = x.createLinearGradient(X0, Y0, X1, Y1); q.forEach(([a, b]) => g.addColorStop(a, b)); return g; }, gr = (X, Y, r0, r1, q) => { const g = x.createRadialGradient(X, Y, r0, X, Y, r1); q.forEach(([a, b]) => g.addColorStop(a, b)); return g; };
  const yo = (X, Y, R) => { x.save(); x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); const i = F.yo;
    if (i) { const m = Math.min(i.width, i.height); x.drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, X - R, Y - R, 2 * R, 2 * R); }
    else { x.fillStyle = S.yo.color || '#8b5cf6'; x.fillRect(X - R, Y - R, 2 * R, 2 * R); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = S.yo.emoji ? `${R * 1.1}px system-ui` : `700 ${R * .8}px "Chakra Petch",sans-serif`; x.fillText(S.yo.emoji || ini(S.yo.nombre), X, Y + R * (S.yo.emoji ? .4 : .29)); } x.restore(); };
  const elMarco = (id, X, Y, s) => { const m = F.marco[id]; if (!m) return; yo(X, Y, s * .295); if (id[0] === 'l') { for (const [g, a] of [[t * .8, 1], [-t * .55, .45]]) { x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(g); x.drawImage(m, 0, 0, 300, 300, -s / 2, -s / 2, s, s); x.restore(); } x.drawImage(m, 300, 0, 300, 300, X - s / 2, Y - s / 2, s, s); } else x.drawImage(m, 0, 0, 300, 300, X - s / 2, Y - s / 2, s, s); };
  const llena = (i, a, b, w, h) => { const k = Math.max(w / i.width, h / i.height), W2 = i.width * k, H2 = i.height * k; x.drawImage(i, a + (w - W2) / 2, b + (h - H2) / 2, W2, H2); };
  const LUG = { 1: [[0, 0, 210]], 2: [[-58, -14, 158], [58, 22, 158]], 3: [[0, -72, 140], [-68, 48, 140], [68, 48, 140]], 4: [[-66, -74, 128], [66, -74, 128], [-66, 66, 128], [66, 66, 128]], 5: [[-84, -84, 108], [84, -84, 108], [0, 0, 120], [-84, 84, 108], [84, 84, 108]], 6: [[-68, -108, 104], [68, -108, 104], [-68, 0, 104], [68, 0, 104], [-68, 108, 104], [68, 108, 104]], 7: [[-54, -112, 96], [54, -112, 96], [-96, 0, 96], [0, 0, 104], [96, 0, 96], [-54, 112, 96], [54, 112, 96]] };
  LUG[8] = [[-68, -126, 84], [68, -126, 84], [-68, -42, 84], [68, -42, 84], [-68, 42, 84], [68, 42, 84], [-68, 126, 84], [68, 126, 84]]; LUG[9] = [-104, 0, 104].flatMap((b) => [-88, 0, 88].map((a) => [a, b, 84])); // con Días extra que no cupieron
  const ORILLA = [[0, '#fff'], [.25, c[2]], [.5, c[0]], [.75, c[2]], [1, '#fff']];
  function carta(p, sombra = true) {
    if (sombra) { x.save(); x.shadowColor = '#000a'; x.shadowBlur = 30 * px; x.shadowOffsetY = 12 * px; rr(-150, -180, 300, 360, 34); x.fillStyle = c[1]; x.fill(); x.restore(); }
    rr(-150, -180, 300, 360, 34); x.fillStyle = gr(0, 0, 10, 260, [[0, c[0]], [1, c[1]]]); x.fill(); x.save(); rr(-150, -180, 300, 360, 34); x.clip();
    if (p.k === 'e') for (const [a, b, s] of LUG[p.n] || LUG[9]) x.drawImage(F.estrella, a - s / 2, b - s / 2 + 3 * Math.sin(t * 3 + a), s, s);
    if (p.k === 'd') for (const [a, b, s] of p.n === 1 ? [[0, 0, 220]] : [[-46, -48, 186], [46, 50, 186]]) x.drawImage(F.dia, a - s / 2, b - s / 2, s, s);
    if (p.k === 'c' || p.k === 'f') { llena(F.fondo[p.id], -150, -180, 300, 360); if (p.k === 'c' && conMarco) elMarco(p.id, 0, 48, 250); }
    if (p.k === 'm') elMarco(p.id, 0, 0, 330);
    if (p.k === 'i') llena(F.ins, -150, -180, 300, 360);
    x.restore(); rr(-150, -180, 300, 360, 34); x.strokeStyle = gl(-150, -180, 150, 180, ORILLA); x.lineWidth = 7; x.stroke();
  }
  function lomo() { rr(-150, -180, 300, 360, 34); x.fillStyle = gl(0, -180, 0, 180, [[0, c[0]], [1, c[1]]]); x.fill(); x.strokeStyle = c[2]; x.lineWidth = 7; x.stroke(); x.font = `78px ${L1},sans-serif`; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('LIBF', 0, 26); }
  function tapada(oscura) {
    rr(-150, -180, 300, 360, 34); x.fillStyle = gl(-150, -180, 150, 180, [[0, c[2]], [.45, c[0]], [1, c[1]]]); x.fill(); x.strokeStyle = gl(-150, -180, 150, 180, [[0, '#fff'], [.3, c[2]], [.55, c[0]], [.8, c[2]], [1, '#fff']]); x.lineWidth = 9; x.stroke();
    x.font = `230px ${L1},sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = c[1]; x.lineWidth = 22; x.strokeText('?', 0, 82); x.fillStyle = '#fff'; x.fillText('?', 0, 82);
    if (oscura) { rr(-150, -180, 300, 360, 34); x.fillStyle = 'rgba(5,3,15,.58)'; x.fill(); }
  }
  const TIT = (p) => (p.k === 'e' ? (p.n > 1 ? `${p.n} estrellas` : '1 estrella') : p.k === 'd' ? (p.n > 1 ? `${p.n} Días extra` : '1 Día extra') : p.k === 'm' ? nombreMarco(p.id) : nombreFondo(p.id));
  const SUB = { e: 'Para tus minijuegos', d: 'Vuelve a jugar los minijuegos del día', f: 'Fondo para tus publicaciones', m: 'Para tu foto de perfil' };
  const titulo = (s, Y, z, co) => { let q = z; x.font = `${q}px ${L1},sans-serif`; const w = x.measureText(s).width; if (w > 640) q *= 640 / w; tx(s, W / 2, Y, q, co); };
  function moneda(X, Y, r, a) { x.save(); x.translate(X, Y); x.rotate(a * .4); x.scale(1, Math.max(.12, Math.abs(Math.cos(a * 3)))); x.fillStyle = '#a86405'; x.beginPath(); x.arc(0, r * .22, r, 0, 7); x.fill(); x.fillStyle = gl(-r, -r, r, r, [[0, '#fff0a8'], [.45, '#ffc233'], [1, '#c47a08']]); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.strokeStyle = '#d98f12'; x.lineWidth = r * .16; x.beginPath(); x.arc(0, 0, r * .7, 0, 7); x.stroke(); x.restore(); }
  // ráfaga de moneditas, confeti y estrellas: n piezas desde T = 0
  function rafaga(T, n, f, sd, Y0 = BY) {
    if (!(T >= 0 && T <= 3.4)) return;
    for (let i = 0; i < n; i++) {
      const s = T - az(sd + i) * .22; if (s < 0) continue; const tipo = i % 7 === 0 ? 'e' : i % 3 === 0 ? 'm' : 'c', an = -PI / 2 + (az(sd + i * 3) - .5) * 1.9, ve = (620 + az(sd + i * 5) * 760) * f, fr = 1 - Math.exp(-s * 1.7);
      const X = BX + (az(sd + i * 2) - .5) * 150 + Math.cos(an) * ve * fr * .62 + (tipo === 'c' ? Math.sin(s * 4 + i) * 16 : 0), Y = Y0 + Math.sin(an) * ve * fr * .62 * 1.15 + (tipo === 'c' ? 135 : 380) * s * s; if (Y > B - oy + 40) continue; x.globalAlpha = Math.min(1, s * 10) * (1 - cl(2.5, 3.3, s));
      if (tipo === 'm') moneda(X, Y, 11 + az(sd + i * 7) * 9, s * 4 + i); else if (tipo === 'e') { const R = 30 + az(i + sd) * 28; x.save(); x.translate(X, Y); x.rotate(Math.sin(s * 3 + i) * .6); x.drawImage(F.estrella, -R / 2, -R / 2, R, R); x.restore(); }
      else { x.save(); x.translate(X, Y); x.rotate(s * (az(i * 2 + sd) - .5) * 9 + i); x.scale(1, Math.cos(s * (5 + az(i) * 5) + i)); x.fillStyle = [c[0], c[2], '#fff', '#ffd257', '#3fd0c0', '#ff6fae'][i % 6]; x.fillRect(-6, -10, 12, 20); x.restore(); }
    } x.globalAlpha = 1;
  }
  function llueve(a) { const D = B + 120; for (let i = 0; i < 34; i++) { const ve = 70 + az(i * 3) * 80, Y = ((az(i * 5) * D + t * ve) % D) - 60 - oy, X = az(i * 7) * A - ox + Math.sin(t * 1.3 + i) * 26; x.save(); x.globalAlpha = a * (.45 + .4 * az(i)); x.translate(X, Y); x.rotate(t * (az(i) - .5) * 4 + i); x.scale(1, Math.cos(t * (2 + az(i * 2) * 3) + i)); x.fillStyle = [c[2], '#fff', '#ffd257', c[0], '#3fd0c0', '#ff6fae'][i % 6]; x.fillRect(-5, -8, 10, 16); x.restore(); } x.globalAlpha = 1; }
  const luz = (Y, r, a) => { x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.fillStyle = gr(W / 2, Y, 0, r, [[0, `rgba(255,255,255,${a})`], [1, 'rgba(0,0,0,0)']]); x.fillRect(-ox, -oy, A, B); x.globalCompositeOperation = 'source-over'; };

  // ----- escoger: las tarjetas son las de escoger-recompensa.png (HTML); el lienzo solo dibuja las cartas en sombra mientras salen -----
  let lug = []; const K = d.escoge ? 1.55 : 2; // tamaño de las tarjetas en el escenario
  const mes = d.mesTxt, op = (id, i, solo) => `<button type="button" class="cfc-op${solo ? ' si' : ''}" data-op="${i}"${solo ? ' tabindex="-1"' : ''}><span class="im" style="background-image:url(${urlFondo(id)})">${conMarco ? `<span class="mk">${F.yo ? `<b style="background-image:url('${esc(S.yo.foto)}')"></b>` : `<b style="background:${esc(S.yo.color || '#8b5cf6')}">${esc(S.yo.emoji || ini(S.yo.nombre))}</b>`}${vMarco(id)}</span>` : ''}</span><span class="tx"><span><b>${nombreFondo(id)}</b><small>${conMarco ? 'Fondo y marco' : 'Fondo para publicar'}</small></span>${solo || !d.escoge ? '' : '<i class="ch"></i>'}</span></button>`;
  const T1 = conMarco ? ['Escoge tu fondo y marco', 'Quedarme con estos', '¿Te quedas con estos?', 'Sí, son los míos'] : ['Escoge tu fondo', 'Quedarme con este', '¿Te quedas con este?', 'Sí, es el mío'];
  function armar() {
    hoja.innerHTML = d.escoge ? `<div class="cfc-es"><button type="button" class="cfc-x" aria-label="Escoger después">✕</button><h2>${T1[0]}</h2><p>Recompensa de ${mes}</p>${d.cartas.map((id, i) => op(id, i)).join('')}<button type="button" class="bt" data-q="toma" disabled>${T1[1]}</button><p class="nt">El otro te puede volver a salir otro mes.</p></div>`
      : `<div class="cfc-es cfc-dos"><h2>¡Te llevas los dos!</h2><p>Recompensa de ${mes}</p><div class="cfc-ro">${d.cartas.map((id, i) => op(id, i)).join('')}</div></div>`;
    lug = [...hoja.querySelectorAll('.cfc-op')].map((e) => { const h = hoja.getBoundingClientRect(), r = e.getBoundingClientRect(); return { e, X: (r.left + r.width / 2 - h.left) / escala, Y: (r.top + r.height / 2 - h.top) / escala, w: r.width / escala }; });
    mover();
  }
  // Pone cada tarjeta donde va: g = giro (1 de frente), corrida desde su lugar
  function mover() {
    const D = d.escoge ? 1 : 0, fl = cl(1.65, D ? 2.35 : 2.2, u), mv = D ? su(fl) : 0, e1 = su(cl(0, 1.3, u)), fin = D ? (si ? cl(0, .4, t - si) : 0) : cl(DOS - .4, DOS, u), tex = cl(2.3, 2.6, u);
    lug.forEach((q, i) => {
      const lado = i ? 1 : -1, X0 = BX + (W / 2 + lado * 166 - BX) * (1 - (1 - e1) ** 1.6), Y0 = BY - 60 + ((D ? 560 : q.Y) - BY + 60) * (1 - (1 - e1) ** 1.5) - Math.sin(cl(0, 1.3, u) * PI) * 70 + (e1 === 1 ? 5 * Math.sin(t * 3 + i * 2) * (1 - mv) : 0);
      q.x = D ? X0 + (q.X - X0) * mv : X0; q.y = D ? Y0 + (q.Y - Y0) * mv : Y0; const giro = D ? mv : su(fl), c0 = fl < .5 ? Math.cos((1 - e1) * 5 * PI + giro * PI) : -Math.cos(giro * PI); q.g = c0; q.s = (.1 + (D ? .88 : .9) * e1) * (1 + .12 * mv); q.fl = fl;
      if (regresa || si) return; q.e.style.cssText = fl < .5 ? 'visibility:hidden' : `transform:translate(${(q.x - q.X) / K}px,${(q.y - q.Y) / K}px) scaleX(${Math.max(.02, c0)});opacity:${1 - fin}`;
    });
    hoja.querySelectorAll('h2,p,.bt,.cfc-x').forEach((e) => { e.style.opacity = tex * (1 - fin); e.style.visibility = tex ? 'visible' : 'hidden'; }); hoja.style.pointerEvents = tex === 1 ? '' : 'none';
  }
  function escoger(i) { if (regresa || guardando) return; elegida = d.cartas[i]; suena('cofre-escoger-toque'); hoja.querySelectorAll('.cfc-op').forEach((e, k) => { e.classList.toggle('si', k === i); e.classList.toggle('no', k !== i); e.setAttribute('aria-pressed', k === i); const ch = e.querySelector('.ch'); if (ch) ch.textContent = k === i ? '✓' : ''; }); hoja.querySelector('[data-q=toma]').disabled = false; }
  // La otra regresa al cofre girando y sale la pregunta
  function tomar() {
    if (!elegida || regresa) return; regresa = t; setTimeout(suena, 80, 'cofre-escoger-regresa'); const i = d.cartas.indexOf(elegida), mia = lug[i], otra = lug[1 - i], q = Array.from({ length: 21 }, (_, k) => { const w = k / 20, z = su(w); return { transform: `translate(${(BX - otra.X) * z / K}px,${((1130 - otra.Y) * z - Math.sin(w * PI) * 90) / K}px) scale(${(1 - .9 * z) * Math.max(.03, Math.abs(Math.cos(z * 4 * PI)))},${1 - .9 * z})`, opacity: k === 20 ? 0 : 1 }; });
    otra.e.classList.remove('no'); otra.e.animate(q, { duration: 750, delay: 200, fill: 'forwards' }); hoja.querySelectorAll('h2,p,.bt,.cfc-x').forEach((e) => { e.style.transition = 'opacity .25s'; e.style.opacity = 0; });
    mia.e.animate([{ transform: 'none' }, { transform: `translate(0,${(530 - mia.Y) / K}px)` }], { duration: 700, delay: 200, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => { if (!vivo) return; hoja.innerHTML = `<div class="cfc-es pre"><h2>${T1[2]}</h2><p>Después ya no se puede cambiar</p>${op(elegida, i, true)}<button type="button" class="bt" data-q="si">${T1[3]}</button><button type="button" class="b2" data-q="no">Regresar</button></div>`; const h = hoja.getBoundingClientRect(), e = hoja.querySelector('.cfc-op'), r = e.getBoundingClientRect(), Y = (r.top + r.height / 2 - h.top) / escala; hoja.firstChild.style.marginTop = `${530 - Y}px`; }, 960);
  }
  function volver() { if (guardando) return; const i = d.cartas.indexOf(elegida); regresa = 0; u = SALEN; armar(); elegida = ''; escoger(i); }
  async function confirmar(b) {
    if (guardando || si) return; guardando = true; b.disabled = true; b.textContent = 'Guardando…';
    const ok = await d.alEscoger(elegida); guardando = false; if (!vivo) return;
    if (!ok) { b.disabled = false; b.textContent = T1[3]; return; }
    suena('cofre-escoger-si'); si = t; P[cur].id = elegida; hoja.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
  }

  // ----- reloj -----
  const espera = () => cur >= 0 && cur < P.length && !suelto && dura(P[cur]) < Infinity && u >= alto(P[cur]);
  let ins = null;
  function empieza(j) {
    cur = j; u = 0; suelto = false; hoja.innerHTML = ''; hoja.getAnimations().forEach((a) => a.cancel()); lug = []; const p = P[j];
    if (!p) { TF = t; suena(`cofre-resumen-${Math.min(5, Math.max(2, P.length + (d.delMes && ley && !uno ? 1 : 0)))}`); return; }
    if (p.esp) { if (!tE) tE = t; if (p.k === 'm') tM = t; suena(p.k === 'm' ? 'cofre-especial-marco' : `cofre-especial-${LIGA[l]}`); }
    else if (p.k === 'c' || p.k === 'c2') { suena(p.k === 'c' ? 'cofre-escoger-salen' : 'cofre-escoger-dos'); armar(); }
    else if (p.k !== 'i') suena(`cofre-premio-${Math.min(3, ++normal)}`);
  }
  function correInsignia() { // su propia animación, ya aprobada; los botones salen después, en su ventana
    ins = escenaInsignia(d.insignia, () => {}); ins.classList.add('cfc-ins'); const b = ins.querySelector('.ei-b'); b.innerHTML = '<p>Toca para seguir</p>';
    ins.addEventListener('click', (e) => { if (e.target.closest('.ei-sal') || ins.querySelector('.ei-sal')) return; ins.remove(); ins = null; empieza(cur + 1); });
  }
  function avanza(dt) {
    const a = t; t += dt; if (a < 1.2 && t >= 1.2) suena(`cofre-abre-${LIGA[l]}`);
    if (cur < 0) { if (t >= ABRE) empieza(0); return; }
    const p = P[cur], es = p?.esp ? u : -1; if (tE) camino += dt * (.16 + (es > 0 ? .5 * su(cl(.2, 2.9, es)) - .42 * su(cl(REVELA, REVELA + 1.1, es)) : 0));
    if (!p) return; const antes = u;
    if (!espera()) u += dt; if (!suelto && dura(p) < Infinity) u = Math.min(u, alto(p));
    if (p.k === 'c') { u = Math.min(u, SALEN); if (si && t - si > .75) return empieza(cur + 1); }
    const re = p.esp ? REVELA : p.k === 'c' || p.k === 'c2' ? 2 : .72; if (antes < re && u >= re) p.rev = t;
    if (p.k === 'i' && antes < .5 && u >= .5) correInsignia();
    if (u >= dura(p)) empieza(cur + 1);
  }

  // ----- un cuadro -----
  function pinta() {
    const p = P[cur], b = su(cl(2, 2.75, t)), ab = cl(2, 2.7, t), esp = !!p?.esp, ue = esp ? u : 0, z = TF ? t - TF : -1; x.setTransform(px, 0, 0, px, ox * px, oy * px); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#07050f'; x.fillRect(-ox, -oy, A, B);
    const fv = tE ? cl(0, .6, t - tE) : 0, nubes = fv < 1; if (nubes) {
      x.globalAlpha = .5 + .3 * ab; x.fillStyle = gr(W / 2, 640, 0, 700 + oy, [[0, c[0]], [.55, c[1]], [1, '#07050f']]); x.fillRect(-ox, -oy, A, B); x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) { const X = W * (.5 + .55 * Math.sin(t * .35 + i * 2.1)), Y = H * (.5 + .45 * Math.cos(t * .28 + i * 1.7)), r = 260 + 60 * Math.sin(t * .6 + i); x.globalAlpha = .05 + .13 * ab; x.fillStyle = gr(X, Y, 0, r, [[0, c[i % 2 ? 0 : 2]], [1, `${c[0]}00`]]); x.fillRect(X - r, Y - r, 2 * r, 2 * r); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      if (t > 2.5) llueve(cl(2.6, 3.4, t));
    }
    const enC = p?.k === 'c', bj = enC || p?.k === 'c2' ? (enC ? su(cl(1.3, 2.2, u)) * (si ? 1 - su(cl(0, .7, t - si)) : 1) : 0) : 0, sig = P[cur + 1];
    if (fv) { const ha = !esp ? .12 : .15 + .5 * su(cl(.3, 2.9, ue)) + .35 * Math.exp(-Math.max(0, ue - REVELA) * 2.2) * (ue > REVELA ? 1 : 0) - .45 * su(cl(REVELA, REVELA + .9, ue)), m2 = tM ? cl(0, .7, t - tM) : 0; x.save(); x.translate(-ox, -oy); if (m2 < 1) fondoViene(x, A, B, l, camino, fv, ha, t, 575 + oy); if (m2 > 0) fondoViene(x, A, B, 8, camino, m2, ha, t, 575 + oy); x.restore(); x.globalAlpha = 1; }
    const cof = esp ? Math.max(1 - cl(1.3, 1.9, ue), sig ? cl(ESPECIAL - .35, ESPECIAL, ue) : 0) : tE ? (TF ? cl(0, .3, z) : 1 - cl(0, .3, u)) : 1;
    // cofre: al abrirse baja hacia atrás
    const ca = cl(0, .5, t), y = t < .5 ? -900 * (1 - ca * ca) : 0, s = (1 - .36 * b) * (1 - .4 * bj), cy = 640 + 370 * b + 158 * bj, i = t < 2.8 ? CE.pide(Math.floor(t * 30 + .01)) : AB.pide(Math.floor((t - 2.8) * 15 + .01)), ini0 = esp ? .5 : 0, us = u - ini0;
    let salta = p && p.k !== 'i' && us > 0 && us < .4 ? Math.sin(us / .4 * PI) : 0; if (regresa && t - regresa > .85 && t - regresa < 1.25) salta = Math.sin((t - regresa - .85) / .4 * PI) * .8;
    if (cof > 0) {
      x.save(); x.translate(W / 2, cy + 215 * s); x.scale(1, .16); x.fillStyle = gr(0, 0, 0, 280 * s, [[0, `rgba(0,0,0,${(.6 * cof * (1 + y / 900)).toFixed(3)})`], [1, 'rgba(0,0,0,0)']]); x.fillRect(-300, -300, 600, 600); x.restore();
      const w = 740 * s * (1 + .05 * salta), h = 740 * s * (1 - .05 * salta); x.globalAlpha = cof; if (i) x.drawImage(i, W / 2 - w / 2, cy + y - h / 2 + salta * 9, w, h); x.globalAlpha = 1;
      const lu = t > 2 ? cof * cl(2, 2.4, t) * (.35 + .65 * Math.exp(-Math.max(0, t - 2.4) * 1.5) + .35 * salta) : 0; // luz redonda de adentro, sin rayos
      if (lu > 0) { const Y = cy - 30 * s; x.globalCompositeOperation = 'lighter'; x.fillStyle = gr(W / 2, Y, 0, 300, [[0, `rgba(255,226,150,${(.6 * lu).toFixed(3)})`], [.4, `rgba(255,190,90,${(.2 * lu).toFixed(3)})`], [1, 'rgba(0,0,0,0)']]); x.fillRect(W / 2 - 300, Y - 300, 600, 600); x.globalCompositeOperation = 'source-over'; }
    }
    rafaga(t - 2.15, 120, 1.25, 1, 860 + 125 * b);
    const fa = P.length - Math.max(0, cur) - (p && us >= 0 && cur >= 0 ? 1 : 0); if (t > 2.6 && fa > 0 && cof > .02 && !TF) { x.save(); x.translate(W / 2 + 172 * (1 - .4 * bj), 1100 + 122 * bj); numerito(x, l, fa, t, (1 - .35 * bj) * cof * .94 * (1 + .16 * salta)); x.restore(); }
    P.forEach((q, j) => { if (q.rev) rafaga(t - q.rev, q.esp ? 100 : 32, q.esp ? 1 : .6, 50 + j * 200, 600); }); x.globalAlpha = 1;
    if (esp) pintaEspecial(p); else if (p && (p.k === 'c' || p.k === 'c2')) pintaCartas(p); else if (p && p.k !== 'i') pintaNormal(p);
    if (p?.k === 'i') { x.globalAlpha = cl(0, .5, u); x.fillStyle = '#05030f'; x.fillRect(-ox, -oy, A, B); x.globalAlpha = 1; }
    if (TF) pintaTodo(z);
    const a = cl(.35, .7, t) * (1 - cl(2, 2.3, t)); if (a > 0) { x.globalAlpha = a; tx(d.delMes ? 'Cofre del mes' : 'Llegaste a', W / 2, 165, 38, c[2]); x.globalAlpha = a; tx(NOM[l], W / 2, 250, 84); }
    if (t > 2.4 && !enC && p?.k !== 'i') { x.globalAlpha = cl(2.4, 2.8, t) * .9; tx(`Cofre de ${NOM[l]}`, W / 2, 110, 34, c[2]); }
    const en = 1 - cl(0, .12, t); if (en > 0) { x.globalAlpha = en; x.fillStyle = '#07050f'; x.fillRect(-ox, -oy, A, B); } x.globalAlpha = 1;
    // texto de abajo
    const salto = performance.now() - toco < 1400 && !espera() && !TF, dice = salto ? 'Toca otra vez para saltar' : espera() && u >= alto(p) ? 'Toca para seguir' : ''; if (pista.textContent !== dice) pista.textContent = dice;
    if (TF && bFin.hidden && z > 1) bFin.hidden = false;
  }
  function pintaNormal(p) {
    const sb = cl(0, .75, u), e = su(sb), Y = BY - 60 + (560 - BY + 60) * (1 - (1 - e) ** 1.4) - Math.sin(sb * PI) * 70, sc = (.12 + 1.13 * e) * (1 + (u > .75 && u < 1.1 ? .09 * Math.sin((u - .75) / .35 * PI) : 0)), gi = (1 - su(cl(0, .85, u))) * 4 * PI, fu = cl(NORMAL - .2, NORMAL, u);
    x.save(); x.globalAlpha = 1 - fu; x.translate(W / 2, Y - fu * 60); x.scale(sc * Math.cos(gi) * (1 - .3 * fu), sc * (1 - .3 * fu)); if (Math.cos(gi) < 0 || u < .55) { x.scale(Math.sign(Math.cos(gi)) || 1, 1); lomo(); } else carta(p); x.restore();
    const de = p.rev ? t - p.rev : -1; if (de > 0 && de < .6) luz(560, 360, .55 * (1 - de / .6) ** 2);
    const a = cl(.8, 1, u) * (1 - fu); if (a > 0) { x.globalAlpha = a; titulo(TIT(p), 262 - 10 * (1 - a), 66, '#ffe08a'); x.globalAlpha = a; tx(SUB[p.k], W / 2, 308, 27, '#fff', L2); } x.globalAlpha = 1;
  }
  function pintaEspecial(p) {
    const w = u - .5; if (w < 0) return; const e = su(cl(0, 1.5, w)), Y = BY - 60 + (575 - BY + 60) * (1 - (1 - e) ** 1.4) - Math.sin(cl(0, 1.5, w) * PI) * 80, la = cl(1.5, 2.3, w) * (u < REVELA ? 1 : 0), sc = (.12 + 1.2 * e) * (1 + .05 * la * Math.sin(w * 17) + (u > REVELA ? .2 * Math.exp(-(u - REVELA) * 4.5) * Math.cos((u - REVELA) * 11) : 0)), gi = (1 - su(cl(0, 1.65, w))) * 7 * PI, fu = cl(ESPECIAL - .35, ESPECIAL, u), bl = u < REVELA ? cl(2.2, 2.6, w) : 1 - cl(REVELA, REVELA + .45, u);
    x.save(); x.globalAlpha = 1 - fu; x.translate(W / 2, Y - fu * 50); x.scale(sc * Math.cos(gi) * (1 - .3 * fu), sc * (1 - .3 * fu)); if (u < REVELA) { x.scale(Math.sign(Math.cos(gi)) || 1, 1); tapada(); } else carta(p); if (bl > 0) { x.globalAlpha = bl; rr(-155, -185, 310, 370, 38); x.fillStyle = '#fff'; x.fill(); } x.restore();
    // bolitas de la liga que se juntan alrededor de la carta y al revelarse se abren
    const ju = cl(1.4, 2.5, w); if (ju > 0 && u < REVELA + .7) { const ab = u > REVELA ? su(cl(REVELA, REVELA + .7, u)) : 0; x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI + w * 1.3 + az(i) * .4, R = (ju < 1 ? 330 - 90 * su(ju) : 240) + ab * 380, X = W / 2 + Math.cos(a) * R * (.9 + .2 * az(i * 3)), Z = Y + Math.sin(a) * R * (1 + .2 * az(i * 5)), r = (16 + 18 * az(i * 7)) * (1 + ab); x.globalAlpha = Math.min(1, ju * 2) * (1 - ab); x.fillStyle = gr(X, Z, 0, r, [[0, '#fff'], [.25, c[2]], [1, `${c[0]}00`]]); x.beginPath(); x.arc(X, Z, r, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    const de = u - REVELA; if (de > 0 && de < .7) luz(575, 520, .7 * (1 - de / .7) ** 2);
    const a = cl(REVELA + .08, REVELA + .3, u) * (1 - fu); if (a > 0) { x.globalAlpha = a; titulo(TIT(p), 232 - 14 * (1 - a), 84, '#ffe08a'); x.globalAlpha = a; tx(SUB[p.k], W / 2, 284, 29, '#fff', L2); } x.globalAlpha = 1;
  }
  function pintaCartas(p) {
    if (!lug.length) return; if (!regresa && !si) mover(); const br = p.k === 'c2' ? cl(2.5, 3, u) * (1 - cl(DOS - .4, DOS, u)) : 0;
    for (const q of [...lug].reverse()) {
      if (br) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = br * (.5 + .15 * Math.sin(t * 4)); x.fillStyle = gr(q.x, q.y, 120, 340, [[0, '#ffd257'], [.5, '#ffc83d55'], [1, '#ffc83d00']]); x.fillRect(q.x - 340, q.y - 340, 680, 680); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
      if (q.fl >= .5) continue; x.save(); x.translate(q.x, q.y); x.scale(q.s * (Math.abs(q.g) < .02 ? .02 : q.g), q.s); x.scale(Math.sign(q.g) || 1, 1); tapada(true); x.restore();
    }
    if (br && !hoja.querySelector('.br')) hoja.querySelector('.cfc-dos')?.classList.add('br');
  }
  function pintaTodo(z) {
    x.globalAlpha = cl(0, .25, z); tx('¡Todo esto ganaste!', W / 2, 262, 62, '#ffe08a');
    const R = P.flatMap((p) => (p.k === 'c2' ? d.cartas.map((id) => ({ k: 'c', id })) : [p])), n = R.length, co = n === 1 ? [[0, 0]] : n === 2 ? [[-140, 0], [140, 0]] : n === 3 ? [[-200, 0], [0, 0], [200, 0]] : n === 4 ? [[-112, -108], [112, -108], [-112, 118], [112, 118]] : [[-205, -108], [0, -108], [205, -108], ...(n === 5 ? [[-105, 118], [105, 118]] : [[-205, 118], [0, 118], [205, 118]])], q = n < 3 ? .82 : .6;
    R.slice(0, 6).forEach((p, j) => { const w = cl(.05 + j * .12, .4 + j * .12, z); if (w <= 0) return; x.globalAlpha = Math.min(1, w * 2); x.save(); x.translate(W / 2 + co[j][0], (n > 3 ? 555 : 560) + co[j][1]); x.scale(q * sal(w), q * sal(w)); carta(p, false); x.restore(); }); x.globalAlpha = 1;
  }

  // ----- toques -----
  function saltar() {
    callar(); toco = -9; ins?.remove(); ins = null; const j = P.findIndex((p, i) => p.k === 'c' && i >= Math.max(0, cur) && !si);
    if (t < 2.8) t = 2.8;
    if (j >= 0) { empieza(j); callar(); u = SALEN; mover(); return; }
    if (!tE) tE = t - 1; if (d.marco && !tM) tM = t - 1; empieza(P.length);
  }
  function cerrar(termino) { if (!vivo) return; vivo = false; callar(); removeEventListener('resize', medir); CE.suelta(); AB.suelta(); ins?.remove(); v.remove(); d.alCerrar?.(termino); }
  v.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (b) {
      if (b === bFin) return cerrar(true); if (b.classList.contains('cfc-x')) return cerrar(false); if (!d.escoge || P[cur]?.k !== 'c') return;
      const q = b.dataset.q; if (q === 'toma') tomar(); else if (q === 'si') confirmar(b); else if (q === 'no') volver(); else if (b.dataset.op !== undefined && !regresa) escoger(+b.dataset.op); return;
    }
    if (TF || (P[cur]?.k === 'c' && u >= SALEN)) return;
    if (espera()) { suelto = true; toco = -9; return; }
    const ya = performance.now(); if (ya - toco < 1400) saltar(); else toco = ya;
  });
  addEventListener('resize', medir); medir(); suena(`cofre-cae-${LIGA[l]}`); CE.pide(0); AB.pide(0);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) saltar();
  let antes = performance.now(); const vuelta = (n) => { if (!vivo) return; if (!v.isConnected) return cerrar(false); avanza(Math.min(.05, Math.max(0, (n - antes) / 1000))); antes = n; pinta(); requestAnimationFrame(vuelta); }; requestAnimationFrame(vuelta);
  // Para las pruebas: mueve la escena sin esperar al reloj
  v.prueba = { estado: () => ({ t, cur, u, k: P[cur]?.k, espera: espera(), fin: !!TF, premios: P.map((p) => `${p.k}${p.n || p.id || ''}`) }) };
  return v;
}
