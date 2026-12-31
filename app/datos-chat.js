// ---------- Datos del chat ----------
// chats/{id} = { uids, ult: {u, x, t}, n } y sus mensajes en chats/{id}/msjs. id = 'grupo', 'local_{ciudad}' o los dos uid ordenados.
import { riesgo } from './alertas.js';
export const idAlerta = (id, mid) => `${id}__${mid}`; // una alerta por mensaje; la lee y la cierra solo el líder
export function chatFirebase({ F, db, auth, esLider, nota }) {
  const yo = () => auth.currentUser.uid, chat = (id) => F.doc(db, 'chats', id), msjs = (id) => F.collection(db, 'chats', id, 'msjs'), conId = (d) => ({ id: d.id, ...d.data() });
  return {
    onChats(cb, local) {
      let g = [], p = [], c = []; const out = () => cb([...g, ...c, ...p]), mal = (x) => { console.error(x); out(); };
      const a = F.onSnapshot(chat('grupo'), (s) => { g = s.exists() ? [conId(s)] : []; out(); }, mal);
      const b = F.onSnapshot(F.query(F.collection(db, 'chats'), F.where('uids', 'array-contains', yo())), (q) => { p = q.docs.map(conId); out(); }, mal);
      const d = local ? F.onSnapshot(chat(local), (s) => { c = s.exists() ? [conId(s)] : []; out(); }, mal) : null;
      return () => { a(); b(); d?.(); };
    },
    onMsjs(id, cb, n) { return F.onSnapshot(F.query(msjs(id), F.orderBy('t', 'desc'), F.limit(n)), (q) => cb(q.docs.map(conId).reverse()), (x) => { console.error(x); cb([]); }); },
    async mandarMsj(id, x, re, uids) {
      const b = F.writeBatch(db), u = yo(), t = Date.now();
      const ref = F.doc(msjs(id)), k = riesgo(x); b.set(ref, { u, x, t, reac: {}, ...(re ? { re } : {}) });
      if (k) b.set(F.doc(db, 'alertas', idAlerta(id, ref.id)), { chat: id, msj: ref.id, de: u, x, k, t, ok: false });
      b.set(chat(id), { uids, ult: { u, x: x.slice(0, 80), t }, n: F.increment(1) }, { merge: true });
      await b.commit();
    },
    async reacMsj(id, mid, r) { await F.updateDoc(F.doc(msjs(id), mid), { [`reac.${yo()}`]: r === null ? F.deleteField() : r }); },
    async borrarMsj(id, m) {
      const s = await F.getDoc(chat(id)), b = F.writeBatch(db); b.delete(F.doc(msjs(id), m.id));
      if (s.data()?.ult?.t === m.t) b.update(chat(id), { 'ult.x': '🗑️ Mensaje borrado' });
      await b.commit();
    },
    // Respaldo: si quien escribió no mandó la alerta, la manda el celular de quien recibe (si ya existe, la base de datos la rechaza y no pasa nada)
    async alertar(id, m, k) { await F.setDoc(F.doc(db, 'alertas', idAlerta(id, m.id)), { chat: id, msj: m.id, de: m.u, x: m.x, k, t: m.t, ok: false }); },
    onAlertas(cb) { if (!esLider()) { cb([]); return null; } return F.onSnapshot(F.query(F.collection(db, 'alertas'), F.where('ok', '==', false), F.limit(100)), (q) => cb(q.docs.map(conId).sort((a, b) => b.t - a.t)), (x) => { console.error(x); cb([]); }); },
    async cerrarAlerta(id) { await F.updateDoc(F.doc(db, 'alertas', id), { ok: true }); },
    async esMenor(uid) { const s = await F.getDoc(F.doc(db, 'aceptaciones', uid)); return !!s.data()?.menor; },
    async chatsLider() { if (!esLider()) return []; const q = await F.getDocs(F.query(F.collection(db, 'chats'), F.orderBy('ult.t', 'desc'), F.limit(80))); return q.docs.map(conId).filter((c) => c.id !== 'grupo'); },
    // El aviso a los dos, la nota en el historial y el permiso para leer van juntos: las reglas no dejan uno sin los otros
    async avisarRevision(id, nombres) {
      const b = F.writeBatch(db), m = F.doc(msjs(id)), t = Date.now(); b.set(m, { u: yo(), rev: true, t });
      const log = nota(b, 'chat', `abrió el chat privado de ${nombres}`);
      b.set(F.doc(db, 'revisiones', `${yo()}__${id}`), { uid: yo(), chat: id, msj: m.id, t, log }); await b.commit();
    },
  };
}

// Vista previa: conversaciones de ejemplo; tus amigos contestan solos
export function chatDemo({ yo, oir, emit, users, anotar }) {
  const m = 6e4, t = Date.now(); let k = 0;
  const M = (u, min, x, reac = {}, re) => ({ id: `c${++k}`, u, x, t: t - min * m, reac, ...(re ? { re } : {}) });
  const chats = {
    grupo: { uids: [], l: [M('u5', 1500, '¿A qué hora es la ruta del sábado?'), M('u12', 1490, 'La mía sale a las 10:00 🙌'), M('u1', 72, '¡Hola a todos! ¿Quién va mañana a la reunión?', { u4: 0, u7: 0 }), M('u6', 71, '¡Yo! Y llevo a mi primo 🙌', { u1: 2, u9: 2 }), M('u0', 69, 'Ahí nos vemos a las 7:30'), M('u9', 64, '¿Alguien me ayuda con la misión de leer la Biblia? 📖'), M('u0', 62, 'Claro, hoy leemos Juan 3'), M('u15', 30, '¡Ánimo a todos con las misiones de esta semana! 💪', { u1: 2, u6: 5, u9: 0 }), M('u1', 20, '¡Vamos! 🔥')] },
    u0_u6: { uids: ['u0', 'u6'], l: [M('u0', 200, '¿Cómo te fue en Trivia?'), M('u6', 190, '¡Perfecto! 😄'), M('u6', 47, '¿Jugamos un duelo?'), M('u6', 46, 'Te toca escoger el juego')] },
    u0_u1: { uids: ['u0', 'u1'], l: [M('u1', 1600, '¡Ya subí a Maestro! 🙌'), M('u0', 1590, '¡Felicidades por Maestro!', { u1: 1 })] },
    u1_u2: { uids: ['u1', 'u2'], l: [M('u1', 300, '¿Vas a Ganancia de almas?'), M('u2', 290, 'Sí, en la ruta de las 10:00')] },
  };
  chats.u1_u2.l.push(M('u1', 25, '¿Estás sola en tu casa?'), M('u1', 24, 'No le digas a nadie que hablamos'));
  chats.u0_u6.l.push(M('u6', 12, '¿En qué escuela estudias?'));
  const alertas = [], todas = []; const alerta = (id, m) => { const k = riesgo(m.x); if (k) { const a = { id: idAlerta(id, m.id), chat: id, msj: m.id, de: m.u, x: m.x, k, t: m.t }; alertas.push(a); todas.push(a); } };
  Object.entries(chats).forEach(([id, c]) => c.l.forEach((m) => alerta(id, m)));
  const n = { grupo: 9, u0_u6: 5, u0_u1: 2, u1_u2: 4 }, resumen = (id) => { const l = chats[id].l.filter((x) => !x.rev), z = l.at(-1); return { id, uids: chats[id].uids, n: n[id], ult: z && { u: z.u, x: z.x.slice(0, 80), t: z.t } }; };
  const RESP = ['¡Va! 🙌', 'Me parece muy bien', '¡Amén! 🙏', 'Jaja sí 😂', '¡Gracias!'];
  const poner = (id, x) => { chats[id].l.push(x); alerta(id, x); n[id] = (n[id] || 0) + 1; emit(); };
  return {
    onChats(cb, local) {
      // Ejemplo: al poner tu ciudad, algunos ya son de ahí
      if (local && !chats[local]) {
        const c = users.find((u) => u.uid === yo())?.ciudad; users.forEach((u) => { if (['u1', 'u4', 'u5', 'u9', 'u12'].includes(u.uid)) u.ciudad = { ...c }; });
        chats[local] = { uids: [], l: [M('u12', 95, '¡Hola! ¿Quién más es de aquí? 🙌', { u4: 0 }), M('u4', 90, '¡Yo! Qué bueno encontrarlos'), M('u5', 40, '¿Alguien va a la reunión del miércoles?'), M('u9', 35, 'Sí, allá nos vemos 🔥', { u5: 2 })] }; n[local] = 4; setTimeout(emit);
      }
      const f = () => cb(Object.keys(chats).filter((id) => id === 'grupo' || id === local || chats[id].uids.includes(yo())).map(resumen)); f(); return oir(f);
    },
    onMsjs(id, cb, lim) { const f = () => cb((chats[id]?.l || []).slice(-lim).map((x) => structuredClone(x))); let antes = ''; const g = () => { const s = JSON.stringify(chats[id]?.l || []); if (s !== antes) { antes = s; f(); } }; g(); return oir(g); },
    async mandarMsj(id, x, re, uids) {
      const me = yo(); chats[id] ||= { uids, l: [] }; poner(id, { id: `c${++k}`, u: me, x, t: Date.now(), reac: {}, ...(re ? { re } : {}) });
      const o = id === 'grupo' ? 'u1' : id.startsWith('local_') ? 'u4' : uids.find((u) => u !== me); setTimeout(() => poner(id, { id: `c${++k}`, u: o, x: RESP[k % RESP.length], t: Date.now(), reac: {} }), 2200);
    },
    async reacMsj(id, mid, r) { const x = chats[id].l.find((y) => y.id === mid); if (!x) return; if (r === null) delete x.reac[yo()]; else x.reac[yo()] = r; emit(); },
    async borrarMsj(id, z) { const l = chats[id].l, i = l.findIndex((y) => y.id === z.id); if (i >= 0) l.splice(i, 1); emit(); },
    async alertar() {}, async esMenor(uid) { return ['u2', 'u6'].includes(uid); },
    onAlertas(cb) { const f = () => cb([...alertas].sort((a, b) => b.t - a.t)); f(); return oir(f); },
    async cerrarAlerta(id) { const i = alertas.findIndex((x) => x.id === id); if (i >= 0) alertas.splice(i, 1); emit(); },
    async chatsLider() { return Object.keys(chats).filter((id) => id !== 'grupo').map(resumen); },
    alertasDe: (uid) => todas.filter((a) => a.de === uid).map((a) => ({ ...a })),
    async avisarRevision(id, nombres) { anotar('chat', `abrió el chat privado de ${nombres}`); chats[id].l.push({ id: `c${++k}`, rev: true, t: Date.now() }); emit(); },
  };
}
