import { ponerReporte, reloj } from '../juegos/comun.js';
import { TAREAS } from './reglas.js';
import { esc, fecha, signo, toast } from './utiles.js';
import { S, D } from './estado.js';
import { CAPS, clave, QUIZ } from '../capitulos.js';
// ---------- Misiones: envíos, fotos, audios y quiz del capítulo ----------
export const ESTADO = { pendiente: ['En revisión', 'pend'], aprobado: ['Sumada', 'ok'], rechazado: ['Quitada por el líder', 'no'] };
export function vEnvios(es) {
  if (!es.length) return '<p class="empty">Aún no completas misiones. Abre "Misiones semanales" y toca Completar.</p>';
  return `<ul class="hist">${es.map((e) => { const T = TAREAS.find((x) => x.id === e.tarea) || { n: e.tarea, p: 0 }, [txt, cls] = ESTADO[e.estado] || ESTADO.pendiente; return `<li><span>${esc(T.n)}<small>${fecha(e.fecha)}</small></span><span style="display:flex;gap:8px;align-items:center"><span class="estado ${cls}">${txt}</span><span class="pos">${signo(T.p)}</span></span></li>`; }).join('')}</ul>`;
}

// Huella de la foto (dHash de 64 bits): dos fotos iguales o casi iguales dan huellas casi iguales
export function huellaFoto(src) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 9; c.height = 8;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 9, 8);
      const d = x.getImageData(0, 0, 9, 8).data, g = (i) => d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
      let h = '';
      for (let f = 0; f < 8; f++) { let n = 0; for (let k = 0; k < 8; k++) n = (n << 1) | (g(f * 9 + k) > g(f * 9 + k + 1) ? 1 : 0); h += (n >>> 0).toString(16).padStart(2, '0'); }
      res(h);
    };
    im.onerror = () => res('');
    im.src = src;
  });
}
export function distancia(a, b) {
  if (!a || !b || a.length !== b.length) return 99;
  let n = 0; for (let i = 0; i < a.length; i += 2) { let v = parseInt(a.substr(i, 2), 16) ^ parseInt(b.substr(i, 2), 16); while (v) { n += v & 1; v >>= 1; } }
  return n;
}
export const PARECIDA = 6; // bits distintos para considerar que es la misma foto
export const parecidaA = (e, lista) => e.huella ? lista.find((o) => o.id !== e.id && o.huella && (o.fecha || 0) < (e.fecha || 0) && distancia(e.huella, o.huella) <= PARECIDA) : null;

export function reducirFoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.6));
    };
    im.onerror = () => rej(new Error('foto'));
    im.src = url;
  });
}

// Divide un audio largo en partes de ~85 s (WAV 8 kHz, 8 bits, mono) para que cada una quepa en Firestore
export async function partirAudio(file, maxPartes) {
  const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx(), datos = await file.arrayBuffer();
  const buf = await new Promise((res, rej) => { const p = ctx.decodeAudioData(datos, res, rej); if (p && p.then) p.then(res, rej); });
  ctx.close && ctx.close();
  const SR = 8000, PARTE = 85 * SR, paso = buf.sampleRate / SR, total = Math.floor(buf.length / paso);
  if (Math.ceil(total / PARTE) > maxPartes) throw new Error('largo');
  const canales = [...Array(buf.numberOfChannels)].map((_, c) => buf.getChannelData(c)), mono = new Float32Array(total);
  let pico = 0.01;
  for (let i = 0; i < total; i++) {
    const a = Math.floor(i * paso), b = Math.max(a + 1, Math.floor((i + 1) * paso)); let v = 0;
    for (const ch of canales) for (let k = a; k < b && k < ch.length; k++) v += ch[k];
    mono[i] = v / ((b - a) * canales.length); pico = Math.max(pico, Math.abs(mono[i]));
  }
  const gan = Math.min(4, 0.95 / pico), partes = [];
  for (let ini = 0; ini < total; ini += PARTE) {
    const n = Math.min(PARTE, total - ini), w = new DataView(new ArrayBuffer(44 + n));
    const str = (o, t) => [...t].forEach((ch, k) => w.setUint8(o + k, ch.charCodeAt(0)));
    str(0, 'RIFF'); w.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true);
    w.setUint32(24, SR, true); w.setUint32(28, SR, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); str(36, 'data'); w.setUint32(40, n, true);
    for (let k = 0; k < n; k++) w.setUint8(44 + k, Math.max(0, Math.min(255, Math.round(128 + mono[ini + k] * gan * 127))));
    partes.push(new Blob([w.buffer], { type: 'audio/wav' }));
  }
  return partes;
}

export function completarMision(id) {
  const T = TAREAS.find((x) => x.id === id), audio = T.tipo === 'audio'; let prueba = '', audios = [], rec = null, tic = null;
  const s = document.createElement('div'); s.className = 'sheet';
  const zona = audio
    ? `<div class="grabar"><button class="mic" id="cgrabar" type="button" aria-label="Grabar">●</button><b id="cestado">Toca para grabar</b><small id="ctiempo">Máximo 3:00 por audio</small><div id="caudio"></div>
       <label class="link" for="cfoto" style="display:inline-block;line-height:44px">o sube un audio que ya tengas</label><input id="cfoto" type="file" accept="audio/*" hidden></div>`
    : `<label class="foto" for="cfoto"><span id="cprev">Toca para tomar o elegir la foto</span></label><input id="cfoto" type="file" accept="image/*" hidden>`;
  s.innerHTML = `<div role="dialog" aria-modal="true"><button class="x" aria-label="Cerrar">×</button><h2 style="font-size:28px">${esc(T.n)}</h2><p style="color:var(--gold);font-weight:800;margin:6px 0">${signo(T.p)} puntos</p>
    <div class="card" style="text-align:center"><b>Prueba:</b> ${esc(T.prueba)}</div>${zona}
    ${audio ? `<label for="clibro">¿Qué capítulo leíste?</label><div class="dos" style="margin-top:4px"><select id="clibro"><option value="">Libro</option>${CAPS.map(([l]) => `<option>${esc(l)}</option>`).join('')}</select><select id="ccap" disabled><option value="">Capítulo</option></select></div>` : ''}
    <label for="cnota">Comentario (opcional)</label><input id="cnota" maxlength="120" placeholder="${audio ? 'Ej. Me gustó el versículo 5' : 'Ej. Traje a mi primo Juan'}">
    <button class="btn" id="cenviar" disabled>Completar misión (+${T.p})</button></div>`;
  const MAXP = 10;
  const revisar = () => { s.querySelector('#cenviar').disabled = !audios.length || !s.querySelector('#ccap').value; };
  const pintar = () => {
    revisar();
    s.querySelector('#caudio').innerHTML = audios.map((a, k) => `<div class="parte"><small>Parte ${k + 1}</small><audio controls src="${a}"></audio><button class="link" type="button" data-qparte="${k}">Quitar</button></div>`).join('');
    const lleno = audios.length >= MAXP;
    s.querySelector('#cgrabar').style.display = lleno ? 'none' : ''; s.querySelector('label[for=cfoto]').style.display = lleno ? 'none' : 'inline-block';
    s.querySelector('#cestado').textContent = lleno ? `Ya tienes ${MAXP} partes (el máximo)` : audios.length ? '¿Leíste más? Graba otra parte' : 'Toca para grabar';
    s.querySelector('label[for=cfoto]').textContent = audios.length ? 'o sube otra parte que ya tengas' : 'o sube un audio que ya tengas';
  };
  const listo = (src) => {
    if (audio) { audios.push(src); return pintar(); }
    prueba = src; s.querySelector('#cenviar').disabled = false;
    { s.querySelector('#cprev').innerHTML = `<img src="${src}" alt="Tu foto">`; }
  };
  const leer = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const parar = () => { if (rec && rec.state !== 'inactive') rec.stop(); };
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.x')) { parar(); return s.remove(); }
    if (e.target.dataset.qparte) { audios.splice(+e.target.dataset.qparte, 1); return pintar(); }
    if (e.target.id === 'cgrabar') {
      if (rec && rec.state === 'recording') return parar();
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
        rec = new MediaRecorder(st, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 16000 });
        const partes = []; let seg = 0;
        rec.ondataavailable = (ev) => ev.data.size && partes.push(ev.data);
        rec.onstop = async () => {
          clearInterval(tic); st.getTracks().forEach((t) => t.stop());
          e.target.classList.remove('on'); e.target.textContent = '●'; s.querySelector('#ctiempo').textContent = 'Máximo 3:00 por audio';
          const blob = new Blob(partes, { type: rec.mimeType || 'audio/mp4' });
          if (blob.size > 730000) { pintar(); return toast('El audio quedó muy pesado. Graba uno más corto.'); }
          listo(await leer(blob));
        };
        rec.start(); e.target.classList.add('on'); e.target.textContent = '■'; s.querySelector('#cestado').textContent = 'Grabando… toca para terminar';
        tic = setInterval(() => { seg++; s.querySelector('#ctiempo').textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')} de 3:00`; if (seg >= 180) parar(); }, 1000);
      } catch (x) { console.error(x); toast('No se pudo usar el micrófono. Revisa el permiso o sube un audio.'); }
      return;
    }
    if (e.target.id === 'cenviar') {
      const com = s.querySelector('#cnota').value.trim();
      if (!audio) { const huella = await huellaFoto(prueba), rep = S.envios.some((o) => o.huella && distancia(o.huella, huella) <= PARECIDA); return mandar(e.target, { foto: prueba, nota: com, huella, ...(rep ? { repetida: true } : {}) }); }
      const cap = clave(s.querySelector('#clibro').value, s.querySelector('#ccap').value), nota = cap + (com ? ` · ${com}` : '');
      const banco = [...(QUIZ[cap] || []), ...(S.preguntas[cap] || [])];
      if (!banco.length) return mandar(e.target, { audios, foto: '', nota });
      quizCapitulo(s, cap, banco, (quiz) => mandar(s.querySelector('#qfin'), { audios, foto: '', nota, quiz }));
    }
  });
  const mandar = async (btn, d) => {
    btn.disabled = true; btn.textContent = 'Enviando…';
    try { await D.enviar({ tarea: id, ...d }); s.remove(); toast(`¡Misión completada! ${signo(T.p)} puntos`); }
    catch (x) { console.error(x); btn.disabled = false; btn.textContent = `Completar misión (+${T.p})`; toast('No se pudo enviar. Intenta otra vez.'); }
  };
  if (audio) {
    s.querySelector('#clibro').addEventListener('change', (e) => {
      const c = CAPS.find(([l]) => l === e.target.value), sel = s.querySelector('#ccap');
      sel.innerHTML = `<option value="">Capítulo</option>${c ? Array.from({ length: c[1] }, (_, i) => `<option>${i + 1}</option>`).join('') : ''}`;
      sel.disabled = !c; if (c && c[1] === 1) sel.value = '1'; revisar();
    });
    s.querySelector('#ccap').addEventListener('change', revisar);
  }
  s.querySelector('#cfoto').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      if (audio) {
        e.target.value = '';
        if (f.size <= 730000) return listo(await leer(f));
        s.querySelector('#cestado').textContent = 'Preparando tu audio…';
        try { for (const b of await partirAudio(f, MAXP - audios.length)) audios.push(await leer(b)); pintar(); if (audios.length > 1) toast(`Tu audio se dividió en partes para poder guardarlo`); }
        catch (x) { console.error(x); pintar(); toast(x.message === 'largo' ? 'Ese audio es muy largo. El máximo son unos 14 minutos en total.' : 'No se pudo leer ese audio. Prueba grabándolo aquí.'); }
      }
      else {
        listo(await reducirFoto(f));
        const h = await huellaFoto(prueba), igual = S.envios.find((o) => o.huella && distancia(o.huella, h) <= PARECIDA);
        s.querySelector('.foto + .aviso')?.remove();
        if (igual) s.querySelector('.foto').insertAdjacentHTML('afterend', `<p class="aviso" style="color:var(--red)">Esta foto se parece mucho a una que ya mandaste (${esc((TAREAS.find((t) => t.id === igual.tarea) || {}).n || '')}, ${fecha(igual.fecha)}). Si la mandas, tu líder la va a revisar.</p>`);
      }
    } catch { toast('No se pudo leer el archivo'); }
  });
  document.body.append(s);
}

// Mini quiz del capítulo leído (no da puntos extra; tu líder ve el resultado)
export function quizCapitulo(s, cap, banco, listo) {
  const qs = [...banco].sort(() => Math.random() - 0.5).slice(0, 3), caja = s.querySelector('[role=dialog]');
  let k = 0, bien = 0;
  const paso = () => {
    if (k >= qs.length) {
      caja.innerHTML = `<div class="jfin"><b>${bien === qs.length ? '¡Excelente!' : '¡Gracias por leer!'}</b><span>Quiz de ${esc(cap)}: ${bien} de ${qs.length} correctas</span><button class="btn" id="qfin">Completar misión</button></div>`;
      return caja.querySelector('#qfin').onclick = () => listo({ bien, total: qs.length });
    }
    const Q = qs[k], ops = [Q.ok, ...Q.m].sort(() => Math.random() - 0.5);
    caja.innerHTML = `<h2 style="font-size:24px">Quiz de ${esc(cap)}</h2><p class="jprog">Pregunta ${k + 1} de ${qs.length} · sobre lo que leíste</p><h3 class="jq">${esc(Q.q)}</h3><div class="jops">${ops.map((o) => `<button class="jop" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    const fallo = (txt, elegida) => {
      caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      caja.insertAdjacentHTML('beforeend', `<p class="jleer">${txt} 📖 Vuelve a leer <b>${esc(cap)}</b> y descubre la respuesta.</p><button class="btn" id="qsig">${k + 1 < qs.length ? 'Siguiente' : 'Ver resultado'}</button>`);
      caja.querySelector('#qsig').onclick = () => { k++; paso(); };
      ponerReporte(caja, { juego: `Quiz de ${cap}`, pregunta: Q.q, elegida, correcta: Q.ok, cita: cap });
    };
    const parar = reloj(caja, 10, () => fallo('¡Se acabó el tiempo!', '(se acabó el tiempo)'));
    caja.querySelectorAll('.jop').forEach((b) => b.onclick = () => {
      parar(); caja.querySelectorAll('.jop').forEach((x) => { x.disabled = true; });
      if (b.dataset.o === Q.ok) { bien++; b.classList.add('bien'); return setTimeout(() => { k++; paso(); }, 1100); }
      b.classList.add('mal'); fallo('No es esa.', b.dataset.o);
    });
  };
  paso();
}
