// Vista previa: publicaciones y estados de ejemplo, con dibujos en lugar de fotos
const svg = (a)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240" width="720" height="480">${a}</svg>`;
const F = {
fog:svg(`<defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#0b1638"/><stop offset="1" stop-color="#3b2a5e"/></linearGradient><radialGradient id="h"><stop stop-color="#ffb347" stop-opacity=".85" /><stop offset="1" stop-color="#ff7a1a" stop-opacity="0" /></radialGradient></defs><path fill="url(#n)" d="M0 0h360v240H0z"/>${[...Array(34)].map((_,i)=>`<circle cx="${i*67%360}" cy="${i*37%115}" r="${i%3?.9:1.6}" fill="#fff"/>`).join('')}<path fill="#141a38" d="M0 150l30-60 26 60 24-80 34 80 30-50 26 50h60l26-60 28 60 26-84 30 84 20-46v60H0z"/><path fill="#1c1730" d="M0 172q180-22 360 0v68H0z"/><circle cx="180" cy="178" r="100" fill="url(#h)"/><path fill="#ff7a1a" d="M180 122q32 34 20 62h-40q-12-24 6-38 2 12 8 12 8-14 6-36z"/><path fill="#ffd34d" d="M181 150q16 18 9 35h-20q-6-14 5-22 2 6 4 4z"/><path stroke="#6b3d1e" stroke-width="9" stroke-linecap="round" d="M150 194l60-10M150 184l60 10"/>${[66,108,252,294].map((x,i)=>`<g fill="#0c0a1c"><circle cx="${x}" cy="${158+i%2*4}" r="11" /><path d="M${x-19} 212q0-40 19-40t19 40z"/></g>`).join('')}`),
ama:svg(`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#4c3a9e"/><stop offset=".5" stop-color="#f0719a"/><stop offset=".8" stop-color="#ffc46b"/></linearGradient></defs><path fill="url(#a)" d="M0 0h360v240H0z"/><circle cx="205" cy="140" r="30" fill="#fff3c4"/><path fill="#a0508f" d="M0 170l70-60 50 42 60-56 70 62 50-36 60 44v74H0z"/><path fill="#5b2f73" d="M0 196l60-30 80 26 80-34 70 30 70-22v74H0z"/><path fill="#2a1845" d="M0 220q90-30 190-10t170-6v36H0z"/><path stroke="#1b0f30" stroke-width="6" d="M92 214v-72M70 163h44"/>`),
bib:svg(`<path fill="#7a4a2b" d="M0 0h360v240H0z"/>${[40,95,150,205].map(y=>`<path stroke="#5f371e" stroke-width="3" d="M0 ${y}h360"/>`).join('')}<path fill="#1d1420" d="M58 66h244v140H58z"/><path fill="#fdf6e3" d="M180 74q-60-18-114 0v124q54-16 114 0 60-16 114 0V74q-54-18-114 0z"/><path stroke="#cdbfa0" stroke-width="3" d="M180 74v124"/>${[92,106,120,134,148,162,176].map(y=>`<path stroke="#a99b80" stroke-width="3" d="M82 ${y}q42-8 84 0M194 ${y}q42-8 84 0"/>`).join('')}<path fill="#ffd34d" opacity=".6" d="M194 114q42-8 84 0v14q-42-8-84 0z"/><circle cx="326" cy="52" r="36" fill="#f3f0ff"/><circle cx="326" cy="52" r="26" fill="#4a2c1a"/>`)};

const uri = (x) => `data:image/svg+xml,${encodeURIComponent(x).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}`;

// Fotos de misiones de ejemplo (dibujos, sin personas reales), para probar los avisos (Obed 2026-12-23)
const persona=(x,y,k,piel,ropa,pelo)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-46 120q0-66 46-66t46 66z" fill="${ropa}"/><circle r="32" cy="20" fill="${piel}"/><path d="M-33 16q0-36 33-36t33 36q-14-16-33-16t-33 16z" fill="${pelo}"/><circle cx="-11" cy="22" r="3.4" fill="#222"/><circle cx="11" cy="22" r="3.4" fill="#222"/><path d="M-10 34q10 9 20 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const svgM = (a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" width="900" height="570">${a}</svg>`;
const MIS = { iglesia: svgM(`<rect width="600" height="380" fill="#6b4a2f"/><path d="M0 0h600v210H0z" fill="#e9d3a8"/><path d="M292 30h16v44h36v16h-36v80h-16V90h-36V74h36z" fill="#7a4a1e"/>${[70,170,430,530].map((x,i)=>persona(x,170,.7,['#c98f63','#e0ad83'][i%2],['#7c3aed','#0f766e','#b45309','#1d4ed8'][i],'#2b1a10')).join('')}${persona(300,170,1.7,'#d39a6c','#dc2626','#1d120b')}`), amigo: svgM(`<rect width="600" height="380" fill="#bfe3f7"/><path d="M170 380V150l130-90 130 90v230z" fill="#f3e6cc"/><path d="M294 10h12v18h16v11h-16v26h-12V39h-16V28h16z" fill="#7a4a1e"/><path d="M0 330h600v50H0z" fill="#9aa3ad"/>${persona(220,165,1.6,'#d39a6c','#dc2626','#1d120b')}${persona(385,165,1.6,'#e0ad83','#0ea5e9','#5a3416')}`), alma: svgM(`<rect width="600" height="380" fill="#cdeac0"/><circle cx="500" cy="90" r="80" fill="#4d9a57"/><path d="M490 120h20v170h-20z" fill="#7a4a1e"/><path d="M0 280h600v100H0z" fill="#79b86b"/>${persona(200,165,1.6,'#d39a6c','#dc2626','#1d120b')}${persona(400,165,1.6,'#b97a50','#64748b','#1d120b')}<rect x="270" y="310" width="60" height="42" rx="4" fill="#3b2314"/><path d="M297 317h6v8h7v5h-7v14h-6v-14h-7v-5h7z" fill="#ffc83d"/>`) };
export function pubsDemo() {
  const h = 36e5, t = Date.now(), fotosPub = {}, r = (s) => Object.fromEntries([...s].map((x, i) => [`u${i + 1}`, +x]).filter(([, x]) => x >= 0));
  const P = (id, uid, hs, texto, reac, f) => { if (f) fotosPub[`publicaciones/${id}`] = uri(F[f]); return { id, uid, texto, foto: !!f, fecha: t - hs * h, pub: t - hs * h, estado: 'activo', reac: r(reac) }; };
  const E = (id, uid, hs, texto, reac, f, fondo = 1) => { if (f) fotosPub[`estados/${id}`] = uri(F[f]); return { id, uid, texto, fondo, foto: !!f, fecha: t - hs * h, pub: t - hs * h, hasta: t - hs * h + 24 * h, estado: 'activo', reac: r(reac) }; };
  const pubs = [
    P('p0', 'u0', 22, '«Dios es fiel»', '1..0.2..3...1'),
    P('p1', 'u6', 1, '¡Qué noche en la fogata! Gracias a todos los que fueron 🔥', '222113302', 'fog'),
    P('p2', 'u1', 2, '«Todo lo puedo en Cristo que me fortalece.»\nFilipenses 4:13', '0110311'),
    P('p3', 'u13', 4, '¡Hoy fueron 12 a Ganancia de almas! Dios es bueno 🙌', '3332313'),
    P('p4', 'u5', 5, '«Jehová es mi pastor; nada me faltará.»\nSalmos 23:1', '01101'),
    P('p5', 'u14', 8, '«Mira que te mando que te esfuerces y seas valiente.»\nJosué 1:9', '222301'),
    P('p6', 'u15', 20, 'Gracias a Dios por llegar hasta aquí. ¡Sigan adelante, sí se puede!', '33221103'),
    P('p7', 'u7', 26, 'Leyendo Salmos en la mañana 📖', '1100', 'bib'),
    P('p8', 'u9', 30, '¿Quién va el sábado a Ganancia de almas? 🙋', '333'),
    P('p9', 'u12', 50, 'Amaneciendo con gratitud ☀️', '1101', 'ama'),
  ];
  const estados = [E('s1', 'u1', 3, 'Buenos días, familia ☀️', '10', 'ama'), E('s2', 'u1', 2, '¡Hoy hay reunión! 🙌', '', '', 2), E('s3', 'u9', 5, 'Oren por mi examen de mañana 🙏', '00', '', 3), E('s4', 'u6', 9, 'Mi rato con Dios', '1', 'bib')];
  pubs.forEach((p, i) => { p.esc = ![2, 4, 8].includes(i); }); // unas con escudo y otras solo color
  // Por revisar, para probar el panel del líder
  pubs.push({ ...P('p10', 'u8', 0.5, 'Así quedó la fogata', '', 'fog'), pub: 0, estado: 'revision' });
  // Tus fotos de misiones: una aprobada, una en proceso y un estado rechazado
  const M = (l, k, id, mision, hs, texto, d) => { fotosPub[`${k}/${id}`] = uri(MIS[mision]); l.push({ id, uid: 'u0', texto, foto: true, esc: true, fondo: 1, fecha: t - hs * h, reac: {}, mision, ...d }); };
  M(pubs, 'publicaciones', 'mi1', 'iglesia', 0.2, '⛪ En la casa de Dios', { pub: 0, estado: 'revision' });
  M(pubs, 'publicaciones', 'mi2', 'amigo', 3, '🤝 Traje a un invitado a la iglesia', { pub: t - h, estado: 'activo' });
  M(estados, 'estados', 'mi3', 'alma', 2, '🗣️ Hoy le hablé de Jesús a alguien', { pub: 0, hasta: 0, estado: 'no', motivo: 'Sale alguien sin permiso' });
  return { pubs, estados, fotosPub };
}
