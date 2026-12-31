import { vFondosGanados, fondoGanado } from './cofre-mes.js';
import { fondoCofre, nombreFondo, urlFondo } from './cofre-cartas.js';
import { mesUno, insigniaUno } from './premios.js';
import { seguro } from './seguro.js';
import { liga, LIGAS, nomMes } from './reglas.js';
import { $, esc, img, av, toast, fecha } from './utiles.js';
import { S, D, render } from './estado.js';
import { revisable, oculta, cerrado, esNueva } from './acceso.js';
import { abrirSec, amigosDe, recomendados, tarjeta } from './comunidad.js';
import { MOTIVOS } from './fotos.js';
import { avisado } from './terminos.js';
import { prohibidoTexto } from '../filtro.js';
// ---------- Publicaciones y estados (Obed 2026-12-22) ----------
// Publicaciones: las ve toda la comunidad y se quedan. Estados: solo tus amigos, 24 horas.
// El texto sale al momento (pasa por el filtro); las fotos salen cuando un líder las aprueba. Cada tarjeta lleva el fondo de la liga de quien publica.
// Las fotos van en un documento aparte para no volver a descargarlas con cada reacción.
export const REAC = ['🙏', '❤️', '🔥', '🙌'];
const PUB = 'publicaciones', EST = 'estados', H24 = 864e5;
const MAX = { [PUB]: { n: 400, dia: 5 }, [EST]: { n: 140, dia: 10 } };
const SIN_PERMISO = 'Sale alguien sin permiso'; // no cuenta como falta
const RAZONES = ['Foto o texto inapropiado', 'Es una burla o falta de respeto', 'No es de la iglesia o es publicidad', 'Otra cosa'];
const quien = (uid) => S.users.find((u) => u.uid === uid) || (S.yo?.uid === uid ? S.yo : null);
const vivo = (e) => e.pub > 0 && e.hasta > Date.now();
export const hace = (t) => { const m = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.floor(m / 60)} h` : m < 10080 ? `hace ${Math.floor(m / 1440)} d` : fecha(t); };

// ---------- Conexión con los datos ----------
let limite = 20, offPubs = null;
const oirPubs = () => { offPubs?.(); offPubs = D.onPubs((l) => { S.pubs = l; render(); }, limite) || null; };
export function escucharPubs() {
  limite = 20; oirPubs();
  const offs = [D.onMisPubs((l) => { S.misPubs = l; render(); }), D.onEstados((l) => { S.estados = l; render(); }), D.onPubRev((l) => { S.pubRev = l.filter((p) => revisable(p.uid)); render(); })];
  return () => { offPubs?.(); offPubs = null; offs.forEach((f) => f?.()); S.pubs = S.misPubs = S.estados = S.pubRev = undefined; fotos.clear(); };
}

// Si la publicación es vieja y no está en la lista de Comunidad, carga más (hasta 100) para poder verla entre las demás
export async function cargarHasta(id) {
  const esta = () => (S.pubs || []).some((p) => p.id === id);
  while (!esta() && (S.pubs || []).length >= limite && limite < 100) {
    const antes = S.pubs; limite += 20; oirPubs();
    for (let k = 0; k < 30 && S.pubs === antes; k++) await new Promise((r) => setTimeout(r, 100));
  }
  return esta();
}

// Fotos: se piden una vez y quedan en memoria
const fotos = new Map(), FOTO_OK = /^(data:image\/jpeg;base64,[A-Za-z0-9+/=]+|data:image\/svg\+xml[^"'<>]*)$/;
let repinta = 0;
function foto(k, id) {
  const c = `${k}/${id}`;
  if (!fotos.has(c)) {
    fotos.set(c, null);
    D.fotoPub(k, id).then((f) => { fotos.set(c, FOTO_OK.test(f || '') ? f : ''); clearTimeout(repinta); repinta = setTimeout(() => { render(); alLlegar?.(c); }, 60); })
      .catch((x) => { console.error(x); fotos.set(c, ''); });
  }
  return fotos.get(c);
}
let alLlegar = null; // el visor de estados espera aquí su foto

// ---------- Tarjeta ----------
const total = (p, i) => Object.values(p.reac || {}).filter((x) => x === i).length;
function vReac(k, p) { return `<div class="pb-re">${REAC.map((r, i) => `<button data-pbre="${i}" data-k="${k}" data-id="${esc(p.id)}" class="${p.reac?.[S.yo.uid] === i ? 'mi' : ''}" aria-label="Reaccionar ${r}">${r} ${total(p, i) || ''}</button>`).join('')}</div>`; }
// Quién reaccionó (Obed): botón debajo de las reacciones, en las tuyas y en las de otros; abre la lista con filtro por reacción
const reaccionaron = (p) => { // primero tú, luego tus amigos y después los demás
  const am = new Set(amigosDe(S.yo.uid)), n = (u) => (u.uid === S.yo.uid ? 0 : am.has(u.uid) ? 1 : 2);
  return Object.entries(p.reac || {}).map(([uid, i]) => ({ u: quien(uid), i })).filter((x) => x.u && REAC[x.i]).sort((a, b) => n(a.u) - n(b.u) || a.u.nombre.localeCompare(b.u.nombre));
};
function vQuienes(p) {
  const l = reaccionaron(p); if (!l.length) return '';
  const nom = (u) => (u.uid === S.yo.uid ? 'Tú' : esc(u.nombre.split(' ')[0])), resto = l.length - 2;
  return `<button class="pb-qn" data-pbquienes="${esc(p.id)}" aria-label="Ver quién reaccionó"><span class="pb-qa">${l.slice(0, 3).map((x) => av(x.u)).join('')}</span><span class="pb-qt">${l.length === 1 ? nom(l[0].u) : resto > 0 ? `${nom(l[0].u)}, ${nom(l[1].u)} y ${resto} más` : `${nom(l[0].u)} y ${nom(l[1].u)}`}</span><b>Ver ›</b></button>`;
}
function verQuienes(p) {
  const l = reaccionaron(p), v = document.createElement('div'); let f = -1; v.className = 'nivel-pop pb-qv';
  const pinta = () => {
    const t = REAC.map((r, i) => [i, r, l.filter((x) => x.i === i).length]).filter((x) => x[2]);
    v.innerHTML = `<div class="np-caja" role="dialog" aria-label="Quién reaccionó"><div class="pb-qh"><b>Reacciones</b><button data-q="x" aria-label="Cerrar">✕</button></div>
      <div class="pb-qf"><button data-q="-1" class="${f < 0 ? 'on' : ''}">Todas ${l.length}</button>${t.map(([i, r, n]) => `<button data-q="${i}" class="${f === i ? 'on' : ''}">${r} ${n}</button>`).join('')}</div>
      <div class="pb-ql">${l.filter((x) => f < 0 || x.i === f).map(({ u, i }) => `<button data-ver="${esc(u.uid)}">${av(u)}<span><b>${esc(u.nombre)}${u.uid === S.yo.uid ? ' (tú)' : ''}</b><small>${esc(liga(u.puntos).nombre)}</small></span><i>${REAC[i]}</i></button>`).join('')}</div></div>`;
  };
  v.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.dataset.q === 'x') return v.remove(); if (!b) return;
    if (b.dataset.q) { f = +b.dataset.q; pinta(); } else if (b.dataset.ver) { v.remove(); document.querySelector('.pf-pubver')?.remove(); } // el perfil lo abre eventos.js
  });
  document.body.append(v); pinta();
}
document.addEventListener('click', (e) => { // sirve en Comunidad, en Mi liga y en la ventana del perfil
  const b = e.target.closest('[data-pbquienes]'); if (!b || !S.yo) return;
  const p = [...(S.pubs || []), ...(S.misPubs || []), ...Object.values(S.pubsUid || {}).flat()].find((x) => x.id === b.dataset.pbquienes); if (p) verQuienes(p);
});
// Fondo de la publicación: el que escogió (p.fondoLiga, de una liga que ya tiene) o, si no escogió, el de su liga de ahora
export const fondoDe = (p, u) => { const L = liga(u.puntos || 0); return LIGAS[Number.isInteger(p.fondoLiga) && p.fondoLiga >= 0 && p.fondoLiga <= L.i ? p.fondoLiga : L.i]; };
export function vPub(p, { muestra = '', sinMenu = false } = {}) {
  const u = quien(p.uid); if (!u) return '';
  const L = liga(u.puntos), G = fondoDe(p, u), f = p.foto ? (muestra || foto(PUB, p.id)) : '', largo = p.texto.length > 110 ? ' largo' : '';
  const uno = mesUno(p), fc = uno ? '' : fondoCofre(p); // fc: fondo ganado en un cofre
  return `<article class="pb lg-${G.img}${uno ? ' n1' : ''}${p.foto ? ' confoto' : ''}${fc ? ' concofre' : ''}" data-pub="${esc(p.id)}"><div class="pb-in"${fc ? ` style="--lx:url(${urlFondo(fc)})"` : ''}>${p.esc && !uno && !fc ? `<img class="pb-esc" src="escudos/${G.img}.png" decoding="sync" alt=""><i class="pb-velo"></i>` : ''}
    <div class="pb-hd"><button class="pb-quien" data-ver="${esc(u.uid)}">${av(u)}<span><b>${esc(u.nombre)}</b><small>${esc(L.nombre)} · ${hace(p.pub || p.fecha)}</small></span></button>${uno ? insigniaUno(uno) : img(L)}${sinMenu ? '' : `<button class="pb-mas" data-pbmas="${esc(p.id)}" aria-label="Más opciones">···</button>`}</div>
    ${p.foto ? `<div class="pb-foto">${f ? `<img src="${esc(f)}" decoding="sync" alt="Foto de ${esc(u.nombre)}">` : f === '' ? 'No se pudo cargar la foto' : 'Cargando foto…'}</div>${p.texto ? `<div class="pb-tx">${esc(p.texto)}</div>` : ''}` : `<div class="pb-verso${largo}">${esc(p.texto)}</div>`}
    ${uno ? `<div class="n1-t">Número 1 de ${nomMes(uno)}</div>` : ''}${vReac(PUB, p)}${vQuienes(p)}</div></article>`;
}
// Para el perfil (cuadrícula): foto de una publicación ('' si no tiene o falló, null mientras carga)
export const fotoDe = (p) => (p.foto ? foto(PUB, p.id) : '');
// Para el perfil: publicaciones de una persona ya aprobadas
export const pubsDe = (uid) => [...new Map([...(S.pubs || []), ...(uid === S.yo.uid ? S.misPubs || [] : [])].map((p) => [p.id, p])).values()].filter((p) => p.uid === uid && p.pub > 0).sort((a, b) => b.pub - a.pub);

// Una foto de misión puede ir en publicación y en estado con el mismo id (Obed 2026-12-23): se muestra y se revisa una sola vez, con ks = dónde va
const juntar = (l) => l.filter((p, i) => l.findIndex((x) => x.id === p.id && x.estado === p.estado) === i).map((p) => ({ ...p, ks: l.filter((x) => x.id === p.id && x.estado === p.estado).map((x) => x.k) }));
// Avisos de lo tuyo: en revisión o rechazado
function vMias() {
  const l = [...(S.misPubs || []).map((p) => ({ ...p, k: PUB })), ...(S.estados || []).filter((p) => p.uid === S.yo.uid).map((p) => ({ ...p, k: EST }))].filter((p) => !p.pub);
  return juntar(l).map((p) => { const dos = p.ks.length > 1, q = dos ? 'publicación y tu estado' : p.k === PUB ? 'publicación' : 'estado', no = p.estado === 'no'; return `<div class="pb-pend${no ? ' no' : ''}"><span>${no ? `❌ Tu ${q} no se ${dos ? 'aprobaron' : 'aprobó'}: <b>${esc(p.motivo || 'Otro')}</b>.` : dos ? `⏳ Tu ${q} están en revisión. Saldrán cuando un administrador los apruebe.` : `⏳ Tu ${q} con foto está en revisión. Saldrá cuando un administrador ${p.k === PUB ? 'la' : 'lo'} apruebe.`}</span><button data-pbquitar="${esc(p.id)}" data-k="${p.ks.join(' ')}">${no ? 'Entendido' : 'Cancelar'}</button></div>`; }).join('');
}

// ---------- Estados ----------
const leerVistos = () => { try { return JSON.parse(localStorage.getItem('estVistos') || '{}'); } catch { return {}; } };
function marcarVisto(e) { const v = leerVistos(); if (v[e.id]) return; v[e.id] = e.hasta; Object.keys(v).forEach((k) => { if (v[k] < Date.now()) delete v[k]; }); try { localStorage.setItem('estVistos', JSON.stringify(v)); } catch { /* sin almacenamiento */ } }
const estadosDe = (uid) => (S.estados || []).filter((e) => e.uid === uid && vivo(e)).sort((a, b) => a.pub - b.pub);
function grupos() {
  const v = leerVistos(), ids = [...new Set((S.estados || []).filter((e) => vivo(e) && e.uid !== S.yo.uid).map((e) => e.uid))].filter(quien);
  return ids.map((uid) => { const l = estadosDe(uid); return { uid, l, visto: l.every((e) => v[e.id]), t: l.at(-1).pub }; }).sort((a, b) => a.visto - b.visto || b.t - a.t);
}
function miniatura(e) {
  if (!e.foto) return `<span class="es-t ef-${+e.fondo || 0}">${esc(e.texto.length > 60 ? e.texto.slice(0, 58) + '…' : e.texto)}</span>`;
  const f = foto(EST, e.id); return f ? `<img src="${esc(f)}" decoding="sync" alt="">` : '<span class="es-t">Cargando…</span>';
}
function vEstados() {
  const mios = estadosDe(S.yo.uid);
  const yo = D.admin ? '' : `<button class="es yo" data-escrear="1"><span class="es-in"><span class="es-mas">+</span><b>${mios.length ? 'Agregar' : 'Tu estado'}</b></span></button>${mios.length ? `<button class="es lg-${liga(S.yo.puntos).img}" data-es="${esc(S.yo.uid)}"><span class="es-in">${miniatura(mios.at(-1))}${av(S.yo)}<b>Tu estado</b></span></button>` : ''}`;
  queueMicrotask(() => { const f = $('#esfila'); if (f && S.esX) f.scrollLeft = S.esX; });
  return `<div class="es-fila" id="esfila">${yo}${grupos().map((g) => { const u = quien(g.uid); return `<button class="es lg-${liga(u.puntos).img}${g.visto ? ' visto' : ''}" data-es="${esc(g.uid)}"><span class="es-in">${miniatura(g.l.at(-1))}${av(u)}<b>${esc(u.nombre.split(' ')[0])}</b></span></button>`; }).join('')}</div>`;
}
document.addEventListener('scroll', (e) => { if (e.target.id === 'esfila') S.esX = e.target.scrollLeft; }, true);

function verEstados(uid) {
  const orden = uid === S.yo.uid ? [uid] : grupos().map((g) => g.uid), v = document.createElement('div'); v.className = 'sheet full ev-ver'; v.innerHTML = '<div></div>';
  let gi = Math.max(0, orden.indexOf(uid)), l = estadosDe(uid), vistos = leerVistos(), i = Math.max(0, l.findIndex((e) => !vistos[e.id])), cargando = '';
  const cerrar = () => { alLlegar = null; v.remove(); render(); };
  const pinta = () => {
    const e = l[i]; if (!e) return cerrar();
    const u = quien(e.uid), mio = e.uid === S.yo.uid, f = e.foto ? foto(EST, e.id) : '', listo = !e.foto || f !== null; cargando = listo ? '' : `${EST}/${e.id}`;
    const quienes = Object.entries(e.reac || {}).map(([id, r]) => `${REAC[r] || ''} ${esc((quien(id)?.nombre || 'Alguien').split(' ')[0])}`);
    v.firstChild.innerHTML = `<div class="vf ${e.foto ? '' : `ef-${+e.fondo || 0}`}">${e.foto ? (f ? `<img src="${esc(f)}" alt="Estado de ${esc(u.nombre)}">` : f === '' ? 'No se pudo cargar la foto' : 'Cargando foto…') : `<div class="vt">${esc(e.texto)}</div>`}</div><div class="vs"></div>
      <div class="vb">${l.map((_, k) => `<i class="${k < i ? 'ya' : k === i && listo ? 'va' : ''}"></i>`).join('')}</div>
      <div class="vh">${av(u)}<span><b>${esc(u.nombre)}</b><small>${hace(e.pub)} · quedan ${Math.max(1, Math.ceil((e.hasta - Date.now()) / 36e5))} h</small></span><button data-v="mas" aria-label="Más opciones">···</button><button data-v="x" aria-label="Cerrar">✕</button></div>
      <button class="vz a" data-v="ant" aria-label="Anterior"></button><button class="vz s" data-v="sig" aria-label="Siguiente"></button>
      ${e.foto && e.texto ? `<div class="vp">${esc(e.texto)}</div>` : ''}
      <div class="vr">${mio ? `<p>${quienes.length ? quienes.join(' · ') : 'Todavía nadie ha reaccionado'}</p>` : REAC.map((r, k) => `<button data-r="${k}" class="${e.reac?.[S.yo.uid] === k ? 'mi' : ''}" aria-label="Reaccionar ${r}">${r}</button>`).join('')}</div>`;
    if (listo) marcarVisto(e);
  };
  const ir = (d) => {
    i += d;
    if (i < 0) { if (gi > 0) { l = estadosDe(orden[--gi]); i = Math.max(0, l.length - 1); } else i = 0; }
    else if (i >= l.length) { if (++gi >= orden.length) return cerrar(); l = estadosDe(orden[gi]); i = 0; }
    pinta();
  };
  alLlegar = (c) => { if (c === cargando) pinta(); };
  let baja = 0;
  v.addEventListener('pointerdown', (e) => { if (e.target.closest('.vz')) { baja = Date.now(); v.classList.add('pausa'); } });
  ['pointerup', 'pointercancel'].forEach((n) => v.addEventListener(n, () => v.classList.remove('pausa')));
  v.addEventListener('contextmenu', (e) => e.preventDefault());
  v.addEventListener('animationend', (e) => { if (e.animationName === 'vbar') ir(1); });
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return; const x = l[i];
    if (b.dataset.v === 'x') cerrar();
    else if (b.dataset.v === 'ant' || b.dataset.v === 'sig') { if (Date.now() - baja < 350 || !baja) ir(b.dataset.v === 'sig' ? 1 : -1); baja = 0; }
    else if (b.dataset.v === 'mas') { v.classList.add('pausa'); menu(EST, x, () => v.classList.remove('pausa'), cerrar); }
    else if (b.dataset.r) { const r = +b.dataset.r, n = x.reac?.[S.yo.uid] === r ? null : r; if (await reaccionar(EST, x, n)) v.querySelectorAll('[data-r]').forEach((o) => o.classList.toggle('mi', n !== null && +o.dataset.r === n)); }
  });
  document.body.append(v); pinta();
}

async function reaccionar(k, p, r) {
  try { await D.reacPub(k, p.id, r); p.reac = { ...(p.reac || {}) }; if (r === null) delete p.reac[S.yo.uid]; else p.reac[S.yo.uid] = r; return true; }
  catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); return false; }
}

const avisoPub = (k, mio) => ({ tit: `¿Borrar ${k === PUB ? 'esta publicación' : 'este estado'}?`, txt: `${mio ? k === EST ? 'Tus amigos ya no lo verán.' : 'Se quita de tu perfil y de Comunidad.' : 'Se quita para todos.'} No se puede deshacer.`, si: 'Sí, borrar' });
// ---------- Menú ··· : borrar lo tuyo, reportar lo de otros ----------
function menu(k, p, alCerrar, alBorrar) {
  const mio = p.uid === S.yo.uid, q = k === PUB ? 'publicación' : 'estado', v = document.createElement('div'); v.className = 'nivel-pop ft-menu';
  const inicio = `<b>Opciones</b>${mio || D.lider ? `<button class="ft-op" data-m="borrar"><span>🗑️</span><span><b>Borrar ${q}</b><small>${mio ? faltaDia(p) ? '🔒 Se puede cuando pase 1 día' : 'Ya nadie podrá verla' : 'Se quita para todos'}</small></span></button>` : ''}${mio ? '' : `<button class="ft-op" data-m="rep"><span>🚩</span><span><b>Reportar</b><small>Un administrador lo va a revisar</small></span></button>`}<button class="np-x">Cerrar</button>`;
  v.innerHTML = `<div class="np-caja">${inicio}</div>`;
  const caja = v.firstChild, fin = () => { v.remove(); alCerrar?.(); };
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (e.target === v || b?.classList.contains('np-x')) return fin(); if (!b) return;
    if (b.dataset.m === 'borrar') { v.remove(); const f = faltaDia(p); if (f) { avisoDia(f); return fin(); } if (!(await seguro(avisoPub(k, mio)))) return fin(); b.disabled = true; try { await D.borrarPub(k, p.id); v.remove(); toast('Listo, se borró'); alBorrar?.(); } catch (x) { console.error(x); toast('No se pudo borrar. Revisa tu internet.'); fin(); } }
    else if (b.dataset.m === 'rep') caja.innerHTML = `<b>¿Qué tiene de malo?</b>${RAZONES.map((r) => `<button class="ft-op" data-raz="${esc(r)}"><span>🚩</span><span><b>${esc(r)}</b></span></button>`).join('')}<button class="np-x">Cancelar</button>`;
    else if (b.dataset.raz) { b.disabled = true; try { await D.reportar({ pub: `${k}/${p.id}`, de: p.uid, conFoto: !!p.foto, motivo: b.dataset.raz, juego: q, pregunta: p.texto || '(solo foto)' }); toast('Listo, un administrador lo va a revisar'); } catch (x) { console.error(x); toast('No se pudo mandar. Revisa tu internet.'); } fin(); }
  });
  document.body.append(v);
}

// ---------- Pantalla de Crear ----------
export function achicar(file) { // un archivo, o una foto ya leída (data:)
  return new Promise((res, rej) => {
    const url = typeof file === 'string' ? file : URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      for (const [lado, cal] of [[960, 0.72], [960, 0.6], [800, 0.6], [640, 0.55], [480, 0.5]]) {
        const z = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * z)); c.height = Math.max(1, Math.round(im.height * z));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', cal); if (d.length < 180000) return res(d);
      }
      rej(new Error('pesada'));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('foto')); };
    im.src = url;
  });
}
const deHoy = (k) => (k === PUB ? S.misPubs || [] : (S.estados || []).filter((e) => e.uid === S.yo.uid)).filter((p) => p.fecha > Date.now() - H24).length;
const escudoPref = () => { try { return localStorage.getItem('pubEsc') !== '0'; } catch { return true; } }; // recuerda lo último que eligió (Obed: con escudo o solo color)
// ---------- Al subir, la publicación nace en su lugar (Obed 2026-12-23): se abre el hueco, sale una luz, la tarjeta crece desde ahí y aparece lo que dice ----------
function nacer(k, pend, texto, aviso, intento = 0) {
  const p = !pend && k === PUB && (S.pubs || []).find((x) => x.uid === S.yo?.uid && x.texto === texto);
  const el = pend ? $('.pb-pend') : k === PUB ? p && document.querySelector(`main .pb[data-pub="${CSS.escape(p.id)}"]`) : document.querySelectorAll('.es')[1];
  if (!el) { if (intento < 8) setTimeout(() => nacer(k, pend, texto, aviso, intento + 1), 200); else toast(aviso); return; }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return toast(aviso);
  const lado = k === EST && !pend, r = el.getBoundingClientRect(), m = getComputedStyle(el).marginBottom, w = document.createElement('div');
  scrollTo(0, Math.max(0, r.top + scrollY - Math.max(90, (innerHeight - r.height) / 2)));
  w.className = `nace${lado ? ' lado' : ''} lg-${pend ? 'oro' : fondoDe(p || {}, S.yo).img}`; w.style.marginBottom = m;
  el.replaceWith(w); w.append(el); el.style.marginBottom = 0;
  w.insertAdjacentHTML('beforeend', `<i class="nace-luz"></i><i class="nace-on"></i>${Array.from({ length: 12 }, (_, n) => `<i class="nace-ch" style="--x:${Math.round(Math.cos(n * 0.524) * (r.width / 2 + 14))}px;--y:${Math.round(Math.sin(n * 0.524) * (r.height / 2 + 14))}px;--d:${(n % 4) * 0.07}s"></i>`).join('')}`);
  w.animate(lado ? [{ width: 0 }, { width: `${r.width}px` }] : [{ height: 0, marginBottom: 0 }, { height: `${r.height}px`, marginBottom: m }], { duration: 650, easing: 'cubic-bezier(.3,0,.2,1)' });
  setTimeout(() => toast(aviso), 1700);
  setTimeout(() => { el.style.marginBottom = ''; if (w.isConnected) w.replaceWith(el); }, 3100);
}
// ---------- Seleccionar fondo (Obed 2026-12-23): el de su liga o el de cualquiera por la que ya pasó, con escudo o solo color ----------
function elegirFondo(c, listo) {
  const mi = liga(S.yo.puntos).i, v = document.createElement('div'); v.className = 'nivel-pop fs-pop';
  const todas = [...LIGAS.keys()], mias = todas.filter((i) => i <= mi).reverse(), faltan = todas.filter((i) => i > mi && i < LIGAS.length - 1); // Leyenda no se anuncia
  const cuadro = (i) => { const L = LIGAS[i], ok = i <= mi, on = !c.fc && i === (c.fl ?? mi); return `<button class="fs-t lg-${L.img}${on ? ' on' : ''}${ok ? '' : ' lock'}" data-l="${i}" aria-pressed="${on}"><span class="fs-in">${c.esc ? `<img src="escudos/${L.img}.png" alt="">` : ''}<b>${ok ? '' : '🔒 '}${esc(L.n)}</b><small>${i === mi ? 'Tu liga' : ok ? '' : `Desde ${L.min} pts`}</small></span></button>`; };
  const pinta = () => { const y = v.querySelector('.fs-s')?.scrollTop || 0;
    v.innerHTML = `<div class="fs" role="dialog" aria-modal="true" aria-label="Selecciona tu fondo"><h2>Selecciona tu fondo</h2>
      <div class="cr-fon"><button data-e="1" class="${c.esc ? 'on' : ''}" aria-pressed="${c.esc}">🛡️ Con escudo</button><button data-e="0" class="${c.esc ? '' : 'on'}" aria-pressed="${!c.esc}">🎨 Solo color</button></div>
      <div class="fs-s"><h3>Tus fondos</h3><div class="fs-g">${mias.map(cuadro).join('')}</div>${vFondosGanados(c.fc)}
      ${faltan.length ? `<div class="fs-no"><h3>🔒 Por desbloquear</h3><p>Se abren al subir de liga</p><div class="fs-g">${faltan.map(cuadro).join('')}</div></div>` : ''}</div>
      <button class="btn" data-ok="1">Usar este fondo</button></div>`; v.querySelector('.fs-s').scrollTop = y; };
  const fin = () => { v.remove(); listo(); };
  v.addEventListener('click', (e) => {
    if (e.target === v) return fin(); const b = e.target.closest('button'), d = b?.dataset; if (!b) return;
    if (d.ok) return fin();
    if (d.fc) { c.fc = fondoGanado(d.fc); return pinta(); }
    if (d.e) { c.esc = d.e === '1'; try { localStorage.setItem('pubEsc', d.e); } catch { /* sin almacenamiento */ } }
    else if (+d.l > mi) return toast(`Este fondo se abre al llegar a ${LIGAS[d.l].n}`);
    else { c.fc = null; c.fl = +d.l === mi ? null : +d.l; } // el de su liga no se guarda: así cambia solo cuando sube
    pinta();
  });
  pinta(); document.body.append(v);
}
// ---------- Foto de una misión publicada (Obed 2026-12-23): +1 al aprobarse; ya publicada, su dueño no la quita hasta que pase un día ----------
const faltaDia = (p) => (p.mision && p.pub > 0 && p.uid === S.yo.uid && !D.admin ? Math.max(0, p.pub + H24 - Date.now()) : 0);
const avisoDia = (ms) => { const h = Math.ceil(ms / 36e5); toast(`🔒 Es la foto de una misión: podrás quitarla en ${h} ${h === 1 ? 'hora' : 'horas'}. Si es urgente, pídeselo a un administrador.`); };
export function noPuedePublicar(k) { // '' si puede; si no, por qué
  if (esNueva()) return 'Se abre cuando un administrador apruebe tu cuenta';
  if ((S.yo.bloqueoFoto || 0) > Date.now()) return `No puedes publicar fotos hasta el ${fecha(S.yo.bloqueoFoto)}`;
  if (deHoy(k) >= MAX[k].dia && !D.todasLigas) return `Ya no puedes subir más hoy: son ${MAX[k].dia} ${k === PUB ? 'publicaciones' : 'estados'} al día`;
  return k === EST && !amigosDe(S.yo.uid).length ? 'No puedes subir estados todavía: primero agrega amigos' : '';
}
export function abrirCrear(tipo = 'pub') {
  if (oculta() || cerrado()) return;
  if (!avisado('crear', () => abrirCrear(tipo))) return;
  const c = { k: tipo === 'estado' ? EST : PUB, texto: '', fondo: 1, foto: '', esc: escudoPref(), fl: null, fc: null }, bloq = (S.yo.bloqueoFoto || 0) > Date.now();
  const v = document.createElement('div'); v.className = 'sheet full cr-hoja'; v.innerHTML = '<div></div>';
  const muestra = () => {
    const t = c.texto.trim();
    if (c.k === PUB) return `<div class="${t || c.foto ? '' : 'vacio'}">${vPub({ id: 'x', uid: S.yo.uid, texto: t || (c.foto ? '' : 'Así se verá tu publicación'), foto: !!c.foto, esc: c.esc, fondoLiga: c.fl, fondoCofre: c.fc, fecha: Date.now(), reac: {} }, { muestra: c.foto, sinMenu: true })}</div>`;
    return c.foto ? `<div class="cr-es f"><img src="${c.foto}" alt="Tu foto">${t ? `<p>${esc(t)}</p>` : ''}</div>` : `<div class="cr-es ef-${c.fondo}"><span class="${t ? '' : 'vacio'}">${esc(t || 'Así se verá tu estado')}</span></div>`;
  };
  const refresca = () => { v.querySelector('#crm').innerHTML = muestra(); v.querySelector('.cr-n').textContent = `${c.texto.length}/${MAX[c.k].n}`; };
  const pinta = () => {
    const P = c.k === PUB;
    v.firstChild.innerHTML = `<div class="cr-caja"><div class="cr-top"><h1>Crear</h1><button data-c="x" aria-label="Cerrar">✕</button></div>
      <div class="cm-tabs"><button data-c="pub" class="${P ? 'on' : ''}">Publicación</button><button data-c="est" class="${P ? '' : 'on'}">Estado · 24 h</button></div>
      <textarea id="crt" maxlength="${MAX[c.k].n}" placeholder="${P ? '¿Qué quieres compartir?' : 'Escribe algo corto'}" aria-label="Texto">${esc(c.texto)}</textarea><small class="cr-n"></small>
      ${P ? `<button class="cr-op cr-fbtn lg-${fondoDe({ fondoLiga: c.fl }, S.yo).img}" data-c="fondo"><img src="escudos/${fondoDe({ fondoLiga: c.fl }, S.yo).img}.png" alt=""><span><b>Seleccionar fondo</b><small>${c.fc ? esc(nombreFondo(c.fc.id)) : `${esc(fondoDe({ fondoLiga: c.fl }, S.yo).n)} · ${c.esc ? 'con escudo' : 'solo color'}`}</small></span><i>›</i></button>` : ''}
      <div id="crm"></div>
      ${!P && !c.foto ? `<div class="cr-col">${[0, 1, 2, 3, 4].map((n) => `<button data-f="${n}" class="ef-${n}${n === c.fondo ? ' on' : ''}" aria-label="Color ${n + 1}"></button>`).join('')}</div>` : ''}
      <input type="file" accept="image/*" id="crf" hidden>
      <button class="cr-op cr-foto" data-c="${c.foto ? 'sin' : 'foto'}"${bloq && !c.foto ? ' disabled' : ''}><span>${c.foto ? '🗑️' : '📷'}</span><span><b>${c.foto ? 'Quitar la foto' : 'Agregar una foto'}</b><small>${bloq ? `No puedes subir fotos hasta el ${fecha(S.yo.bloqueoFoto)}` : D.directo ? 'Eres administrador: tu foto sale al momento' : 'Un administrador la revisa antes de que se vea'}</small></span></button>
      <div class="cr-op cr-ven"><span>${P ? '🌎' : '👥'}</span><span><b>${P ? 'La ve toda la comunidad' : 'Lo ven solo tus amigos'}</b><small>${P ? 'Se queda hasta que la borres' : 'Se borra solo después de 24 horas'}</small></span></div>
      <button class="btn" data-c="ok">${P ? 'Publicar' : 'Subir estado'}</button></div>`;
    refresca();
  };
  v.addEventListener('input', (e) => { if (e.target.id === 'crt') { c.texto = e.target.value; refresca(); } });
  v.addEventListener('change', async (e) => { if (e.target.id !== 'crf' || !e.target.files[0]) return; try { c.foto = await achicar(e.target.files[0]); pinta(); } catch { toast('No se pudo abrir esa foto'); } });
  v.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.c;
    if (a === 'fondo') elegirFondo(c, pinta);
    else if (b.dataset.f) { c.fondo = +b.dataset.f; pinta(); }
    else if (a === 'x') { // con algo escrito o una foto, primero pregunta (Obed 2026-12-23)
      const P = c.k === PUB, que = c.texto.trim() ? (c.foto ? 'Lo que escribiste y la foto se pierden.' : 'Lo que escribiste se pierde.') : 'La foto que elegiste se quita.';
      if ((c.texto.trim() || c.foto) && !(await seguro({ tit: `¿Descartar tu ${P ? 'publicación' : 'estado'}?`, txt: `${que} No se guarda como borrador.`, si: 'Sí, descartar', no: 'No, seguir editando' }))) return;
      v.remove();
    }
    else if (a === 'pub' || a === 'est') { c.k = a === 'pub' ? PUB : EST; c.texto = c.texto.slice(0, MAX[c.k].n); pinta(); }
    else if (a === 'foto') v.querySelector('#crf').click();
    else if (a === 'sin') { c.foto = ''; pinta(); }
    else if (a === 'ok') {
      const t = c.texto.trim(), mal = prohibidoTexto(t);
      if (!t && !c.foto) return toast('Escribe algo o agrega una foto');
      if (mal) return aviso(mal);
      if (deHoy(c.k) >= MAX[c.k].dia && !D.todasLigas) return toast(`Ya no puedes subir más hoy: son ${MAX[c.k].dia} ${c.k === PUB ? 'publicaciones' : 'estados'} al día`);
      if (c.k === EST && !amigosDe(S.yo.uid).length) return toast('No puedes subir estados todavía: primero agrega amigos');
      b.disabled = true; b.textContent = 'Subiendo…';
      try {
        await D.publicar({ k: c.k, texto: t, fondo: c.fondo, esc: c.esc, fondoLiga: c.fl, fondoCofre: c.fc, foto: c.foto, amigos: amigosDe(S.yo.uid) });
        v.remove(); S.tab = 'miembros'; S.cmTab = 'pub'; render(); const pend = !!c.foto && !D.directo;
        setTimeout(() => nacer(c.k, pend, t, pend ? '¡Listo! Saldrá cuando un administrador la apruebe' : c.k === PUB ? '¡Listo! Ya está publicada' : '¡Listo! Tu estado ya está arriba'), 60);
      } catch (x) { console.error(x); toast('No se pudo subir. Revisa tu internet.'); b.disabled = false; b.textContent = c.k === PUB ? 'Publicar' : 'Subir estado'; }
    }
  });
  document.body.append(v); pinta();
}
function aviso(mal) {
  const v = document.createElement('div'); v.className = 'nivel-pop adv-roja';
  v.innerHTML = `<div class="np-caja"><span class="adv-ico">⛔</span><b>Eso no se puede publicar</b><small>${esc(mal)} Cambia el texto y vuelve a intentarlo.</small><button class="btn np-ok">Entendido</button></div>`;
  v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('.np-ok')) v.remove(); }); document.body.append(v);
}

// ---------- Amistades sugeridas entre las publicaciones (Obed 2026-12-22) ----------
// Una fila que se desliza de lado, como Instagram: sale después de la 2.ª publicación y luego cada 10, con otras personas.
const SUG = 8, leerNo = () => { try { return JSON.parse(localStorage.getItem(`sugNo_${S.yo.uid}`) || '{}'); } catch { return {}; } };
function quitarSug(uid) { // la ✕ esconde a esa persona 30 días
  const v = leerNo(); v[uid] = Date.now(); Object.keys(v).forEach((k) => { if (Date.now() - v[k] > 30 * H24) delete v[k]; });
  try { localStorage.setItem(`sugNo_${S.yo.uid}`, JSON.stringify(v)); } catch { /* sin almacenamiento */ }
}
function vSugeridos(l, n) {
  const g = l.slice(n * SUG, (n + 1) * SUG); if (!g.length) return '';
  return `<section class="sg"><div class="sg-h"><h3>Personas que quizá conozcas</h3><button data-sgtodos="1">Ver todos ›</button></div>
    <div class="sg-r cm-grid" data-fila="sg${n}">${g.map(({ u, comunes }) => `<div class="sg-c">${tarjeta(u, comunes ? `<em class="cm-com">${comunes} ${comunes === 1 ? 'amigo' : 'amigos'} en común</em>` : '')}<button class="sg-x" data-sgno="${esc(u.uid)}" aria-label="Quitar a ${esc(u.nombre)} de las sugerencias">✕</button></div>`).join('')}</div></section>`;
}
function vLista(l) {
  const no = leerNo(), rec = recomendados(SUG * 6).filter((x) => !(Date.now() - no[x.u.uid] < 30 * H24)), tras = Math.min(2, l.length);
  if (!l.length) return vSugeridos(rec, 0);
  return l.map((p, i) => vPub(p) + (i + 1 === tras ? vSugeridos(rec, 0) : (i + 1) % 10 === 2 ? vSugeridos(rec, (i - 1) / 10) : '')).join('');
}

// ---------- Pestaña Publicaciones ----------
export function vPublicaciones() {
  const l = S.pubs;
  return `${vEstados()}${vMias()}${!l ? '<p class="cm-vacio">Cargando publicaciones…</p>' : l.length ? vLista(l) : '<p class="cm-vacio">Todavía no hay publicaciones. ¡Sé el primero en compartir algo!</p>' + vLista([])}${l && l.length >= limite ? '<button class="btn sec" id="pbvermas">Ver más publicaciones</button>' : ''}`;
}

// ---------- Líder: fotos por revisar y reportes ----------
export function vPubLider() {
  const l = juntar(S.pubRev || []), rs = (S.reportes || []).filter((r) => r.pub), n = l.length + rs.length, abierto = S.pubAb;
  return `<details class="misiones${n ? ' alerta' : ''}" id="pubrev"${abierto ? ' open' : ''} style="margin-top:22px"><summary><span>Publicaciones y estados</span><small>${n ? `🆕 ${n} por revisar` : 'Nada por revisar'}</small></summary><div class="tareas">
  ${abierto ? l.map((p) => { const u = quien(p.uid) || {}, f = foto(p.k, p.id); return `<div class="card reporte"><b>${esc(u.nombre || 'Miembro')}</b><small>${p.ks.length > 1 ? '🖼️ Publicación y ⭕ estado' : p.k === PUB ? '🖼️ Publicación' : '⭕ Estado'} · ${hace(p.fecha)} · faltas: ${u.faltas || 0}</small>
    ${f ? `<img class="pr-foto" src="${esc(f)}" alt="Foto por revisar">` : '<p class="empty">Cargando foto…</p>'}${p.texto ? `<p>${esc(p.texto)}</p>` : ''}${p.mision ? `<p class="pm-rev">📢 <b>Foto de una misión.</b> Si la apruebas, gana +1 punto. Si sale otra persona, confirma que dio permiso; si es menor, también sus papás.</p>` : ''}
    ${S.pubNo === p.id ? `<div class="ft-mot"><small>¿Por qué la rechazas?</small>${[...(p.mision ? [SIN_PERMISO] : []), ...MOTIVOS].map((m) => `<button class="cm-btn sec" data-pbno="${esc(p.id)}" data-mot="${esc(m)}">${esc(m)}</button>`).join('')}<button class="link" data-pbcancel="1">Cancelar</button></div>`
      : `<div class="nr-btns"><button class="btn sec" data-pbok="${esc(p.id)}">✓ Aprobar</button><button class="btn sec nr-no" data-pbask="${esc(p.id)}">✕ Rechazar</button></div>`}</div>`; }).join('') : ''}
  ${abierto ? rs.map((r) => { const [k, id] = r.pub.split('/'), f = r.conFoto ? foto(k, id) : ''; return `<div class="card reporte"><b>🚩 ${esc(r.motivo)}</b><small>${esc(r.juego)} de ${esc(quien(r.de)?.nombre || 'Miembro')} · la reportó ${esc(r.nombre)} · ${hace(r.fecha)}</small>${f ? `<img class="pr-foto" src="${esc(f)}" alt="Foto reportada">` : ''}<p>${esc(r.pregunta)}</p>
    <div class="nr-btns"><button class="btn sec" data-pbdeja="${esc(r.id)}">✓ Está bien</button><button class="btn sec nr-no" data-pbbaja="${esc(r.id)}">🗑️ Borrarla</button></div></div>`; }).join('') : ''}
  ${n ? '' : '<p class="empty">No hay fotos ni reportes por revisar.</p>'}
  <p class="aviso">Las fotos no se ven hasta que las apruebes. Rechazar cuenta como falta, igual que en las fotos de perfil (menos «Sale alguien sin permiso»). Las 24 horas de un estado empiezan cuando lo apruebas.</p></div></details>`;
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'pubrev' && S.pubAb !== e.target.open) { S.pubAb = e.target.open; render(); } }, true);

// ---------- Clics ----------
const guardar = async (f, ok) => { try { await f(); if (ok) toast(ok); } catch (x) { console.error(x); toast('No se pudo guardar. Revisa tu internet.'); } };
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !S.yo || b.closest('.sheet,.nivel-pop')) return; const d = b.dataset;
  if (d.cmtab) { S.cmTab = d.cmtab; render(); scrollTo(0, 0); }
  else if (d.sgno) { quitarSug(d.sgno); render(); }
  else if (d.sgtodos) { S.cmTab = 'amigos'; abrirSec('rec'); render(); const h = $('#cmrec'); if (h) scrollTo(0, h.getBoundingClientRect().top + scrollY - 16); }
  else if (b.id === 'pbcrear') abrirCrear('pub');
  else if (d.escrear) abrirCrear('estado');
  else if (d.es) verEstados(d.es);
  else if (b.id === 'pbvermas') { limite += 20; oirPubs(); }
  else if (d.pbmas) { const p = (S.pubs || []).concat(S.misPubs || []).find((x) => x.id === d.pbmas); if (p) menu(PUB, p); }
  else if (d.pbre) { const p = (S.pubs || []).concat(S.misPubs || []).find((x) => x.id === d.id); if (p) { await reaccionar(d.k, p, p.reac?.[S.yo.uid] === +d.pbre ? null : +d.pbre); render(); } }
  else if (d.pbquitar) { const ks = d.k.split(' '), p = ((ks[0] === PUB ? S.misPubs : S.estados) || []).find((x) => x.id === d.pbquitar); if (p?.estado !== 'no' && !(await seguro({ tit: `¿Cancelar tu ${ks.length > 1 ? 'publicación y tu estado' : ks[0] === PUB ? 'publicación' : 'estado'}?`, txt: 'La foto se borra y ya no la revisará un administrador. No se puede deshacer.', si: 'Sí, cancelar y borrar', no: 'No, dejarla' }))) return; guardar(() => Promise.all(ks.map((k) => D.borrarPub(k, d.pbquitar)))); }
  else if (d.pbask) { S.pubNo = d.pbask; render(); }
  else if (d.pbcancel) { S.pubNo = null; render(); }
  else if (d.pbok || d.pbno) { const p = juntar(S.pubRev || []).find((x) => x.id === (d.pbok || d.pbno)); if (!p) return; S.pubNo = null; b.disabled = true; guardar(() => D.revisarPub(p, !!d.pbok, d.mot || '', d.mot === SIN_PERMISO ? null : quien(p.uid)?.faltas || 0), d.pbok ? p.mision ? 'Foto aprobada, +1 punto' : 'Foto aprobada' : 'Foto rechazada'); }
  else if (d.pbdeja) guardar(() => D.resolverReporte(d.pbdeja), 'Listo, se queda');
  else if (d.pbbaja) { const r = S.reportes.find((x) => x.id === d.pbbaja); if (r && await seguro(avisoPub(r.pub.split('/')[0], false))) guardar(async () => { const [k, id] = r.pub.split('/'); await D.borrarPub(k, id); await D.resolverReporte(r.id); }, 'Listo, se borró'); }
});
