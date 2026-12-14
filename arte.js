// Dibujos (SVG) de cada minijuego
export const ART = {
  trivia: `<defs><radialGradient id="g1" cx=".3" cy=".3"><stop offset="0" stop-color="#b78bff"/><stop offset="1" stop-color="#4c1d95"/></radialGradient></defs>
    <rect width="200" height="200" fill="url(#g1)"/>
    <g fill="#ffffff22"><circle cx="30" cy="40" r="18"/><circle cx="170" cy="160" r="26"/><circle cx="160" cy="35" r="10"/></g>
    <g transform="translate(100 100) rotate(-8)"><path d="M-48-44h96a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14H-10l-26 22 4-22h-16a14 14 0 0 1-14-14v-52a14 14 0 0 1 14-14z" fill="#ffd23f" stroke="#7a4c00" stroke-width="4"/>
    <text x="0" y="16" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="66" fill="#4c1d95">?</text></g>
    <text x="38" y="170" font-family="Lilita One" font-size="34" fill="#ffffff55" transform="rotate(-15 38 170)">?</text>`,
  versiculo: `<defs><radialGradient id="g2" cx=".5" cy=".4"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#c2410c"/></radialGradient></defs>
    <rect width="200" height="200" fill="url(#g2)"/>
    <g stroke="#fff6" stroke-width="5">${[...Array(12)].map((_, i) => `<line x1="100" y1="95" x2="${100 + 120 * Math.cos(i * Math.PI / 6)}" y2="${95 + 120 * Math.sin(i * Math.PI / 6)}"/>`).join('')}</g>
    <path d="M100 70c-20-12-46-14-66-8v86c20-6 46-4 66 8 20-12 46-14 66-8V62c-20-6-46-4-66 8z" fill="#fff8ec" stroke="#7c2d12" stroke-width="4"/>
    <path d="M100 70v86" stroke="#7c2d12" stroke-width="4"/>
    <g stroke="#c2410c88" stroke-width="3" stroke-linecap="round"><path d="M46 84h40M46 96h40M46 108h30M114 84h40M114 96h26M114 108h40"/></g>
    <rect x="114" y="117" width="26" height="9" rx="3" fill="#ffd23f" stroke="#7c2d12" stroke-width="2"/>`,
  libros: `<rect width="200" height="200" fill="#10b981"/><rect width="200" height="200" fill="url(#g3)"/>
    <defs><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ee7b7" stop-opacity=".6"/><stop offset="1" stop-color="#065f46"/></linearGradient></defs>
    <g stroke="#063" stroke-width="3">
      <rect x="40" y="132" width="124" height="24" rx="4" fill="#f43f5e"/><rect x="50" y="108" width="110" height="24" rx="4" fill="#3b82f6"/>
      <rect x="34" y="84" width="118" height="24" rx="4" fill="#f59e0b"/><rect x="56" y="60" width="96" height="24" rx="4" fill="#a855f7"/>
    </g>
    <g fill="#fff9"><rect x="140" y="138" width="10" height="12" rx="2"/><rect x="136" y="114" width="10" height="12" rx="2"/><rect x="128" y="90" width="10" height="12" rx="2"/><rect x="128" y="66" width="10" height="12" rx="2"/></g>
    <g font-family="Lilita One" font-size="18" fill="#fff"><text x="56" y="152">1</text><text x="64" y="128">2</text><text x="48" y="104">3</text><text x="70" y="80">4</text></g>
    <path d="M150 40l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z" fill="#ffd23f"/>`,
  memorama: `<defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9a8d4"/><stop offset="1" stop-color="#9d174d"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#g4)"/>
    <g stroke="#500724" stroke-width="4">
      <rect x="30" y="58" width="60" height="84" rx="10" fill="#7c3aed" transform="rotate(-14 60 100)"/>
      <rect x="110" y="58" width="60" height="84" rx="10" fill="#7c3aed" transform="rotate(14 140 100)"/>
      <rect x="70" y="48" width="60" height="84" rx="10" fill="#fff"/>
    </g>
    <text x="60" y="110" transform="rotate(-14 60 100)" text-anchor="middle" font-family="Lilita One" font-size="34" fill="#ffd23f">?</text>
    <text x="140" y="110" transform="rotate(14 140 100)" text-anchor="middle" font-family="Lilita One" font-size="34" fill="#ffd23f">?</text>
    <text x="100" y="100" text-anchor="middle" font-size="36">🕊️</text><text x="100" y="122" text-anchor="middle" font-family="Nunito Sans" font-weight="900" font-size="12" fill="#9d174d">NOÉ</text>`,
  quien: `<defs><radialGradient id="g5" cx=".5" cy=".35"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient></defs>
    <rect width="200" height="200" fill="url(#g5)"/>
    <circle cx="100" cy="74" r="30" fill="#0f1f4d"/><path d="M48 160c4-36 26-54 52-54s48 18 52 54z" fill="#0f1f4d"/>
    <text x="100" y="88" text-anchor="middle" font-family="Lilita One" font-size="42" fill="#ffd23f">?</text>
    <g transform="translate(138 128) rotate(-30)"><circle r="20" fill="#bfe9ff66" stroke="#fff" stroke-width="6"/><rect x="-4" y="20" width="8" height="26" rx="4" fill="#fff"/></g>
    <g fill="#ffffff55"><circle cx="34" cy="40" r="4"/><circle cx="170" cy="50" r="3"/><circle cx="160" cy="80" r="5"/><circle cx="26" cy="110" r="3"/></g>`,
};
let n = 0;
// Devuelve un <svg> listo para insertar, con ids únicos
export const dibujo = (id, cls = 'art') => { const k = ++n; return `<svg class="${cls}" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">${ART[id].replace(/id="(g\d)"/g, `id="$1_${k}"`).replace(/url\(#(g\d)\)/g, `url(#$1_${k})`)}</svg>`; };
