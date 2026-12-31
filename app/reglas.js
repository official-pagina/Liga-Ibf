
// ---------- Reglas del juego ----------
// BETA DE LA BETA (Obed 2026-12-31): true = solo para probar. No salen insignias (beta, perfil y las del mes) ni premios del mes, porque son sorpresa,
// y el aviso dice que se borran las cuentas. EL DÍA DEL REINICIO DE PRUEBA: false, y todo eso se prende
export const PRUEBA = true;
export const LIGAS = [
  { n: 'Bronce', min: 0, img: 'bronce', c: '#e08a4a' },
  { n: 'Plata', min: 400, img: 'plata', c: '#c9ccdb' },
  { n: 'Oro', min: 1200, img: 'oro', c: '#ffc83d' },
  { n: 'Cristal', min: 2800, img: 'cristal', c: '#a77bff' },
  { n: 'Maestro', min: 5200, img: 'maestro', c: '#b6b9cc' },
  { n: 'Campeón', min: 8800, img: 'campeon', c: '#ff5a3c' },
  { n: 'Titán', min: 14000, img: 'titan', c: '#ffcf33' },
  { n: 'Leyenda', min: 22000, img: 'leyenda', c: '#c04bff' },
];
// Leer la Biblia: puntos según los segundos leídos (3 min = 3, 6 min = 6, 10 min = 12)
export const puntosLectura = (s) => (s >= 600 ? 12 : s >= 360 ? 6 : s >= 180 ? 3 : 0);
export const diaMx = (ms = Date.now()) => Math.floor((ms - 6 * 36e5) / 864e5); // día de México
// Días seguidos leyendo la Biblia (miembros.bib = { dia, n, max }): n = los que lleva, max = su mejor racha, con la que se ganan los colores de insignias.
// Las reglas de Firestore revisan la misma cuenta (bibOk). Al quitar una lectura, ese día deja de contar.
export const bibSuma = (o, d) => { const n = o?.dia === d ? o.n : o?.dia === d - 1 ? o.n + 1 : 1; return { dia: d, n, max: Math.max(o?.max || 0, n) }; };
export const bibQuita = (o, d) => { const ini = o.dia - o.n + 1; if (d < ini || d > o.dia) return o; const n = o.dia - d, antes = d - ini; return { ...(n ? { dia: o.dia, n } : { dia: d - 1, n: antes }), max: o.max === o.n ? Math.max(n, antes) : o.max }; };
export const semanaMx = (ms) => Math.floor((diaMx(ms) + 3) / 7); // semana de México (empieza el lunes)
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const TAREAS = [
  { id: 'biblia', n: 'Leer la Biblia', p: 3, porTiempo: true, tipo: 'audio', prueba: 'Un audio de ti leyendo la Biblia en voz alta (hasta 3 minutos por grabación; si lees más, agrega otra parte o sube tu audio completo). Di primero el libro y capítulo. Puntos por tiempo leído: 3 minutos = 3 puntos, 6 minutos = 6 puntos, 10 minutos = 12 puntos.' },
  { id: 'iglesia', n: 'Asistir a la iglesia', p: 10, prueba: 'Una foto tuya tomada en el culto: que se vea tu cara y, detrás, la iglesia con más hermanos. Puede ser de tu galería, pero la app revisa a qué hora se tomó: tiene que ser durante el culto o hasta 1 hora después de que termina (domingo de 10:30 a. m. a 2:00 p. m. y de 7:30 a 10:00 p. m.; miércoles de 7:30 a 10:00 p. m.). Para subirla tienes 1 hora más (hasta 2 horas después de que termina el culto). Vale 10 por cada culto, máximo 3 por semana.' },
  { id: 'evento', n: 'Eventos especiales', p: 20, prueba: 'Una foto tuya en la conferencia, campamento, escuelita de verano u otro evento especial: que se vea tu cara y el lugar donde están reunidos. Solo cuenta en eventos creados o aceptados por un administrador. La app revisa que la foto se haya tomado hoy, en el horario del evento o hasta 1 hora después. Una foto por día: +20 por cada día que asistas.' },
  { id: 'amigo', n: 'Trae a un invitado', p: 15, prueba: 'Una foto tuya con tu invitado, tomada en el culto (puede ser de tu galería, pero tiene que haberse tomado durante el culto o hasta 1 hora después). Escribe solo el nombre de tu invitado. Solo cuenta si viene por PRIMERA VEZ a la iglesia: si ya lo habías traído antes o ya había venido, no cuenta. Vale +15 por cada invitado, hasta 5 por culto. Se sube durante el culto o hasta 2 horas después. Si se descubre alguna trampa, serás sancionado.' },
  { id: 'evangelizar', n: 'Ganancia de almas', p: 20, prueba: 'Una foto tomada el sábado en la salida de Ganancia de almas: con tu grupo, o si fuiste solo, que se vea tu Biblia y la calle a donde fuiste. Solo se sube los sábados (todo el día) y una vez por sábado: +20. Puedes anotar cuántas personas aceptaron a Cristo; es solo para el conteo, no da puntos. Si salen otro día, súbelo en Eventos especiales.' },
  { id: 'alma', n: 'Testificar a alguien', p: 20, prueba: 'Una foto por cada persona a la que le testificaste, tomada ese mismo día (puede ser de tu galería). Solo se abre en tu día de testificar: el sábado, o el día que tú escojas (lo puedes cambiar una vez al mes). Vale +20 por persona, hasta 10 ese día; no cuenta si es la misma persona otra vez (un administrador lo revisa). Si salen a ganar almas otro día, súbelo en Eventos especiales. Si se descubre alguna trampa, serás sancionado.' },
  { id: 'mensaje', n: 'Invitar a un amigo por mensaje', p: 0, cofre: true, prueba: 'Una captura del mensaje donde invitas a un amigo a la iglesia (WhatsApp, Instagram, etc.). Una por amigo, hasta 3 al mes. No da puntos: cuenta para el cofre del mes. Un administrador la revisa.' }, // solo con app/cofre-mes.js prendido
  { id: 'falta', n: 'Faltar sin avisar', p: -5, soloLider: true },
  { id: 'servicio', n: 'Participar en el servicio', p: 10, vieja: true }, // ya no se usa; queda para el historial
];
// Horarios de los cultos + 1 hora extra al terminar (Asistir a la iglesia solo se puede subir dentro de ellos). d: 0 = domingo, 3 = miércoles
export const CULTOS = [
  { id: 'dom-am', n: 'Domingo en la mañana', d: 0, ini: 630, fin: 840 },
  { id: 'dom-pm', n: 'Domingo en la noche', d: 0, ini: 1170, fin: 1320 },
  { id: 'mie', n: 'Miércoles en la noche', d: 3, ini: 1170, fin: 1320 },
];
// Para SUBIRLA hay 1 hora más (hasta 2 horas después de que termina el culto)
export const cultoSubir = (f = new Date()) => { const m = f.getHours() * 60 + f.getMinutes(); return CULTOS.find((c) => c.d === f.getDay() && m >= c.ini && m < c.fin + 60) || null; };
export const cultoAhora = (f = new Date()) => { const m = f.getHours() * 60 + f.getMinutes(); return CULTOS.find((c) => c.d === f.getDay() && m >= c.ini && m < c.fin) || null; };
export const horaCulto = (m) => { const h = Math.floor(m / 60), x = h > 12 ? h - 12 : h; return `${x}:${String(m % 60).padStart(2, '0')} ${h >= 12 ? 'p. m.' : 'a. m.'}`; };
export function sigCulto(f = new Date()) {
  for (let k = 0; k < 8; k++) { const d = new Date(f); d.setDate(d.getDate() + k); const m = k ? -1 : f.getHours() * 60 + f.getMinutes();
    const c = CULTOS.find((c) => c.d === d.getDay() && c.ini > m); if (c) return `${k === 0 ? 'hoy' : k === 1 ? 'mañana' : c.d === 0 ? 'el domingo' : 'el miércoles'} a las ${horaCulto(c.ini)}`; }
  return '';
}
// ---------- Temporadas (Obed 2026-12-23) ----------
// miembros.semMis: última semana con misión (o ya cobrada). mesLey: último mes en que se revisó Leyenda. meses: { m202612: puntos ganados ese mes }
export const TOPE = 22000, CASTIGO = 100, T_SEM = 'Semana sin misiones', T_LEY = 'Reinicio de Leyenda';
export const mesMx = (ms = Date.now()) => { const d = new Date(ms - 6 * 36e5); return d.getUTCFullYear() * 100 + d.getUTCMonth() + 1; };
export const mesAntes = (m = mesMx()) => (m % 100 === 1 ? m - 89 : m - 1);
export const nomMes = (m) => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m % 100 - 1];
export const claveMes = (ms) => `m${mesMx(ms)}`;
export const puntosMes = (u, m) => Math.max(0, Number(u.meses?.[`m${m}`]) || 0);
// Lo que cambia al poner a alguien al día. Sin semMis (cuenta nueva o de antes): empieza limpio, con al menos 7 días de gracia
export function ajuste(u, ahora = Date.now()) {
  const p = u.puntos || 0, sem = semanaMx(ahora), mes = mesMx(ahora);
  if (!Number.isInteger(u.semMis)) return { cambia: true, puntos: p, semMis: Math.min(sem + 1, Math.max(sem, semanaMx((u.creado || 0) + 6 * 864e5))), mesLey: mes, falto: 0, perdio: 0, ley: 0 };
  const falto = Math.max(0, sem - 1 - u.semMis), p1 = Math.max(0, p - CASTIGO * falto), p2 = (u.mesLey || mes) < mes && p1 > TOPE ? TOPE : p1;
  return { cambia: falto > 0 || u.mesLey !== mes, puntos: p2, semMis: Math.max(u.semMis, sem - 1), mesLey: mes, falto, perdio: p - p1, ley: p1 - p2 };
}
export const PUB_MISION = 'Publicar foto de misión'; // +1 al aprobarse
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
