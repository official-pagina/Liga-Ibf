import { $, esc, toast } from './utiles.js';
import { S, D, render } from './estado.js';
import { oirChats, abrirChat, LOCAL } from './chat.js';
import { marcarRojo, advertenciaRoja } from './perfil.js';
import { normalizar, prohibidoTexto } from '../filtro.js';
import { avisado } from './terminos.js';
import { CIUDADES } from './ciudades.js';
// ---------- Ciudad de cada quien, para el chat local (Obed 2026-12-22) ----------
// miembros.ciudad = { k: 'jal-guadalajara', n: 'Guadalajara', e: 'Jalisco' }. Se cambia una vez cada 30 días,
// para que nadie ande entrando a los chats de otras ciudades. No se muestra en el perfil.
const ESTADOS = [['ags', 'Aguascalientes'], ['bc', 'Baja California'], ['bcs', 'Baja California Sur'], ['camp', 'Campeche'], ['chis', 'Chiapas'], ['chih', 'Chihuahua'], ['cdmx', 'Ciudad de México'], ['coah', 'Coahuila'], ['col', 'Colima'], ['dgo', 'Durango'], ['mex', 'Estado de México'], ['gto', 'Guanajuato'], ['gro', 'Guerrero'], ['hgo', 'Hidalgo'], ['jal', 'Jalisco'], ['mich', 'Michoacán'], ['mor', 'Morelos'], ['nay', 'Nayarit'], ['nl', 'Nuevo León'], ['oax', 'Oaxaca'], ['pue', 'Puebla'], ['qro', 'Querétaro'], ['qroo', 'Quintana Roo'], ['slp', 'San Luis Potosí'], ['sin', 'Sinaloa'], ['son', 'Sonora'], ['tab', 'Tabasco'], ['tamps', 'Tamaulipas'], ['tlax', 'Tlaxcala'], ['ver', 'Veracruz'], ['yuc', 'Yucatán'], ['zac', 'Zacatecas']];
const D30 = 30 * 864e5;
export const esperaCiudad = (u) => Math.max(0, Math.ceil(((u.ciudadFecha || 0) + D30 - Date.now()) / 864e5));
// "Cd. Juárez", "ciudad juarez" y "Ciudad Juárez" son la misma
const claveCiudad = (e, t) => `${e}-${normalizar(t).replace(/^cd\.?\s+/, 'ciudad ').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}`;
const titulo = (t) => t.toLowerCase().replace(/^cd\.?\s+/, 'ciudad ').replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\s(De|Del|La|Las|Los|El|Y)(?=\s)/g, (x) => x.toLowerCase());

// Lista de ciudades: [{ e: 'chis', n: 'Tapachula', la, lo, p }]
const LISTA = Object.entries(CIUDADES).flatMap(([e, t]) => t.split(';').map((x) => { const [n, la, lo, p] = x.split(','); return { e, n, la: +la, lo: -lo, p: +p }; }));
const nomEstado = (e) => ESTADOS.find(([k]) => k === e)?.[1] || '';

// Ciudades más cercanas al teléfono (Obed). Se calcula aquí mismo: la ubicación no se guarda ni se manda a ningún lado.
function cercanas(la, lo) {
  const r = Math.PI / 180, vistas = new Set();
  return LISTA.map((c) => ({ c, km: 6371 * Math.hypot((c.la - la) * r, (c.lo - lo) * r * Math.cos(la * r)) })).filter((x) => x.km < 80)
    .sort((a, b) => (a.km - Math.sqrt(Math.min(a.c.p, 1500)) * 0.2) - (b.km - Math.sqrt(Math.min(b.c.p, 1500)) * 0.2)) // la ciudad grande gana a la colonia de al lado
    .filter(({ c }) => { const k = c.e + c.n; if (vistas.has(k)) return false; vistas.add(k); return true; }).slice(0, 3).map((x) => x.c);
}
const ubicar = () => new Promise((ok, mal) => (navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => ok(p.coords), mal, { timeout: 12000, maximumAge: 6e5 }) : mal(new Error('sin ubicación'))));

export function pedirCiudad(alListo) {
  if ($('#ciupop') || !avisado('ciudad', () => pedirCiudad(alListo))) return;
  const y = S.yo.ciudad, dias = y ? esperaCiudad(S.yo) : 0, v = document.createElement('div'); v.id = 'ciupop'; v.className = 'nivel-pop';
  v.innerHTML = dias ? `<div class="np-caja ciu"><b>📍 ${esc(y.n)}, ${esc(y.e)}</b><p>Podrás cambiar tu ciudad en ${dias} ${dias === 1 ? 'día' : 'días'}.</p><button class="np-x">Cerrar</button></div>`
    : `<form class="np-caja ciu"><b>📍 ¿De qué ciudad eres?</b><small>Sirve para entrar al chat local. No se muestra en tu perfil.</small>
    <div class="ciu-gps"><button type="button" class="ciu-ubi" data-ubi="1"><span>🧭</span><span><b>Buscar con mi teléfono</b><small>Tu ubicación no se guarda</small></span></button></div>
    <label for="ciue">O elige tu estado</label><select id="ciue" required><option value="">Elige tu estado</option>${ESTADOS.map(([k, n]) => `<option value="${k}"${y?.e === n ? ' selected' : ''}>${n}</option>`).join('')}</select>
    <label for="ciun">Ciudad o municipio</label><input id="ciun" required maxlength="40" autocomplete="off" placeholder="Escribe o toca tu ciudad" value="${esc(y?.n || '')}"><div class="ciu-sug"></div>
    <small>Elígela bien: solo se puede cambiar cada 30 días.</small><button class="btn">Guardar</button><button type="button" class="np-x">Cancelar</button></form>`;
  const est = () => v.querySelector('#ciue'), cam = () => v.querySelector('#ciun'), gps = v.querySelector('.ciu-gps');
  // Ciudades de ese estado: las que ya usan otros y las más grandes; al escribir se van filtrando
  const delEstado = (e) => [...new Map([...S.users.filter((u) => u.ciudad?.k.startsWith(`${e}-`)).map((u) => u.ciudad.n), ...LISTA.filter((c) => c.e === e).map((c) => c.n)].map((n) => [claveCiudad(e, n), n])).entries()];
  const sug = () => { const c = v.querySelector('.ciu-sug'); if (!c) return; const e = est().value, t = e && cam().value.trim() ? claveCiudad(e, cam().value).slice(e.length + 1) : ''; const l = e ? delEstado(e).filter(([k]) => { const r = k.slice(e.length + 1); return r !== t && `-${r}`.includes(`-${t}`); }).slice(0, 6) : []; c.innerHTML = l.map(([, n]) => `<button type="button" data-ciu="${esc(n)}">${esc(n)}</button>`).join(''); };
  const buscar = async () => {
    gps.innerHTML = '<p class="ciu-msj">🧭 Buscando tu ciudad…</p>';
    let l = [], ej = false;
    try { const p = await ubicar(); l = cercanas(p.latitude, p.longitude); }
    catch (x) { if (D.demo) { ej = true; l = cercanas(14.9, -92.26); } else { gps.innerHTML = `<p class="ciu-msj">${x?.code === 1 ? 'No diste permiso de usar tu ubicación.' : 'No pudimos encontrar tu ubicación.'} Elige tu ciudad aquí abajo 👇</p>`; return; } }
    if (!l.length) { gps.innerHTML = '<p class="ciu-msj">No encontramos una ciudad cerca. Elígela aquí abajo 👇</p>'; return; }
    gps.innerHTML = `<p class="ciu-msj">${ej ? 'Ejemplo (aquí la página de prueba no pudo ver tu ubicación):' : 'Estás cerca de:'}</p>${l.map((c, i) => `<button type="button" class="ciu-cerca${i ? '' : ' uno'}" data-ciu="${esc(c.n)}" data-est="${c.e}"><span>📍</span><span><b>${esc(c.n)}</b><small>${esc(nomEstado(c.e))}</small></span></button>`).join('')}`;
  };
  v.addEventListener('change', (e) => { if (e.target.id === 'ciue') { cam().value = ''; sug(); } });
  v.addEventListener('input', (e) => { if (e.target.id === 'ciun') sug(); });
  v.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.classList.contains('np-x')) return v.remove(); if (!b) return;
    if (b.dataset.ubi) return buscar();
    if (b.dataset.ciu) { if (b.dataset.est) est().value = b.dataset.est; cam().value = b.dataset.ciu; v.querySelectorAll('.ciu-cerca').forEach((x) => x.classList.toggle('sel', x === b)); sug(); }
  });
  v.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ek = est().value, t = cam().value.split(',')[0].trim().replace(/\s+/g, ' '), mal = prohibidoTexto(t);
    if (!ek) return toast('Elige tu estado');
    if (mal) { marcarRojo(['ciun']); return advertenciaRoja(mal); }
    if (t.length < 3 || /[^\p{L} .'-]/u.test(t)) return toast('Escribe tu ciudad solo con letras');
    // "Comitán" y "Comitán de Domínguez" son la misma, si no hay otra que empiece igual
    let k = claveCiudad(ek, t); const l = delEstado(ek), igual = l.find(([x]) => x === k), larga = igual ? [] : l.filter(([x]) => x.startsWith(`${k}-de-`));
    if (larga.length === 1) k = larga[0][0];
    const ciudad = { k, n: S.users.find((u) => u.ciudad?.k === k)?.ciudad.n || (igual || larga.length === 1 ? (igual || larga[0])[1] : titulo(t)), e: nomEstado(ek) };
    if (y?.k === k) return v.remove();
    const b = v.querySelector('.btn'); b.disabled = true;
    try { await D.perfil(S.yo.uid, { ciudad, ciudadFecha: Date.now() }); S.yo = { ...S.yo, ciudad, ciudadFecha: Date.now() }; oirChats(); v.remove(); render(); toast(`¡Listo! Tu ciudad es ${ciudad.n}`); alListo?.(); }
    catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); b.disabled = false; }
  });
  document.body.append(v);
  if (dias) return; sug();
  navigator.permissions?.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted' && v.isConnected) buscar(); }).catch(() => {}); // si ya dio permiso, sale sola
}
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && S.yo) { if (b.dataset.ciudad === 'chat') pedirCiudad(() => abrirChat(LOCAL)); else if (b.dataset.ciudad) pedirCiudad(); } });
