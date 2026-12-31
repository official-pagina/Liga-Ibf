import { S } from './estado.js';
import { TAREAS } from './reglas.js';
// ---------- Historial de líderes: lo que hace un líder se anota solo (Obed 2026-12-22) ----------
// Lo delicado (quitar puntos, abrir un chat, suspender, congelar) se anota en la MISMA escritura y las reglas lo exigen (datos-lider.js y datos-firebase.js).
// Lo demás se anota aquí, después de hacerlo.
const nom = (uid) => (S.todos || S.users).find((u) => u.uid === uid)?.nombre || (S.yo?.uid === uid ? S.yo.nombre : 'un miembro');
const pub = (k, id) => [...(S.pubRev || []), ...(S.pubs || []), ...(S.estados || []), ...Object.values(S.pubsUid || {}).flat()].find((p) => p.id === id);
export const txtPuntos = (uids, puntos) => `le ${puntos < 0 ? 'quitó' : 'dio'} ${Math.abs(puntos)} puntos a ${uids.length === 1 ? nom(uids[0]) : `${uids.length} personas`}`;
const NOTAS = {
  dar: ([uids, tarea, puntos]) => puntos >= 0 && ['dar', txtPuntos(uids, puntos), tarea],
  perdonar: ([u]) => ['dar', `le perdonó la semana sin misiones a ${u.nombre}`],
  revisarFoto: ([f, ok, m]) => ['foto', `${ok ? 'aprobó' : 'rechazó'} la foto de ${f.nombre || nom(f.uid)}`, ok ? '' : m],
  quitarFoto: ([uid]) => uid !== S.yo.uid && ['foto', `quitó la foto de ${nom(uid)}`],
  revisarNombre: ([n, ok]) => ['nombre', `${ok ? 'aprobó' : 'quitó'} el nombre "${n.nombre}"`],
  revisarPub: ([p, ok, m]) => ['foto', `${ok ? 'aprobó' : 'rechazó'} ${p.k === 'estados' ? 'un estado' : 'una publicación'} de ${nom(p.uid)}`, ok ? '' : m],
  borrarPub: ([k, id], de) => de !== S.yo.uid && ['borrar', `borró ${k === 'estados' ? 'un estado' : 'una publicación'}${de ? ` de ${nom(de)}` : ''}`],
  revisarPriv: ([p, ok, m]) => ['privilegio', `${ok ? 'confirmó' : 'no confirmó'} el privilegio de ${p.nombre || nom(p.uid)}`, ok ? p.ministerio : m],
  quitarPriv: ([p]) => ['privilegio', `quitó el privilegio de ${p.nombre || nom(p.uid)}`],
  crearEspecial: ([d]) => ['evento', `creó el evento "${d.nombre}"`],
  revisarEspecial: ([e, ok, m]) => ['evento', `${ok ? 'aceptó' : 'quitó'} el evento "${e.nombre}"`, ok ? '' : m],
  borrarMsj: ([, m]) => ['mensaje', `borró un mensaje de ${m.u ? nom(m.u) : 'un chat'}`],
  cerrarAlerta: ([id]) => ['alerta', `revisó una alerta de ${nom((S.alertas || []).find((a) => a.id === id)?.de)}`],
  resolverReporte: () => ['alerta', 'revisó un reporte'],
};
export function conHistorial(D) {
  Object.entries(NOTAS).forEach(([k, f]) => {
    const real = D[k]; if (!real) return;
    D[k] = async function (...a) {
      const n = D.lider && f(a, k === 'borrarPub' ? (pub(...a)?.uid || '') : ''); // el texto se arma antes, mientras el dato todavía existe
      const r = await real.apply(D, a); if (n) D.anotar(n[0], n[1], n[2] || '').catch((x) => console.error(x)); return r;
    };
  });
  return D;
}
export const txtQuitar = (e) => [txtPuntos([e.uid], -e.puntos), (TAREAS.find((x) => x.id === e.tarea) || {}).n || ''];
