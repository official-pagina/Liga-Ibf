import { diaMx } from './reglas.js';
// ---------- Días dobles (Obed 2026-12-24): solo las cuentas; las ventanas están en dobles.js ----------
// Los últimos 3 días de cada mes todos los minijuegos y el cofre valen el doble. firestore.rules hace la misma cuenta (esDoble y periodo).
export const COSTOS = [3, 4, 5]; // estrellas por la 1.ª, 2.ª y 3.ª repetición
let corre = 0; // solo vista previa: días que se adelanta el calendario para probar
export const ponerPrueba = (dias) => { corre = dias; };
const f = (dia) => new Date(dia * 864e5), mesDe = (dia) => f(dia).getUTCFullYear() * 100 + f(dia).getUTCMonth() + 1;
export const diaD = (dia = diaMx()) => dia + corre;
export const esDoble = (dia) => mesDe(diaD(dia) + 3) !== mesDe(diaD(dia));
// Primer día del evento de este mes
export const inicioDe = (dia) => { const d = f(diaD(dia)); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0) / 864e5 - 2; };
export const faltanDias = () => inicioDe() - diaD(); // para que empiece (0 o menos: ya empezó)
export const msFin = () => (inicioDe() + 3) * 864e5 + 6 * 36e5 - Date.now() - corre * 864e5; // para que termine, a la medianoche de México
// Las repeticiones se cuentan por semana (s…) y, en el evento, aparte (d…)
export const periodo = (dia) => (esDoble(dia) ? `d${mesDe(diaD(dia))}` : `s${Math.floor((diaD(dia) + 3) / 7)}`);
export const veces = (dia) => (esDoble(dia) ? 2 : 1);
// modo 'doble' = cofre con video: suma otra vez el premio NORMAL, así en Días dobles queda en x3 y no en x4 (Obed)
export const conDoble = (p, modo, dia) => (modo === 'doble' ? p : p * veces(dia));
export const sinDoble = (p, dia) => p / veces(dia);
// Número de puntos: dorado cuando está al doble. n es el valor normal
export const oro = (txt) => `<span class="oro">${txt}</span>`;
export const mas = (n, doble = esDoble()) => (doble ? oro(`+${n * 2}`) : `+${n}`);
export const hasta = (n, doble = esDoble()) => (doble ? `<s>+${n}</s> hasta ${oro(`+${n * 2}`)} pts` : `hasta +${n} pts`);
