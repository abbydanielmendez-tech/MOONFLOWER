/** La luz de cada momento. El ciclo mide 1: 0 = día, .25 = atardecer, .5 = noche, .75 = amanecer. */
import type { Luz, RGB } from './motor';

const c = (h: string, k = 1): RGB => {
  const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return v.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4) * k) as RGB;
};

const DIA: Luz = {
  cielo: [0.72, 0.8, 0.88], alto: [0.92, 0.84, 0.68], bajo: [0, 0, 0], luna: [0, 0, 0],
  cenit: c('#8fbfd8'), medio: c('#c3dfe6'), horizonte: c('#f3ead9'), niebla: c('#dbe8e6', 0.8),
  estrellas: 0, sombra: [0.3, -0.24, 0.36], sol: [-0.42, 0.88], brilloSol: [0.26, 0.23, 0.15],
};
const ATARDECER: Luz = {
  cielo: [0.62, 0.47, 0.62], alto: [0.02, 0.01, 0], bajo: [1.5, 0.74, 0.36], luna: [0.1, 0.05, 0.06],
  cenit: c('#8d78b4'), medio: c('#e79aa4'), horizonte: c('#ffc68a'), niebla: c('#eaa2a0', 0.72),
  estrellas: 0.05, sombra: [1.25, -0.24, 0.42], sol: [-0.3, 0.6], brilloSol: [0.95, 0.46, 0.16],
};
const NOCHE: Luz = {
  cielo: [0.15, 0.17, 0.37], alto: [0.035, 0.045, 0.1], bajo: [0, 0, 0], luna: [0.24, 0.28, 0.5],
  cenit: c('#171a44'), medio: c('#2c2f66'), horizonte: c('#5b4b83'), niebla: c('#37376c', 0.8),
  estrellas: 1, sombra: [-0.4, -0.24, 0.34], sol: [0.45, 0.8], brilloSol: [0.085, 0.07, 0.17],
};
const AMANECER: Luz = {
  cielo: [0.62, 0.6, 0.74], alto: [0.12, 0.1, 0.08], bajo: [0.92, 0.62, 0.48], luna: [0.05, 0.05, 0.08],
  cenit: c('#8fa3d0'), medio: c('#d9b6cf'), horizonte: c('#fbd9b4'), niebla: c('#d9c1cf', 0.78),
  estrellas: 0.12, sombra: [1.0, -0.24, 0.34], sol: [-0.55, 0.58], brilloSol: [0.55, 0.36, 0.2],
};
const RUEDA = [DIA, ATARDECER, NOCHE, AMANECER];

const mezclar = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t);

export function luzDe(hora: number): Luz {
  const h = (((hora % 1) + 1) % 1) * 4, i = Math.floor(h) % 4;
  let t = h - Math.floor(h);
  t = t * t * (3 - 2 * t);
  const a = RUEDA[i], b = RUEDA[(i + 1) % 4], r = {} as Record<string, unknown>;
  for (const k of Object.keys(a) as (keyof Luz)[]) r[k] = Array.isArray(a[k]) ? mezclar(a[k] as number[], b[k] as number[], t) : (a[k] as number) + ((b[k] as number) - (a[k] as number)) * t;
  const L = r as unknown as Luz, d = ((hora + 0.5) % 1 + 1) % 1 - 0.5, q = Math.abs(d) / 0.25;
  // el sol baja hasta esconderse tras las colinas y solo entonces sube la luna: el resplandor sigue al que toque
  const esLuna = q > 1.42, f = Math.min(1, Math.abs(q - 1.42) / 0.3);
  L.sol = esLuna ? [0.58 - (2 - q) * 0.2, 0.8 - (2 - q) * 0.75] : [q <= 1 ? -0.12 + 0.1 * q * q : -0.02 - (q - 1) * 0.08, q <= 1 ? 0.9 - 0.29 * q * q : 0.61 - (q - 1) * 0.95];
  L.brilloSol = L.brilloSol.map((x) => x * f) as RGB;
  L.esLuna = esLuna;
  return L;
}
/** Qué tan de noche es: 0 a 1. Lo usan las lámparas, las luciérnagas y el color del texto. */
export const nocheDe = (hora: number) => {
  const d = Math.abs((((hora % 1) + 1) % 1) - 0.5);
  const t = Math.min(1, Math.max(0, (0.235 - d) / 0.13));
  return t * t * (3 - 2 * t);
};
export const nombreDe = (hora: number) => ['Día', 'Atardecer', 'Noche', 'Amanecer'][Math.floor((((hora % 1) + 1) % 1) * 4 + 0.5) % 4];
