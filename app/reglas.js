
// ---------- Reglas del juego ----------
export const LIGAS = [
  { n: 'Bronce', min: 0, img: 'bronce', c: '#e08a4a' },
  { n: 'Plata', min: 200, img: 'plata', c: '#c9ccdb' },
  { n: 'Oro', min: 600, img: 'oro', c: '#ffc83d' },
  { n: 'Cristal', min: 1400, img: 'cristal', c: '#a77bff' },
  { n: 'Maestro', min: 2600, img: 'maestro', c: '#b6b9cc' },
  { n: 'Campeón', min: 4400, img: 'campeon', c: '#ff5a3c' },
  { n: 'Titán', min: 7000, img: 'titan', c: '#ffcf33' },
  { n: 'Leyenda', min: 11000, img: 'leyenda', c: '#c04bff' },
];
export const TAREAS = [
  { id: 'biblia', n: 'Leer la Biblia', p: 5, tipo: 'audio', prueba: 'Un audio de ti leyendo la Biblia en voz alta (hasta 3 minutos por grabación; si lees más, agrega otra parte o sube tu audio completo). Di primero el libro y capítulo.' },
  { id: 'iglesia', n: 'Asistir a la iglesia', p: 10, prueba: 'Una foto tuya en la iglesia.' },
  { id: 'servicio', n: 'Participar en el servicio', p: 10, prueba: 'Una foto tuya participando en el servicio.' },
  { id: 'amigo', n: 'Traer a un amigo', p: 15, prueba: 'Una foto con tu invitado.' },
  { id: 'evangelizar', n: 'Salir a ganar almas', p: 20, prueba: 'Una foto con tu grupo.' },
  { id: 'alma', n: 'Testificar a alguien', p: 20, prueba: 'Una foto testificándole a esa persona. Cuenta el testificar.' },
  { id: 'falta', n: 'Faltar sin avisar', p: -5, soloLider: true },
];
export const COLORES = ['#8b5cf6', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#14b8a6', '#64748b'];
export const DIVS = ['III', 'II', 'I'];
export const EMOJIS = ['', '🙂', '😎', '🔥', '⚡', '🦁', '🦅', '☀️', '⭐', '🎮', '⚽', '🎸', '📖', '🙏', '💪', '👑'];

export function liga(p) {
  p = Math.max(0, p || 0);
  let i = 0;
  while (i < LIGAS.length - 1 && p >= LIGAS[i + 1].min) i++;
  const L = LIGAS[i];
  if (i === LIGAS.length - 1) return { ...L, i, div: '', nombre: L.n, pct: 100, sig: null, falta: 0 };
  const top = LIGAS[i + 1].min, span = (top - L.min) / 3;
  const d = Math.min(2, Math.floor((p - L.min) / span));
  const desde = Math.round(L.min + span * d), hasta = Math.round(L.min + span * (d + 1));
  const sig = d < 2 ? `${L.n} ${DIVS[d + 1]}` : (i + 1 === LIGAS.length - 1 ? LIGAS[i + 1].n : `${LIGAS[i + 1].n} III`);
  return { ...L, i, div: DIVS[d], nombre: `${L.n} ${DIVS[d]}`, pct: Math.round((p - desde) / (hasta - desde) * 100), sig, falta: hasta - p };
}
