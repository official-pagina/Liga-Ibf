import { LIGAS } from './reglas.js';
import { dosToques } from './utiles.js';
import { sonar } from './sonidos.js';
// ---------- Animación de cambio de liga (Obed 2026-12-23) ----------
// Subir: sale el escudo anterior, se va alumbrando, se rompe y sale el nuevo.
// Bajar: al contrario, el escudo actual se agrieta, se va cayendo a pedazos y debajo queda el anterior.
// escenaLiga(de, a, abrir): "de" y "a" son números de LIGAS. Al final llama abrir(), que crea la ventana y regresa la <img> donde debe quedar el escudo.
const N = 5, al = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // azar fijo: siempre se rompe igual
const PTS = Array.from({ length: (N + 1) ** 2 }, (_, k) => { const i = k % (N + 1), j = Math.floor(k / (N + 1)), m = (v, s) => (v === 0 || v === N ? v : v + (al(k + s) - 0.5) * 0.72) * (100 / N); return [m(i, 0), m(j, 50)]; });
const PEDAZOS = [], GRIETAS = [];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
  (al(a + 90) > 0.5 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]).forEach((t) => PEDAZOS.push(t.map((k) => PTS[k])));
  [[a, b], [a, c], al(a + 90) > 0.5 ? [a, d] : [b, c]].forEach(([p, q]) => { const P = PTS[p], Q = PTS[q], r = (X) => Math.hypot(X[0] - 50, X[1] - 50); GRIETAS.push(r(P) < r(Q) ? [P, Q] : [Q, P]); });
}
const centro = (t) => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
let enCurso = null;
export function escenaLiga(de, a, abrir) {
  const A = LIGAS[de], B = LIGAS[a];
  if (!A || !B || de === a || matchMedia('(prefers-reduced-motion:reduce)').matches) return void abrir();
  enCurso?.();
  const sube = a > de, v = document.createElement('div'); v.className = `nivel-pop er ${sube ? 'er-sube' : 'er-baja'}`; v.style.setProperty('--ca', A.c); v.style.setProperty('--cb', B.c); v.setAttribute('role', 'img'); v.setAttribute('aria-label', `${sube ? 'Subiste' : 'Bajaste'} de ${A.n} a ${B.n}`);
  const src = (L) => `escudos/${L.img}.png`;
  v.innerHTML = `<div class="er-c"><i class="er-luz"></i><img class="er-b" src="${src(B)}" alt=""><div class="er-a"><img src="${src(A)}" alt=""><img class="er-br" src="${src(A)}" alt="">
    <svg viewBox="0 0 100 100" style="-webkit-mask-image:url(${src(A)});mask-image:url(${src(A)})">${GRIETAS.map(([p, q]) => `<path pathLength="1" d="M${p.map((n) => n.toFixed(1))}L${q.map((n) => n.toFixed(1))}"/>`).join('')}</svg></div>
    ${PEDAZOS.map((t) => `<img class="er-p" src="${src(A)}" alt="" style="clip-path:polygon(${t.map((p) => `${p[0].toFixed(1)}% ${p[1].toFixed(1)}%`).join(',')});transform-origin:${centro(t).map((n) => `${n.toFixed(1)}%`).join(' ')}">`).join('')}</div>
    <p class="er-t er-ta">${A.n}</p><p class="er-t er-tb">${B.n}</p>`;
  document.body.append(v); const calla = sonar(sube ? 'escudo-sube' : 'escudo-baja');
  const $ = (s) => v.querySelector(s), an = (e, k, o) => e.animate(k, { fill: 'both', easing: 'ease-out', ...o }), c = $('.er-c'), T = c.offsetWidth;
  const ROMPE = sube ? 2000 : 1500, FIN = sube ? 3700 : 4300, relojes = [];
  // Entra el escudo que tenías y las grietas crecen del centro hacia afuera
  an($('.er-a'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,1.4,.4,1)' });
  an($('.er-ta'), [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: ROMPE });
  v.querySelectorAll('path').forEach((p, k) => { const r = Math.hypot(GRIETAS[k][0][0] - 50, GRIETAS[k][0][1] - 50) / 70; an(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: 650 + r * (ROMPE - 1000) }); });
  const tiembla = (n, f) => Array.from({ length: n }, (_, k) => ({ transform: k === 0 || k === n - 1 ? 'none' : `translate(${(k % 2 ? 1 : -1) * f * (k / n) * T}px,${(k % 3 - 1) * f * 0.5 * (k / n) * T}px) rotate(${(k % 2 ? 1 : -1) * f * 60 * (k / n)}deg)` }));
  an(c, tiembla(16, sube ? 0.028 : 0.02), { duration: ROMPE - 700, delay: 700, easing: 'linear' });
  an($('.er-a'), [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: ROMPE, fill: 'forwards' });
  if (sube) {
    an($('.er-br'), [{ opacity: 0 }, { opacity: 1 }], { duration: ROMPE - 500, delay: 500, easing: 'ease-in' });
    an($('.er-luz'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.9, transform: 'scale(1)', offset: 0.55, easing: 'ease-out' }, { opacity: 1, transform: 'scale(2.1)', offset: 0.68 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 3000, delay: 400, easing: 'ease-in' });
    an($('.er-b'), [{ opacity: 0, transform: 'scale(.3)', filter: 'brightness(4)' }, { opacity: 1, transform: 'scale(1.14)', filter: 'brightness(1.8)', offset: 0.55 }, { opacity: 1, transform: 'none', filter: 'brightness(1)' }], { duration: 850, delay: ROMPE });
  } else {
    an($('.er-b'), [{ opacity: 0, filter: 'brightness(.35)' }, { opacity: 1, filter: 'brightness(.5)', offset: 0.45 }, { opacity: 1, filter: 'brightness(1)' }], { duration: 2200, delay: ROMPE + 300, easing: 'linear' });
  }
  an($('.er-tb'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: sube ? ROMPE + 500 : FIN - 900 });
  v.querySelectorAll('.er-p').forEach((p, k) => {
    const [x, y] = centro(PEDAZOS[k]).map((n) => n - 50), z = al(k + 7), g = (al(k + 33) - 0.5) * 900;
    an(p, [{ visibility: 'hidden' }, { visibility: 'visible' }], { duration: 1, delay: ROMPE, fill: 'both' });
    if (sube) { // sale disparado y luego cae
      const f = T * (0.018 + z * 0.014), X = x * f, Y = y * f;
      an(p, [{ transform: 'none', opacity: 1, filter: 'brightness(3)' }, { transform: `translate(${X * 0.75}px,${Y * 0.75 - 20}px) rotate(${g * 0.5}deg)`, opacity: 1, filter: 'brightness(1.5)', offset: 0.45 }, { transform: `translate(${X}px,${Y + T * 0.75}px) rotate(${g}deg) scale(.6)`, opacity: 0, filter: 'brightness(1)' }], { duration: 1150, delay: ROMPE, easing: 'cubic-bezier(.15,.7,.5,1)' });
    } else { // se despega de una esquina y se cae; los de la orilla primero
      const d = ROMPE + (1 - Math.min(1, Math.hypot(x, y) / 62)) * 1150 + z * 420, H = innerHeight * 0.62;
      an(p, [{ transform: 'scale(.94)', opacity: 1, easing: 'ease-in-out' }, { transform: `translate(${x * 0.05}px,3px) rotate(${g * 0.03}deg) scale(.94)`, opacity: 1, offset: 0.25, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x * T * 0.004}px,${H}px) rotate(${g * 0.6}deg)`, opacity: 1, offset: 0.92 }, { transform: `translate(${x * T * 0.004}px,${H * 1.1}px) rotate(${g * 0.65}deg)`, opacity: 0 }], { duration: 1050, delay: d, easing: 'linear' });
    }
  });
  // Al final (o si toca la pantalla) se abre la ventana y el escudo vuela a su lugar
  const fin = (rapido) => {
    if (!enCurso) return; enCurso = null; relojes.forEach(clearTimeout); v.classList.add('er-fin');
    const img = abrir(), b = $('.er-b'); if (rapido) { calla(); return v.remove(); }
    if (!img?.isConnected) return void an(v, [{ opacity: 1 }, { opacity: 0 }], { duration: 350 }).finished.catch(() => {}).then(() => v.remove());
    b.getAnimations().forEach((x) => x.finish()); // para medir el escudo ya quieto
    const z = img.closest('.nivel-pop'), r0 = b.getBoundingClientRect(); // la ventana entra creciendo: se mide sin esa animación
    const suyas = z ? z.getAnimations({ subtree: true }).filter((x) => x.playState === 'running') : []; suyas.forEach((x) => { x.pause(); x.dataT = x.currentTime; try { x.finish(); } catch { /* la que no termina */ } });
    const r1 = img.getBoundingClientRect(); suyas.forEach((x) => { x.currentTime = x.dataT; x.play(); });
    img.style.visibility = 'hidden';
    an(b, [{ transform: 'none' }, { transform: `translate(${r1.x + r1.width / 2 - r0.x - r0.width / 2}px,${r1.y + r1.height / 2 - r0.y - r0.height / 2}px) scale(${r1.width / r0.width})` }], { duration: 480, easing: 'cubic-bezier(.3,0,.2,1)' }).finished.catch(() => {}).then(() => { img.style.visibility = ''; v.remove(); });
  };
  enCurso = () => fin(true);
  relojes.push(setTimeout(fin, FIN));
  relojes.push(setTimeout(() => dosToques(v, () => fin(true)), 300)); // el toque con que llegó aquí no cuenta
}
