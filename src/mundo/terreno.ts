/**
 * El terreno: un solo mundo con lomas, un lago hondo y una montaña. x crece hacia el este; la altura va en altos de pantalla.
 * Entre dos puntos la loma sube o baja suave; dos puntos seguidos con la misma altura forman un llano.
 *
 *   jardín ─ sendero ┐                                                         ┌ fogatas ┐┌ tormenta · volcán · nubes ┐
 *                    └ playa · LAGO · caleta ┐ puente · poza ┐ bosque ─ glicinias ┘ (cascada)                         └ huerto └ chispas · TALLER · Doña Elena · patio · lila · colección · luna
 *                            └ arrecife      └───── el río baja por aquí: nace arriba y termina en el lago ─────┘
 */
export const NIVELES: [number, number][] = [
  [-9, 0], [1.35, 0], [2.3, -0.2], [3.5, -0.2], [5.3, -1.5], [9.95, -1.5], [10.9, -1.0], [15.2, -1.0], [16.2, -0.6], [26.15, -0.6],
  [28.25, 1.0], [32.1, 1.0], [33.3, 1.8], [37.5, 1.8], [38.7, 1.15], [40.0, 1.15], [41.2, 0.5], [50.0, 0.5], [51.3, 0.3], [54.6, 0.3], [55.6, 0.45], [99, 0.45],
];
const liso = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Altura del suelo en x. */
export function suelo(x: number) {
  let a = 0, b = NIVELES.length - 1; if (x <= NIVELES[0][0]) return NIVELES[0][1]; if (x >= NIVELES[b][0]) return NIVELES[b][1];
  while (b - a > 1) { const k = (a + b) >> 1; if (NIVELES[k][0] <= x) a = k; else b = k; }
  const [x0, h0] = NIVELES[a], [x1, h1] = NIVELES[b]; return h0 === h1 ? h0 : h0 + (h1 - h0) * liso(x0, x1, x);
}
/** La cámara no copia cada desnivel: sigue el promedio de lo que tiene enfrente. */
export const sueloCam = (x: number) => (suelo(x - 0.55) + suelo(x + 0.55) + 2 * suelo(x - 0.28) + 2 * suelo(x + 0.28) + 2 * suelo(x)) / 8;

/** El lago: centro, nivel del agua, medio ancho y media altura del óvalo que se ve desde el camino. */
export const LAGO = { x: 7.5, y: 0.2, rx: 1.45, ry: 0.31, nivel: -1.5 };
/** Debajo del lago está el arrecife. g = su fondo; baja = cuánto se sumerge la cámara. */
export const ARRECIFE = { x: 7.5, g: -3.05, baja: 1.55 };
/** Cuánto pesa el lago en x: 1 frente al agua, 0 lejos. */
export const cercaDelLago = (x: number) => 1 - liso(1.0, 2.05, Math.abs(x - LAGO.x));
/** Borde de arriba del prado cercano y de la otra orilla, tal como los dibuja la cinta del suelo. */
export const bordePrado = (x: number) => suelo(x) + 0.436 - 0.07 * cercaDelLago(x);
export const bordeOtraOrilla = (x: number) => LAGO.nivel + 0.2 + 0.42 * (1 - liso(0.7, 2.0, Math.abs(x - LAGO.x)));
