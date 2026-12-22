// ---------- Correos guardados en movimientos viejos (solo el líder puede cambiarlos) ----------
// Hasta el 2026-12-22 cada movimiento guardaba en "por" el correo de quien lo hizo. Aquí se busca y se borra SOLO ese dato.
const LOTE = 400;
export async function buscarCorreos(F, db) {
  const ids = []; let ult = null;
  for (;;) {
    const q = await F.getDocs(F.query(F.collection(db, 'movimientos'), F.orderBy(F.documentId()), ...(ult ? [F.startAfter(ult)] : []), F.limit(LOTE)));
    q.docs.forEach((x) => { if (String(x.data().por || '').includes('@')) ids.push(x.id); });
    if (q.docs.length < LOTE) return ids;
    ult = q.docs[q.docs.length - 1];
  }
}
export async function borrarCorreos(F, db, ids) {
  for (let i = 0; i < ids.length; i += LOTE) {
    const b = F.writeBatch(db);
    ids.slice(i, i + LOTE).forEach((id) => b.update(F.doc(db, 'movimientos', id), { por: F.deleteField() }));
    await b.commit();
  }
}
