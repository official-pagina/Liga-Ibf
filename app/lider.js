import { vPrivLider } from './privilegios.js';
import { vEventosLider } from './especiales.js';
import { vCancelados } from './logros.js';
import { contarTrivia, contarBanco } from '../juegos.js';
import { TAREAS } from './reglas.js';
import { esc, av, signo, fecha } from './utiles.js';
import { S } from './estado.js';
import { vCorreos, correosListos } from './correos.js';
import { vRevisar, hist } from './ranking.js';
import { QUIZ, CAPS } from '../capitulos.js';
import { vFotos } from './fotos.js';
import { vPubLider } from './publicaciones.js';
import { vChatLider } from './chat.js';
import { vEquipoNuevo, vSeguridad, vEntrarLider } from './cuenta-lider.js';
import { vAprobar, ajeno } from './acceso.js';
import { vLideres } from './roles.js';
import { D } from './estado.js';
import { vSinMisiones } from './temporadas.js';
// ---------- Panel del líder ----------
export function vLider() {
  if (D.faltaLider) return vEntrarLider();
  const T = S.tarea;
  const pts = T === 'otro' ? (S.restar ? -1 : 1) * Math.abs(parseInt(S.extra, 10) || 0) : T ? TAREAS.find((t) => t.id === T).p : 0;
  const n = S.sel.size, gente = S.users.filter((u) => ajeno(u.uid));
  const limpio = correosListos();
  return `${vEquipoNuevo()}${limpio ? '' : vCorreos()}${vAprobar()}${vLideres()}${vSeguridad()}${ajeno(S.yo.uid) ? '' : `<p class="ro-nota">${D.modo?.puede ? 'Puedes aprobar tus fotos, publicaciones, privilegio y eventos, y queda en el historial. No puedes darte puntos a mano ni quitar los tuyos.' : 'Tus misiones, fotos y puntos los revisa otro administrador.'}</p>`}<div class="top"><h1>Misiones completadas</h1><small>Últimas 30</small></div>
  <p class="aviso" style="margin:-4px 0 12px">Los puntos ya se sumaron. Si una prueba (foto o audio) no cuenta, quítalos.</p>
  ${vRevisar()}
  <div class="top" style="margin-top:22px"><h1>Dar puntos</h1><small>Solo administradores</small></div>
  <div class="card">
    <label>1. ¿A quién?</label>
    <div style="display:flex;gap:8px;margin:6px 0"><input id="buscar" placeholder="Buscar persona" style="margin:0" value="${esc(S.q || '')}"><button class="btn sec" id="todos" type="button" style="width:auto">${n === gente.length ? 'Ninguno' : 'Todos'}</button></div>
    <div class="sel">${gente.sort((a, b) => a.nombre.localeCompare(b.nombre)).filter((u) => !S.q || u.nombre.toLowerCase().includes(S.q.toLowerCase())).map((u) => `<label><input type="checkbox" data-sel="${esc(u.uid)}" ${S.sel.has(u.uid) ? 'checked' : ''}>${av(u)}<span style="flex:1">${esc(u.nombre)}</span><small style="color:var(--mute)">${u.puntos}</small></label>`).join('')}</div>
    <label>2. ¿Por qué?</label>
    <div class="tbtns">${TAREAS.filter((t) => !t.vieja && !t.cofre).map((t) => `<button type="button" data-t="${t.id}" class="${T === t.id ? 'on' : ''}"><span class="${t.p > 0 ? 'pos' : 'neg'}">${signo(t.p)}</span>${esc(t.n)}</button>`).join('')}<button type="button" data-t="otro" class="${T === 'otro' ? 'on' : ''}"><span>±</span>Otro</button></div>
    ${T === 'otro' ? `<div class="signo"><button type="button" data-signo="1" class="${S.restar ? '' : 'on'}">＋ Sumar</button><button type="button" data-signo="-1" class="${S.restar ? 'on menos' : ''}">－ Restar</button></div><input id="extra" type="number" inputmode="numeric" min="0" placeholder="¿Cuántos puntos?" value="${esc(S.extra)}"><input id="motivo" placeholder="Motivo" value="${esc(S.motivo || '')}">` : ''}
    <button class="btn${n && pts ? (pts < 0 ? ' restar' : '') : ' falta'}" id="dar">${n && pts ? `${pts < 0 ? `Quitar ${-pts} puntos` : `Dar ${signo(pts)}`} a ${n} persona${n > 1 ? 's' : ''}` : !n && !pts ? 'Falta elegir a quién (1) y por qué (2)' : !n ? '↑ Falta elegir a quién (paso 1)' : T === 'otro' ? 'Escribe cuántos puntos' : 'Falta elegir por qué (paso 2)'}</button>
  </div>
  ${vSinMisiones()}
  ${vPrivLider()}
  ${vEventosLider()}
  ${vCancelados()}
  ${vFotos()}
  ${vPubLider()}
  ${vChatLider()}
  ${vNombres()}
  ${vReportes()}
  ${vTrivia()}
  ${vVersos()}
  ${vPersonajes()}
  ${vPreguntas()}
  <h3 class="sec-t">Últimos movimientos</h3>${hist(S.movs.slice(0, 25), true)}${limpio ? vCorreos() : ''}`;
}

export function vNombres() {
  const l = S.nombresRev || [];
  return `<details class="misiones${l.length ? ' alerta' : ''}" id="nomrev"${S.nomAb ? ' open' : ''} style="margin-top:22px"><summary><span>Nombres por revisar</span><small>${l.length ? `🆕 ${l.length} ${l.length === 1 ? "nuevo" : "nuevos"}` : 'Ninguno'}</small></summary><div class="tareas">
  ${l.length ? l.map((n) => `<div class="card reporte"><b>${esc(n.nombre)}</b><small>${n.usuario ? `@${esc(n.usuario)} · ` : ''}${n.antes ? `antes: ${esc(n.antes)} · ` : 'cuenta nueva · '}${fecha(n.fecha)}</small>
    <div class="nr-btns"><button class="btn sec" data-nomok="${esc(n.id)}">✓ Está bien</button><button class="btn sec nr-no" data-nomno="${esc(n.id)}">✕ Quitar nombre</button></div></div>`).join('') : '<p class="empty">No hay nombres nuevos.</p>'}
  <p class="aviso">Cada nombre nuevo o cambiado llega aquí. Si alguno tiene doble sentido, tócalo en "Quitar nombre": se cambia a "Miembro" y la persona tendrá que elegir otro.</p></div></details>`;
}
export function vReportes() {
  const rs = S.reportes.filter((r) => !r.pub && !r.chat); // los de publicaciones y chats salen en su propia sección
  return `<details class="misiones${rs.length ? ' alerta' : ''}" id="reps"${S.repsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Reportes de preguntas y anuncios</span><small>${rs.length ? `⚑ ${rs.length} sin revisar` : 'Ninguno'}</small></summary><div class="tareas">
  ${rs.length ? rs.map((r) => `<div class="card reporte"><b>${esc(r.motivo)}</b><small>${esc(r.nombre)} · ${esc(r.juego)} · ${fecha(r.fecha)}</small>
    <p>${r.anuncio ? '🚩 ' : ''}${esc(r.pregunta)}</p>${r.anuncio ? '<small>Búscalo por la fecha y hora en la revisión de anuncios de AdSense y bloquéalo.</small>' : `<small>Eligió: <b>${esc(r.elegida)}</b> · Respuesta guardada: <b>${esc(r.correcta)}</b> · Cita: ${esc(r.cita)}</small>`}${r.texto ? `<p>"${esc(r.texto)}"</p>` : ''}
    <button class="btn sec" data-resolver="${esc(r.id)}" style="margin-top:8px">Ya lo revisé</button></div>`).join('') : '<p class="empty">Nadie ha reportado problemas.</p>'}
  <p class="aviso">Si una pregunta de la app está mal, avísame y la corrijo. Si es una que tú agregaste, bórrala y vuelve a agregarla bien.</p></div></details>`;
}

export function vTrivia() {
  const c = contarTrivia(S.trivia), NIV = ['', 'Fácil', 'Intermedio', 'Difícil'];
  return `<details class="misiones" id="trivs"${S.trivsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Preguntas de la trivia</span><small>${c[1] + c[2] + c[3]} preguntas</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Cada vez que alguien juega salen 5 preguntas al azar de la dificultad que eligió (Extremo usa las difíciles). Si alguien falla, no se le dice la respuesta: se le dice dónde leerla. Las que agregues aquí entran al montón de su dificultad.</p>
  <div class="card" style="margin-top:8px"><b>Preguntas por dificultad:</b> 🟢 Fácil ${c[1]} · 🟡 Intermedio ${c[2]} · 🟠 Difícil ${c[3]}</div>
  <form id="ftriv" class="card">
    <input id="tq" placeholder="Pregunta" required maxlength="160">
    <input id="tok" placeholder="Respuesta correcta" required maxlength="80">
    <input id="tm1" placeholder="Respuesta incorrecta 1" required maxlength="80">
    <input id="tm2" placeholder="Respuesta incorrecta 2" required maxlength="80">
    <input id="tm3" placeholder="Respuesta incorrecta 3 (opcional)" maxlength="80">
    <input id="tcita" placeholder="Dónde leerlo (ej. Juan 2)" required maxlength="60">
    <select id="tniv"><option value="1">🟢 Fácil</option><option value="2" selected>🟡 Intermedio</option><option value="3">🟠 Difícil (también sale en Extremo)</option></select>
    <button class="btn">Agregar a la trivia</button>
  </form>
  ${S.trivia.length ? `<ul class="hist">${S.trivia.map((q) => `<li><span>${esc(q.q)}<small>${esc(q.ok)} · ${esc(q.cita)} · ${NIV[q.nivel || 2]}</small></span><button class="undo" data-tborrar="${esc(q.id)}">Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas preguntas propias.</p>'}
  </div></details>`;
}

export const NIVSEL = (id) => `<select id="${id}"><option value="1">Fácil</option><option value="2" selected>Intermedio</option><option value="3">Difícil (también sale en Extremo)</option></select>`;
export const NIVN = ['', 'Fácil', 'Intermedio', 'Difícil', 'Extremo'];
export function vVersos() {
  const c = contarBanco('versos', S.versos);
  return `<details class="misiones" id="versos"${S.versosAb ? ' open' : ''} style="margin-top:22px"><summary><span>Versículos para completar</span><small>${c[1] + c[2] + c[3]} versículos</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Escribe el versículo completo y la palabra principal que van a adivinar. La app esconde esa y 2 más (3 más en Extremo). Las incorrectas deben parecerse para que cueste trabajo.</p>
  <div class="card" style="margin-top:8px"><b>Por dificultad:</b> Fácil ${c[1]} · Intermedio ${c[2]} · Difícil ${c[3]}</div>
  <form id="fverso" class="card">
    <input id="vcita" placeholder="Cita (ej. Juan 3:16)" required maxlength="40">
    <textarea id="vtxt" placeholder="Versículo completo (Reina-Valera 1960)" required maxlength="400" rows="3"></textarea>
    <input id="vok" placeholder="Palabra principal que falta (tal como está en el versículo)" required maxlength="30">
    <input id="vm1" placeholder="Palabra incorrecta 1" required maxlength="30">
    <input id="vm2" placeholder="Palabra incorrecta 2" required maxlength="30">
    <input id="vm3" placeholder="Palabra incorrecta 3" required maxlength="30">
    ${NIVSEL('vniv')}
    <button class="btn">Agregar versículo</button>
  </form>
  ${S.versos.length ? `<ul class="hist">${S.versos.map((v) => `<li><span>${esc(v.cita)} · falta "${esc(v.ok)}"<small>${esc(v.txt.slice(0, 70))}… · ${NIVN[v.nivel || 2]}</small></span><button class="undo" data-bborrar="versos:${esc(v.id)}">Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas versículos propios.</p>'}
  </div></details>`;
}
export function vPersonajes() {
  const c = contarBanco('quien', S.personajes);
  return `<details class="misiones" id="perss"${S.perssAb ? ' open' : ''} style="margin-top:22px"><summary><span>Personajes de ¿Quién soy?</span><small>${c[1] + c[2] + c[3] + c[4]} personajes</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Escribe 3 pistas en primera persona: la 1 es la "pregunta original" (de su historia) y es la única que sale en Extremo.</p>
  <div class="card" style="margin-top:8px"><b>Por dificultad:</b> Fácil ${c[1]} · Intermedio ${c[2]} · Difícil ${c[3]} · Extremo ${c[4]}</div>
  <form id="fquien" class="card">
    <input id="pn" placeholder="Personaje (ej. Moisés)" required maxlength="40">
    <input id="pp1" placeholder="Pista 1, la más difícil (ej. Me escondieron en una canasta)" required maxlength="140">
    <input id="pp2" placeholder="Pista 2" required maxlength="140">
    <input id="pp3" placeholder="Pista 3, la más fácil" required maxlength="140">
    <input id="pm1" placeholder="Otro personaje (incorrecto) 1" required maxlength="40">
    <input id="pm2" placeholder="Otro personaje (incorrecto) 2" required maxlength="40">
    <input id="pm3" placeholder="Otro personaje (incorrecto) 3" required maxlength="40">
    <input id="pcita" placeholder="Dónde leerlo (ej. Éxodo 2 y 3)" required maxlength="60">
    <select id="pniv"><option value="1">Fácil</option><option value="2" selected>Intermedio</option><option value="3">Difícil</option><option value="4">Extremo</option></select>
    <button class="btn">Agregar personaje</button>
  </form>
  ${S.personajes.length ? `<ul class="hist">${S.personajes.map((p) => `<li><span>${esc(p.n)}<small>${esc(p.cita)} · ${NIVN[p.nivel || 2]}</small></span><button class="undo" data-bborrar="personajes:${esc(p.id)}">Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas personajes propios.</p>'}
  </div></details>`;
}

export function vPreguntas() {
  const propias = Object.entries(S.preguntas).flatMap(([k, l]) => l.map((q, i) => ({ k, i, q })));
  const base = Object.keys(QUIZ);
  return `<details class="misiones" id="pregs"${S.pregsAb ? ' open' : ''} style="margin-top:22px"><summary><span>Preguntas de capítulos</span><small>${base.length + Object.keys(S.preguntas).filter((k) => !QUIZ[k]).length} capítulos</small></summary><div class="tareas">
  <p class="aviso" style="text-align:left">Cuando alguien manda su audio de "Leer la Biblia", le salen hasta 3 preguntas del capítulo que leyó. Ya vienen preguntas de: ${base.map(esc).join(', ')}. Aquí puedes agregar más.</p>
  <form id="fpreg" class="card" style="margin-top:8px">
    <div class="dos"><select id="plibro" required><option value="">Libro</option>${CAPS.map(([l]) => `<option>${esc(l)}</option>`).join('')}</select><input id="pcap" type="number" min="1" inputmode="numeric" placeholder="Capítulo" required></div>
    <input id="pq" placeholder="Pregunta" required maxlength="160">
    <input id="pok" placeholder="Respuesta correcta" required maxlength="80">
    <input id="pm1" placeholder="Respuesta incorrecta 1" required maxlength="80">
    <input id="pm2" placeholder="Respuesta incorrecta 2" required maxlength="80">
    <input id="pm3" placeholder="Respuesta incorrecta 3 (opcional)" maxlength="80">
    <button class="btn">Agregar pregunta</button>
  </form>
  ${propias.length ? `<ul class="hist">${propias.map(({ k, i, q }) => `<li><span>${esc(q.q)}<small>${esc(k)} · ${esc(q.ok)}</small></span><button class="undo" data-qborrar='${esc(JSON.stringify([k, i]))}'>Borrar</button></li>`).join('')}</ul>` : '<p class="empty">Aún no agregas preguntas.</p>'}
  </div></details>`;
}
