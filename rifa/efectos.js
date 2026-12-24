// Efectos de la rifa: el bosque nevado con fogata de fondo (el mismo de la página de Pizzas Happy) y el papelito que se rompe.
// Va en el <head> de index.html y un-telefono.html. Si se quita esa línea, la rifa sigue funcionando con su fondo de antes y sin animación.
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
html{background:#02040c;--fuego:235px}
html body,html body:has(.juego){background:#02040c;color:#fff}
#bosque{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:0;overflow:hidden;pointer-events:none}
#bosque svg,#nieve{position:absolute;left:0;top:0;width:100%;height:100%}
#nieve,#chispas{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}
#chispas i{position:absolute;left:0;top:0;border-radius:2px;opacity:0}
.brilla{animation:brilla 2s ease-in-out infinite alternate}
@keyframes brilla{from{opacity:.25}}
.fire{position:fixed;left:50%;bottom:-28px;width:calc(100vw/var(--z,1));max-width:520px;height:310px;overflow:hidden;pointer-events:none;z-index:0;transform:translateX(-50%) scale(var(--z,1));transform-origin:50% 100%}
.fire::before{content:"";position:absolute;left:50%;bottom:-40px;width:520px;height:340px;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 70%,rgba(255,140,30,.42),rgba(255,90,10,.16) 45%,transparent 70%);animation:glowf 2.6s ease-in-out infinite}
@keyframes glowf{0%,100%{opacity:.85}30%{opacity:1}60%{opacity:.75}80%{opacity:.95}}
.fire svg{position:absolute;left:50%;bottom:26px;width:370px;height:auto;transform:translateX(-50%);overflow:visible}
.fl{transform-box:fill-box;transform-origin:50% 100%}
.f1{animation:fa 1.5s ease-in-out infinite}
.f2{animation:fb 1.1s ease-in-out infinite}
.f3{animation:fa .9s ease-in-out infinite reverse}
.f4{animation:fb .7s ease-in-out infinite}
.t1{animation:fc 1.3s ease-in-out infinite}
.t2{animation:fc 1s ease-in-out infinite .3s}
.t3{animation:fc 1.2s ease-in-out infinite .6s}
@keyframes fa{0%,100%{transform:scale(1,1) skewX(0)}20%{transform:scale(.94,1.07) skewX(3deg)}45%{transform:scale(1.05,.93) skewX(-2deg)}70%{transform:scale(.96,1.06) skewX(-4deg)}}
@keyframes fb{0%,100%{transform:scale(1,1) skewX(0)}25%{transform:scale(1.07,.92) skewX(-3deg)}55%{transform:scale(.93,1.09) skewX(4deg)}80%{transform:scale(1.03,.97) skewX(1deg)}}
@keyframes fc{0%,100%{transform:scale(1,.7) translateY(4px);opacity:.75}35%{transform:scale(.9,1.25) translateY(-6px);opacity:1}70%{transform:scale(1.1,.85) translateY(0);opacity:.85}}
.emb{animation:emb 1.8s ease-in-out infinite}
@keyframes emb{0%,100%{opacity:.7}50%{opacity:1}}
/* El contenido va delante, y abajo se deja libre el lugar del fuego; si los papelitos no caben, bajan sobre él en vez de cortarse. */
#app,body>header,#mesa{position:relative;z-index:1}
#app:not(.juego){place-items:start center;padding:clamp(20px,6vh,60px) 16px calc(var(--fuego) + 25px)}
#mesa{flex:1 1 0;padding-bottom:calc(var(--fuego) + 14px)}
#mesa button{box-shadow:0 3px 8px #0009}
header h1,header p{text-shadow:0 2px 6px #000}
header button{background:#0a142c;border-color:#9db8e6;color:#fff}
.capa{background:#02040cc4}
@media(max-height:740px){html{--fuego:185px}.fire{--z:.8;bottom:-22px}}
@media(min-width:700px){html{--fuego:min(26vh,200px)}.fire{--z:.66;bottom:-8px}}
@media(min-width:700px) and (min-height:1000px){html{--fuego:270px}.fire{--z:1.1}}
@media(max-height:500px){html{--fuego:80px}.fire{--z:.32;bottom:-8px}}
/* Papelito que crece y se rompe */
#rompe{position:fixed;inset:0;z-index:4;overflow:hidden}
#rompe.rota{pointer-events:none}
#rompe .velo{position:absolute;inset:0;background:#02040cc4}
#rompe .papel{position:absolute;left:calc(50% - var(--l)/2);top:calc(50% - var(--l)/2);width:var(--l);height:var(--l);filter:drop-shadow(0 10px 22px #000a)}
#rompe .mitad,#rompe .cara{position:absolute;inset:0}
#rompe .cara{display:grid;place-items:center;color:var(--t);font:800 calc(var(--l)*.36)/1 Nunito,system-ui,sans-serif;background:linear-gradient(135deg,transparent 50%,#0000001f 50%),linear-gradient(90deg,transparent 49.6%,#ffffff59 49.6% 50.4%,transparent 50.4%),linear-gradient(transparent 49.6%,#ffffff59 49.6% 50.4%,transparent 50.4%),var(--p)}
#rompe .papel.rota .mitad{background:#fffdf5}
#rompe .trozo{position:absolute;left:50%;top:50%;width:14px;height:11px;background:var(--p)}
@media(prefers-reduced-motion:reduce){.brilla,.fire *,.fire::before{animation:none!important}}`;
  document.head.append(estilo);

  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const azar = (a, b) => a + Math.random() * (b - a);

  // ---------- Bosque ----------
  function bosque() {
    let semilla = 21; // siempre el mismo bosque
    const al = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280, n1 = (x) => x.toFixed(1);
    // Pino: x del centro, y de la base, alto, ancho, color de las ramas, de la nieve y del tronco.
    const pino = (x, y, alto, ancho, rama, nieve, tronco) => {
      const paso = alto * 0.8 / 7;
      let s = `<rect x="${n1(x - ancho * 0.045)}" y="${n1(y - alto * 0.16)}" width="${n1(ancho * 0.09)}" height="${n1(alto * 0.16)}" fill="${tronco}"/>`;
      const piso = (cima, medio, baja, hundeLado, hundeCentro, color) => {
        const b = cima + baja;
        return `<path d="M${n1(x)} ${n1(cima)}L${n1(x + medio)} ${n1(b)}Q${n1(x + medio / 2)} ${n1(b - hundeLado)} ${n1(x)} ${n1(b - hundeCentro)}Q${n1(x - medio / 2)} ${n1(b - hundeLado)} ${n1(x - medio)} ${n1(b)}Z" fill="${color}"/>`;
      };
      for (let k = 0; k < 7; k++) {
        const cima = y - alto + k * paso, medio = ancho / 2 * (0.3 + 0.7 * (k + 1) / 7);
        s += piso(cima, medio, paso * 2.1, paso * 0.35, paso * 0.1, rama) + piso(cima, medio * 0.36, paso * 0.7, paso * 0.21, paso * 0.035, nieve);
      }
      return s;
    };
    const fila = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="bCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040c"/><stop offset=".55" stop-color="#050c22"/><stop offset="1" stop-color="#0d1a3a"/></linearGradient>
<linearGradient id="bSuelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34487a"/><stop offset="1" stop-color="#1e2e56"/></linearGradient>
<linearGradient id="bNiebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5088" stop-opacity="0"/><stop offset="1" stop-color="#3a5088" stop-opacity=".3"/></linearGradient>
<radialGradient id="bSombra" cx=".5" cy=".97" r=".95"><stop offset=".12" stop-color="#010308" stop-opacity="0"/><stop offset=".7" stop-color="#010308" stop-opacity=".72"/><stop offset="1" stop-color="#010308" stop-opacity=".9"/></radialGradient>
<radialGradient id="bLuz"><stop offset="0" stop-color="#ff9a2a" stop-opacity=".85"/><stop offset=".5" stop-color="#ff7a10" stop-opacity=".2"/><stop offset="1" stop-color="#ff7a10" stop-opacity="0"/></radialGradient>
</defs><rect width="390" height="844" fill="url(#bCielo)"/>
${fila(70, () => `<circle cx="${n1(al() * 390)}" cy="${n1(al() * 420)}" r="${n1(0.4 + al())}" fill="#fff"/>`)}
<path d="M0 560Q90 520 200 548T390 530V844H0Z" fill="#101c36"/>
${fila(20, (i) => pino(-10 + i * 21 + al() * 10, 585, 90 + al() * 40, 52, '#07122a', '#34497a', '#0c1a38'))}
<path d="M0 600Q110 570 220 596T390 578V844H0Z" fill="#16264a"/>
${fila(13, (i) => pino(10 + i * 32 + al() * 14, 650, 150 + al() * 60, 96, '#061226', '#4a6494', '#0c1a38'))}
<rect y="500" width="390" height="200" fill="url(#bNiebla)"/>
<path d="M0 690Q100 656 210 684T390 668V844H0Z" fill="url(#bSuelo)"/><path d="M0 760Q120 730 240 758T390 744V844H0Z" fill="#5a6f9c"/><path d="M0 806Q140 786 260 806T390 796V844H0Z" fill="#8fa3c8"/>
${[[100, 706, 250, 140], [296, 712, 230, 130], [14, 760, 470, 250], [380, 770, 500, 270]].map((p) => pino(...p, '#04120c', '#8296be', '#1c0f08')).join('')}
<rect width="390" height="844" fill="url(#bSombra)"/>
${fila(14, () => `<circle class="brilla" style="animation-delay:-${n1(al() * 3)}s" cx="${n1(al() * 390)}" cy="${n1(al() * 420)}" r="1.3" fill="#fff"/>`)}
<ellipse cx="195" cy="790" rx="230" ry="150" fill="url(#bLuz)"/></svg>`;
  }

  const FUEGO = `<svg viewBox="0 0 330 250">
<defs>
<linearGradient id="gF1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a00"/><stop offset=".6" stop-color="#ff4a00"/><stop offset="1" stop-color="#c81e00" stop-opacity=".0"/></linearGradient>
<linearGradient id="gF2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd21f"/><stop offset=".55" stop-color="#ff9a1a"/><stop offset="1" stop-color="#ff6a00" stop-opacity=".0"/></linearGradient>
<linearGradient id="gF3" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6c8"/><stop offset=".6" stop-color="#ffdf5a"/><stop offset="1" stop-color="#ffb21f" stop-opacity=".0"/></linearGradient>
<linearGradient id="gLog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4430"/><stop offset=".5" stop-color="#3a2216"/><stop offset="1" stop-color="#1c0f08"/></linearGradient>
<radialGradient id="gRock" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#8a6a52"/><stop offset="1" stop-color="#3b2a20"/></radialGradient>
<filter id="bl"><feGaussianBlur stdDeviation="1.6"/></filter>
</defs>
<ellipse cx="165" cy="228" rx="120" ry="14" fill="#ff7a1a" opacity=".35" filter="url(#bl)"/>
<ellipse cx="38" cy="226" rx="30" ry="20" fill="url(#gRock)"/>
<ellipse cx="82" cy="236" rx="22" ry="13" fill="url(#gRock)"/>
<ellipse cx="292" cy="226" rx="30" ry="21" fill="url(#gRock)"/>
<ellipse cx="248" cy="238" rx="21" ry="12" fill="url(#gRock)"/>
<g transform="rotate(-38 165 215)"><rect x="75" y="205" width="170" height="20" rx="9" fill="url(#gLog)"/></g>
<g transform="rotate(38 165 215)"><rect x="85" y="205" width="170" height="20" rx="9" fill="url(#gLog)"/></g>
<ellipse class="emb" cx="165" cy="230" rx="62" ry="10" fill="#ff5a00"/>
<ellipse class="emb" cx="165" cy="229" rx="38" ry="6" fill="#ffb21f"/>
<g transform="rotate(-24 165 222)"><rect x="80" y="214" width="170" height="19" rx="9" fill="url(#gLog)"/><rect x="86" y="216" width="158" height="3" rx="1.5" fill="#8a5a3a" opacity=".55"/></g>
<g transform="rotate(24 165 222)"><rect x="80" y="214" width="170" height="19" rx="9" fill="url(#gLog)"/><rect x="86" y="216" width="158" height="3" rx="1.5" fill="#8a5a3a" opacity=".55"/></g>
<g transform="translate(165 228)">
<g class="fl f1"><path d="M0 0C-46-6-58-52-34-92-30-66-22-62-18-86-12-120 6-130 4-168 26-134 40-100 38-70 54-84 60-30 36-8 24 0 0 0 0 0Z" fill="url(#gF1)"/></g>
<g class="fl f2"><path d="M0 0C-34-4-42-40-24-72-20-52-14-50-10-68-6-96 6-104 4-134 20-108 30-82 28-56 40-66 42-24 26-6 16 0 0 0 0 0Z" fill="url(#gF2)"/></g>
<g class="fl f3"><path d="M0 0C-22-2-28-28-16-50-12-36-8-34-4-46-2-66 4-72 3-92 14-72 20-54 18-38 26-44 28-14 16-3 10 0 0 0 0 0Z" fill="url(#gF3)"/></g>
<g class="fl f4"><path d="M0 0C-12-1-14-14-8-26-5-18-2-18 0-24 2-34 3-38 2-46 8-36 11-27 9-18 13-20 14-6 8-1 5 0 0 0 0 0Z" fill="#fffbe6"/></g>
<g class="fl t1" transform="translate(-34 0)"><path d="M0 0C-12-4-14-26-6-44 0-30 4-30 6-40 14-26 14-8 8-2 5 0 0 0 0 0Z" fill="url(#gF2)"/></g>
<g class="fl t2" transform="translate(34 0)"><path d="M0 0C-12-4-14-24-6-40 0-28 4-28 6-36 14-24 14-8 8-2 5 0 0 0 0 0Z" fill="url(#gF1)"/></g>
<g class="fl t3" transform="translate(-12 0)"><path d="M0 0C-9-3-10-20-4-32 0-22 3-22 5-30 10-20 10-6 6-1 3 0 0 0 0 0Z" fill="url(#gF3)"/></g>
</g>
</svg>`;
  const COLORES = ['#ffd21f', '#ffbf1f', '#ff9a1a', '#ff7a1a', '#ff4a1a', '#e5251b'];

  // Copos que caen despacio, por detrás de los papelitos.
  function nieve(lienzo) {
    const c = lienzo.getContext('2d'), colores = ['#7fbfff', '#5aa9ff', '#a8d4ff', '#4f93f0', '#ffffff'], formas = ['❄', '❅', '❆', '•'];
    let W, H, antes = 0;
    const mide = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
    mide();
    const copos = Array.from({ length: 50 }, (_, i) => ({ x: azar(0, 1), y: azar(0, 1) * H, t: azar(9, 24), v: azar(14, 44), p: azar(0, 6.28), a: azar(8, 30), f: formas[i % 4], c: colores[i % 5], o: azar(0.35, 0.85) }));
    const pinta = () => {
      c.clearRect(0, 0, W, H);
      for (const k of copos) { c.globalAlpha = k.o; c.fillStyle = k.c; c.font = `${k.t}px sans-serif`; c.fillText(k.f, k.x * W + Math.sin(k.p) * k.a, k.y); }
    };
    addEventListener('resize', () => { mide(); pinta(); });
    if (quieto()) return pinta();
    const paso = (t) => {
      const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
      for (const k of copos) { k.y += k.v * dt; k.p += dt * 0.8; if (k.y > H + 20) { k.y = -20; k.x = Math.random(); } }
      pinta(); requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const capa = (tipo, id, dentro = '') => { const e = document.createElement(tipo); e.id = id; e.innerHTML = dentro; e.setAttribute('aria-hidden', 'true'); return e; };
    const fuego = capa('div', 'fuego', FUEGO), caja = capa('div', 'chispas'), copos = capa('canvas', 'nieve');
    fuego.className = 'fire';
    document.body.prepend(capa('div', 'bosque', bosque()), fuego, caja, copos);
    nieve(copos);
    if (!caja.animate || quieto()) return;

    // Cada chispa nace en el fuego, sube con vaivén y se apaga. Las de los lados suben menos.
    const chispa = () => {
      if (document.hidden) return;
      const r = fuego.getBoundingClientRect(), z = r.height / 310, color = COLORES[Math.floor(azar(0, COLORES.length))];
      const x = r.left + r.width / 2 + azar(-70, 70) * z, y = r.bottom - azar(90, 130) * z;
      const lado = (Math.random() < 0.5 ? -1 : 1) * Math.random() ** 2.6, abre = Math.abs(lado), dx = lado * 190, giro = dx * 0.35;
      const q = Math.random(), centro = abre < 0.3;
      const alcance = (q < (centro ? 0.1 : 0.4) ? azar(0.22, 0.47) : q < (centro ? 0.28 : 0.75) ? azar(0.5, 0.75) : 1) * (1 - abre * 0.7);
      const sube = (y + azar(30, 60)) * alcance, vaiven = azar(-22, 22);
      const paso = (px, py, g, opacity, offset, extra = '') => ({ transform: `translate(${px}px,${py}px) rotate(${g}deg)${extra}`, opacity, offset });
      const c = document.createElement('i');
      c.style.cssText = `width:${azar(1.2, 2.6)}px;height:${azar(7, 19)}px;background:linear-gradient(to top,transparent,${color});box-shadow:0 0 8px 2px ${color}`;
      caja.append(c);
      c.animate([
        paso(x, y, giro * 0.4, 0, 0),
        paso(x + dx * 0.25 + vaiven, y - sube * 0.25, giro * 0.6, 1, 0.12),
        paso(x + dx * 0.6 - vaiven, y - sube * 0.6, giro, 0.8, 0.6),
        paso(x + dx * 0.85, y - sube * 0.85, giro, 0.5, 0.85),
        paso(x + dx, y - sube, giro, 0, 1, ' scale(.4)'),
      ], { duration: Math.max(1500, sube * 8) + azar(0, 1800), easing: 'ease-out' }).onfinish = () => c.remove();
    };
    setInterval(chispa, 190);
  });

  // ---------- Papelito que se rompe ----------
  // romper(botón) hace crecer ese papelito hasta el centro y lo deja temblando. Devuelve una función:
  // abre(mostrar) espera a que termine de crecer, lo rompe y llama a mostrar() en ese momento. abre.quita() lo cancela.
  window.romper = (boton) => {
    if (!boton?.animate || quieto()) return Object.assign((mostrar) => mostrar(), { quita() {} });
    document.getElementById('rompe')?.remove();
    const r = boton.getBoundingClientRect(), css = getComputedStyle(boton), l = Math.min(innerWidth * 0.72, innerHeight * 0.56, 460);
    const capa = document.createElement('div'), nuevo = (clase, padre) => { const e = document.createElement('div'); e.className = clase; padre.append(e); return e; };
    capa.id = 'rompe'; capa.setAttribute('aria-hidden', 'true');
    for (const v of ['--p', '--t']) capa.style.setProperty(v, css.getPropertyValue(v));
    capa.style.setProperty('--l', `${l}px`);
    const velo = nuevo('velo', capa), papel = nuevo('papel', capa);
    // Las dos mitades comparten la misma orilla dentada; al romperse, la cara se encoge un poco y asoma el papel blanco.
    const orilla = Array.from({ length: 15 }, (_, i) => [50 + (i % 2 ? 1 : -1) * azar(1, 5), i * 100 / 14]);
    const corte = (lado, dx) => `polygon(${lado < 0 ? '0 0' : '100% 0'},${orilla.map(([x, y]) => `${x + dx}% ${y}%`).join(',')},${lado < 0 ? '0 100%' : '100% 100%'})`;
    const mitades = [-1, 1].map((lado) => {
      const m = nuevo('mitad', papel), cara = nuevo('cara', m);
      m.style.clipPath = corte(lado, lado < 0 ? 0.3 : 0); cara.textContent = boton.textContent;
      return { lado, m, cara };
    });
    document.body.append(capa);
    velo.animate([{ opacity: 0 }, { opacity: 1 }], 400);
    const desde = `translate(${r.left + r.width / 2 - innerWidth / 2}px,${r.top + r.height / 2 - innerHeight / 2}px) scale(${r.width / l},${r.height / l})`;
    const crece = papel.animate([{ transform: desde }, { transform: 'scale(1.06) rotate(-3deg)', offset: 0.8 }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)' });
    let tiembla, quitado = false;
    const listo = crece.finished.then(() => {
      tiembla = papel.animate([0, -2.5, 2.5, -2, 2, 0].map((g) => ({ transform: `rotate(${g}deg) scale(${1 + Math.abs(g) / 90})` })), { duration: 260, iterations: Infinity });
      return new Promise((ok) => setTimeout(ok, 520));
    }).catch(() => {});
    const abre = async (mostrar) => {
      await listo;
      if (quitado) return;
      tiembla?.cancel(); capa.classList.add('rota'); papel.classList.add('rota');
      quitado = true; setTimeout(() => capa.remove(), 1000);
      const fin = { duration: 850, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' };
      for (const { lado, m, cara } of mitades) {
        cara.style.clipPath = corte(lado, lado * 2.5);
        m.animate([{ transform: 'none' }, { transform: `translateX(${lado * 5}%) rotate(${lado * 4}deg)`, offset: 0.2 }, { transform: `translate(${lado * 85}%,45%) rotate(${lado * 38}deg)`, opacity: 1, offset: 0.75 }, { transform: `translate(${lado * 115}%,90%) rotate(${lado * 55}deg)`, opacity: 0 }], fin);
      }
      for (let i = 0; i < 16; i++) {
        const t = nuevo('trozo', capa), x = azar(-0.6, 0.6) * l, y = azar(-0.7, 0.3) * l, y0 = azar(-0.45, 0.45) * l;
        if (i % 3 === 0) t.style.background = '#fffdf5';
        t.animate([{ transform: `translate(0,${y0}px)`, opacity: 1 }, { transform: `translate(${x}px,${y0 + y}px) rotate(${azar(-300, 300)}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${x * 1.3}px,${y0 + y + l * 0.7}px) rotate(${azar(-600, 600)}deg)`, opacity: 0 }], fin);
      }
      velo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
      mostrar();
    };
    abre.quita = () => { if (!quitado) { quitado = true; capa.remove(); } };
    return abre;
  };
})();
