import { S } from './estado.js';
import { mesMx, mesAntes, nomMes, puntosMes, PRUEBA } from './reglas.js';
import { esc, av } from './utiles.js';
import { estadoCom, guardarMem, leerMem, K_COM, MAX_COMODINES } from '../juegos/comun.js';
import { botonIr } from './ir-a.js';
// ---------- Premios del mes (Obed 2026-12-23) ----------
// Al terminar el mes ganan los tres primeros lugares: insignia para siempre en su vitrina y 5, 3 o 1 estrellas. El primero, además, el fondo "Número 1"
// en lo que publique durante el mes siguiente. Si empatan, comparten lugar y premio. Todo sale de miembros.meses: no se guarda nada aparte.
const num = (n) => Number(n || 0).toLocaleString('es-MX');
export const LUGAR = ['', 'Primer lugar', 'Segundo lugar', 'Tercer lugar'], ESTRELLAS = [0, 5, 3, 1];
// Qué diseño sale cada mes, desde diciembre de 2026 (calendario aprobado por Obed). 13 a 18 = A a F. Los dibujos están en premios/ y se hacen con ideas-temporadas/3d/
const CALENDARIO = [5, 1, 2, 14, 4, 15, 6, 18, 8, 17, 10, 11, 13, 3, 16, 7, 9, 12];
const LIBRES = [3, 16, 7, 9, 12, 2, 14, 15, 6, 18, 8, 17, 10, 11, 13]; // después de mayo de 2028 se repiten las que no traen el mes escrito
const cuenta = (m) => Math.floor(m / 100) * 12 + (m % 100) - (2026 * 12 + 12);
const diseno = (m) => { const i = cuenta(m); return String(CALENDARIO[i] || LIBRES[(((i - CALENDARIO.length) % LIBRES.length) + LIBRES.length) % LIBRES.length]).padStart(2, '0'); };
export const escena = (m) => `premios/m${diseno(m)}.webp`;
const corto = (m) => { const n = nomMes(m).slice(0, 3); return `${n[0].toUpperCase()}${n.slice(1)} ${Math.floor(m / 100)}`; };

// Ganadores de un mes: [{ u, l: lugar, pm: puntos }]
let guard = new Map(), deQuien = null;
export function ganadores(mes) {
  if (deQuien !== S.users) { deQuien = S.users; guard = new Map(); }
  if (!guard.has(mes) || mes >= mesMx()) {
    const l = S.users.filter((u) => !u.oculta).map((u) => ({ u, pm: puntosMes(u, mes) })).filter((x) => x.pm > 0).sort((a, b) => b.pm - a.pm);
    const pts = [...new Set(l.map((x) => x.pm))].slice(0, 3);
    guard.set(mes, l.filter((x) => x.pm >= pts.at(-1)).map((x) => ({ ...x, l: pts.indexOf(x.pm) + 1 })));
  }
  return guard.get(mes);
}
const lugarDe = (uid, mes) => ganadores(mes).find((x) => x.u.uid === uid)?.l || 0;
export function premiosDe(u) {
  const hoy = mesMx();
  return Object.keys(u.meses || {}).map((k) => +k.slice(1)).filter((m) => m > 202600 && m < hoy).sort((a, b) => b - a).map((mes) => ({ mes, l: lugarDe(u.uid, mes), pm: puntosMes(u, mes) })).filter((x) => x.l);
}

// Ranking > Este mes: premiación del mes que terminó
export function vPremiacion() {
  if (PRUEBA) return '';
  const mes = S.verPremio || mesAntes(), g = ganadores(mes); if (!g.length) return '';
  const col = [2, 1, 3].map((l) => `<div class="g${l}">${g.filter((x) => x.l === l).slice(0, 3).map(({ u, pm }) => `<button data-ver="${esc(u.uid)}">${av(u)}<b>${esc(u.nombre)}</b>${u.usuario ? `<small>@${esc(u.usuario)}</small>` : ''}<i>+${num(pm)} pts</i></button>`).join('')}</div>`).join('');
  return `<section class="pr"><h3>Premiación de ${nomMes(mes)}</h3><div class="pr-es"><img src="${escena(mes)}" width="860" height="705" alt="Insignias de primer, segundo y tercer lugar"></div><div class="pr-g">${col}</div></section>`;
}

// Perfil: vitrina de premios
const caja = (p, tag = 'div', extra = '') => `<${tag} class="vc g${p.l}"${extra}><span><img src="premios/v${diseno(p.mes)}-${p.l}.webp" width="390" height="480" loading="lazy" alt="${LUGAR[p.l]}"></span><small>${corto(p.mes)}</small></${tag}>`;
export const cajaPremio = (mes, l) => caja({ mes, l });
export function vPremios(u, mio) {
  if (PRUEBA) return '';
  const l = premiosDe(u); if (!l.length) return mio ? '<div class="pf-sec vt"><h4>Vitrina de premios</h4><p class="pf-vacio">Termina el mes entre los tres primeros lugares y aquí sale tu insignia.</p></div>' : '';
  const n = (k) => l.filter((x) => x.l === k).length, todas = S.vtTodas === u.uid;
  return `<div class="pf-sec vt" data-vt="${esc(u.uid)}"><h4>Vitrina de premios <span>${l.length} ${l.length === 1 ? 'insignia' : 'insignias'}</span></h4><div class="vt-c">${[1, 2, 3].map((k) => `<span class="g${k}"><b>x${n(k)}</b>${LUGAR[k]}</span>`).join('')}</div>
  <div class="vt-r${todas ? ' todas' : ''}">${l.map((p) => caja(p, 'button', ` type="button" data-premio="${p.mes}" data-de="${esc(u.uid)}"`)).join('')}</div>${l.length > 6 && !todas ? `<button type="button" class="btn sec" data-vtodas="${esc(u.uid)}">Ver las ${l.length}</button>` : ''}</div>`;
}

// Publicaciones: ¿la publicó quien ganó el mes anterior? Regresa el mes ganado o 0
export const mesUno = (p) => { if (PRUEBA) return 0; const t = p.pub || p.fecha; if (!t) return 0; const m = mesAntes(mesMx(t)); return lugarDe(p.uid, m) === 1 ? m : 0; };
export const insigniaUno = (m) => `<img class="n1-m" src="premios/n${diseno(m)}.webp" width="192" height="216" alt="Número 1 de ${nomMes(m)}">`;

// Ventanas
function ventana(html, clase = '') {
  const v = document.createElement('div'); v.className = 'nivel-pop';
  v.innerHTML = `<div class="tp pr-v ${clase}" role="dialog" aria-modal="true">${html}</div>`;
  v.addEventListener('click', (e) => { const b = e.target.closest('[data-pv]'); if (e.target === v || b) v.remove(); });
  document.body.append(v);
}
export function ventanaGanador(mes, l, estrellas) {
  ventana(`<h3>¡Felicidades!</h3><p>Terminaste ${nomMes(mes)} en <b>${LUGAR[l].toLowerCase()}</b>.</p>${caja({ mes, l })}<div class="tp-op">Tu insignia<b>En tu perfil</b></div><div class="tp-op">Estrellas<b>${estrellas ? `+${estrellas}` : `Ya tienes ${MAX_COMODINES}, el máximo`}</b></div>${l === 1 ? `<div class="tp-op">Fondo Número 1<b>Todo ${nomMes(mesMx())}</b></div>` : ''}${botonIr('perfil', 'Ver mi vitrina')}<button class="tp-des" data-pv="x">Entendido</button>`, `g${l}`);
}
// Entrega: una sola vez por mes. La marca va con el avance de la cuenta (MEM en comun.js), por si cambia de celular
export function revisarPremio(avisar) {
  if (PRUEBA) return;
  const mes = mesAntes(), uid = S.yo?.uid, k = `premio_${uid}`; if (!uid || S.users.length < 2 || (+leerMem(k) || 0) >= mes || !lugarDe(uid, mes)) return;
  if (revisarPremio.en === `${uid}${mes}`) return; revisarPremio.en = `${uid}${mes}`;
  avisar(() => {
    revisarPremio.en = ''; const l = S.yo?.uid === uid ? lugarDe(uid, mes) : 0; if (!l || (+leerMem(k) || 0) >= mes) return;
    const st = estadoCom(), antes = st.n; st.n = Math.max(antes, Math.min(MAX_COMODINES, antes + ESTRELLAS[l]));
    guardarMem(k, String(mes)); guardarMem(K_COM, JSON.stringify(st)); ventanaGanador(mes, l, st.n - antes);
  });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-premio],[data-vtodas]'); if (!b) return;
  if (b.dataset.vtodas) { S.vtTodas = b.dataset.vtodas; b.previousElementSibling.classList.add('todas'); b.remove(); return; }
  const u = S.users.find((x) => x.uid === b.dataset.de), p = u && premiosDe(u).find((x) => x.mes === +b.dataset.premio);
  if (p) ventana(`${caja(p)}<h3>${LUGAR[p.l]}</h3><p>${esc(u.nombre)} ganó <b>${num(p.pm)}</b> puntos en ${nomMes(p.mes)} de ${Math.floor(p.mes / 100)}.</p><button class="btn" data-pv="x">Cerrar</button>`, `g${p.l}`);
});
