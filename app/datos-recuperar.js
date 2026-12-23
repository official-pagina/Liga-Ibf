// ---------- Recuperar el perfil del líder (2026-12-22) ----------
// Una falla podía dejar vacío el perfil del líder al abrir sin internet. Su @usuario y sus movimientos se guardan aparte: con eso se rearma.
export async function buscarPerfil(F, db, uid) {
  const de = (c) => F.getDocsFromServer(F.query(F.collection(db, c), F.where('uid', '==', uid)));
  const [us, ms] = await Promise.all([de('usuarios'), de('movimientos')]);
  const movs = ms.docs.map((x) => x.data()).sort((a, b) => b.fecha - a.fecha);
  if (!us.docs.length && !movs.length) return null;
  return { usuario: us.docs[0]?.id || '', nombre: movs.find((m) => m.nombre && m.nombre !== 'Miembro')?.nombre || '', puntos: Math.max(0, movs.reduce((s, m) => s + (Number(m.puntos) || 0), 0)), creado: movs.at(-1)?.fecha || Date.now(), movs: movs.length };
}
export async function recuperarPerfil(F, db, uid, p) {
  const ref = F.doc(db, 'miembros', uid);
  await F.runTransaction(db, async (t) => {
    const s = await t.get(ref); if (s.data()?.usuario) throw new Error('El perfil ya tiene nombre único'); // nunca encima de un perfil bueno
    t.set(ref, { nombre: p.nombre || p.usuario, usuario: p.usuario, puntos: p.puntos, creado: p.creado }, { merge: true });
  });
}
