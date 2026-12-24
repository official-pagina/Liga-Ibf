// Efectos de la rifa: la sala navideña de fondo (sala.webp), con la chimenea y las luces que parpadean, y el papelito que se rompe.
// Va en el <head> de index.html y un-telefono.html. Si se quita esa línea, la rifa sigue funcionando con su fondo de antes y sin animación.
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
html{background:#1a0a05;--fuego:235px}
html body,html body:has(.juego){background:#1a0a05;color:#fff}
#sala{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:0;overflow:hidden;pointer-events:none}
#sala svg{display:block;width:100%;height:100%}
#sala .luz{animation:luz 2.4s ease-in-out infinite alternate}
@keyframes luz{from{opacity:.1}}
#sala .lumbre{animation:lumbre 2.6s ease-in-out infinite}
@keyframes lumbre{0%,100%{opacity:.55}30%{opacity:1}55%{opacity:.4}80%{opacity:.85}}
/* El contenido va delante, y abajo se deja libre el lugar de los regalos; si los papelitos no caben, bajan sobre él en vez de cortarse. */
#app,body>header,#mesa{position:relative;z-index:1}
#app:not(.juego){place-items:start center;padding:clamp(20px,6vh,60px) 16px calc(var(--fuego) + 25px)}
#mesa{flex:1 1 0;padding-bottom:calc(var(--fuego) + 14px)}
#mesa button{box-shadow:0 3px 8px #0009}
header h1,header p{text-shadow:0 2px 6px #000}
header button{background:#3a0a12;border-color:#ffd04a;color:#fff}
.capa{background:#1a0a05c4}
@media(max-height:740px){html{--fuego:185px}}
@media(min-width:700px){html{--fuego:min(26vh,200px)}}
@media(min-width:700px) and (min-height:1000px){html{--fuego:270px}}
@media(max-height:500px){html{--fuego:34px}}
/* Papelito que crece y se rompe */
#rompe{position:fixed;inset:0;z-index:4;overflow:hidden}
#rompe.rota{pointer-events:none}
#rompe .velo{position:absolute;inset:0;background:#1a0a05c4}
#rompe .papel{position:absolute;left:calc(50% - var(--l)/2);top:calc(50% - var(--l)/2);width:var(--l);height:var(--l);filter:drop-shadow(0 10px 22px #000a)}
#rompe .mitad,#rompe .cara{position:absolute;inset:0}
#rompe .cara{display:grid;place-items:center;color:var(--t);font:800 calc(var(--l)*.36)/1 Nunito,system-ui,sans-serif;background:linear-gradient(135deg,transparent 50%,#0000001f 50%),linear-gradient(90deg,transparent 49.6%,#ffffff59 49.6% 50.4%,transparent 50.4%),linear-gradient(transparent 49.6%,#ffffff59 49.6% 50.4%,transparent 50.4%),var(--p)}
#rompe .papel.rota .mitad{background:#fffdf5}
#rompe .trozo{position:absolute;left:50%;top:50%;width:14px;height:11px;background:var(--p)}
@media(prefers-reduced-motion:reduce){#sala *{animation:none!important}}`;
  document.head.append(estilo);

  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const azar = (a, b) => a + Math.random() * (b - a);

  // ---------- Sala navideña ----------
  // La imagen mide 1199 × 1312 en estas medidas. Los focos van encima de los del árbol y la guirnalda.
  const FOCOS = [[384, 84, 60], [345, 180, 16], [420, 270, 16], [300, 330, 16], [400, 375, 16], [470, 460, 16], [270, 470, 16], [370, 540, 16], [225, 620, 16], [330, 610, 16], [520, 690, 16], [410, 640, 16], [200, 740, 16], [300, 700, 16], [390, 790, 16], [560, 800, 16], [240, 800, 16], [610, 440, 16], [690, 445, 16], [770, 440, 16], [860, 440, 16], [950, 437, 16], [1060, 460, 16], [740, 110, 16], [900, 110, 16], [720, 250, 16], [910, 270, 16], [816, 305, 16], [60, 50, 14], [160, 80, 14], [250, 110, 14], [1159, 540, 24]];
  function sala() {
    const e = document.createElement('div');
    e.id = 'sala'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><defs>
<radialGradient id="sLuz"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".3" stop-color="#ffc050" stop-opacity=".5"/><stop offset="1" stop-color="#ffa030" stop-opacity="0"/></radialGradient>
<radialGradient id="sLumbre"><stop offset="0" stop-color="#ff9a2a" stop-opacity=".6"/><stop offset=".5" stop-color="#ff7a10" stop-opacity=".22"/><stop offset="1" stop-color="#ff7a10" stop-opacity="0"/></radialGradient>
<linearGradient id="sSombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a05" stop-opacity=".72"/><stop offset=".6" stop-color="#1a0a05" stop-opacity=".42"/><stop offset=".8" stop-color="#1a0a05" stop-opacity="0"/></linearGradient></defs>
<image href="sala.webp" width="1199" height="1312" preserveAspectRatio="none"/>
<rect id="sombra" fill="url(#sSombra)"/>
<circle class="lumbre" cx="850" cy="775" r="210" fill="url(#sLumbre)"/>
${FOCOS.map(([x, y, r], i) => `<circle class="luz" style="animation-delay:-${(i * 1.7 % 4.8).toFixed(1)}s" cx="${x}" cy="${y}" r="${r}" fill="url(#sLuz)"/>`).join('')}</svg>`;
    const svg = e.firstChild, sombra = svg.querySelector('#sombra');
    // En celular se ve el árbol completo; en pantalla ancha, la chimenea y los regalos.
    const mide = () => {
      const forma = innerWidth / innerHeight, alta = forma < 1199 / 1312;
      const w = alta ? 1312 * forma : 1199, h = alta ? 1312 : 1199 / forma;
      const x = alta ? Math.min(Math.max(0, 385 - w / 2), 1199 - w) : 0, y = alta ? 0 : (1312 - h) * 0.75;
      svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
      for (const [k, v] of Object.entries({ x: 0, y, width: 1199, height: h })) sombra.setAttribute(k, v);
    };
    mide(); addEventListener('resize', mide);
    return e;
  }
  document.addEventListener('DOMContentLoaded', () => document.body.prepend(sala()));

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
