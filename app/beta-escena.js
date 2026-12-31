import { dosToques } from './utiles.js';
import { sonar } from './sonidos.js';
// ---------- Animación al ganar una insignia de la beta (Obed 2026-12-24) ----------
// 'o' brújula (Oro), 'm' Maestro (las otras dos chocan y se funden) y 'l' Beater (Leyenda). Se salta con dos toques; con movimiento reducido sale ya terminada.
// La llama app/beta.js, siempre con cargarEscena antes para que no salga a medias.
const f = (k) => `beta/${k}.webp`, suave = 'cubic-bezier(.3,0,.2,1)';
const TXT = { b: ['Beta Tester', 'Probaste todo el juego'], o: ['Beta Tester', 'Llegaste a Oro'], m: ['Beta Tester', 'Forjado en la beta'], l: ['Beater', '¿Es hacker?'] };
const azar = (i, n) => { const x = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return x - Math.floor(x); };
const lista = (n, h) => Array.from({ length: n }, (_, i) => h(i)).join('');
const TERMINAL = ['conectando con LIBF...', 'acceso concedido', 'revisando jugador...', 'buscando trampas... 0', 'misiones: verificadas', 'ligas superadas: 7 de 7', 'nivel: Leyenda', 'identidad: Beta Tester', '¿es hacker?'];

// Una descarga eléctrica de (x1,y1) a (x2,y2): se quiebra a la mitad una y otra vez
function descarga(x1, y1, x2, y2, s, quiebre = .2) {
  let p = [[x1, y1], [x2, y2]], d = Math.hypot(x2 - x1, y2 - y1) * quiebre;
  for (let v = 0; v < 5; v++, d *= .54) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (azar(s + i, v + 2) - .5) * 2 * d; q.push([(a[0] + b[0]) / 2 - (b[1] - a[1]) / l * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l * k], b); } p = q; }
  const c = 'M' + p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L');
  return `<path d="${c}" class="x1"/><path d="${c}" class="x2"/><path d="${c}" class="x3"/>`;
}
// Parte la tarjeta en pedazos irregulares (celdas de Voronoi con orillas quebradas). Centro en 0,0
const AN = 234, AL = 288;
function pedazos() {
  const C = 4, R = 6, s = Array.from({ length: C * R }, (_, i) => [(-.5 + (i % C + .12 + azar(i, 100) * .76) / C) * AN, (-.5 + (Math.floor(i / C) + .12 + azar(i, 101) * .76) / R) * AL]);
  const fuera = (a, b) => (Math.abs(a[0] - b[0]) < .2 && Math.abs(Math.abs(a[0]) - AN / 2) < .2) || (Math.abs(a[1] - b[1]) < .2 && Math.abs(Math.abs(a[1]) - AL / 2) < .2);
  const quiebra = (a, b) => { // la misma orilla sale igual en los dos pedazos vecinos
    const v = a[0] + a[1] * .37 > b[0] + b[1] * .37; let p = v ? [b, a] : [a, b]; const k = Math.round(p[0][0] + p[1][0]) * 3 + Math.round(p[0][1] + p[1][1]);
    let d = Math.hypot(b[0] - a[0], b[1] - a[1]) * .17; for (let n = 0; n < 3; n++, d *= .5) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [e, g] = [p[i - 1], p[i]], l = Math.hypot(g[0] - e[0], g[1] - e[1]) || 1, m = (azar(k + i, n + 110) - .5) * 2 * d; q.push([(e[0] + g[0]) / 2 - (g[1] - e[1]) / l * m, (e[1] + g[1]) / 2 + (g[0] - e[0]) / l * m], g); } p = q; }
    return v ? p.reverse() : p; };
  const grietas = new Map();
  const celdas = s.map((c, i) => {
    let p = [[-AN / 2, -AL / 2], [AN / 2, -AL / 2], [AN / 2, AL / 2], [-AN / 2, AL / 2]];
    s.forEach((o, j) => { if (j === i) return; const nx = o[0] - c[0], ny = o[1] - c[1], m = (o[0] ** 2 + o[1] ** 2 - c[0] ** 2 - c[1] ** 2) / 2, f = (q) => q[0] * nx + q[1] * ny - m, n = [];
      p.forEach((a, k) => { const b = p[(k + 1) % p.length], fa = f(a), fb = f(b); if (fa <= 0) n.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); n.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = n; });
    p = p.map((q) => q.map((n) => Math.round(n * 10) / 10)); const borde = [], tramos = [];
    p.forEach((a, k) => { const b = p[(k + 1) % p.length]; if (fuera(a, b)) { borde.push(a); return; } const q = quiebra(a, b); borde.push(...q.slice(0, -1)); tramos.push(q); const id = [a, b].map((z) => z.join()).sort().join('|'); if (!grietas.has(id)) grietas.set(id, q); });
    return { c, borde, tramos };
  });
  return { celdas, grietas: [...grietas.values()] };
}
// La parte que no se rompe queda en una sola pieza: sus esquinas de afuera más la grieta que la separa, de arriba a abajo
function unir(firme, rotas, lado) {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), otras = rotas.flatMap((c) => c.tramos), libres = firme.flatMap((c) => c.tramos).filter((t) => otras.some((o) => dist(o[4], t[4]) < .5));
  const linea = []; let f = [0, -AL / 2 - 1e3];
  while (libres.length) { let m = [1e9]; libres.forEach((t, i) => [t, [...t].reverse()].forEach((u) => { const d = linea.length ? dist(u[0], f) : u[0][1] + AL / 2; if (d < m[0]) m = [d, i, u]; })); linea.push(...m[2]); f = m[2][8]; libres.splice(m[1], 1); }
  return [...linea, [lado * AN / 2, AL / 2], [lado * AN / 2, -AL / 2]];
}
const trazo = (p) => 'M' + p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L');

// Lo que hay que probar para la primera insignia (app/probar.js usa los mismos dibujos)
export const COSAS = ['❓', '📝', '📚', '🃏', '🕵️', '🎁', '📖', '⛪', '🚶', '🗣️', '📸', '🤝', '🎨', '💬', '❤️'];
const PARTES = { b: ['b', 'piezas/b-marco', 'piezas/b-beta', 'piezas/b-liston'], o: ['o', 'piezas/o-negro', 'piezas/o-cuerpo', 'piezas/o-aguja'], m: ['m', 'b', 'o'], l: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `l${i}`) };
// Baja y prepara las imágenes; false si no hay internet o tardan más de 6 segundos
export const cargarEscena = (tipo) => Promise.race([
  Promise.all(PARTES[tipo].map((k) => { const i = new Image(); i.src = f(k); return i.decode(); })).then(() => true, () => false),
  new Promise((si) => { setTimeout(si, 6000, false); }),
]);
export function escenaInsignia(tipo, alPoner, callada) { // callada: el cofre del primer Maestro ya trae su sonido
  const v = document.createElement('div'); v.className = `nivel-pop ein ein-${tipo}`; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', `Insignia nueva: ${TXT[tipo][0]}`);
  const carta = (k, c) => `<div class="ei-c ${c}"><img src="${f(k)}" alt=""></div>`;
  const pz = (k, c = '') => `<div class="ei-z ${c}"><img src="beta/piezas/${k}.webp" alt=""></div>`;
  const $ = (s) => v.querySelector(s), $$ = (s) => v.querySelectorAll(s);
  // Maestro: las tarjetas chocan, se quiebran con luz morada adentro y los pedazos se funden en la nueva
  const CHOQUE = 900, ROTO = 2150, VUELA = 2500, JUNTO = 2950, MITAD = .5; let P, chispas = [], capa;
  if (tipo === 'm') {
    P = pedazos(); const marco = (h, c) => `<svg class="ei-gr ${c}" viewBox="-117 -144 234 288">${h}</svg>`;
    P.partes = (q) => { const rota = (c) => P.lejos(c.c[0], q) <= MITAD, firme = P.celdas.filter((c) => !rota(c)); // primero la parte entera, luego los pedazos
      const rotas = P.celdas.filter(rota); return [{ c: [0, 0], firme: true, borde: unir(firme, rotas, q), tramos: [] }, ...rotas]; };
    P.lejos = (x, q) => (AN / 2 - x * -q) / AN; // 0 en la orilla que choca, 1 en la otra
    const vetas = P.grietas.map((g, i) => { const m = g[Math.floor(g.length / 2)], a = azar(i, 120) * 6.28, l = 14 + azar(i, 121) * 22; return descarga(m[0], m[1], m[0] + Math.cos(a) * l, m[1] + Math.sin(a) * l, i * 7, .22).replace(/<path[^>]*x1"\/>/, ''); });
    const lineas = P.grietas.map((g, i) => `<g class="li"><path pathLength="1" d="${trazo(g)}" class="x1"/><path pathLength="1" d="${trazo(g)}" class="x2"/><path pathLength="1" d="${trazo(g)}" class="x3"/></g><g class="ve">${vetas[i]}</g>`).join('');
    capa = (k, q) => { // chispitas que corren solo por las grietas
      let h = ''; for (let i = 0, t = CHOQUE; t < ROTO; i++, t += 62) { const cerca = Math.min(1, (t - CHOQUE) / 800), op = P.grietas.filter((g) => P.lejos((g[0][0] + g[8][0]) / 2, q) <= Math.min(MITAD, .15 + cerca)), n = 2; let d = ''; for (let j = 0; j < n && op.length; j++) { const g = op[Math.floor(azar(i, j + 130 + q) * op.length)]; d += descarga(...g[0], ...g[g.length - 1], i * 31 + j * 5, .3); } h += `<g class="ch">${d}</g>`; if (q < 0) chispas.push(t); }
      return `<div class="ei-lado ${q < 0 ? 'izq' : 'der'}">${carta(k, 'ent')}${P.partes(q).map((c) => { const clip = `clip-path:polygon(${c.borde.map(([x, y]) => `${(x + AN / 2).toFixed(1)}px ${(y + AL / 2).toFixed(1)}px`).join()})`, o = `transform-origin:${(c.c[0] + AN / 2).toFixed(1)}px ${(c.c[1] + AL / 2).toFixed(1)}px`; return `<div class="ei-pe" style="${o}"><div class="ei-gs" style="${clip}"></div><div class="ei-cl" style="${clip}">${carta(k, '')}${carta('m', 'nu')}</div>${marco(c.tramos.map((t) => `<path d="${trazo(t)}" class="x2"/><path d="${trazo(t)}" class="x3"/>`).join(''), 'ri')}</div>`; }).join('')}${marco(lineas, 'gl0')}${marco(h, 'sp')}</div>`; };
  }
  v.innerHTML = `${tipo === 'l' ? `<div class="ei-cod">${lista(46, (i) => `<p>${lista(9, (j) => Math.floor(azar(i, j) * 65536).toString(16).padStart(4, '0') + ' ')}</p>`)}</div><div class="ei-bar"></div>` : ''}
    <div class="ei-lug">${tipo === 'm' ? '<div class="ei-lado izq"><div class="ei-fo"></div></div><div class="ei-lado der"><div class="ei-fo"></div></div>' + capa('b', -1) + capa('o', 1) : ''}<div class="ei-luz"></div>${carta(tipo === 'l' ? 'l7' : tipo, 'fin')}${tipo === 'o'
      ? `<div class="ei-ob"><div class="ei-z br">${pz('o-negro')}${pz('o-cuerpo', 'mo')}<div class="ei-vo"></div>${pz('o-aguja', 'ag g3')}${pz('o-aguja', 'ag g2')}${pz('o-aguja', 'ag g1')}${pz('o-aguja', 'ag')}</div></div>${lista(26, () => '<i class="ei-es"></i>')}<div class="ei-on"></div><div class="ei-on"></div>` : ''}${tipo === 'b' ? `<div class="ei-orb"></div><div class="ei-ob">${pz('b-marco', 'bm')}<svg class="ei-hx" viewBox="0 0 520 640"><path pathLength="1" d="M260 148L389 216L387 383L260 461" class="x1"/><path pathLength="1" d="M260 148L133 216L134 383L260 461" class="x1"/><path pathLength="1" d="M260 148L389 216L387 383L260 461" class="x3"/><path pathLength="1" d="M260 148L133 216L134 383L260 461" class="x3"/></svg>${pz('b-beta', 'bb')}${pz('b-liston', 'bl')}</div><div class="ei-on"></div>${COSAS.map((c) => `<div class="ei-co"><span>${c}</span><i>✓</i></div>`).join('')}` : ''}${tipo === 'l' ? lista(7, (i) => carta(`l${i}`, `co co${i}`)) + carta('l7', 'gl g1') + carta('l7', 'gl g2') : ''}
    ${lista(30, (i) => `<i class="ei-p" style="left:${azar(i, 1) * 100}%;width:${3 + azar(i, 2) * 5}px"></i>`)}</div>
    ${tipo === 'l' ? `<div class="ei-ter">${TERMINAL.map((t) => `<p><span>&gt; ${t}</span></p>`).join('')}</div>` : ''}
    <div class="ei-t"><small>${tipo === 'l' ? 'Insignia secreta' : 'Insignia nueva'}</small><h2>${TXT[tipo][0]}</h2><p>${TXT[tipo][1]}</p></div><div class="ei-b"><button class="btn" data-ei="ok">${tipo === 'l' ? 'Escoger su color' : 'Ponerla en mi perfil'}</button><button class="tp-des" data-ei="x">Después</button></div><div class="ei-sal"></div>`;
  document.body.append(v);
  const calla = !callada && !matchMedia('(prefers-reduced-motion:reduce)').matches ? sonar({ b: 'insignia', o: 'insignia-oro', m: 'insignia-maestro', l: 'insignia-beater' }[tipo]) : () => {};
  const a = (e, k, delay, duration, easing = suave) => e.animate(k, { delay, duration, easing, fill: 'both' });
  const luego = (e, k, delay, dur, ease) => a(e, k, delay, dur, ease).effect.updateTiming({ fill: 'forwards' });
  a(v, [{ opacity: 0 }, { opacity: 1 }], 0, 250);
  let t; // momento en que aparece la insignia

  if (tipo === 'b') { // cada cosa que probó se palomea, todas se juntan en el centro y con ellas se arma la insignia
    const C = $$('.ei-co'), N = C.length, PASO = 95, VAN = 300 + N * PASO + 420, HEX = VAN + 560, CAE = HEX + 620, GOLPE = CAE + 270, LISTON = GOLPE + 130; t = LISTON + 560;
    const pos = (i, g = 0, k = 1) => { const x = (i / N) * 6.2832 - 1.5708 + g; return `translate(${(Math.cos(x) * 128 * k).toFixed(1)}px,${(Math.sin(x) * 146 * k).toFixed(1)}px)`; };
    C.forEach((e, i) => { const d = 200 + i * PASO, sale = VAN + i * 14;
      a(e, [{ transform: `${pos(i)} scale(.2)`, opacity: 0 }, { transform: `${pos(i)} scale(1.18)`, opacity: 1, offset: .6 }, { transform: `${pos(i)} scale(1)`, opacity: 1 }], d, 300);
      a(e.querySelector('i'), [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'scale(1)' }], d + 230, 240);
      luego(e, Array.from({ length: 13 }, (_, j) => { const q = j / 12; return { transform: `${pos(i, q * q * 2.6, 1 - q * q)} scale(${(1 - q * .65).toFixed(2)})`, opacity: j === 12 ? 0 : 1 }; }), sale, 520, 'linear'); });
    a($('.ei-orb'), [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(.5)', opacity: 1, offset: .45 }, { transform: 'scale(1.15)', opacity: 1, offset: .8 }, { transform: 'scale(1.5)', opacity: 0 }], VAN + 230, 900);
    $$('.ei-hx path').forEach((e) => a(e, [{ strokeDasharray: '0 1', opacity: 0 }, { opacity: 1, offset: .05 }, { strokeDasharray: '1 0', opacity: 1 }], HEX, 380)); luego($('.ei-hx'), [{ opacity: 1 }, { opacity: 0 }], HEX + 480, 350);
    a($('.bm'), [{ transform: 'perspective(900px) rotateY(-80deg) scale(.9)', opacity: 0, filter: 'brightness(3)' }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1, filter: 'brightness(1)' }], HEX + 260, 480, 'cubic-bezier(.2,.8,.3,1)');
    a($('.bb'), [{ transform: 'translateY(-26px) scale(3.4) rotate(-9deg)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], CAE, 270, 'cubic-bezier(.6,0,.9,.5)');
    a($('.ei-ob'), [0, 5, -4, 3, -2, 1, 0].map((y, i) => ({ transform: `translate(${i % 2 ? -y * .5 : y * .4}px,${y}px) scale(${1 - Math.abs(y) * .004})` })), GOLPE, 300, 'linear');
    a($('.ei-on'), [{ transform: 'scale(.4)', opacity: 0 }, { opacity: .9, offset: .08 }, { transform: 'scale(2.5)', opacity: 0 }], GOLPE - 10, 620, 'cubic-bezier(.1,.6,.4,1)');
    a($('.bl'), [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)' }], LISTON, 380);
    a($('.fin'), [{ clipPath: 'circle(0% at 50% 48%)' }, { clipPath: 'circle(82% at 50% 48%)' }], t, 560, 'cubic-bezier(.3,.3,.4,1)'); luego($('.ei-ob'), [{ opacity: 1 }, { opacity: 0 }], t + 300, 260);
  } else if (tipo === 'o') { // la aguja gira cada vez más rápido, junta energía morada y de ahí sale todo
    t = 2900; const INI = 350, FIN = 1250, gira = (k, d, o) => ({ transform: `perspective(1000px) translate(${k}) rotateY(${d}deg)`, opacity: o });
    a($('.br'), [gira('0,60px', -88, 0), { ...gira('0,48px', -70, 1), offset: .15 }, gira('0,0', 0, 1)], 100, 850, 'cubic-bezier(.2,.8,.3,1)');
    // ángulo de la aguja: acelera hasta el estallido, luego frena y se acomoda en su rumbo
    const VEL = 1.25, sube = t - INI, tot = sube + FIN, ang = (ms) => ms < sube ? VEL * sube / 3 * (ms / sube) ** 3 : VEL * sube / 3 + VEL * FIN / 3 * (1 - (1 - (ms - sube) / FIN) ** 3), meta = ang(tot);
    const cuadros = Array.from({ length: 121 }, (_, i) => { const ms = tot * i / 120, r = Math.max(0, (ms - tot + 520) / 520); return { transform: `rotate(${(ang(ms) - meta + (r > 0 ? Math.sin(r * Math.PI * 2) * 9 * (1 - r) : 0)).toFixed(2)}deg)` }; });
    $$('.ag').forEach((e) => { const n = +(e.className.match(/g(\d)/) || [0, 0])[1]; a(e, cuadros, INI + n * 11, tot, 'linear'); if (n) a(e, [{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: .5 - n * .12, offset: .66 }, { opacity: .4 - n * .1, offset: .76 }, { opacity: 0 }], INI, tot, 'linear'); });
    a($('.ei-vo'), cuadros, INI + 14, tot, 'linear'); a($('.ei-vo'), [{ opacity: 0 }, { opacity: .15, offset: .3 }, { opacity: 1, offset: .68 }, { opacity: .8, offset: .74 }, { opacity: 0 }], INI, tot, 'linear');
    a($('.mo'), [{ clipPath: 'circle(0% at 50% 49.11%)' }, { clipPath: 'circle(7% at 50% 49.11%)', offset: .5 }, { clipPath: 'circle(40% at 50% 49.11%)' }], 1150, t - 1150, 'linear');
    a($('.ei-ob'), Array.from({ length: 33 }, (_, i) => { const k = (i / 32) ** 2 * 3.2; return { transform: i === 32 ? 'none' : `translate(${((azar(i, 60) - .5) * k).toFixed(2)}px,${((azar(i, 61) - .5) * k).toFixed(2)}px)` }; }), 1500, t - 1500, 'linear');
    a($('.ei-lug'), [{ transform: 'scale(1.32)' }, { transform: 'scale(1.24)', offset: .55, easing: 'cubic-bezier(.3,0,.1,1)' }, { transform: 'scale(1)' }], t - 750, 1500, 'ease-in');
    $$('.ei-es').forEach((e, i) => { const g = i * 137, r = 80 + azar(i, 70) * 75, d = 1500 + i * 58; a(e, [{ transform: `rotate(${g}deg) translateX(4px) scale(.3)`, opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .6 }, { transform: `rotate(${g + 330}deg) translateX(${r}px) scale(1)`, opacity: 0 }], d, 900, 'cubic-bezier(.4,0,.8,.6)'); });
    $$('.ei-on').forEach((e, i) => a(e, [{ transform: 'scale(.25)', opacity: 0 }, { opacity: 1, offset: .08 }, { transform: 'scale(3.6)', opacity: 0 }], t - 40 + i * 170, 900, 'cubic-bezier(.1,.6,.4,1)'));
    a($('.fin'), [{ clipPath: 'circle(0% at 50% 49.2%)' }, { clipPath: 'circle(82% at 50% 49.2%)' }], t, 520, 'cubic-bezier(.3,.3,.4,1)');
    luego($('.ei-ob'), [{ opacity: 1 }, { opacity: 0 }], t + FIN, 160);
  } else if (tipo === 'm') {
    t = JUNTO + 60; const T = t - 100, en = (ms) => (ms - 100) / T;
    for (const [c, q] of [['.izq', -1], ['.der', 1]]) {
      const pos = (x, g, z = .62, y = 0) => ({ transform: `translate(${(q * x).toFixed(1)}px,${y.toFixed(1)}px) rotate(${(q * g).toFixed(2)}deg) scale(${z})` });
      const empuja = Array.from({ length: 30 }, (_, i) => { const k = i / 29; return { ...pos(80 - k * 7 + (azar(i, 80 + q) - .5) * 3.4, 1.5 + (azar(i, 83 + q) - .5) * 1.6, .62, (azar(i, 86 + q) - .5) * 3), offset: en(CHOQUE + 110 + k * (ROTO - CHOQUE - 110)) }; });
      const k = [{ ...pos(330, 12), easing: 'cubic-bezier(.6,0,.9,.7)' }, { ...pos(71, 0), offset: en(CHOQUE), easing: 'ease-out' }, ...empuja, { ...pos(80, 0, .68), offset: en(VUELA), easing: 'cubic-bezier(.5,0,.3,1)' }, { ...pos(0, 0, 1), offset: en(JUNTO) }, pos(0, 0, 1)];
      $$(`.ei-lado${c}`).forEach((e) => a(e, k, 100, T, 'linear'));
      const L = $$(`.ei-lado${c}`)[1], F = $$(`.ei-lado${c}`)[0].firstChild;
      a(F, [{ filter: 'blur(0px)', transform: 'scale(1)' }, { filter: 'blur(26px)', transform: 'scale(.86)', offset: .42 }, { filter: 'blur(22px)', transform: 'scale(.86)', offset: .6 }, { filter: 'blur(0px)', transform: 'scale(1)' }], ROTO - 40, JUNTO - ROTO + 40, 'linear');
      luego(L.querySelector('.ent'), [{ opacity: 1 }, { opacity: 0 }], CHOQUE + 40, 20);
      a(F, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], CHOQUE + 60, JUNTO - CHOQUE - 60, 'linear');
      L.querySelectorAll('.ei-pe').forEach((e, i) => { // primero se rompe lo que está chocando
        const pieza = P.partes(q)[i], [x, y] = pieza.c; a(e.querySelector('.nu'), [{ opacity: 0 }, { opacity: 1 }], VUELA - 60 + (pieza.firme ? 60 : azar(i, 145) * 160), 330); if (pieza.firme) return; const d = Math.max(0, P.lejos(x, q)), ini = CHOQUE + 60 + d * 1150, z = (n) => (azar(i, n + q * 3) - .5) * 2, D = t - ini, o = (ms) => Math.min(.999, (ms - ini) / D), f = 1.3 - d * 1.5;
        const m = (g, r, rot, s = 1) => ({ transform: `translate(${(x * g + z(140) * r).toFixed(1)}px,${(y * g + z(141) * r).toFixed(1)}px) rotate(${(z(142) * rot).toFixed(2)}deg) scale(${s})` });
        a(e, [{ ...m(0, 0, 0), easing: 'cubic-bezier(.1,.8,.3,1)' }, { ...m(.055 * f, 3 * f, 4 * f), offset: o(ini + 150) }, { ...m(.17 * f, 6 * f, 9 * f), offset: o(ROTO), easing: 'cubic-bezier(.2,.7,.4,1)' }, { ...m(.22, 15, 26, 1.03), offset: o(VUELA), easing: 'cubic-bezier(.6,0,.3,1)' }, { ...m(0, 0, 0), offset: o(JUNTO) }, m(0, 0, 0)], ini, D, 'linear');
        for (const b of [e.querySelector('.ri'), e.querySelector('.ei-gs')]) { a(b, [{ opacity: 0 }, { opacity: 1 }], ini, 160); luego(b, [{ opacity: 1 }, { opacity: 0 }], VUELA + 120, JUNTO - VUELA - 120); }
      });
      L.querySelectorAll('.gl0 g').forEach((g, i) => { const w = P.grietas[Math.floor(i / 2)]; if (P.lejos((w[0][0] + w[8][0]) / 2, q) > MITAD) { g.style.display = 'none'; return; } const ini = CHOQUE - 10 + Math.max(0, P.lejos((w[0][0] + w[8][0]) / 2, q)) * 1000 + (i % 2) * 130; g.querySelectorAll('path').forEach((p) => a(p, i % 2 ? [{ opacity: 0 }, { opacity: getComputedStyle(p).opacity }] : [{ strokeDasharray: '0 1', opacity: 0 }, { opacity: getComputedStyle(p).opacity, offset: .1 }, { strokeDasharray: '1 0', opacity: getComputedStyle(p).opacity }], ini, 190)); });
      luego(L.querySelector('.gl0'), [{ opacity: 1 }, { opacity: 0 }], ROTO - 750, 500);
      L.querySelectorAll('.ch').forEach((g, i) => a(g, [{ opacity: 0 }, { opacity: 1, offset: .02 }, { opacity: .8, offset: .6 }, { opacity: 0 }], chispas[i], 75, 'linear'));
      luego(L, [{ opacity: 1 }, { opacity: 0 }], t, 60); luego(F, [{ opacity: 1 }, { opacity: 0 }], t, 60);
    }
    a($('.fin'), [{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: .4 }, { transform: 'scale(1)' }], t, 560);
    a($('.fin'), [{ opacity: 0, filter: 'brightness(1.9)' }, { opacity: 1, offset: .08 }, { opacity: 1, filter: 'brightness(1)' }], t - 30, 600);
  } else { // la pantalla lo investiga (una pausita al terminar cada línea, Obed 2026-12-25), falla y aparece Beater
    const PASO = 420, ult = TERMINAL.length - 1, FALLA = 350 + ult * PASO + 1250;
    $$('.ei-ter span').forEach((s, i) => a(s, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 350 + i * PASO + (i === ult ? 150 : 0), i === ult ? 420 : 260, 'steps(18)'));
    a($('.ei-ter p:last-child'), [{ opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }], FALLA - 550, 500, 'steps(1)');
    a($('.ei-cod'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-42%)' }], 0, FALLA + 280, 'linear'); luego($('.ei-cod'), [{ opacity: 1 }, { opacity: 0 }], FALLA, 280, 'steps(4)');
    a($('.ei-bar'), [{ transform: 'translateY(-12vh)' }, { transform: 'translateY(105vh)' }], 250, 1500, 'linear').effect.updateTiming({ iterations: 2 }); luego($('.ei-bar'), [{ opacity: 1 }, { opacity: 0 }], FALLA - 300, 60);
    a($('.ei-ter'), [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-14px) skewX(12deg)', opacity: 1 }, { transform: 'translateX(18px) skewX(-16deg)', opacity: .7 }, { transform: 'translateX(-8px) skewX(6deg)', opacity: 0 }], FALLA, 280, 'steps(4)');
    // la insignia completa, con su marco, prueba el color de cada liga hasta quedar en Leyenda
    const C = FALLA + 280; for (let i = 0; i < 7; i++) { a($(`.co${i}`), [{ opacity: 0 }, { opacity: 1, offset: .01 }, { opacity: 1, offset: .99 }, { opacity: 0 }], C + i * 200, 202, 'linear'); a($(`.co${i}`), [{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], C + i * 200, 200); }
    t = C + 7 * 200; a($('.fin'), [{ transform: 'scale(1.18)', opacity: 0 }, { opacity: 1, offset: .05 }, { transform: 'scale(1)', opacity: 1 }], t, 600, 'cubic-bezier(.2,1.3,.4,1)');
    for (const [c, q] of [['.g1', 1], ['.g2', -1]]) luego($(c), [{ transform: `translateX(${q * 16}px)`, clipPath: 'inset(8% 0 70% 0)', opacity: .9 }, { transform: `translateX(${-q * 12}px)`, clipPath: 'inset(45% 0 30% 0)', opacity: .9 }, { transform: `translateX(${q * 9}px)`, clipPath: 'inset(74% 0 6% 0)', opacity: .9 }, { transform: `translateX(${-q * 5}px)`, clipPath: 'inset(28% 0 55% 0)', opacity: .8 }, { opacity: 0 }], t, 520, 'steps(5)');
  }
  a($('.ei-luz'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 0, transform: 'scale(1.25)' }], t - 60, 700);
  $$('.ei-p').forEach((p, i) => a(p, [{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .18 }, { transform: `translateY(${-120 - azar(i, 3) * 190}px) translateX(${(azar(i, 4) - .5) * 60}px) scale(1)`, opacity: 0 }], t + 40 + azar(i, 5) * 500, 1300 + azar(i, 6) * 700, 'ease-out'));
  $$('.ei-t > *').forEach((e, i) => a(e, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], t + 550 + i * 130, 380));
  const ult = a($('.ei-b'), [{ opacity: 0 }, { opacity: 1 }], t + 1150, 350), sal = $('.ei-sal'); // la capa de encima recibe los toques para saltar
  const fin = () => v.getAnimations({ subtree: true }).forEach((x) => { try { x.finish(); } catch { /* la que no termina */ } });
  ult.finished.then(() => sal.remove()).catch(() => {});
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { fin(); sal.remove(); } else setTimeout(() => dosToques(sal, () => { calla(); fin(); sal.remove(); }), 300); // el toque con que llegó aquí no cuenta
  v.addEventListener('click', (e) => { const b = e.target.closest('[data-ei]')?.dataset.ei; if (!b) return; calla(); v.remove(); if (b === 'ok') alPoner?.(); });
  return v;
}
