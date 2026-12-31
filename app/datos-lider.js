// ---------- Datos: cuentas de líder, acceso de cada cuenta e historial (Obed 2026-12-22) ----------
// lideres/{uid} = { uid, rol: admin|lider, activo, t, reg, desde, congelado, pide, por, log }   huellas/{SHA-256 del correo} = { t }
// modo: en una cuenta que juega y además es líder, hasta qué hora está encendido el modo líder (0 = apagado)
// desde: las sesiones anteriores a esa hora ya no usan el panel
// equipos/{uid}_{equipo} = { uid, n, t, ult, ok }   historial/{id} = { uid, nombre, k, txt, det, t } (nadie lo cambia ni lo borra)
// accesos/{uid} = { uid, estado: pendiente|ok|no|sus, iglesia, t, por, porN, rev, motivo, log }   y miembros/{uid}.acc = nueva|ok|no|sus
// revisiones/{lider}__{chat}: permiso de una hora para leer un chat privado ajeno
export const HORA = 36e5; // lo que dura encendido el modo líder
export const MARGEN = 10 * 6e4; // después de confirmar con Google no se vuelve a preguntar por 10 minutos
export const nombreEquipo = (ua = navigator.userAgent) => {
  const eq = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Computadora Windows' : /Macintosh/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Computadora Linux' : 'Equipo';
  const nav = /Edg|EdgiOS/.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /OPR|OPiOS/.test(ua) ? 'Opera' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari|AppleWebKit/.test(ua) ? 'Safari' : 'navegador';
  return `${eq} con ${nav}`;
};
// Clave al azar de este celular o computadora (no dice nada de la persona)
let sinMemoria = '';
export const miEquipo = () => {
  const nueva = () => [...crypto.getRandomValues(new Uint8Array(10))].map((x) => x.toString(16).padStart(2, '0')).join('');
  try { let k = localStorage.getItem('equipo'); if (!/^[a-z0-9]{8,40}$/.test(k || '')) { k = nueva(); localStorage.setItem('equipo', k); } return k; } catch { return (sinMemoria ||= nueva()); }
};
const corta = (t, n = 200) => [...String(t ?? '')].join('').slice(0, n);

// ctx: { esLider(), esAdmin(), huella(correo), auth_time (segundos), ponerHora(seg), nombre() }
export function liderFirebase({ F, A, db, auth, ctx }) {
  const yo = () => auth.currentUser.uid, doc = (...p) => F.doc(db, ...p), conId = (d) => ({ id: d.id, ...d.data() });
  const nota = (b, k, txt, det = '') => { const r = F.doc(F.collection(db, 'historial')); b.set(r, { uid: yo(), nombre: corta(ctx.nombre(), 80), k, txt: corta(txt), det: corta(det), t: Date.now() }); return r.id; };
  const mal = (cb) => (x) => { console.error(x); cb([]); };
  const google = (correo) => { const p = new A.GoogleAuthProvider(); p.setCustomParameters(correo ? { login_hint: correo } : { prompt: 'select_account' }); return p; };
  return {
    nota,
    async anotar(k, txt, det) { const b = F.writeBatch(db); nota(b, k, txt, det); await b.commit(); },
    async historial(n) { const q = await F.getDocs(F.query(F.collection(db, 'historial'), F.orderBy('t', 'desc'), F.limit(n))); return q.docs.map(conId); },
    // ¿Confirmó con Google hace menos de 10 minutos?
    reciente: () => ctx.hora() * 1000 > Date.now() - MARGEN,
    async reconfirmar() {
      const u = auth.currentUser; await A.reauthenticateWithPopup(u, google(u.email));
      ctx.ponerHora(+(await u.getIdTokenResult(true)).claims.auth_time);
    },
    // Equipos y cuentas de líder
    async registrarEquipo(yaTenia) {
      const n = nombreEquipo(), t = Date.now(), r = doc('equipos', `${yo()}_${miEquipo()}`), s = await F.getDoc(r);
      if (s.exists()) { await F.updateDoc(r, { ult: t }); return; }
      const b = F.writeBatch(db); b.set(r, { uid: yo(), n, t, ult: t, ok: !yaTenia });
      if (!yaTenia && ctx.esAdmin()) b.set(doc('lideres', yo()), { uid: yo(), t, rol: 'admin', activo: true, reg: true });
      else if (!yaTenia) b.update(doc('lideres', yo()), { reg: true });
      nota(b, 'equipo', yaTenia ? 'entró desde un equipo nuevo' : 'entró como administrador por primera vez', n); await b.commit();
      if (!ctx.esAdmin()) { const h = doc('huellas', await ctx.huella(auth.currentUser.email)); if (!(await F.getDoc(h)).exists()) await F.setDoc(h, { t }); } // para poder entrar con Google desde otro equipo
    },
    // Poner o quitar un líder (solo el administrador)
    async ponerLider(u, si) {
      const b = F.writeBatch(db), t = Date.now(), r = doc('lideres', u.uid), log = nota(b, si ? 'lider' : 'nolider', si ? `puso como administrador a ${u.nombre}` : `le quitó el permiso de administrador a ${u.nombre}`, u.usuario ? `@${u.usuario}` : '');
      if ((await F.getDoc(r)).exists()) b.update(r, { activo: si, t, por: yo(), log }); else b.set(r, { uid: u.uid, t, rol: 'lider', activo: si, por: yo(), log });
      await b.commit();
    },
    onEquipos(cb) { if (!ctx.esLider()) { cb([]); return null; } return F.onSnapshot(F.collection(db, 'equipos'), (q) => cb(q.docs.map(conId)), mal(cb)); },
    onLideres(cb) { if (!ctx.esLider()) { cb([]); return null; } return F.onSnapshot(F.collection(db, 'lideres'), (q) => cb(q.docs.map((d) => d.data())), mal(cb)); },
    async fuiYo(id) { await F.updateDoc(doc('equipos', id), { ok: true }); },
    // Las demás sesiones dejan de ser de líder: las reglas piden haber entrado con Google después de esta hora
    async sacarEquipos() {
      const otros = (await F.getDocs(F.query(F.collection(db, 'equipos'), F.where('uid', '==', yo())))).docs.filter((d) => d.id !== `${yo()}_${miEquipo()}`);
      const b = F.writeBatch(db); b.update(doc('lideres', yo()), { desde: ctx.hora() }); otros.forEach((d) => b.delete(d.ref));
      nota(b, 'sacar', 'sacó a los demás equipos de su cuenta', otros.map((d) => d.data().n).join(', ')); await b.commit();
    },
    // Modo líder en una cuenta que también juega: encendido una hora, o apagado. Transacción: la pantalla cambia hasta que ya quedó guardado
    async modoLider(si) {
      const r = doc('lideres', yo()), h = doc('historial', F.doc(F.collection(db, 'historial')).id), modo = si ? Date.now() + HORA : 0;
      await F.runTransaction(db, async (t) => {
        const hay = (await t.get(r)).exists();
        t.set(h, { uid: yo(), nombre: corta(ctx.nombre(), 80), k: 'modo', txt: si ? 'activó el modo líder' : 'apagó el modo líder', det: '', t: Date.now() });
        if (hay) t.update(r, { modo, log: h.id }); else t.set(r, { uid: yo(), t: Date.now(), rol: 'lider', activo: true, modo, log: h.id });
      });
    },
    async congelar(uid, si, nombre) { const b = F.writeBatch(db), log = nota(b, si ? 'congelar' : 'descongelar', `${si ? 'congeló' : 'descongeló'} la cuenta de administrador de ${nombre}`); b.update(doc('lideres', uid), { congelado: si, log, pide: F.deleteField() }); await b.commit(); },
    // Al administrador lo congelan entre dos: uno lo pide y otro lo confirma antes de 24 horas
    async pedirCongelar(uid, nombre) { const b = F.writeBatch(db), log = nota(b, 'congelar', `pidió congelar la cuenta de administrador principal de ${nombre}`); b.update(doc('lideres', uid), { pide: { uid: yo(), t: Date.now() }, log }); await b.commit(); },
    // Acceso de cada cuenta
    // La cuenta con modo líder entra ya aprobada
    // Transacción: así 'nueva' llega ya guardada y no se piden datos antes de que las reglas lo sepan
    async pedirAcceso(iglesia) { await F.runTransaction(db, async (t) => { const ya = ctx.dueno?.(); t.set(doc('accesos', yo()), { uid: yo(), estado: ya ? 'ok' : 'pendiente', iglesia, t: Date.now() }); t.update(doc('miembros', yo()), { acc: ya ? 'ok' : 'nueva' }); }); },
    onAccesos(cb) { if (!ctx.esLider()) { cb([]); return null; } return F.onSnapshot(F.collection(db, 'accesos'), (q) => cb(q.docs.map((d) => ({ uid: d.id, ...d.data() }))), mal(cb)); },
    async ponerAcceso(u, estado, { motivo = '', antes = '', iglesia } = {}) {
      const b = F.writeBatch(db), T = { ok: antes === 'sus' ? ['reactivar', 'quitó la suspensión de'] : ['aprobar', 'aprobó la cuenta de'], no: ['rechazar', 'no aprobó la cuenta de'], sus: ['suspender', 'suspendió la cuenta de'] }[estado];
      const log = nota(b, T[0], `${T[1]} ${u.nombre}`, [u.usuario && `@${u.usuario}`, motivo].filter(Boolean).join(' · '));
      b.set(doc('accesos', u.uid), { uid: u.uid, estado, por: yo(), porN: corta(ctx.nombre(), 80), rev: Date.now(), motivo: corta(motivo), log, ...(iglesia ? { iglesia, t: Date.now() } : {}) }, { merge: true });
      b.update(doc('miembros', u.uid), { acc: estado }); await b.commit();
    },
    // Cuentas de antes de que existiera la aprobación. De 4 en 4: las reglas revisan cada una
    async aprobarVarias(l, iglesia) {
      for (let i = 0; i < l.length; i += 4) {
        const b = F.writeBatch(db), t = Date.now();
        l.slice(i, i + 4).forEach((u) => { b.set(doc('accesos', u.uid), { uid: u.uid, estado: 'ok', iglesia, t, por: yo(), porN: corta(ctx.nombre(), 80), rev: t }); b.update(doc('miembros', u.uid), { acc: 'ok' }); });
        if (i + 4 >= l.length) nota(b, 'aprobar', `aprobó ${l.length} ${l.length === 1 ? 'cuenta que ya estaba' : 'cuentas que ya estaban'}`);
        await b.commit();
      }
    },
    // Ficha: alertas (también las ya revisadas) y reportes sobre esa cuenta
    async ficha(uid) {
      const [a, r] = await Promise.all([F.getDocs(F.query(F.collection(db, 'alertas'), F.where('de', '==', uid), F.limit(100))), F.getDocs(F.query(F.collection(db, 'reportes'), F.where('de', '==', uid), F.limit(100)))]);
      return { alertas: a.docs.map(conId), reportes: r.docs.map(conId) };
    },
  };
}

// ---------- Vista previa: líderes, equipos e historial inventados ----------
export function liderDemo({ yo, dueno, lider, ponerModo, users, emit, oir, alertasDe, reportesDe }) {
  const t = Date.now(), M = 6e4, H = 36e5, quien = (uid) => users.find((u) => u.uid === uid), IG = 'Jóvenes IBF';
  let hora = 0, id = 0;
  const lideres = [{ uid: dueno, rol: 'admin', activo: true, t: t - 9 * 864e5 }, { uid: 'u12', rol: 'lider', activo: true, t: t - 5 * 864e5 }];
  const equipos = [{ id: `${dueno}_${miEquipo()}`, uid: dueno, n: nombreEquipo(), t: t - 9 * 864e5, ult: t, ok: true }, { id: `${dueno}_androidejemplo`, uid: dueno, n: 'Android con Chrome', t: t - 25 * M, ult: t - 20 * M, ok: false }];
  const H0 = (min, k, txt, det = '') => ({ id: `h${++id}`, uid: 'u0', nombre: 'Obed Ochoa', k, txt, det, t: t - min * M });
  const hist = [H0(25, 'equipo', 'entró desde un equipo nuevo', 'Android con Chrome'), H0(30, 'puntos', 'le quitó 20 puntos a Esteban Díaz', 'Compartir el evangelio'), H0(34, 'chat', 'abrió el chat privado de Ana Ruiz y Daniel Pérez'), H0(60, 'foto', 'aprobó la foto de Samuel Reyes'), H0(1500, 'aprobar', 'aprobó la cuenta de Noemí Vargas', '@noemi.vargas'), H0(1530, 'mensaje', 'borró un mensaje de Caleb Hernández')];
  const accesos = users.filter((u) => !u.oculta).map((u) => (u.espera ? { uid: u.uid, estado: 'pendiente', iglesia: IG, t: u.creado } : { uid: u.uid, estado: 'ok', iglesia: IG, t: u.creado, por: 'u0', porN: 'Obed Ochoa', rev: u.creado }));
  users.forEach((u) => { if (!u.oculta) u.acc = u.espera ? 'nueva' : 'ok'; });
  const nota = (k, txt, det = '') => { hist.unshift({ id: `h${++id}`, uid: yo(), nombre: quien(yo())?.nombre || '', k, txt, det, t: Date.now() }); };
  const oirl = (l) => (cb) => { const f = () => cb(lider() ? l.map((x) => ({ ...x })) : []); f(); return oir(f); }, espera = () => new Promise((r) => setTimeout(r, 500));
  return {
    async anotar(k, txt, det) { nota(k, txt, det); }, async historial(n) { return hist.slice(0, n); },
    reciente: () => hora > Date.now() - MARGEN, async reconfirmar() { await espera(); hora = Date.now(); },
    async registrarEquipo() {},
    async modoLider(si) { await espera(); let l = lideres.find((x) => x.uid === yo()); if (!l) lideres.push(l = { uid: yo(), rol: 'lider', activo: true, t: Date.now() }); l.modo = si ? Date.now() + HORA : 0; nota('modo', si ? 'activó el modo líder' : 'apagó el modo líder'); ponerModo(l.modo); emit(); },
    async ponerLider(u, si) { let l = lideres.find((x) => x.uid === u.uid); if (!l) lideres.push(l = { uid: u.uid, rol: 'lider' }); Object.assign(l, { activo: si, t: Date.now() }); nota(si ? 'lider' : 'nolider', si ? `puso como administrador a ${u.nombre}` : `le quitó el permiso de administrador a ${u.nombre}`, `@${u.usuario}`); emit(); },
    onEquipos: oirl(equipos), onLideres: oirl(lideres),
    async fuiYo(i) { equipos.find((x) => x.id === i).ok = true; emit(); },
    async sacarEquipos() { const otros = equipos.filter((x) => x.uid === yo() && x.id !== `${yo()}_${miEquipo()}`); otros.forEach((x) => equipos.splice(equipos.indexOf(x), 1)); nota('sacar', 'sacó a los demás equipos de su cuenta', otros.map((x) => x.n).join(', ')); emit(); },
    async pedirCongelar(uid, nombre) { lideres.find((x) => x.uid === uid).pide = { uid: yo(), t: Date.now() }; nota('congelar', `pidió congelar la cuenta de administrador principal de ${nombre}`); emit(); },
    async congelar(uid, si, nombre) { Object.assign(lideres.find((x) => x.uid === uid), { congelado: si, pide: undefined }); nota(si ? 'congelar' : 'descongelar', `${si ? 'congeló' : 'descongeló'} la cuenta de administrador de ${nombre}`); emit(); },
    async pedirAcceso(iglesia) { const a = accesos.find((x) => x.uid === yo()); if (a) a.iglesia = iglesia; else accesos.push({ uid: yo(), estado: 'pendiente', iglesia, t: Date.now() }); quien(yo()).acc = 'nueva'; emit(); },
    onAccesos: oirl(accesos),
    async ponerAcceso(u, estado, { motivo = '', antes = '', iglesia } = {}) { let a = accesos.find((x) => x.uid === u.uid); if (!a) accesos.push(a = { uid: u.uid, t: Date.now() }); Object.assign(a, { estado, motivo, por: yo(), porN: quien(yo())?.nombre, rev: Date.now() }, iglesia ? { iglesia } : {}); const m = quien(u.uid); if (m) m.acc = estado; nota(...{ ok: antes === 'sus' ? ['reactivar', `quitó la suspensión de ${u.nombre}`] : ['aprobar', `aprobó la cuenta de ${u.nombre}`], no: ['rechazar', `no aprobó la cuenta de ${u.nombre}`], sus: ['suspender', `suspendió la cuenta de ${u.nombre}`] }[estado], [u.usuario && `@${u.usuario}`, motivo].filter(Boolean).join(' · ')); emit(); },
    async aprobarVarias(l, iglesia) { l.forEach((u) => { accesos.push({ uid: u.uid, estado: 'ok', iglesia, t: Date.now(), por: yo(), porN: quien(yo())?.nombre, rev: Date.now() }); quien(u.uid).acc = 'ok'; }); nota('aprobar', `aprobó ${l.length} ${l.length === 1 ? 'cuenta que ya estaba' : 'cuentas que ya estaban'}`); emit(); },
    async ficha(uid) { return { alertas: alertasDe(uid), reportes: reportesDe(uid) }; },
  };
}
