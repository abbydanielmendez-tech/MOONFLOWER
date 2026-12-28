import type { Habitat } from '../datos/habitantes';
import { LAGO, suelo } from './terreno';

/**
 * Dónde vive cada pieza. Todo se mide en altos de pantalla: c = centro de la zona, x = distancia a ese centro,
 * y = altura sobre el suelo de ese punto (el suelo sube y baja: ver terreno.ts), e = escala del tejido
 * (la misma puntada mide parecido en todo el mundo), p = profundidad.
 */

export interface Pieza {
  t: string; c: number; x: number; y: number; e: number;
  p?: number; z?: number; v?: number; s?: number; f?: number; b?: number; d?: boolean; id?: string; vida?: 'saltito' | 'rueda' | 'vuela' | 'cuelga' | 'flota' | 'zumba' | 'respira' | 'humo' | 'sube' | 'nada' | 'salta' | 'tibio';
  lam?: number; giro?: number; m?: Partial<Pick<Pieza, 'x' | 'y' | 'e' | 'p' | 'pende'>> & { no?: boolean };
  /** altura fija del suelo, sin seguir el terreno */ g?: number; /** estira a lo alto */ est?: number; /** se desvanece al bajar al arrecife */ seva?: boolean;
  grupo?: 'moonlight' | 'elena'; /** repetición de un personaje: se puede tocar, pero no entra al orden del teclado */ eco?: boolean; agua?: [number, number];
  /** agua de mar: su color. Trae orilla de espuma */ mar?: [number, number, number]; fijo?: boolean;
  /** a cuántas veces su tamaño queda el punto del que cuelga */ pende?: number; /** se mece junto con la pieza que tenga esta clave */ guia?: string; clave?: string; /** a cuál de los mundos pertenece */ mundo?: number;
  /** cascada: medio ancho y media altura */ caida?: [number, number]; /** aquí se dibuja ese tramo del río */ rio?: number;
  /** tinte del hilo: la misma pieza en otro color */ tin?: [number, number, number]; /** el tinte solo pinta las hojas */ otono?: boolean; /** el tinte solo pinta la flor */ corola?: boolean; /** luz propia: 'noche' se enciende al oscurecer, 'fuego' siempre titila, 'turno' se encienden una tras otra */ luz?: 'noche' | 'fuego' | 'turno';
}
export const ZONA = { jardin: 0, lago: LAGO.x, puente: 11.6, agua: 13.35, bosque: 18, bosquecito: 22.3, cascada: 27.2, brasa: 31.2, cumbre: 35.2,
  chispa: 41.75, taller: 44.1, corredor: 46.75, lila: 52.4, album: 54, flores: 56.2, arbolito: 58.7, fe: 61.2, nacimiento: 63.7, luna: 66.2 };
const Z = ZONA;


const moonlight = (c: number, x: number, y: number, e: number, z: number, extra: Partial<Pieza> = {}): Pieza[] =>
  ['ml-cuerpo', 'ml-cabeza', 'ml-brazo-i', 'ml-brazo-d'].map((t, i) => ({ t, c, x, y, e, z: z + i * 0.1, grupo: 'moonlight' as const, s: i === 0 ? 1 : 0, ...extra }));
const flor = (t: string, c: number, x: number, y: number, e: number, extra: Partial<Pieza> = {}): Pieza => ({ t, c, x, y, e, v: 1, z: 20, s: 0.7, ...extra });
/** Doña Elena en su mecedora: va por partes, como Moonlight, para que pueda tejer. */
const elena = (c: number, x: number, y: number, e: number, z: number, extra: Partial<Pieza> = {}): Pieza[] =>
  ['el-cuerpo', 'el-cabeza', 'el-brazo-i', 'el-brazo-d'].map((t, i) => ({ t, c, x, y, e, z: z + i * 0.1, grupo: 'elena' as const, s: i === 0 ? 1 : 0, ...extra, ...(i ? { id: undefined } : {}) }));
/** Alguien a lo lejos: se le reconoce si uno se fija. Tocarlo lleva hasta su rincón. */
const lejos = (t: string, id: string, c: number, y: number, e: number, extra: Partial<Pieza> = {}): Pieza => ({ t, c, x: 0, y, e, z: -1.2, p: 0.72, f: 0.2, b: 0.6, id, eco: true, ...extra });
/** Primer plano: más cerca de la cámara, desenfocado. */
const cerca = (t: string, c: number, x: number, y: number, e: number, extra: Partial<Pieza> = {}): Pieza => ({ t, c, x, y, e, p: 1.35, z: 80, v: 0.8, b: 2.7, ...extra });


const OTONO: [number, number, number][] = [[2.7, 0.86, 0.42], [2.5, 0.62, 0.46], [2.9, 1.3, 0.42]];
/** Un habitante del valle con sus dos compañeros de siempre: el capullo en que viaja y su tarjeta. */
const habitante = (id: string, h: Habitat, c: number, y: number, e: number, o: Partial<Pieza> & { cap: Partial<Pieza>; carta: Partial<Pieza> }): Pieza[] => {
  const { cap, carta, ...resto } = o, lado = (x: number, k: number) => Math.sign(x) * Math.min(k, Math.abs(x));
  return [
    { t: 'h-' + id, c, x: 0, y, e, z: 17, s: 1, id: 'h:' + id, m: { e: e * 0.86 }, ...resto },
    { t: 'cap-' + h, c, x: 0, y, e: 0.3, z: 18, s: 1, id: 'q:' + id, ...cap, m: { x: lado(cap.x!, 0.155), y: cap.y! - 0.012, e: 0.23 } },
    { t: 'carta-' + h, c, x: 0, y, e: 0.46, z: 18.5, s: 1, id: 'n:' + id, ...carta, m: { x: lado(carta.x!, 0.16), y: carta.y! - 0.012, e: 0.38 } },
  ];
};

export const PIEZAS_MUNDO: Pieza[] = [
  // ---------- A. El jardín encantado ----------
  { t: 'sakura-a', c: Z.jardin, x: -0.94, y: 0.24, e: 0.88, z: 3, s: 0.8, v: 0.05, m: { x: -0.31, y: 0.3, e: 0.62 } },
  { t: 'sakura-b', c: Z.jardin, x: 0.86, y: 0.26, e: 0.76, z: 2, s: 0.8, v: 0.05, m: { x: 0.3, y: 0.31, e: 0.58 } },
  { t: 'arbusto', c: Z.jardin, x: -0.62, y: 0.3, e: 0.34, z: 1, s: 0.8, f: 0.04 }, { t: 'arbusto', c: Z.jardin, x: 0.62, y: 0.31, e: 0.3, z: 1, s: 0.8, f: 0.04 },
  { t: 'orilla', c: Z.jardin, x: 0.2, y: 0.25, e: 0.32, z: 3.9, m: { x: 0.08, y: 0.27, e: 0.15 } },
  { t: '', agua: [0.338, 0.0885], c: Z.jardin, x: 0.2, y: 0.25, e: 0.32, z: 4, m: { x: 0.08, y: 0.27, e: 0.15 } },
  { t: 'nenufar', c: Z.jardin, x: 0.33, y: 0.225, e: 0.2, z: 5, vida: 'flota', m: { x: 0.13, y: 0.26, e: 0.12 } }, { t: 'nenufar', c: Z.jardin, x: 0.08, y: 0.265, e: 0.15, z: 4.5, vida: 'flota', d: true, m: { no: true } },
  { t: 'tocon', c: Z.jardin, x: -0.47, y: 0.115, e: 0.42, z: 10, s: 1, m: { x: -0.09, y: 0.125, e: 0.3 } },
  ...moonlight(Z.jardin, -0.47, 0.212, 0.34, 11, { m: { x: -0.09, y: 0.194, e: 0.245 } }),
  { t: 'p-pinguino', c: Z.jardin, x: 0.62, y: 0.13, e: 0.2, z: 12, s: 1, vida: 'saltito', id: 'p:pinguino', eco: true, m: { x: 0.155, y: 0.19, e: 0.12 } },
  { t: 'p-gatito-crema', c: Z.jardin, x: -0.2, y: 0.075, e: 0.18, z: 35, s: 1, vida: 'rueda', id: 'p:gatito-crema', eco: true, m: { no: true } },
  { t: 'p-paloma', c: Z.jardin, x: 0.44, y: 0.4, e: 0.15, z: 14, vida: 'vuela', id: 'p:paloma', eco: true, m: { x: 0.15, y: 0.4, e: 0.09 } },
  flor('flor-malva', Z.jardin, -0.72, 0.15, 0.36), flor('margarita', Z.jardin, -0.63, 0.12, 0.34), flor('tulipan', Z.jardin, 0.5, 0.17, 0.26, { z: 9 }), flor('cala', Z.jardin, 0.8, 0.13, 0.34), flor('margarita', Z.jardin, 0.12, 0.09, 0.32), flor('lirio', Z.jardin, 0.88, 0.08, 0.38),
  flor('mata', Z.jardin, 0.44, 0.08, 0.36), flor('mata', Z.jardin, -0.3, 0.06, 0.36), flor('flor-malva', Z.jardin, 0.02, 0.2, 0.22, { z: 6 }), flor('margarita', Z.jardin, -0.24, 0.24, 0.2, { z: 6 }),
  cerca('girasol', Z.jardin, -0.8, -0.14, 0.56, { m: { x: -0.24, y: -0.14, e: 0.36 } }), cerca('mata', Z.jardin, -0.58, -0.08, 0.74), cerca('helecho', Z.jardin, 0.84, -0.09, 0.74, { m: { no: true } }), cerca('lirio-blanco', Z.jardin, 0.66, -0.22, 0.52, { m: { x: 0.25, y: -0.16, e: 0.36 } }),
  lejos('m-jigglypuff', 'm:jigglypuff', 0.98, 0.905, 0.075, { p: 0.86, f: 0.1, z: 0.6, vida: 'flota', m: { no: true } }), { t: 'nube-2', c: 1, x: 0, y: 0.86, e: 0.2, p: 0.86, z: 0.5, vida: 'flota', m: { no: true } },

  // el sendero que baja: los tulipanes con lazo primero, las hojas grandes después
  { t: 'arbusto', c: 1.16, x: 0, y: 0.2, e: 0.5, z: 4, s: 1 }, { t: 'sakura-b', c: 2.22, x: 0, y: 0.25, e: 0.74, z: 1, p: 0.92, s: 0.7, f: 0.06, v: 0.05 }, { t: 'hongo-lila', c: 2.26, x: 0, y: 0.13, e: 0.4, z: 12, s: 1 }, { t: 'hongo-rojo', c: 2.42, x: 0, y: 0.1, e: 0.36, z: 13, s: 1 },
  flor('margarita', 1.12, 0, 0.08, 0.4), flor('margarita', 2.12, 0, 0.09, 0.4), cerca('mata', 2.2, 0, -0.06, 0.8), { t: 'arbol', c: 3.62, x: 0, y: 0.24, e: 0.9, z: 1, s: 0.8, d: true }, { t: 'arbol', c: 2.62, x: 0, y: 0.26, e: 0.8, z: 1, s: 0.7, p: 0.92, f: 0.08 },
  lejos('m-mimikyu', 'm:mimikyu', 2.36, 0.24, 0.1, { p: 1, f: 0.05, b: 0, z: 0.9, vida: 'rueda' }), { t: 'arbusto', c: 2.4, x: 0, y: 0.225, e: 0.32, z: 1.5, s: 0.7 },
  { t: 'piedras', c: 3.92, x: 0, y: 0.1, e: 0.5, z: 12, s: 1 }, flor('girasol', 4.06, 0, 0.14, 0.46), flor('flor-malva', 4.3, 0, 0.1, 0.44), { t: 'cerca', c: 4.36, x: 0, y: 0.2, e: 0.5, z: 5, s: 0.7, giro: -0.42 }, { t: 'piedras', c: 4.72, x: 0, y: 0.14, e: 0.56, z: 11, s: 1, d: true }, flor('girasol', 4.88, 0, 0.12, 0.42), flor('margarita', 4.6, 0, 0.06, 0.42), cerca('helecho', 4.3, 0, -0.12, 0.8),
  { t: 'pino', c: 4.2, x: 0, y: 0.25, e: 0.8, z: 1, s: 0.7, p: 0.92, f: 0.08 }, { t: 'arbusto', c: 4.62, x: 0, y: 0.22, e: 0.5, z: 4, s: 0.9 }, { t: 'palmera', c: 5.12, x: 0, y: 0.2, e: 0.7, z: 3, s: 0.8, v: 0.06 },

  // ---------- B. El lago de las flores: la otra orilla con su palacio y su torre, y el arrecife debajo ----------
  { t: 'sakura-a', c: Z.lago, x: -1.12, y: 0.47, e: 0.56, z: 1, f: 0.08, v: 0.04 }, { t: 'sakura-b', c: Z.lago, x: 0.05, y: 0.525, e: 0.5, z: 0.9, f: 0.08, v: 0.04 }, { t: 'sakura-a', c: Z.lago, x: 1.12, y: 0.46, e: 0.56, z: 1, f: 0.1, v: 0.04, d: true },
  { t: 'arbusto', c: Z.lago, x: -0.22, y: 0.515, e: 0.3, z: 1.05, f: 0.06 }, { t: 'arbusto', c: Z.lago, x: 0.86, y: 0.5, e: 0.3, z: 1.05, f: 0.06 }, { t: 'piedras', c: Z.lago, x: -0.86, y: 0.495, e: 0.28, z: 1.06, f: 0.06 },
  { t: 'orilla', c: Z.lago, x: 0, y: LAGO.y, e: 1.36, z: 2, est: LAGO.ry / 0.383 }, { t: '', agua: [LAGO.rx, LAGO.ry], c: Z.lago, x: 0, y: LAGO.y, e: 1.36, z: 2.1 },
  { t: 'barco', c: Z.lago, x: 1.02, y: 0.27, e: 0.36, z: 2.6, vida: 'flota', m: { e: 0.3 } }, { t: 'pez', c: Z.lago, x: -0.2, y: 0.24, e: 0.16, z: 2.55, vida: 'salta' },
  { t: 'nenufar', c: Z.lago, x: -0.42, y: 0.2, e: 0.44, z: 3, vida: 'flota', m: { x: -0.1, y: 0.24, e: 0.32 } }, { t: 'nenufar', c: Z.lago, x: 0.16, y: 0.34, e: 0.28, z: 2.6, vida: 'flota', d: true }, { t: 'nenufar', c: Z.lago, x: 0.5, y: 0.16, e: 0.48, z: 3, vida: 'flota' }, { t: 'nenufar', c: Z.lago, x: -0.95, y: 0.31, e: 0.3, z: 2.7, vida: 'flota' },
  { t: 'p-paloma', c: Z.lago, x: -0.06, y: 0.66, e: 0.18, z: 4, vida: 'vuela', id: 'p:paloma', eco: true, m: { x: 0.04, y: 0.66, e: 0.14 } }, { t: 'p-gatito-arena', c: 6.36, x: 0, y: 0.02, e: 0.28, z: 60, s: 1, vida: 'rueda', id: 'p:gatito-arena', eco: true },
  ...([['cala', -0.86, -0.06, 0.5], ['lirio', -0.46, -0.1, 0.48], ['mata', -0.62, -0.1, 0.6], ['lirio-blanco', 0.42, -0.11, 0.5], ['girasol', 0.7, -0.1, 0.56], ['mata', 0.56, -0.1, 0.6], ['tulipan', 0.26, -0.11, 0.42]] as const).map(([t, x, y, e], i) => flor(t, Z.lago, x, y, e, { z: 61 + i * 0.1, s: 0, seva: true })),
  flor('flor-malva', Z.lago, -1.3, 0.02, 0.48, { z: 62 }), flor('cala', Z.lago, 1.34, 0.02, 0.5, { z: 62 }), cerca('lirio', Z.lago, 1.0, -0.2, 0.66, { seva: true }), cerca('helecho', Z.lago, -1.0, -0.12, 0.8, { seva: true }),
  // bajo el agua, camino al arrecife
  ...([[-0.5, 1.0, 0.3, 0], [-0.28, 1.1, 0.2, 0], [-0.62, 1.2, 0.17, 0], [0.62, 0.8, 0.26, 1], [0.44, 0.92, 0.18, 1], [-0.7, 0.62, 0.2, 0], [0.78, 0.46, 0.22, 1]] as const).map(([x, y, e, d], i): Pieza => ({ t: 'pez', c: Z.lago, x, y, e, z: 24 + i * 0.01, g: -3.05, d: !!d, vida: 'nada', f: e < 0.2 ? 0.35 : 0.1, m: { x: x * 0.42, e: e * 0.8 } })),
  ...([[-0.78, 0.16, 0.62, 0], [0.86, 0.17, 0.56, 1], [-1.3, 0.12, 0.7, 1], [1.36, 0.12, 0.66, 0]] as const).map(([x, y, e, d], i): Pieza => ({ t: 'coral', c: Z.lago, x, y, e, z: 5 + i * 0.01, g: -3.05, d: !!d, s: 0 })),
  // la caleta y la subida
  { t: 'piedras', c: 9.72, x: 0, y: 0.09, e: 0.5, z: 12, s: 1 }, { t: 'arbol', c: 10.3, x: 0, y: 0.23, e: 0.9, z: 1, s: 0.8 }, { t: 'arbusto', c: 9.98, x: 0, y: 0.23, e: 0.5, z: 6, s: 1 }, flor('flor-malva', 10.12, 0, 0.09, 0.44), flor('margarita', 10.36, 0, 0.07, 0.44), { t: 'hongo-lila', c: 10.6, x: 0, y: 0.09, e: 0.44, z: 16, s: 1 }, { t: 'juncos', c: 10.02, x: 0, y: 0.27, e: 0.44, z: 14, v: 0.6 },

  // ---------- C. El valle del río ----------
  // el puente: sale del lago de noche y al otro lado amanece
  
  { t: 'puente', c: Z.puente, x: 0, y: 0.075, e: 0.92, z: 19, m: { e: 0.46, y: 0.1 } }, { t: 'campanilla', c: 10.82, x: 0, y: 0.13, e: 0.52, z: 13, v: 0.3, luz: 'noche', d: true, m: { x: 0.45, e: 0.4 } }, { t: 'campanilla', c: 12.48, x: 0, y: 0.17, e: 0.5, z: 13, v: 0.3, luz: 'noche', m: { x: -0.55, e: 0.4 } },
  { t: 'pino', c: 11.2, x: 0, y: 0.25, e: 0.86, z: 1, s: 0.7, p: 0.9, f: 0.1 }, { t: 'sakura-a', c: 12.2, x: 0, y: 0.24, e: 0.82, z: 1.1, s: 0.7, v: 0.05 }, { t: 'juncos', c: 12.12, x: 0, y: 0.015, e: 0.56, z: 21, v: 0.6 }, flor('flor-luna', 11, 0, 0.04, 0.44, { z: 21 }), flor('lirio', 12.72, 0, 0.0, 0.44, { z: 22 }),
  // el río se dibuja por tramos: en la caleta pasa detrás de quien vive ahí; arriba, detrás de los peñascos por donde cae
  { t: '', rio: 0, c: 10, x: 0, y: 0, e: 1, z: 5.2 }, { t: '', rio: 1, c: 18, x: 0, y: 0, e: 1, z: 15 }, { t: '', rio: 2, c: 27.4, x: 0, y: 0, e: 1, z: 2.6 }, { t: '', rio: 3, c: 28, x: 0, y: 0, e: 1, z: 2.5 },
  // hábitat de agua: la poza bajo la cascada
  { t: 'arbol', c: 14.25, x: 0, y: 0.235, e: 0.84, z: 1, s: 0.7 },
  { t: 'risco', c: Z.agua, x: 0.08, y: 0.245, e: 0.68, z: 4, s: 0.7, m: { x: 0.02, e: 0.6 } }, { t: '', caida: [0.172, 0.385], c: Z.agua, x: 0.08, y: 0.245, e: 0.68, z: 4.1, m: { x: 0.02, e: 0.6 } },
  { t: 'nenufar', c: 12.88, x: 0, y: 0.135, e: 0.38, z: 16.2, vida: 'flota' }, ...habitante('rocio', 'agua', 12.88, 0.152, 0.36, { vida: 'saltito', cap: { x: -0.33, y: 0.05 }, carta: { x: 0.23, y: 0.045 } }),
  { t: 'nenufar', c: 13.62, x: 0, y: 0.155, e: 0.26, z: 16, vida: 'flota', d: true }, ...habitante('remanso', 'agua', 14.02, 0.088, 0.41, { vida: 'rueda', cap: { x: 0.29, y: 0.045 }, carta: { x: -0.25, y: 0.03 } }),
  { t: 'juncos', c: 12.52, x: 0, y: 0.215, e: 0.5, z: 14, v: 0.6, d: true }, { t: 'juncos', c: 13.88, x: 0, y: 0.225, e: 0.46, z: 14, v: 0.6 }, 
  flor('lirio-blanco', 12.25, 0, 0.03, 0.44), flor('cala', 13.42, 0, -0.1, 0.4, { z: 24 }),

  // ---------- D. El bosque de los personajes ----------
  ...([[15.4, 0.35, 0.74, 'arbol'], [16.1, 0.36, 0.72, 'pino'], [16.6, 0.33, 0.86, 'arbol'], [17.2, 0.36, 0.8, 'pino'], [17.8, 0.34, 0.95, 'pino'], [18.4, 0.35, 0.8, 'arbol'], [19.0, 0.34, 1.0, 'pino'], [19.6, 0.36, 0.76, 'pino'], [20.2, 0.33, 0.9, 'arbol'], [20.8, 0.35, 0.95, 'pino'], [24.3, 0.34, 0.84, 'pino'], [24.9, 0.35, 0.8, 'arbol'], [25.6, 0.34, 0.9, 'pino'], [26.2, 0.35, 0.8, 'arbol']] as const)
    .map(([c, y, e, t], i): Pieza => ({ t, c, x: 0, y, e: e * 0.82, p: 0.72, z: -3 + i * 0.01, f: 0.26, b: 0.8, d: i % 2 === 1 })),
  { t: 'arbol', c: 15.75, x: 0, y: 0.22, e: 0.9, z: 1, s: 0.8 }, { t: 'pino', c: 16.36, x: 0, y: 0.22, e: 1.02, z: 1, s: 0.8 }, { t: 'sakura-a', c: 17.55, x: 0, y: 0.23, e: 0.8, z: 1, s: 0.8, v: 0.05 }, { t: 'pino', c: 18.55, x: 0, y: 0.22, e: 0.92, z: 1, s: 0.8, d: true },
  { t: 'pino', c: 20.02, x: 0, y: 0.22, e: 0.96, z: 1, s: 0.8, d: true }, { t: 'arbol', c: 20.92, x: 0, y: 0.215, e: 0.94, z: 1, s: 0.8 },
  // el pingüinito, junto a sus piedras
  { t: 'piedras', c: 16.28, x: 0, y: 0.13, e: 0.66, z: 9, s: 1 }, { t: 'p-pinguino', c: 16.66, x: 0, y: 0.125, e: 0.42, z: 12, s: 1, vida: 'saltito', id: 'p:pinguino' }, flor('helecho', 16.94, 0, 0.12, 0.44, { v: 0.5 }),
  // los gatitos, uno sobre el tocón y otro entre hongos
  { t: 'tocon', c: 17.56, x: 0, y: 0.13, e: 0.66, z: 10, s: 1 }, { t: 'p-gatito-crema', c: 17.56, x: 0, y: 0.292, e: 0.34, z: 11, vida: 'rueda', id: 'p:gatito-crema' }, { t: 'hongo-rojo', c: 17.88, x: 0, y: 0.11, e: 0.5, z: 13, s: 1 },
  { t: 'hongo-lila', c: 18.42, x: 0, y: 0.14, e: 0.56, z: 11, s: 1 }, { t: 'p-gatito-arena', c: 18.16, x: 0, y: 0.09, e: 0.34, z: 14, s: 1, vida: 'rueda', id: 'p:gatito-arena' }, flor('margarita', 18.62, 0, 0.1, 0.44),
  // la palomita, en el aire, y los perritos
  { t: 'p-paloma', c: 20.3, x: 0, y: 0.44, e: 0.36, z: 15.5, vida: 'vuela', id: 'p:paloma' }, { t: 'arbusto', c: 20.24, x: 0, y: 0.17, e: 0.56, z: 9, s: 1 }, flor('flor-malva', 20.44, 0, 0.1, 0.44),
  { t: 'p-perrito-chocolate', c: 20.76, x: 0, y: 0.105, e: 0.36, z: 13, s: 1, vida: 'rueda', id: 'p:perrito-chocolate' }, { t: 'p-perrito-carbon', c: 21.22, x: 0, y: 0.14, e: 0.32, z: 12, s: 1, vida: 'saltito', id: 'p:perrito-carbon' }, { t: 'hongo-rojo', c: 21.0, x: 0, y: 0.19, e: 0.34, z: 10, s: 1 },
  lejos('m-gengar', 'm:gengar', 17.02, 0.33, 0.11, { giro: 0.12 }), lejos('m-dinosaurito', 'm:dinosaurito', 20.55, 0.36, 0.12, { d: true }), lejos('m-pikachu', 'm:pikachu', 12.35, 0.43, 0.09, { p: 0.6, z: -2.6 }), lejos('m-chikorita', 'm:chikorita', 14.3, 0.38, 0.09),
  // hábitat de bosque: entre árboles, con una casita y otra cascada a lo lejos
  { t: 'risco', c: Z.bosquecito, x: 0.36, y: 0.33, e: 0.44, p: 0.7, z: -2.4, f: 0.26, b: 0.6 }, { t: '', caida: [0.172, 0.385], c: Z.bosquecito, x: 0.36, y: 0.33, e: 0.44, p: 0.7, z: -2.3 },
  ...([[21, 0.33, 0.8, 'pino'], [21.75, 0.35, 0.74, 'pino'], [22.35, 0.34, 0.62, 'arbol'], [23.3, 0.35, 0.8, 'pino'], [23.65, 0.34, 0.72, 'arbol']] as const).map(([c, y, e, t], i): Pieza => ({ t, c: Z.bosquecito, x: (c - Z.bosquecito) * 0.72, y, e: e * 0.8, p: 0.72, z: -2 + i * 0.01, f: 0.24, b: 0.8, d: i % 2 === 1 })),
  { t: 'arbol', c: 21.67, x: 0, y: 0.215, e: 0.98, z: 1, s: 0.8, d: true }, { t: 'casita-rio', c: 22.33, x: 0, y: 0.225, e: 0.5, z: 5, s: 0.9, luz: 'noche', m: { y: 0.24 } }, { t: 'pino', c: 23.17, x: 0, y: 0.225, e: 1.0, z: 1, s: 0.8 }, { t: 'arbusto', c: 22.9, x: 0, y: 0.18, e: 0.46, z: 6, s: 0.9 },
  { t: 'tocon', c: 21.87, x: 0, y: 0.115, e: 0.46, z: 11, s: 1 }, ...habitante('musgo', 'bosque', 21.87, 0.218, 0.4, { vida: 'rueda', s: 0, cap: { x: -0.32, y: 0.12 }, carta: { x: 0.27, y: 0.11 } }),
  { t: 'hongo-lila', c: 22.41, x: 0, y: 0.125, e: 0.36, z: 13, s: 1 }, ...habitante('ovillo', 'bosque', 22.83, 0.118, 0.42, { vida: 'rueda', cap: { x: 0.33, y: 0.115 }, carta: { x: -0.26, y: 0.1 } }),
  flor('margarita', 21.35, 0, 0.12, 0.4, { z: 12 }), { t: 'juncos', c: 23.8, x: 0, y: -0.02, e: 0.5, z: 21, v: 0.6 },
  // el bosque se cierra (Gengar) y se vuelve a abrir entre glicinias (Zenitsu)
  { t: 'arbol-seco', c: 23.42, x: 0, y: 0.235, e: 0.84, z: 1, s: 0.8, p: 0.94, f: 0.06 }, { t: 'arbol-seco', c: 24.62, x: 0, y: 0.23, e: 0.8, z: 1, s: 0.8, d: true }, { t: 'glicinia', c: 25.02, x: 0, y: 0.225, e: 0.76, z: 1.5, s: 0.8, v: 0.04 }, { t: 'bambu', c: 25.98, x: 0, y: 0.24, e: 0.8, z: 1.5, s: 0.7, v: 0.05 },

  // ---------- E. La montaña: la cascada grande, los peñascos y la cumbre ----------
  { t: 'risco', c: 26.98, x: 0, y: 0.17, e: 0.72, z: 4, s: 0.5, g: -0.6 }, { t: '', caida: [0.172, 0.385], c: 26.98, x: 0, y: 0.17, e: 0.72, z: 4.1, g: -0.6 },
  { t: 'risco', c: 27.72, x: 0, y: 0.2, e: 0.74, z: 3, s: 0.5, g: 0.18, d: true }, { t: '', caida: [0.172, 0.385], c: 27.72, x: 0, y: 0.2, e: 0.74, z: 3.1, g: 0.18 },
  { t: 'pino', c: 26.5, x: 0, y: 0.24, e: 0.9, z: 1, s: 0.8 }, { t: 'pino', c: 27.36, x: 0, y: 0.27, e: 0.8, z: 1.2, s: 0.6, d: true }, { t: 'arbol', c: 28.12, x: 0, y: 0.26, e: 0.76, z: 1, s: 0.6 }, { t: 'piedras', c: 26.52, x: 0, y: 0.1, e: 0.56, z: 16, s: 1 }, { t: 'piedras', c: 27.34, x: 0, y: 0.02, e: 0.66, z: 16, s: 0.8, d: true }, { t: 'piedras', c: 27.95, x: 0, y: 0.03, e: 0.6, z: 16, s: 0.8 },
  flor('helecho', 27.1, 0, -0.06, 0.5, { z: 17 }), flor('helecho', 27.62, 0, 0.0, 0.5, { z: 17, d: true }), flor('margarita', 27.8, 0, -0.04, 0.42, { z: 18 }), flor('flor-malva', 26.82, 0, -0.03, 0.42, { z: 18 }), { t: 'juncos', c: 26.42, x: 0, y: 0.2, e: 0.46, z: 14, v: 0.6 },
  // el ojo de agua donde nace el río
  { t: 'orilla', c: 28.42, x: 0, y: 0.2, e: 0.24, z: 3.2, est: 0.85 }, { t: '', agua: [0.255, 0.057], c: 28.42, x: 0, y: 0.2, e: 0.24, z: 3.3 }, { t: 'juncos', c: 28.7, x: 0, y: 0.215, e: 0.4, z: 5, v: 0.6, d: true }, { t: 'nenufar', c: 28.48, x: 0, y: 0.19, e: 0.14, z: 3.6, vida: 'flota' },
  // la cordillera de lana, siempre detrás
  { t: 'cumbre', c: 32.4, x: 0, y: 0.4, e: 0.62, z: -6, p: 0.42, f: 0.3 }, { t: 'cumbre', c: 38.6, x: 0, y: 0.38, e: 0.5, z: -6.1, p: 0.36, f: 0.42, d: true }, { t: 'cumbre', c: 24.6, x: 0, y: 0.4, e: 0.5, z: -6.2, p: 0.36, f: 0.42 },
  // hábitat de brasa: hojas de otoño y un fogón de hilo
  ...([[29.9, 0.345, 0.8, 'pino'], [30.55, 0.34, 0.7, 'arbol'], [31.5, 0.35, 0.78, 'pino'], [32.15, 0.34, 0.74, 'arbol']] as const).map(([c, y, e, t], i): Pieza => ({ t, c: Z.brasa, x: (c - Z.brasa) * 0.72, y, e: e * 0.8, p: 0.72, z: -1.9 + i * 0.01, f: 0.24, b: 0.8, d: i % 2 === 0, tin: OTONO[i % 3], otono: true })),
  { t: 'arbol', c: 30.35, x: 0, y: 0.225, e: 0.9, z: 1, s: 0.8, tin: OTONO[0], otono: true }, { t: 'arbol', c: 32.13, x: 0, y: 0.22, e: 0.98, z: 1, s: 0.8, d: true, tin: OTONO[1], otono: true }, { t: 'arbusto', c: 31.57, x: 0, y: 0.215, e: 0.5, z: 5, s: 0.9, tin: OTONO[2], otono: true }, { t: 'arbusto', c: 30.87, x: 0, y: 0.215, e: 0.42, z: 5, s: 0.9, tin: OTONO[1], otono: true },
  { t: 'fogata', c: Z.brasa, x: 0, y: 0.15, e: 0.42, z: 13, s: 0.5, luz: 'fuego' }, { t: 'piedras', c: 30.33, x: 0, y: 0.13, e: 0.42, z: 11, s: 1 },
  ...habitante('turri', 'brasa', 30.73, 0.112, 0.44, { vida: 'respira', cap: { x: -0.33, y: 0.105 }, carta: { x: 0.25, y: 0.1 } }), { t: 'nube-1', c: 30.73, x: 0.005, y: 0.55, e: 0.05, z: 17.5, vida: 'humo' }, { t: 'nube-2', c: 30.73, x: 0.02, y: 0.55, e: 0.045, z: 17.6, vida: 'humo', d: true },
  ...habitante('tizon', 'brasa', 31.7, 0.118, 0.44, { vida: 'saltito', cap: { x: 0.34, y: 0.11 }, carta: { x: -0.27, y: 0.1 } }),
  flor('girasol', 30.07, 0, 0.1, 0.44, { z: 14 }), flor('girasol', 32.37, 0, 0.1, 0.46, { z: 14 }), flor('tulipan', 32.55, 0, 0.115, 0.36, { z: 12 }), { t: 'hongo-rojo', c: 32.17, x: 0, y: 0.13, e: 0.42, z: 10, s: 1 },
  // la subida a la tormenta, el volcán y las nubes
  { t: 'pino', c: 32.86, x: 0, y: 0.25, e: 0.8, z: 1, s: 0.7 }, { t: 'piedras', c: 32.62, x: 0, y: 0.09, e: 0.56, z: 12, s: 1 }, { t: 'piedras', c: 33.12, x: 0, y: 0.1, e: 0.5, z: 12, s: 1, d: true }, flor('margarita', 32.9, 0, 0.06, 0.42), { t: 'volcan-lejano', c: 35.6, x: 0, y: 0.42, e: 0.62, z: -2, p: 0.72, f: 0.12 }, { t: 'nube-1', c: 35.6, x: 0.01, y: 0.9, e: 0.1, p: 0.72, z: -1.9, vida: 'humo' }, { t: 'nube-2', c: 35.6, x: 0.03, y: 0.9, e: 0.09, p: 0.72, z: -1.8, vida: 'humo', d: true },
  { t: 'arbusto', c: 34.62, x: 0, y: 0.22, e: 0.46, z: 3, s: 0.8 }, { t: 'nube-2', c: 37.4, x: 0, y: 0.13, e: 0.6, z: 14, vida: 'flota' }, { t: 'nube-1', c: 37.72, x: 0, y: 0.2, e: 0.56, z: 6, vida: 'flota' }, { t: 'nube-2', c: 38.02, x: 0, y: 0.06, e: 0.5, z: 16, vida: 'flota', d: true },
  // la bajada por el huerto
  { t: 'cerca', c: 38.22, x: 0, y: 0.2, e: 0.5, z: 5, s: 0.7, giro: -0.3 }, { t: 'calabaza', c: 38.5, x: 0, y: 0.08, e: 0.3, z: 13, s: 1 }, { t: 'arbol-seco', c: 38.62, x: 0, y: 0.24, e: 0.76, z: 1, s: 0.7, d: true }, { t: 'calabaza', c: 40.2, x: 0, y: 0.1, e: 0.34, z: 13, s: 1, d: true }, { t: 'cerca', c: 40.4, x: 0, y: 0.21, e: 0.5, z: 5, s: 0.7, giro: -0.42 }, flor('girasol', 40.02, 0, 0.13, 0.44), { t: 'calabaza', c: 40.56, x: 0, y: 0.07, e: 0.26, z: 14, s: 1 },
  // hábitat de chispa: campanillas que se encienden por turnos
  { t: 'pino', c: 40.72, x: 0, y: 0.235, e: 0.86, z: 1, s: 0.7, p: 0.92, f: 0.12 }, { t: 'pino', c: 42.75, x: 0, y: 0.23, e: 0.94, z: 1, s: 0.7, p: 0.92, f: 0.12, d: true }, { t: 'arbusto', c: 41.72, x: 0, y: 0.215, e: 0.5, z: 3, s: 0.8 },
  ...([[40.86, 0.19, 0.66, 0], [41.42, 0.225, 0.58, 1], [41.86, 0.22, 0.86, 0], [42.42, 0.185, 0.72, 1], [42.86, 0.14, 0.56, 0]] as const).map(([c, y, e, d], i): Pieza => ({ t: 'campanilla', c, x: 0, y, e, z: 6 + i * 0.1, s: 0.6, v: 0.3, d: !!d, luz: 'turno' })),
  ...habitante('candela', 'chispa', 41.3, 0.2, 0.42, { vida: 'vuela', cap: { x: -0.3, y: 0.115 }, carta: { x: 0.24, y: 0.105 } }), ...habitante('centella', 'chispa', 42.18, 0.29, 0.4, { vida: 'zumba', cap: { x: 0.3, y: 0.11 }, carta: { x: -0.22, y: 0.1 } }),
  { t: 'tocon', c: 41.76, x: 0, y: 0.115, e: 0.34, z: 12, s: 1, m: { no: true } }, { t: 'hongo-lila', c: 40.62, x: 0, y: 0.13, e: 0.46, z: 12, s: 1 }, flor('margarita', 41.56, 0, 0.1, 0.38, { z: 14 }), flor('flor-luna', 42.68, 0, 0.1, 0.44, { z: 14 }), flor('mata', 41.02, 0, -0.03, 0.5, { z: 22 }),

  // ---------- G. El taller de Moonlight ----------
  { t: 'taller', c: Z.taller, x: 0, y: 0.075, e: 0.8, z: 30, lam: 1 },
  { t: 'lampara', c: Z.taller, x: -0.3, y: 1.0, e: 0.4, z: 31, vida: 'cuelga', lam: 1, m: { x: -0.16, y: 1.02, e: 0.36 } },
  ...moonlight(Z.taller, 0, 0.21, 0.5, 32, { lam: 1, s: 0 }),
  { t: 'mesa', c: Z.taller, x: 0, y: 0.03, e: 0.86, z: 34, lam: 1 },
  { t: 'canasta', c: Z.taller, x: -0.55, y: 0.33, e: 0.46, z: 35, id: 't:canasta', lam: 1, m: { x: -0.5 } }, { t: 'frasco', c: Z.taller, x: -0.34, y: 0.315, e: 0.42, z: 35, id: 't:frasco', lam: 1 },
  { t: 'catalogo', c: Z.taller, x: 0.33, y: 0.31, e: 0.4, z: 35, id: 't:catalogo', lam: 1, m: { x: 0.36 } }, { t: 'cuaderno', c: Z.taller, x: -0.2, y: 0.29, e: 0.36, z: 35.5, id: 't:cuaderno', lam: 1, giro: -0.06 }, { t: 'a-medias', c: Z.taller, x: 0.62, y: 0.3, e: 0.34, z: 36, id: 't:a-medias', lam: 1 },
  cerca('helecho', Z.taller, -1.12, -0.06, 0.8), cerca('mata', Z.taller, 1.05, -0.06, 0.8), { t: 'arbusto', c: Z.taller, x: 1.22, y: 0.03, e: 0.7, z: 37 }, { t: 'arbusto', c: Z.taller, x: -1.24, y: 0.03, e: 0.76, z: 37 },
  { t: 'sakura-a', c: 42.98, x: 0, y: 0.25, e: 0.9, z: 1, s: 0.7, v: 0.05 }, lejos('m-kuromi', 'm:kuromi', 45.36, 0.21, 0.13, { p: 1, f: 0, b: 0, z: 2.5, giro: -0.1 }), { t: 'arbusto', c: 45.44, x: 0, y: 0.19, e: 0.44, z: 3, s: 0.8 },

  // ---------- H. El corredor de Doña Elena y su jardín de sakuras ----------
  { t: 'sakura-b', c: Z.corredor, x: -1.02, y: 0.25, e: 0.94, z: 1, s: 0.8, v: 0.05 }, { t: 'sakura-a', c: Z.corredor, x: 1.16, y: 0.25, e: 0.94, z: 1, s: 0.8, v: 0.05, d: true }, { t: 'corredor', c: Z.corredor, x: 0.12, y: 0.2, e: 0.62, z: 4, s: 0.9, luz: 'noche', m: { x: 0, y: 0.24, e: 0.5 } },
  ...elena(Z.corredor, 0.1, 0.14, 0.44, 11, { id: 't:elena', m: { x: 0, y: 0.17, e: 0.36 } }),
  { t: 'mesita', c: Z.corredor, x: 0.44, y: 0.15, e: 0.3, z: 10, s: 1, m: { x: 0.19, y: 0.19, e: 0.24 } }, { t: 'canasta', c: Z.corredor, x: -0.24, y: 0.115, e: 0.36, z: 13, s: 1, m: { x: -0.17, y: 0.13, e: 0.25 } }, { t: 'ovillo', c: Z.corredor, x: -0.03, y: 0.09, e: 0.11, z: 14, s: 1, tin: [0.4, 1.5, 2.2] }, { t: 'ovillo', c: Z.corredor, x: -0.42, y: 0.08, e: 0.13, z: 14, s: 1, tin: [1.6, 2.4, 0.7] },
  { t: 'maceta', c: Z.corredor, x: -0.56, y: 0.15, e: 0.4, z: 9, s: 1, m: { no: true } }, { t: 'maceta', c: Z.corredor, x: 0.7, y: 0.12, e: 0.44, z: 12, s: 1, d: true, m: { no: true } }, { t: 'p-gatito-crema', c: Z.corredor, x: 0.3, y: 0.055, e: 0.2, z: 15, s: 1, vida: 'rueda', id: 'p:gatito-crema', eco: true, m: { x: 0.14, y: 0.08, e: 0.15 } },
  flor('girasol', Z.corredor, -0.82, 0.13, 0.46), flor('margarita', Z.corredor, -0.72, 0.08, 0.42), flor('tulipan', Z.corredor, 0.88, 0.12, 0.36), flor('cala', Z.corredor, 1.02, 0.1, 0.44), flor('margarita', Z.corredor, 0.94, 0.06, 0.4), flor('lirio', Z.corredor, -1.12, 0.09, 0.42), flor('mata', Z.corredor, 0.56, 0.06, 0.36), { t: 'farol-piedra', c: Z.corredor, x: 1.32, y: 0.15, e: 0.44, z: 9, s: 1, luz: 'fuego' },
  { t: 'cerca', c: 48.42, x: 0, y: 0.215, e: 0.56, z: 5, s: 0.7 }, { t: 'arbol', c: 48.62, x: 0, y: 0.24, e: 0.84, z: 1, s: 0.7 }, { t: 'arbusto', c: 49.98, x: 0, y: 0.21, e: 0.46, z: 3, s: 0.8, tin: [1.12, 0.8, 1.5] },

  // ---------- I. El rincón lila ----------
  
  { t: 'glicinia', c: 51.57, x: 0, y: 0.215, e: 0.86, z: 2, s: 0.8, v: 0.04 }, { t: 'casita-lila', c: 52.97, x: 0, y: 0.215, e: 0.68, z: 5, s: 0.9, luz: 'noche' }, { t: 'glicinia', c: 53.57, x: 0, y: 0.24, e: 0.66, z: 1, s: 0.8, v: 0.04, d: true, p: 0.94 }, { t: 'arbusto', c: 52.43, x: 0, y: 0.225, e: 0.46, z: 3, s: 0.8, tin: [1.12, 0.8, 1.5] },
  { t: 'cojin', c: 52.31, x: 0, y: 0.158, e: 0.42, z: 13, s: 1 }, ...habitante('vespera', 'lila', 52.31, 0.205, 0.44, { vida: 'rueda', z: 13.5, s: 0, cap: { x: -0.36, y: 0.16, z: 14 }, carta: { x: 0.3, y: 0.155, z: 14 } }),
  ...habitante('algodon', 'lila', 53.23, 0.135, 0.4, { vida: 'rueda', cap: { x: 0.31, y: 0.115 }, carta: { x: -0.24, y: 0.1 } }),
  { t: 'orilla', c: Z.lila, x: 0.05, y: 0.055, e: 0.42, z: 15, est: 0.72, m: { e: 0.2 } }, { t: '', agua: [0.448, 0.085], c: Z.lila, x: 0.05, y: 0.055, e: 0.42, z: 15.1, m: { e: 0.2 } }, { t: 'nenufar', c: 52.67, x: 0, y: 0.05, e: 0.24, z: 16, vida: 'flota' }, { t: 'nenufar', c: 52.07, x: 0, y: 0.075, e: 0.18, z: 16, vida: 'flota', d: true }, { t: 'hongo-lila', c: 51.65, x: 0, y: 0.165, e: 0.42, z: 12, s: 1 }, { t: 'hongo-lila', c: 52.63, x: 0, y: 0.19, e: 0.3, z: 11, s: 1, d: true },
  flor('flor-luna', 51.47, 0, 0.13, 0.52, { z: 14 }), flor('flor-luna', 52.77, 0, 0.165, 0.4, { z: 12, d: true }), flor('flor-malva', 51.27, 0, 0.0, 0.42, { z: 22 }), flor('lirio', 51.85, 0, -0.03, 0.4, { z: 23 }), flor('flor-malva', 53.07, 0, -0.02, 0.42, { z: 23 }), flor('flor-luna', 53.53, 0, 0.09, 0.4, { z: 15 }),
  { t: 'campanilla', c: 51.17, x: 0, y: 0.2, e: 0.5, z: 11, v: 0.3, luz: 'noche', tin: [1.05, 0.82, 1.35] }, { t: 'nube-1', c: Z.lila, x: -0.5, y: 0.86, e: 0.34, p: 0.86, z: 0, vida: 'flota', tin: [1.1, 0.9, 1.2] }, { t: 'nube-2', c: Z.lila, x: 0.62, y: 0.95, e: 0.3, p: 0.86, z: 0, vida: 'flota', tin: [1.1, 0.9, 1.2] },
  // el mueble con todas las tarjetas, ya camino a la colección
  { t: 'exhibidor', c: Z.album, x: 0, y: 0.105, e: 0.5, z: 13, s: 1, id: 'a:album', m: { e: 0.44 } }, { t: 'arbusto', c: 54.43, x: 0, y: 0.17, e: 0.5, z: 5, s: 0.9 }, flor('margarita', 54.37, 0, 0.09, 0.4), flor('flor-malva', 53.69, 0, 0.07, 0.4), { t: 'lampara', c: 54.43, x: 0, y: 0.95, e: 0.3, z: 35, vida: 'cuelga', lam: 1 },
  ...([[10.86, 'helecho'], [12.6, 'mata'], [15.4, 'helecho'], [17.1, 'mata'], [18.75, 'helecho'], [20.1, 'mata'], [21.45, 'helecho'], [23.1, 'mata'], [24.75, 'helecho'], [30.2, 'mata'], [32.3, 'helecho'], [38.3, 'mata'], [40.5, 'helecho'], [42.5, 'mata'], [45.4, 'helecho'], [48.2, 'mata'], [51.35, 'lirio'], [53.6, 'mata']] as const).map(([c, t]): Pieza => cerca(t, c, 0, -0.13, 0.76)),

  // ---------- J. La colección ----------
  // carreta de flores
  { t: 'sakura-b', c: Z.flores, x: -0.72, y: 0.23, e: 0.82, z: 1, s: 0.7, v: 0.05, m: { x: -0.3, e: 0.66 } }, { t: 'c-flores', c: Z.flores, x: 0.24, y: 0.375, e: 0.5, z: 8, v: 0.25, id: 'c:flores', m: { x: 0.1, y: 0.33, e: 0.4 } }, { t: 'c-lirios', c: Z.flores, x: -0.14, y: 0.33, e: 0.44, z: 8.5, v: 0.12, id: 'c:lirios', m: { x: -0.09, y: 0.29, e: 0.34 } },
  { t: 'carreta', c: Z.flores, x: 0.02, y: 0.1, e: 0.66, z: 9, s: 1, m: { x: -0.01, y: 0.12, e: 0.48 } }, flor('girasol', Z.flores, 0.76, 0.1, 0.5), flor('cala', Z.flores, 0.9, 0.08, 0.46), flor('lirio-blanco', Z.flores, -0.52, 0.09, 0.44), flor('margarita', Z.flores, -0.4, 0.08, 0.44), { t: 'p-perrito-chocolate', c: Z.flores, x: 0.56, y: 0.09, e: 0.22, z: 14, s: 1, vida: 'rueda', m: { no: true } },
  // arbolito
  { t: 'pino', c: Z.arbolito, x: 0.05, y: 0.115, e: 0.98, z: 6, s: 1, id: 'c:bolitas', m: { x: 0, y: 0.13, e: 0.8 } },
  ...([['reno', -0.12, 0.3], ['santa', 0.08, 0.27], ['gato-verde', 0.2, 0.36], ['nieve', -0.02, 0.43], ['gato-rojo', -0.13, 0.5], ['arbolito', 0.13, 0.52], ['osito', 0.01, 0.62], ['bolita', 0.08, 0.72]] as const)
    .map(([n, x, y], i): Pieza => ({ t: 'b-' + n, c: Z.arbolito, x: x * 1.12 + 0.04, y: y + 0.07, e: 0.24, z: 7 + i * 0.01, vida: 'cuelga', m: { x: x * 0.94, y: y * 0.84 + 0.11, e: 0.2 } })),
  { t: 'arbusto', c: Z.arbolito, x: 0.62, y: 0.13, e: 0.56, z: 5, s: 1 }, { t: 'p-gatito-crema', c: Z.arbolito, x: -0.36, y: 0.09, e: 0.24, z: 12, s: 1, vida: 'rueda', m: { x: -0.16, y: 0.07, e: 0.17 } }, { t: 'p-perrito-carbon', c: Z.arbolito, x: 0.44, y: 0.08, e: 0.23, z: 12, s: 1, vida: 'saltito', m: { x: 0.16, y: 0.07, e: 0.16 } }, { t: 'pino', c: Z.arbolito, x: -0.86, y: 0.24, e: 0.72, z: 1, p: 0.9, f: 0.1 }, { t: 'pino', c: Z.arbolito, x: 0.9, y: 0.24, e: 0.8, z: 1, p: 0.9, f: 0.1 },
  // la rama de la fe
  { t: 'sakura-b', c: Z.fe, x: -0.4, y: 0.17, e: 1.02, z: 5, s: 0.8, v: 0.03, m: { x: -0.2, y: 0.24, e: 0.8 } },
  { t: 'c-denario-1', c: Z.fe, x: -0.02, y: 0.87, e: 0.36, z: 8, vida: 'cuelga', id: 'c:denario-1', m: { x: -0.13, y: 0.76, e: 0.25 } }, { t: 'c-denario-2', c: Z.fe, x: 0.22, y: 0.88, e: 0.36, z: 8, vida: 'cuelga', id: 'c:denario-2', m: { x: 0.02, y: 0.78, e: 0.25 } }, { t: 'c-rosario', c: Z.fe, x: 0.46, y: 0.86, e: 0.38, z: 8, vida: 'cuelga', id: 'c:rosario', m: { x: 0.16, y: 0.74, e: 0.25 } },
  flor('lirio-blanco', Z.fe, 0.7, 0.1, 0.46), flor('lirio-blanco', Z.fe, 0.8, 0.07, 0.5), flor('cala', Z.fe, -0.66, 0.08, 0.48), { t: 'p-paloma', c: Z.fe, x: 0.72, y: 0.52, e: 0.2, z: 12, vida: 'vuela', m: { no: true } }, { t: 'arbusto', c: Z.fe, x: 0.24, y: 0.12, e: 0.56, z: 6, s: 1 },
  // el nacimiento
  { t: 'portal', c: Z.nacimiento, x: 0.04, y: 0.12, e: 0.5, z: 6, s: 0.8, m: { x: 0, y: 0.14, e: 0.36 } }, { t: 'c-maria-jose', c: Z.nacimiento, x: 0.04, y: 0.095, e: 0.42, z: 8, s: 1, id: 'c:maria-jose', m: { x: 0, y: 0.12, e: 0.32 } },
  { t: 'pino', c: Z.nacimiento, x: -0.62, y: 0.2, e: 0.86, z: 2, s: 0.6 }, { t: 'arbol', c: Z.nacimiento, x: 0.72, y: 0.21, e: 0.8, z: 2, s: 0.6 }, flor('margarita', Z.nacimiento, -0.42, 0.08, 0.44), flor('flor-malva', Z.nacimiento, 0.52, 0.08, 0.44), { t: 'p-paloma', c: Z.nacimiento, x: -0.24, y: 0.66, e: 0.16, z: 9, vida: 'rueda', m: { x: -0.13, y: 0.55, e: 0.11 } },
  lejos('m-bulbasaur', 'm:bulbasaur', 55.62, 0.23, 0.1, { p: 1, f: 0.03, b: 0, z: 0.9 }), { t: 'arbusto', c: 55.66, x: 0, y: 0.21, e: 0.3, z: 1.4, s: 0.7 },
  // farolitos sobre la colección
  ...([55.2, 56.85, 57.75, 59.55, 62.35, 63.05, 64.45] as const).map((c): Pieza => ({ t: 'lampara', c, x: 0, y: 0.95, e: 0.3, z: 35, vida: 'cuelga', lam: 1 })),
  ...([55.4, 57.4, 59.4, 60.1, 62.3, 64.5] as const).map((c, i): Pieza => cerca(['mata', 'helecho', 'mata', 'helecho', 'mata', 'helecho'][i], c, 0, -0.09, 0.85)),

  // ---------- K. La historia: subida al cielo ----------
  { t: 'sakura-a', c: 65.35, x: 0, y: 0.22, e: 0.9, z: 2, s: 0.7, v: 0.05 }, { t: 'arbusto', c: 65.8, x: 0, y: 0.13, e: 0.6, z: 6, s: 1 }, flor('flor-malva', 66.1, 0, 0.09, 0.46), flor('margarita', 66.35, 0, 0.08, 0.46), { t: 'pino', c: 66.8, x: 0, y: 0.23, e: 0.9, z: 2, s: 0.7 },
  { t: 'nube-1', c: Z.luna, x: -0.86, y: 1.12, e: 0.56, p: 0.9, z: 3, vida: 'flota' }, { t: 'nube-2', c: Z.luna, x: 0.66, y: 1.5, e: 0.7, p: 0.9, z: 3, vida: 'flota' }, { t: 'nube-2', c: Z.luna, x: -0.7, y: 2.5, e: 0.56, p: 0.95, z: 3, vida: 'flota', d: true }, { t: 'nube-1', c: Z.luna, x: 0.72, y: 2.72, e: 0.5, p: 0.95, z: 3, vida: 'flota' },
  { t: 'luna', c: Z.luna, x: 0.4, y: 3.16, e: 0.78, z: 5, vida: 'flota', m: { x: 0, y: 3.3, e: 0.42 } },
  ...moonlight(Z.luna, 0.4, 2.93, 0.36, 6, { s: 0, vida: 'flota', m: { x: 0, y: 3.175, e: 0.2 } }),
  { t: 'p-paloma', c: Z.luna, x: 0.72, y: 3.3, e: 0.15, z: 8, vida: 'vuela', m: { x: 0.16, y: 3.42, e: 0.09 } },
  // un poco más de jardín hacia la izquierda, para pantallas muy anchas
  { t: 'arbusto', c: -1.25, x: 0, y: 0.17, e: 0.6, z: 4, s: 1 }, { t: 'pino', c: -1.6, x: 0, y: 0.23, e: 0.8, z: 1, s: 0.7 }, flor('flor-malva', -1.05, 0, 0.09, 0.44),
];

/** Los cuatro momentos de la historia: cada uno es una estrella por la que pasa el hilo. x se achica en pantallas angostas. */
export const PASOS: [number, number][] = [[-0.1, 1.27], [0.1, 1.62], [-0.1, 1.97], [0.1, 2.32]];

/** Y el arranque, desde las manos de Moonlight, que ahí se sienta más al centro. */
export const ARRANQUE_ANGOSTO: [number, number][] = [[-0.072, 0.298], [-0.03, 0.25], [0.0, 0.16], [0.08, 0.125]];
/** El mismo tramo final del hilo, acomodado a una pantalla vertical (x relativa a la luna). */
export const SUBIDA_ANGOSTA: [number, number][] = [[-0.02, 1.02], [-0.17, 1.27], [-0.12, 1.62], [-0.17, 1.97], [-0.12, 2.32], [-0.2, 2.62], [-0.2, 2.9], [-0.09, 3.1], [0.02, 3.255]];

/** Título tejido, letra por letra. */
export const TITULO = ['l-M', 'l-O', 'l-O-luna', 'l-N', 'l-F', 'l-L', 'l-O-flor', 'l-W', 'l-E', 'l-R'];

/** El recorrido: a cada altura del desplazamiento (en altos de pantalla) le toca un lugar y una hora. y = cuánto se aparta la cámara del suelo. */
export interface Parada { s: number; x: number; y: number; z: number; h: number; xm?: number }
export const SECCIONES = [['jardin', 4.1], ['lago', 6.4], ['valle', 3.3], ['personajes', 6.4], ['montana', 9.4], ['moonlight', 4.6], ['elena', 3.8], ['lila', 3.4], ['colecciones', 6.1], ['historia', 5.4]] as const;
const par = (s: number, x: number, h: number, y = 0, z = 1, xm?: number): Parada => ({ s, x, y, z, h, xm });
export const PARADAS: Parada[] = [
  par(0, 0, 0.19), par(0.7, 0.1, 0.195, 0, 1.02), par(1.75, 1.6, 0.2), par(2.7, 2.98, 0.21), par(3.6, 4.35, 0.225),
  // el lago: se llega bajando, se mira la otra orilla y se sigue hacia abajo hasta el arrecife
  par(4.5, 5.86, 0.235, 0, 1.02), par(5.5, 7.02, 0.25), par(6.4, 7.62, 0.265), par(7.6, 7.52, 0.3, -1.55), par(8.5, 7.56, 0.32, -1.55, 1.03), par(9.6, 8.5, 0.36, 0), par(10.4, 9.3, 0.4),
  // el valle: se sigue el río corriente arriba, de noche, hasta que amanece en el bosque
  par(11.3, Z.puente - 0.1, 0.5), par(12.4, Z.agua + 0.05, 0.52), par(13.3, 14.55, 0.57), par(14.4, 16.45, 0.72), par(15.4, 17.82, 0.8), par(16.4, 19.45, 0.87), par(17.4, 20.9, 0.92), par(18.4, Z.bosquecito, 0.97), par(19.3, 23.98, 1.0), par(20.2, 25.4, 1.02),
  // la montaña: arriba con la cascada, fogatas al caer la tarde, tormenta, volcán y nubes de noche
  par(21.0, 26.4, 1.05), par(21.9, 27.25, 1.08, 0.08), par(22.9, 28.4, 1.13), par(23.8, 29.55, 1.2), par(24.9, Z.brasa, 1.27), par(26.2, 34.0, 1.4), par(27.2, 35.45, 1.46), par(28.2, 36.8, 1.52), par(29.2, 39.2, 1.57),
  par(30.6, Z.chispa, 1.63), par(31.9, Z.taller - 0.36, 1.68, 0, 1, Z.taller - 0.48), par(32.6, Z.taller, 1.69, 0, 1.04), par(33.6, Z.taller + 0.1, 1.71, 0, 1.06, Z.taller + 0.36), par(35.2, Z.corredor - 0.08, 1.93), par(36.1, Z.corredor + 0.1, 1.97, 0, 1.03),
  par(37.4, 49.2, 2.12), par(38.6, 50.68, 2.32), par(39.6, Z.lila - 0.1, 2.46), par(40.5, Z.lila + 0.2, 2.5, 0, 1.02), par(41.3, Z.album - 0.05, 2.5),
  par(42.6, Z.flores, 2.5), par(43.2, Z.flores + 0.08, 2.504, 0, 1.02), par(44.1, Z.arbolito, 2.512), par(44.7, Z.arbolito + 0.06, 2.516, 0, 1.02), par(45.6, Z.fe, 2.52), par(46.2, Z.fe + 0.08, 2.52, 0, 1.02), par(47.1, Z.nacimiento, 2.52), par(47.7, Z.nacimiento + 0.06, 2.524, 0, 1.02),
  par(48.9, Z.luna - 0.1, 2.528, 0.12), par(50.0, Z.luna, 2.528, 1.15), par(51.1, Z.luna, 2.528, 2.2), par(51.8, Z.luna, 2.532, 2.6), par(52.1, Z.luna, 2.532, 2.6),
];

/** En el teléfono no caben dos personajes en pantalla: el camino se detiene frente a cada uno. */
export const PARADAS_ANGOSTAS: Parada[] = [
  par(0, 0, 0.19), par(0.7, 0.04, 0.195, 0, 1.02), ...([[1.7, 1.73, 0.2], [2.7, 3.07, 0.21], [3.6, 4.4, 0.225], [4.5, 5.94, 0.235], [5.4, 7.02, 0.25], [6.4, 7.86, 0.265]] as const).map(([s, x, h]) => par(s, x, h)),
  par(7.6, 8.1, 0.3, -1.55), par(8.5, 8.13, 0.32, -1.55, 1.03), par(9.5, 8.7, 0.36), par(10.3, 9.33, 0.4),
  ...([[11.3, 11.62, 0.5], [12.05, 12.88, 0.52], [12.7, 14.02, 0.54], [13.4, 14.74, 0.57], [14.4, 16.64, 0.72], [15.05, 17.58, 0.78], [15.6, 18.18, 0.82], [16.4, 19.52, 0.87], [16.95, 20.3, 0.9], [17.4, 20.78, 0.92], [17.8, 21.22, 0.94], [18.35, 21.87, 0.96], [18.9, 22.83, 0.98], [19.5, 24.08, 1.0], [20.3, 25.45, 1.02], [21.0, 26.45, 1.05]] as const).map(([s, x, h]) => par(s, x, h)),
  par(21.9, 27.3, 1.08, 0.08), ...([[22.9, 28.45, 1.13], [23.8, 29.58, 1.2], [24.6, 30.73, 1.26], [25.2, 31.7, 1.29], [26.2, 34.1, 1.4], [27.2, 35.47, 1.46], [28.2, 36.81, 1.52], [29.2, 39.33, 1.57], [30.3, 41.3, 1.62], [30.95, 42.18, 1.64]] as const).map(([s, x, h]) => par(s, x, h)),
  ...PARADAS.filter((p) => p.s > 31 && p.s < 35).map((p) => ({ ...p, x: p.xm ?? p.x })), par(35.2, Z.corredor, 1.93), par(36.1, Z.corredor + 0.04, 1.97, 0, 1.03),
  ...([[37.4, 49.24, 2.12], [38.6, 50.75, 2.32], [39.6, 52.31, 2.46], [40.4, 53.2, 2.5], [41.3, 54.0, 2.5]] as const).map(([s, x, h]) => par(s, x, h)),
  ...PARADAS.filter((p) => p.s > 42),
];
/** Dónde, a lo largo del recorrido, la cámara está en el fondo del lago. */
export const S_HONDO = 8.2;

/** Interpolación monótona: la cámara no rebota entre paradas. */
export function recorrido(paradas: Parada[]) {
  const S = paradas.map((p) => p.s), canal = (f: (p: Parada) => number) => {
    const y = paradas.map(f), n = y.length, d: number[] = [], m: number[] = [];
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (S[i + 1] - S[i]));
    for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
    return (s: number) => {
      if (s <= S[0]) return y[0]; if (s >= S[n - 1]) return y[n - 1];
      let i = 0; while (s > S[i + 1]) i++;
      const h = S[i + 1] - S[i], t = (s - S[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  };
  const x = canal((p) => p.x), y = canal((p) => p.y), z = canal((p) => p.z), h = canal((p) => p.h);
  const fin = S[S.length - 1];
  return { en: (s: number) => ({ x: x(s), y: y(s), z: z(s), h: h(s) }), fin,
    /** A qué altura hay que bajar para tener enfrente un punto del mundo. */
    hacia: (cx: number, hondo = false) => { if (hondo) return S_HONDO; let a = 0, b = fin; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (x(m) < cx) a = m; else b = m; } return (a + b) / 2; } };
}

/** Por dónde pasa el hilo de Moonlight: [x, altura sobre el suelo] y los tríos dan una vuelta completa. Va de sus manos, en el jardín, hasta la luna. */
const corre = (dx: number, q: HILOS): HILOS => q.map((a) => (a.length === 3 ? [a[0] + dx, a[1], a[2]] as const : [a[0] + dx, a[1]] as const));
type HILOS = (readonly [number, number] | readonly [number, number, number])[];
export const HILO: HILOS = [
  [-0.445, 0.355], [-0.39, 0.3], [-0.34, 0.17], [-0.12, 0.125], [0.24, 0.15], [0.6, 0.09], [0.95, 0.17], [1.22, 0.2, 0.07], [1.6, 0.05], [2.1, 0.1], [2.5, 0.2, 0.06], [2.95, 0.06], [3.5, 0.09], [3.85, 0.18, 0.07], [4.35, 0.08], [4.85, 0.1], [5.35, 0.06], [5.9, 0.05], [6.3, 0.2],
  // cruza el lago de rama en rama, por la otra orilla
  [6.42, 0.52], [6.7, 0.58], [7.1, 0.545], [7.5, 0.57], [7.9, 0.545], [8.3, 0.575], [8.6, 0.5], [8.78, 0.22], [9.0, 0.07], [9.4, 0.05], [9.85, 0.16, 0.06], [10.3, 0.12], [10.75, 0.14], [10.98, 0.15], [11.28, 0.27], [11.6, 0.335], [11.92, 0.27], [12.22, 0.15], [12.55, 0.07], [12.9, 0.045], [13.4, 0.06], [13.9, 0.04], [14.4, 0.05], [14.95, 0.19, 0.06], [15.4, 0.12],
  [15.9, 0.1], [16.3, 0.2, 0.07], [16.66, 0.09], [17.1, 0.06], [17.56, 0.12], [17.95, 0.06], [18.2, 0.05], [18.75, 0.15, 0.06], [19.2, 0.08], [19.6, 0.06], [19.95, 0.16], [20.12, 0.36], [20.3, 0.445], [20.48, 0.34], [20.6, 0.12], [20.9, 0.07], [21.3, 0.09], [21.9, 0.105], [22.45, 0.12], [22.9, 0.105], [23.3, 0.16, 0.06], [23.95, 0.08], [24.55, 0.07], [24.95, 0.17, 0.06], [25.5, 0.06], [26.1, 0.1],
  // sube junto a la cascada
  [26.5, 0.2], [26.8, 0.02], [27.2, 0.0], [27.6, 0.03], [28.0, 0.05], [28.4, 0.06], [28.75, 0.18, 0.06], [29.3, 0.06], [29.9, 0.08], [30.35, 0.1], [30.75, 0.1], [31.2, 0.115], [31.75, 0.105], [32.3, 0.17, 0.06], [32.8, 0.08], [33.3, 0.12], [33.9, 0.06], [34.55, 0.16, 0.06], [35.2, 0.07], [35.9, 0.08], [36.3, 0.2], [36.8, 0.13], [37.3, 0.16], [37.8, 0.12], [38.4, 0.1], [38.85, 0.17, 0.06], [39.3, 0.07], [39.9, 0.09], [40.5, 0.12], [40.9, 0.11], [41.3, 0.13], [41.75, 0.1], [42.2, 0.13], [42.65, 0.09],
  ...corre(Z.taller - 3.5, [[2.45, 0.09], [2.62, 0.06], [2.86, 0.3], [2.99, 0.36], [3.12, 0.345], [3.3, 0.33], [3.46, 0.42], [3.62, 0.335], [3.9, 0.33], [4.14, 0.36], [4.4, 0.14], [4.75, 0.06]]),
  [45.75, 0.19, 0.07], [46.2, 0.08], [46.55, 0.12], [46.8, 0.27], [46.95, 0.24], [47.1, 0.1], [47.6, 0.06], [48.1, 0.18, 0.07], [48.6, 0.08], [49.2, 0.06], [49.8, 0.09], [50.1, 0.18, 0.06], [50.6, 0.06], [51.1, 0.12],
  ...corre(20.45, [[31.0, 0.19], [31.5, 0.165], [31.9, 0.155], [32.4, 0.14], [32.9, 0.12], [33.5, 0.095], [33.95, 0.16], [34.25, 0.4]]), [55.2, 0.92], [55.7, 0.9],
  ...corre(15.4, [[40.8, 0.885], [41.45, 0.95], [41.9, 0.9], [42.35, 0.95], [43.25, 0.9], [44.15, 0.95], [44.9, 0.9], [45.8, 0.94], [46.95, 0.95], [47.3, 0.91], [47.65, 0.95], [48.35, 0.9], [49.05, 0.95], [49.5, 0.85], [50, 0.7], [50.45, 0.82], [50.82, 1.02], [50.7, 1.27], [50.9, 1.62], [50.7, 1.97], [50.9, 2.32], [50.76, 2.62], [50.95, 2.86], [51.19, 3.06]]),
];

/**
 * El río, tramo por tramo [x, altura real del agua, medio ancho]: nace arriba, cae dos veces, cruza el bosque y el valle,
 * se abre en la poza, pasa bajo el puente y llega al lago. El agua corre hacia el oeste.
 */
const aRas = (q: readonly (readonly [number, number, number])[]) => q.map(([x, y, w]) => [x, suelo(x) + y, w] as [number, number, number]);
const CAUCE: [number, number, number][] = [...aRas([[8.72, 0.2, 0.002], [9.0, 0.21, 0.03], [9.5, 0.235, 0.034], [10.0, 0.225, 0.036], [10.5, 0.21, 0.04], [11.1, 0.215, 0.045], [11.6, 0.16, 0.055], [12.0, 0.115, 0.052], [12.4, 0.115, 0.048], [12.75, 0.15, 0.058], [13.0, 0.175, 0.074], [13.4, 0.19, 0.088], [13.95, 0.18, 0.062], [14.4, 0.1, 0.044], [14.9, 0.05, 0.04], [15.7, 0.035, 0.036], [16.6, 0.028, 0.036], [17.6, 0.034, 0.036], [18.6, 0.026, 0.036], [19.6, 0.034, 0.036], [20.6, 0.026, 0.036], [21.6, 0.036, 0.036], [22.6, 0.028, 0.036], [23.6, 0.036, 0.036], [24.6, 0.028, 0.036], [25.4, 0.04, 0.04], [25.9, 0.08, 0.048]]), [26.35, -0.47, 0.06], [26.7, -0.43, 0.075], [26.98, -0.42, 0.07], [27.2, -0.415, 0.002]];
export const RIOS: { q: [number, number, number][]; de?: number; a?: number }[] = [
  { q: CAUCE, a: 10.9 }, { q: CAUCE, de: 10.9 },
  { q: [[26.9, -0.04, 0.02], [26.98, 0.07, 0.036], [27.12, 0.22, 0.036], [27.3, 0.32, 0.036], [27.6, 0.385, 0.05], [27.78, 0.395, 0.05], [27.95, 0.4, 0.002]] },
  { q: [[27.62, 0.76, 0.02], [27.7, 0.87, 0.034], [27.86, 1.04, 0.034], [28.04, 1.15, 0.034], [28.3, 1.195, 0.034], [28.5, 1.2, 0.02]] },
];
/** Color del suelo y del cielo en cada rincón del camino: se mezclan al caminar. */
export const MATICES: { x: number; r: number; suelo: [number, number, number]; cielo: [number, number, number]; luz: [number, number, number]; lx: number; ly: number; dia: number }[] = [
  { x: Z.agua, r: 1, suelo: [0.9, 1.05, 1.02], cielo: [0.95, 1.02, 1.04], luz: [0.5, 0.95, 1.1], lx: Z.agua + 0.05, ly: 0.32, dia: 0 }, { x: Z.bosquecito, r: 1, suelo: [0.95, 1.03, 0.86], cielo: [1.0, 1.0, 0.97], luz: [1.1, 0.85, 0.5], lx: Z.bosquecito + 0.05, ly: 0.36, dia: 0 },
  { x: Z.brasa, r: 1, suelo: [1.4, 0.94, 0.62], cielo: [1.1, 0.95, 0.86], luz: [1.7, 0.72, 0.26], lx: Z.brasa, ly: 0.27, dia: 0.4 }, { x: Z.chispa, r: 1, suelo: [1.12, 1.02, 0.98], cielo: [1.02, 0.96, 1.08], luz: [1.3, 0.98, 0.5], lx: Z.chispa + 0.05, ly: 0.42, dia: 0 },
  { x: Z.corredor, r: 1, suelo: [1.06, 1.02, 0.86], cielo: [1.05, 0.99, 0.95], luz: [1.3, 0.85, 0.5], lx: Z.corredor + 0.5, ly: 0.62, dia: 0.15 }, { x: Z.lila, r: 1, suelo: [1.16, 0.84, 1.42], cielo: [1.06, 0.92, 1.14], luz: [0.95, 0.72, 1.3], lx: Z.lila, ly: 0.42, dia: 0 },
];
