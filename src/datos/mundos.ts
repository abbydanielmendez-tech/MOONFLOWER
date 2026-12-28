/**
 * Los personajes: cada muñeco que Moonflower ha tejido y publicado tiene su rincón en el paisaje.
 *
 * El muñeco es SIEMPRE el real, recortado de su foto (arte/recortar.py). Aquí solo se arma lo que lo rodea.
 * Para sumar uno nuevo:
 *   1. Guarda su foto en arte/fotos/<id>.png y su contorno en arte/fotos/recortes.json
 *   2. python arte/recortar.py <id>   y   node scripts/imagenes.mjs
 *   3. Copia la foto que verá la gente en public/fotos/<id>.webp
 *   4. Agrega una entrada a LISTA y su lugar en el mapa a LUGARES. La visita, la navegación y la ficha salen solas.
 *
 * Medidas: x = distancia al centro del mundo, y = altura del suelo, e = tamaño; todo en altos de pantalla.
 * En un muñeco (m-...) e es su altura exacta. En pantallas angostas todo se junta solo.
 */
import type { Pieza } from '../mundo/escena';

type V3 = [number, number, number];
export type Cosa = Omit<Pieza, 'c'>;
/** Puntitos de luz. tono: 0 dorado, 1 brasa, 2 lila, 3 bruma, 4 burbuja. */
export interface Brillo { tono: 0 | 1 | 2 | 3 | 4; n: number; r: number; modo: 'sube' | 'flota' | 'chispa'; al?: number; halo?: boolean; v?: number; x?: number; y?: number; ancho?: number }
/** Cosas livianas que cruzan la escena y se apartan del cursor. */
export interface Vuelo { t: 'petalo' | 'hoja' | 'mariposa-miel' | 'mariposa-lila'; n: number; e: number; modo: 'cae' | 'sube' | 'deriva'; tin?: V3; v?: number }
/** Lámparas del mundo: iluminan de verdad lo que tienen cerca. dia = cuánto brillan con sol; fuego = titila. */
export interface Lampara { x: number; y: number; r: number; k: number; col: V3; dia?: number; fuego?: boolean; halo?: number; tono?: 0 | 1 | 2 | 3 }

export interface MundoDe {
  id: string; nombre: string; lugar: string; frase: string; historia: string;
  tipo: string; detalles: string; pie?: string; fotos: { archivo: string; alt: string }[]; mensaje: string;
  tela: V3; hora: number; cielo: V3; suelo: V3; luces: Lampara[];
  yo: Cosa[]; cosas: Cosa[]; brillos?: Brillo[]; vuelos?: Vuelo[]; /** relámpagos suaves */ rayo?: boolean; /** bajo el agua no hay sol ni luna */ fondo?: 'mar';
  /** cuál muñeco va en su retrato, cuando son varios */ retrato?: string;
}

// ---------- ayudantes ----------
/** Arboleda del fondo, con bruma: la misma para todos, en otro color. */
const lejos = (ts: string[], tin?: V3, o: Partial<Cosa> = {}): Cosa[] => ts.map((t, i) => ({ t, x: -1.02 + (i * 2.04) / Math.max(1, ts.length - 1) + (i % 2 ? 0.05 : -0.04), y: 0.35 - (i % 3) * 0.008, e: 0.62 + ((i * 7) % 4) * 0.05, p: 0.72, z: -2 + i * 0.01, f: 0.24, b: 0.8, d: i % 2 === 1, tin, ...o }));
/** Plantas pegadas a la cámara, a los lados: dan el primer plano. */
const marco = (a: string, b: string, tin?: V3, e = 0.8): Cosa[] => [{ t: a, x: -1.0, y: -0.16, e, p: 1.35, z: 80, v: 0.8, b: 2.7, tin }, { t: b, x: 0.98, y: -0.15, e, p: 1.35, z: 81, v: 0.8, b: 2.7, d: true, tin }];
const flor = (t: string, x: number, y: number, e: number, o: Partial<Cosa> = {}): Cosa => ({ t, x, y, e, v: 1, z: 10 - y * 20 + 4, s: 0.6, ...o });
const cosa = (t: string, x: number, y: number, e: number, z: number, o: Partial<Cosa> = {}): Cosa => ({ t, x, y, e, z, s: 0.8, ...o });
const mar = (y: number, ry: number, tinte: V3): Cosa => ({ t: '', x: 0, y, e: 1, z: 1, agua: [2.7, ry], mar: tinte, fijo: true });
const YO = 0.2; // el muñeco va un poco a la derecha: a la izquierda queda sitio para su nombre
const yo = (id: string, e: number, y: number, o: Partial<Cosa> = {}): Cosa => ({ t: 'm-' + id, x: YO, y, e, z: 13, s: 1, ...o });
const pide = (que: string) => `¡Hola, Moonflower! Entré al mundo de ${que} y quiero encargar uno. ¿Me cuentas si se puede, cuánto cuesta y en cuánto tiempo?`;
const CARMIN: V3 = [1.25, 0.16, 0.7], CHICLE: V3 = [1.45, 0.72, 3.4], LILA: V3 = [1.1, 0.8, 1.45], ARENA: V3 = [2.75, 1.66, 2.1], NOCHE: V3 = [0.42, 0.36, 0.62];

const LISTA: MundoDe[] = [
  {
    id: 'tulipan', nombre: 'Tulipán de Hello Kitty', lugar: 'El jardín de los lazos',
    frase: 'Un tulipán que saluda.',
    historia: 'En este jardín las flores se arreglan antes de abrir. Todas estrenan lazo, y la del centro además estrena bigotes.',
    tipo: 'Flor tejida', detalles: 'Cabecita blanca con lazo rojo, ojos negros, bigotes bordados y dos hojas verdes.', pie: 'Pensado para personalizar ramos y regalos.',
    fotos: [{ archivo: 'tulipan', alt: 'Tulipán tejido con la carita de Hello Kitty, lazo rojo y dos hojas verdes' }], mensaje: pide('el tulipán de Hello Kitty'),
    tela: [1.05, 0.62, 0.66], hora: 0.0, cielo: [1.12, 0.98, 1.04], suelo: [1.0, 1.06, 0.9], luces: [{ x: 0.2, y: 0.55, r: 0.6, k: 0.5, col: [1.1, 0.8, 0.7] }],
    yo: [yo('tulipan', 0.62, 0.1, { v: 0.55, s: 0.5, m: { e: 0.46 } })],
    cosas: [
      ...lejos(['sakura-a', 'arbol', 'sakura-b', 'arbol', 'sakura-a']), cosa('sakura-b', -0.92, 0.235, 0.8, 1, { v: 0.05 }), cosa('sakura-a', 1.02, 0.24, 0.72, 1.1, { v: 0.05 }),
      cosa('cerca', 0.02, 0.215, 0.66, 5), cosa('cerca', -1.03, 0.222, 0.66, 4.9), cosa('cerca', 1.07, 0.222, 0.66, 4.9), cosa('arbusto', -0.36, 0.23, 0.42, 4.5), cosa('arbusto', 0.62, 0.23, 0.46, 4.5),
      ...([[-0.72, 0.17], [-0.5, 0.185], [-0.2, 0.18], [0.46, 0.18], [0.68, 0.175], [0.9, 0.16]] as const).map(([x, y], i) => flor('tulipan', x, y, 0.32, { tin: i % 2 ? CARMIN : CHICLE, corola: true, d: i % 3 === 0 })),
      ...([[-0.6, 0.08], [-0.28, 0.06], [0.03, 0.085], [0.37, 0.07], [0.6, 0.075], [0.82, 0.05]] as const).map(([x, y], i) => flor('tulipan', x, y, 0.42, { tin: i % 2 ? CHICLE : CARMIN, corola: true, d: i % 2 === 0 })),
      flor('mata', 0.2, 0.055, 0.44, { z: 14 }), flor('margarita', 0.11, 0.05, 0.3, { z: 14.5 }), flor('margarita', 0.3, 0.045, 0.3, { z: 14.6 }), cosa('nube-1', -0.5, 0.84, 0.3, 0, { p: 0.86, vida: 'flota', s: 0 }), cosa('nube-2', 0.66, 0.9, 0.28, 0, { p: 0.86, vida: 'flota', s: 0 }), ...marco('tulipan', 'tulipan', CARMIN, 0.7).map((q) => ({ ...q, corola: true })),
    ],
    vuelos: [{ t: 'petalo', n: 26, e: 0.026, modo: 'cae', tin: [1.1, 0.75, 0.8] }, { t: 'mariposa-lila', n: 3, e: 0.045, modo: 'deriva' }],
  },
  {
    id: 'chikorita', nombre: 'Chikorita', lugar: 'El prado de las hojas grandes',
    frase: 'Llegó para acompañarte a donde sea.',
    historia: 'Aquí la mañana huele a hoja recién cortada. Chikorita usa la suya de sombrilla, de abanico y, cuando hay sueño, de cobija.',
    tipo: 'Llavero tejido', detalles: 'Cuerpo aguamarina, hoja verde en la cabeza, brotes alrededor del cuello y sonrisa bordada.',
    fotos: [{ archivo: 'chikorita', alt: 'Llavero de Chikorita tejido a crochet en hilo aguamarina con su hoja verde' }], mensaje: pide('Chikorita'),
    tela: [0.72, 1.05, 0.72], hora: 0.96, cielo: [0.98, 1.08, 0.98], suelo: [0.86, 1.12, 0.8], luces: [{ x: 0.1, y: 0.5, r: 0.6, k: 0.5, col: [0.8, 1.1, 0.7] }],
    yo: [yo('chikorita', 0.46, 0.115, { vida: 'rueda' })],
    cosas: [
      ...lejos(['arbol', 'pino', 'arbol', 'arbol', 'pino', 'arbol']), cosa('arbol', -0.98, 0.225, 0.92, 1), cosa('arbol', 0.98, 0.23, 0.86, 1.1, { d: true }),
      cosa('hojas-grandes', -0.2, 0.2, 0.62, 5, { v: 0.12 }), cosa('hojas-grandes', 0.6, 0.195, 0.72, 5.2, { v: 0.12, d: true }), cosa('hojas-grandes', -0.68, 0.17, 0.52, 6, { v: 0.12 }), cosa('hojas-grandes', 0.98, 0.14, 0.5, 7, { v: 0.12 }),
      cosa('hongo-rojo', -0.36, 0.11, 0.34, 12), cosa('piedras', 0.62, 0.09, 0.4, 12), flor('helecho', 0.48, 0.12, 0.42, { z: 11 }), flor('helecho', -0.06, 0.14, 0.34, { z: 10 }),
      flor('margarita', -0.54, 0.07, 0.4), flor('margarita', 0.42, 0.055, 0.36, { z: 15 }), flor('girasol', 0.82, 0.05, 0.46, { z: 15 }), flor('mata', 0.0, 0.03, 0.42, { z: 16 }), flor('mata', -0.78, 0.04, 0.5, { z: 16 }), ...marco('hojas-grandes', 'helecho', undefined, 0.78),
    ],
    vuelos: [{ t: 'hoja', n: 20, e: 0.03, modo: 'cae', tin: [0.55, 1.35, 0.6] }, { t: 'mariposa-miel', n: 4, e: 0.045, modo: 'deriva' }], brillos: [{ tono: 0, n: 16, r: 0.03, modo: 'flota', al: 0.5 }],
  },
  {
    id: 'bulbasaur', nombre: 'Bulbasaur', lugar: 'El claro de los brotes',
    frase: 'Lleva el jardín en la espalda.',
    historia: 'Junto a la cascada todo retoña más rápido. Él se sienta a mirar el agua y, si nadie lo apura, el bulbo le crece otro poquito.',
    tipo: 'Amigurumi', detalles: 'Cuerpo aguamarina con manchas verde oscuro bordadas, orejitas en punta y un bulbo verde claro.',
    fotos: [{ archivo: 'bulbasaur', alt: 'Bulbasaur tejido a crochet en hilo aguamarina con su bulbo verde' }], mensaje: pide('Bulbasaur'),
    tela: [0.62, 1.0, 0.95], hora: 0.05, cielo: [0.92, 1.05, 1.02], suelo: [0.84, 1.06, 0.92], luces: [{ x: -0.3, y: 0.4, r: 0.6, k: 0.5, col: [0.6, 1.0, 1.0] }, { x: 0.3, y: 0.45, r: 0.5, k: 0.4, col: [1, 0.9, 0.6] }],
    yo: [yo('bulbasaur', 0.42, 0.125, { vida: 'respira', x: 0.27, m: { x: -0.05 } })],
    cosas: [
      ...lejos(['pino', 'arbol', 'pino', 'pino', 'arbol', 'pino']), cosa('pino', 0.72, 0.235, 0.98, 1), cosa('arbol', 1.06, 0.225, 0.9, 1.1), cosa('pino', -0.98, 0.24, 0.9, 1),
      cosa('risco', -0.3, 0.245, 0.62, 3), { t: '', x: -0.3, y: 0.245, e: 0.62, z: 3.1, caida: [0.172, 0.385] }, cosa('orilla', -0.28, 0.175, 0.5, 4, { s: 0 }), { t: '', x: -0.28, y: 0.175, e: 0.5, z: 4.1, agua: [0.535, 0.142] },
      cosa('nenufar', -0.5, 0.16, 0.26, 5, { vida: 'flota', s: 0 }), cosa('nenufar', -0.06, 0.13, 0.22, 5.1, { vida: 'flota', d: true, s: 0 }), cosa('nenufar', -0.24, 0.215, 0.16, 4.6, { vida: 'flota', s: 0 }), { t: 'juncos', x: -0.8, y: 0.15, e: 0.5, z: 7, v: 0.6 }, { t: 'juncos', x: 0.02, y: 0.225, e: 0.36, z: 3.6, v: 0.6, d: true },
      cosa('hojas-grandes', 0.62, 0.17, 0.6, 8, { v: 0.12 }), cosa('hojas-grandes', 0.13, 0.17, 0.4, 8, { v: 0.12, d: true }), flor('flor-malva', 0.6, 0.075, 0.4, { z: 14 }), flor('cala', 0.86, 0.07, 0.46), flor('mata', 0.14, 0.03, 0.4, { z: 16 }), cosa('hongo-lila', 0.76, 0.05, 0.36, 15), flor('margarita', -0.58, 0.02, 0.4, { z: 16 }), ...marco('helecho', 'hojas-grandes', undefined, 0.76),
    ],
    vuelos: [{ t: 'petalo', n: 14, e: 0.024, modo: 'cae' }, { t: 'mariposa-miel', n: 3, e: 0.045, modo: 'deriva' }], brillos: [{ tono: 3, n: 14, r: 0.05, modo: 'sube', al: 0.35, halo: true, x: -0.3, y: 0.2, ancho: 0.5 }],
  },
  {
    id: 'mamones', nombre: 'Mamones chinos', lugar: 'El palo de la cosecha',
    frase: 'Primero el susto, después lo dulce.',
    historia: 'En Costa Rica la temporada se anuncia sola: aparece una canasta y desaparecen los modales. Estos dos se abrieron nomás para ver quién venía.',
    tipo: 'Amigurumi', detalles: 'Cáscara roja de hilo peludo abierta a la mitad, y adentro la fruta blanca con sus ojitos.',
    fotos: [{ archivo: 'mamones', alt: 'Dos mamones chinos tejidos, de hilo rojo peludo, abiertos y con carita' }], mensaje: '¡Hola, Moonflower! Entré al mundo de los mamones chinos y quiero encargar un par. ¿Me cuentas si se puede, cuánto cuesta y en cuánto tiempo?',
    tela: [1.05, 0.5, 0.42], hora: 0.11, cielo: [1.06, 1.02, 0.92], suelo: [1.02, 1.1, 0.72], luces: [{ x: 0.2, y: 0.5, r: 0.6, k: 0.5, col: [1.2, 0.8, 0.5] }],
    yo: [yo('mamones', 0.33, 0.13, { vida: 'respira', x: 0.23, m: { e: 0.235 } })],
    cosas: [
      ...lejos(['arbol', 'arbol', 'palmera', 'arbol', 'arbol']), cosa('casita-rio', -0.42, 0.265, 0.3, 1, { p: 0.86, f: 0.1, luz: 'noche' }), cosa('arbol-fruta', -0.86, 0.225, 0.86, 3, { v: 0.04 }), cosa('arbol-fruta', 0.86, 0.215, 0.98, 4, { v: 0.04, d: true }), cosa('arbol-fruta', 0.14, 0.255, 0.6, 2, { v: 0.04, p: 0.92, f: 0.06 }),
      cosa('canasta-fruta', 0.62, 0.115, 0.5, 11), cosa('canasta', -0.3, 0.12, 0.36, 11), cosa('arbusto', -0.5, 0.215, 0.4, 5), cosa('arbusto', 0.5, 0.22, 0.4, 5), cosa('piedras', -0.6, 0.1, 0.4, 11),
      flor('girasol', -0.74, 0.07, 0.48), flor('mata', 0.4, 0.03, 0.42, { z: 16 }), flor('mata', 0.02, 0.035, 0.36, { z: 16 }), flor('margarita', 0.94, 0.06, 0.4), flor('margarita', -0.44, 0.05, 0.36), ...marco('palmera', 'helecho', undefined, 0.6).slice(1), ...marco('hojas-grandes', 'helecho', undefined, 0.74).slice(0, 1),
    ],
    vuelos: [{ t: 'hoja', n: 12, e: 0.03, modo: 'cae', tin: [0.6, 1.2, 0.5] }, { t: 'mariposa-miel', n: 5, e: 0.045, modo: 'deriva' }], brillos: [{ tono: 0, n: 12, r: 0.026, modo: 'flota', al: 0.5 }],
  },
  {
    id: 'dinosaurito', nombre: 'Dinosaurito', lugar: 'El valle del volcán dormido',
    frase: 'El último en extinguirse. Y el primero en llegar a la merienda.',
    historia: 'Cuida un nido que no es suyo, por si acaso. El volcán de atrás solo ronca, pero él pone esa cara cada vez que suena.',
    tipo: 'Amigurumi', detalles: 'Cuerpo mostaza, panza clara, garritas bordadas, cejas de preocupado y rubor naranja.',
    fotos: [{ archivo: 'dinosaurito', alt: 'Pequeño dinosaurio amarillo tejido a crochet con la panza clara' }], mensaje: pide('el Dinosaurito'),
    tela: [1.1, 0.84, 0.42], hora: 0.17, cielo: [1.12, 0.98, 0.84], suelo: [1.32, 1.06, 0.62], luces: [{ x: 0.2, y: 0.45, r: 0.6, k: 0.6, col: [1.3, 0.8, 0.4] }, { x: -0.08, y: 0.62, r: 0.3, k: 0.7, col: [1.6, 0.6, 0.2], fuego: true, dia: 0.5, halo: 0.4, tono: 1 }],
    yo: [yo('dinosaurito', 0.46, 0.115, { vida: 'saltito' })],
    cosas: [
      ...lejos(['palmera', 'arbol', 'palmera', 'arbol', 'palmera'], [1.3, 0.95, 0.6], { otono: true }), cosa('volcan-lejano', -0.07, 0.26, 0.56, 0, { p: 0.82, f: 0.08, m: { x: -0.09, y: 0.27, e: 0.4 } }), cosa('nube-1', -0.07, 0.68, 0.07, 0.2, { p: 0.82, vida: 'humo', s: 0 }), cosa('nube-2', -0.05, 0.68, 0.07, 0.3, { p: 0.82, vida: 'humo', d: true, s: 0 }),
      cosa('palmera', -0.9, 0.2, 0.84, 4, { v: 0.05 }), cosa('palmera', 0.86, 0.21, 0.92, 4.2, { v: 0.05, d: true }), cosa('nido', 0.66, 0.1, 0.46, 12), cosa('piedras', -0.46, 0.12, 0.46, 11), cosa('hojas-grandes', 0.5, 0.2, 0.5, 6, { v: 0.12, tin: [1.1, 1, 0.8] }), cosa('hojas-grandes', -0.6, 0.18, 0.46, 6, { v: 0.12, d: true }),
      flor('helecho', -0.16, 0.13, 0.4, { z: 11 }), flor('helecho', 0.98, 0.08, 0.5), flor('mata', 0.02, 0.03, 0.42, { z: 16 }), flor('mata', 0.44, 0.03, 0.4, { z: 16 }), flor('helecho', -0.8, 0.03, 0.5, { z: 16 }), ...marco('helecho', 'hojas-grandes', [1.2, 1, 0.8]),
    ],
    vuelos: [{ t: 'hoja', n: 14, e: 0.03, modo: 'cae' }], brillos: [{ tono: 1, n: 12, r: 0.03, modo: 'sube', x: -0.08, y: 0.6, ancho: 0.24, al: 0.8 }, { tono: 0, n: 12, r: 0.024, modo: 'flota', al: 0.45 }],
  },
  {
    id: 'disfraces', nombre: 'Stitch y su novia', lugar: 'La playa de los disfraces',
    frase: 'Se pusieron orejas y ya no se las quitaron.',
    historia: 'Vinieron a ver el atardecer disfrazados el uno del otro. El perezoso llegó a las cinco para la foto de las tres, y nadie le dijo nada.',
    tipo: 'Muñecos tejidos', detalles: 'Una pareja con mamelucos celeste y rosado, capuchas de orejas largas y cabello de hilo. Los acompaña un perezosito beige.', pie: 'Pareja hecha por encargo.',
    fotos: [{ archivo: 'disfraces', alt: 'Pareja de muñecos tejidos con disfraces azul y rosado de orejas largas, junto a un perezoso pequeño' }], mensaje: '¡Hola, Moonflower! Entré a la playa de los disfraces y quiero encargar una pareja. ¿Me cuentas si se puede, cuánto cuesta y en cuánto tiempo?',
    tela: [0.62, 0.84, 1.12], hora: 0.215, cielo: [1.05, 0.98, 1.04], suelo: ARENA, luces: [{ x: 0.2, y: 0.5, r: 0.65, k: 0.7, col: [1.3, 0.8, 0.6], dia: 0.12 }],
    yo: [yo('disfraz-azul', 0.5, 0.105, { x: 0.04, vida: 'rueda', m: { x: -0.105, e: 0.3 } }), yo('disfraz-rosa', 0.47, 0.115, { x: 0.36, z: 12.8, vida: 'rueda', m: { x: 0.12, e: 0.28 } }), yo('perezoso', 0.21, 0.035, { x: 0.23, z: 15, vida: 'respira', m: { x: 0.02, e: 0.13, y: 0.055 } })],
    cosas: [
      mar(0.335, 0.105, [0.7, 1.05, 1.15]), cosa('palmera', -0.86, 0.19, 0.98, 6, { v: 0.05 }), cosa('palmera', 0.98, 0.2, 0.9, 6, { v: 0.05, d: true }), cosa('palmera', 1.2, 0.22, 0.74, 5, { v: 0.05 }), cosa('tabla', 0.68, 0.14, 0.56, 9, { giro: -0.12 }), cosa('barco', -0.42, 0.355, 0.2, 2, { p: 0.86, vida: 'flota', s: 0, f: 0.08 }),
      cosa('hibisco', -0.62, 0.11, 0.5, 11, { v: 0.2 }), cosa('hibisco', 0.9, 0.08, 0.46, 12, { v: 0.2, d: true }), cosa('piedras', -0.34, 0.1, 0.34, 11), cosa('nube-1', 0.5, 0.86, 0.3, 0, { p: 0.86, vida: 'flota', s: 0 }), cosa('nube-2', -0.6, 0.9, 0.26, 0, { p: 0.86, vida: 'flota', s: 0 }), ...marco('hibisco', 'hojas-grandes', undefined, 0.76),
    ],
    vuelos: [{ t: 'petalo', n: 18, e: 0.028, modo: 'cae', tin: [1.2, 0.7, 0.75] }], brillos: [{ tono: 0, n: 14, r: 0.024, modo: 'flota', al: 0.5 }], retrato: 'm-disfraz-azul',
  },
  {
    id: 'luffy', nombre: 'Luffy', lugar: 'La caleta del tesoro',
    frase: 'Primero la aventura. Después, la comida. O al revés.',
    historia: 'Ancló el barquito donde se ve más bonito, no donde convenía. El cofre ya estaba abierto cuando llegó: adentro había ovillos, y le pareció un gran botín.',
    tipo: 'Amigurumi', detalles: 'Sombrero amarillo, chaleco rojo abierto, faja amarilla, pantaloneta azul y la cicatriz bordada en el pecho.',
    fotos: [], mensaje: pide('Luffy'),
    tela: [1.05, 0.72, 0.36], hora: 0.25, cielo: [1.1, 0.98, 0.94], suelo: ARENA, luces: [{ x: 0.2, y: 0.5, r: 0.6, k: 0.7, col: [1.4, 0.8, 0.45], dia: 0.12 }, { x: 0.68, y: 0.25, r: 0.22, k: 0.6, col: [1.4, 1.0, 0.4], dia: 0.4, halo: 0.3 }],
    yo: [yo('luffy', 0.48, 0.105, { vida: 'saltito' })],
    cosas: [
      mar(0.33, 0.115, [0.6, 0.95, 1.1]), cosa('barco', -0.15, 0.315, 0.44, 3, { vida: 'flota', s: 0, p: 0.92, m: { x: -0.1, y: 0.335, e: 0.34 } }), cosa('palmera', 0.9, 0.2, 0.96, 6, { v: 0.05, d: true }), cosa('palmera', -0.98, 0.19, 0.86, 6, { v: 0.05 }), cosa('cofre', 0.66, 0.1, 0.48, 12), cosa('piedras', -0.5, 0.11, 0.6, 10), cosa('piedras', 0.98, 0.09, 0.44, 11), cosa('nube-2', 0.56, 0.88, 0.3, 0, { p: 0.86, vida: 'flota', s: 0 }), cosa('nube-1', -0.66, 0.84, 0.24, 0, { p: 0.86, vida: 'flota', s: 0 }),
      { t: 'juncos', x: -0.72, y: 0.09, e: 0.46, z: 12, v: 0.6 }, { t: 'juncos', x: 0.4, y: 0.21, e: 0.32, z: 5, v: 0.6 }, ...marco('juncos', 'hojas-grandes', undefined, 0.8),
    ],
    brillos: [{ tono: 0, n: 22, r: 0.026, modo: 'flota', al: 0.6 }, { tono: 0, n: 7, r: 0.03, modo: 'chispa', x: 0.68, y: 0.22, ancho: 0.24 }],
  },
  {
    id: 'ariel', nombre: 'Ariel', lugar: 'El arrecife de lana', fondo: 'mar',
    frase: 'Bajo el agua el pelo siempre queda perfecto.',
    historia: 'Las burbujas suben despacio y los corales se tejieron solos, o eso cuentan. Ella ya tiene zapatos, pero viene igual: a las amigas no se les deja de visitar.',
    tipo: 'Muñeca tejida', detalles: 'Cabello rojo largo, blusa celeste de manga larga, corpiño verde agua, falda de vuelos y zapatos a juego.', pie: 'De un encargo de cuatro princesas.',
    fotos: [{ archivo: 'princesas', alt: 'Cuatro princesas tejidas a crochet: Rapunzel, Ariel, Mulan y Jazmín' }], mensaje: pide('Ariel'),
    tela: [0.5, 0.95, 1.05], hora: 0.31, cielo: [0.2, 1.18, 1.12], suelo: [1.5, 1.7, 2.5], luces: [{ x: 0.12, y: 0.75, r: 0.6, k: 1.0, col: [0.5, 1.05, 1.2], dia: 0.7, halo: 0.5, tono: 3 }, { x: 0.3, y: 0.35, r: 0.5, k: 0.7, col: [1.1, 0.8, 0.9], dia: 0.6 }],
    yo: [yo('ariel', 0.47, 0.11, { vida: 'flota' })],
    cosas: [
      ...lejos(['coral', 'coral', 'coral', 'coral'], [0.6, 0.8, 1.3], { e: 0.8 }), cosa('coral', -0.62, 0.18, 0.66, 5, { v: 0.12 }), cosa('coral', 0.72, 0.17, 0.74, 6, { v: 0.12, d: true }), cosa('coral', 1.12, 0.21, 0.6, 4, { v: 0.12, tin: [1.1, 0.8, 1.3] }), cosa('coral', -1.08, 0.2, 0.7, 4, { v: 0.12, d: true }), cosa('coral', 0.02, 0.235, 0.42, 3, { v: 0.12, tin: [0.9, 0.9, 1.2] }),
      cosa('piedras', -0.3, 0.12, 0.44, 10), cosa('piedras', 0.5, 0.08, 0.36, 12), cosa('cofre', -0.48, 0.09, 0.3, 11, { giro: 0.09 }),
      ...([[-0.84, 0.13, 0.62, 7], [-0.14, 0.2, 0.46, 4.5], [0.5, 0.2, 0.56, 4.6], [0.98, 0.1, 0.66, 11], [-0.3, 0.23, 0.36, 3.4]] as const).map(([x, y, e, z], i): Cosa => ({ t: 'hojas-grandes', x, y, e, z, v: 0.9, d: i % 2 === 0, tin: [0.5, 1.15, 1.25] })), flor('mata', 0.0, 0.03, 0.42, { z: 16, tin: [0.5, 1.2, 1.4] }), flor('mata', 0.42, 0.02, 0.44, { z: 16, tin: [0.5, 1.2, 1.4] }), ...marco('coral', 'hojas-grandes', [0.6, 0.95, 1.2], 0.86),
    ],
    brillos: [{ tono: 4, n: 34, r: 0.042, modo: 'sube', al: 1, v: 0.06 }, { tono: 4, n: 12, r: 0.03, modo: 'sube', al: 1, v: 0.1, x: 0.27, y: 0.42, ancho: 0.12 }, { tono: 3, n: 10, r: 0.2, modo: 'flota', al: 0.16, halo: true }],
  },
  {
    id: 'jazmin', nombre: 'Jazmín', lugar: 'El palacio de las lunas',
    frase: 'Todas las cúpulas traen su propia luna.',
    historia: 'De día la arena canta; al caer la tarde se calla para oír los pasos. Sale al jardín sin escolta, porque a esta hora el único que la sigue es el viento.',
    tipo: 'Muñeca tejida', detalles: 'Diadema celeste con piedra, trenza negra larga, conjunto celeste con bordes dorados y zapatos turquesa.', pie: 'De un encargo de cuatro princesas.',
    fotos: [{ archivo: 'princesas', alt: 'Cuatro princesas tejidas a crochet: Rapunzel, Ariel, Mulan y Jazmín' }], mensaje: pide('Jazmín'),
    tela: [0.45, 0.85, 0.95], hora: 0.345, cielo: [1.0, 0.92, 1.1], suelo: [3.0, 1.62, 1.9], luces: [{ x: 0.2, y: 0.5, r: 0.55, k: 0.95, col: [1.35, 0.9, 0.6], dia: 0.2 }, { x: -0.36, y: 0.4, r: 0.5, k: 0.7, col: [1.3, 0.85, 0.4], halo: 0.7 }],
    yo: [yo('jazmin', 0.5, 0.115, { vida: 'rueda' })],
    cosas: [
      cosa('palacio', -0.3, 0.27, 0.62, 1, { p: 0.9, luz: 'noche', s: 0, m: { x: -0.08, y: 0.28, e: 0.44 } }), cosa('palacio', 0.86, 0.315, 0.3, 0.5, { p: 0.8, luz: 'noche', s: 0, f: 0.2 }), cosa('palmera', -0.94, 0.21, 0.92, 4, { v: 0.05 }), cosa('palmera', 0.74, 0.215, 0.8, 4.2, { v: 0.05, d: true }), cosa('palmera', 1.08, 0.2, 0.94, 5, { v: 0.05 }),
      cosa('cojin', 0.58, 0.1, 0.4, 11, { tin: [0.55, 1.1, 1.0] }), cosa('canasta', 0.6, 0.165, 0.24, 11.5, { s: 0 }), cosa('cojin', -0.44, 0.1, 0.36, 11, { tin: [1.3, 0.8, 0.6] }), cosa('lampara', 0.56, 1.0, 0.36, 35, { vida: 'cuelga', lam: 1, s: 0 }), cosa('lampara', -0.05, 1.04, 0.3, 34, { vida: 'cuelga', lam: 1, s: 0 }),
      flor('lirio', -0.7, 0.07, 0.46), flor('lirio', 0.86, 0.06, 0.46), flor('flor-luna', -0.24, 0.1, 0.34), cosa('piedras', 0.0, 0.05, 0.3, 14), ...marco('palmera', 'lirio', undefined, 0.6),
    ],
    brillos: [{ tono: 0, n: 34, r: 0.026, modo: 'flota', al: 0.8 }], vuelos: [{ t: 'petalo', n: 10, e: 0.022, modo: 'deriva', tin: [1.2, 0.9, 0.5] }],
  },
  {
    id: 'kuromi', nombre: 'Kuromi', lugar: 'El jardín de la travesura',
    frase: 'Pequeñita, coqueta y con su toque de travesura.',
    historia: 'Las rosas de aquí se abren cuando nadie las está mirando. Kuromi asegura que ella no movió los moños de lugar, y lo dice con esa sonrisa.',
    tipo: 'Llavero tejido', detalles: 'Capucha negra de dos puntas con un adorno rosado, mejillas rosadas, cuello de pompones y cuerpo blanco.',
    fotos: [{ archivo: 'kuromi', alt: 'Llavero de Kuromi tejido a crochet, con capucha negra y mejillas rosadas' }], mensaje: pide('Kuromi'),
    tela: [0.86, 0.6, 1.0], hora: 0.37, cielo: [1.18, 0.84, 1.22], suelo: [1.35, 0.8, 1.72], luces: [{ x: 0.2, y: 0.48, r: 0.55, k: 1.0, col: [1.15, 0.8, 1.15], dia: 0.2 }, { x: -0.5, y: 0.4, r: 0.45, k: 0.7, col: [1.1, 0.7, 1.2], halo: 0.7, tono: 2 }],
    yo: [yo('kuromi', 0.45, 0.115, { vida: 'rueda' })],
    cosas: [
      ...lejos(['sakura-a', 'pino', 'sakura-b', 'pino', 'sakura-a'], LILA), cosa('casita-lila', -0.42, 0.225, 0.56, 3, { luz: 'noche', m: { x: -0.13, y: 0.27, e: 0.4 } }), cosa('glicinia', 0.92, 0.215, 0.92, 2, { v: 0.04 }), cosa('glicinia', -1.05, 0.22, 0.8, 1.5, { v: 0.04, d: true }), cosa('arbusto', 0.34, 0.235, 0.5, 3, { tin: LILA }),
      cosa('cerca', 0.36, 0.205, 0.46, 4, { tin: [0.42, 0.3, 0.44], s: 0.6 }), cosa('rosal', 0.62, 0.12, 0.56, 9, { v: 0.12 }), cosa('rosal', -0.2, 0.125, 0.46, 9.2, { v: 0.12, d: true }), cosa('rosal', -0.8, 0.08, 0.6, 12, { v: 0.12 }), cosa('cojin', 0.2, 0.075, 0.38, 12, { tin: [1.2, 0.7, 1] }),
      cosa('hongo-lila', 0.9, 0.09, 0.5, 13), cosa('hongo-lila', -0.5, 0.07, 0.34, 14, { d: true }), flor('flor-luna', 0.46, 0.05, 0.36, { z: 15 }), flor('flor-malva', 0.0, 0.03, 0.4, { z: 16 }), flor('flor-luna', -0.34, 0.03, 0.38, { z: 16, d: true }), { t: 'campanilla', x: 0.76, y: 0.18, e: 0.5, z: 6, v: 0.3, luz: 'noche', tin: [1.05, 0.82, 1.35] }, ...marco('rosal', 'rosal', undefined, 0.72),
    ],
    vuelos: [{ t: 'petalo', n: 30, e: 0.026, modo: 'cae', tin: [0.95, 0.62, 1.2] }, { t: 'mariposa-lila', n: 4, e: 0.05, modo: 'deriva' }], brillos: [{ tono: 2, n: 18, r: 0.034, modo: 'flota', al: 0.8 }],
  },
  {
    id: 'mimikyu', nombre: 'Mimikyu', lugar: 'El patio de los remiendos',
    frase: 'Un poquito loquito, pero demasiado adorable.',
    historia: 'Aquí se tiende la ropa que nadie más quiso remendar. Mimikyu cose de noche, a la luz de los bombillos, y cada parche le queda mejor que el anterior.',
    tipo: 'Amigurumi', detalles: 'Disfraz color trapo con orejas de punta negra, mejillas rojas, boca bordada en zigzag y ruedo negro.',
    fotos: [{ archivo: 'mimikyu', alt: 'Mimikyu tejido a crochet con orejas de punta negra y mejillas rojas' }], mensaje: pide('Mimikyu'),
    tela: [0.92, 0.8, 0.56], hora: 0.385, cielo: [1.0, 0.92, 0.98], suelo: [1.55, 1.02, 0.72], luces: [{ x: 0.2, y: 0.6, r: 0.6, k: 1.1, col: [1.4, 0.95, 0.5], dia: 0.2 }, { x: -0.42, y: 0.62, r: 0.45, k: 0.9, col: [1.35, 0.85, 0.42], halo: 0.7 }, { x: 0.74, y: 0.6, r: 0.4, k: 0.7, col: [1.35, 0.85, 0.42], halo: 0.6 }],
    yo: [yo('mimikyu', 0.47, 0.11, { vida: 'rueda' })],
    cosas: [
      ...lejos(['pino', 'arbol', 'pino', 'arbol', 'pino'], [1.3, 0.85, 0.7], { otono: true }), cosa('arbol', -1.02, 0.225, 0.92, 1, { tin: [1.9, 0.85, 0.5], otono: true }), cosa('arbol-seco', 1.02, 0.22, 0.82, 1.2, { tin: [1.2, 0.95, 0.8] }), cosa('tendedero', 0.02, 0.205, 0.72, 4, { luz: 'noche' }),
      cosa('canasta', -0.42, 0.105, 0.46, 11), cosa('ovillo', 0.5, 0.075, 0.16, 14), cosa('ovillo', 0.62, 0.1, 0.13, 13, { tin: [1.4, 1.2, 0.6] }), cosa('a-medias', 0.76, 0.09, 0.36, 12), cosa('hongo-rojo', -0.68, 0.09, 0.42, 11), cosa('piedras', -0.86, 0.12, 0.44, 9),
      flor('mata', 0.0, 0.03, 0.42, { z: 16, tin: [1.3, 0.95, 0.7] }), flor('mata', 0.4, 0.025, 0.4, { z: 16, tin: [1.3, 0.95, 0.7] }), flor('girasol', 0.92, 0.05, 0.48), flor('margarita', -0.24, 0.05, 0.36), ...marco('mata', 'helecho', [1.3, 0.9, 0.7]),
    ],
    vuelos: [{ t: 'hoja', n: 18, e: 0.03, modo: 'cae' }], brillos: [{ tono: 0, n: 20, r: 0.03, modo: 'flota', al: 0.7 }],
  },
  {
    id: 'guts', nombre: 'Guts y Casca', lugar: 'La colina de la última fogata',
    frase: 'Hasta los más fuertes descansan junto al fuego.',
    historia: 'Afuera del círculo de luz, el mundo puede esperar. Hoy no hay batalla: solo una fogata, una tienda remendada y alguien que cuida mientras el otro duerme.',
    tipo: 'Amigurumis en pareja', detalles: 'Él, con capa negra, traje gris de tiras rojas y un compañerito lila en el cabello. Ella, con capa roja, túnica clara y faja café.',
    fotos: [{ archivo: 'guts-casca', alt: 'Guts y Casca tejidos a crochet, uno al lado del otro' }, { archivo: 'guts', alt: 'Guts tejido a crochet, visto de cerca' }], mensaje: '¡Hola, Moonflower! Entré al mundo de Guts y Casca y quiero encargar la pareja, o uno de los dos. ¿Me cuentas si se puede, cuánto cuesta y en cuánto tiempo?',
    tela: [0.85, 0.42, 0.4], hora: 0.42, cielo: [1.35, 0.72, 0.78], suelo: [1.25, 0.76, 0.7], luces: [{ x: 0.56, y: 0.24, r: 0.55, k: 1.5, col: [1.8, 0.75, 0.28], fuego: true, dia: 0.7, halo: 0.6, tono: 1 }, { x: 0.12, y: 0.45, r: 0.5, k: 0.85, col: [1.4, 0.85, 0.55], fuego: true, dia: 0.4 }],
    yo: [yo('guts', 0.47, 0.105, { x: 0.02, vida: 'respira', m: { x: -0.115, e: 0.31 } }), yo('casca', 0.45, 0.115, { x: 0.32, z: 12.8, vida: 'respira', m: { x: 0.115, e: 0.295 } })],
    cosas: [
      ...lejos(['arbol-seco', 'pino', 'arbol-seco', 'pino', 'arbol-seco'], [0.8, 0.5, 0.5]), cosa('arbol-seco', -0.98, 0.215, 0.9, 1, { tin: [0.75, 0.55, 0.5] }), cosa('arbol-seco', 1.12, 0.23, 0.78, 1, { tin: [0.75, 0.55, 0.5], d: true }), cosa('tienda', -0.42, 0.205, 0.54, 4, { luz: 'noche' }), cosa('fogata', 0.62, 0.105, 0.4, 13.5, { luz: 'fuego', s: 0.5 }),
      cosa('piedras', 0.9, 0.11, 0.5, 10), cosa('piedras', -0.74, 0.1, 0.46, 10), cosa('tocon', -0.24, 0.1, 0.32, 11), cosa('tocon', 0.92, 0.04, 0.4, 15), flor('mata', -0.5, 0.04, 0.46, { z: 16, tin: [1.4, 0.8, 0.7] }), flor('mata', 0.3, 0.02, 0.4, { z: 16, tin: [1.4, 0.8, 0.7] }), flor('lirio', -0.14, 0.02, 0.36, { z: 16 }), ...marco('helecho', 'mata', [1.0, 0.6, 0.6]),
    ],
    brillos: [{ tono: 1, n: 26, r: 0.028, modo: 'sube', x: 0.6, y: 0.18, ancho: 0.24, v: 0.14 }, { tono: 1, n: 14, r: 0.022, modo: 'flota', al: 0.6 }], retrato: 'm-guts',
  },
  {
    id: 'jack', nombre: 'Jack', lugar: 'El huerto de las calabazas',
    frase: 'Un toque spooky para las llaves.',
    historia: 'La luna baja tanto que casi se puede tocar. Jack se cuelga de su rama preferida, tararea algo y las calabazas, de a una, van encendiendo la sonrisa.',
    tipo: 'Llavero tejido', detalles: 'Cabecita blanca con ojos negros, sonrisa cosida a mano, argolla dorada y cuentas con su nombre.',
    fotos: [{ archivo: 'jack', alt: 'Llavero de Jack tejido a crochet, blanco, con sonrisa cosida y cuentas con su nombre' }], mensaje: pide('Jack'),
    tela: [0.95, 0.55, 0.3], hora: 0.5, cielo: [1.05, 0.95, 1.05], suelo: [1.45, 0.9, 1.1], luces: [{ x: 0.2, y: 0.52, r: 0.5, k: 1.05, col: [1.1, 0.95, 1.05] }, { x: -0.3, y: 0.24, r: 0.36, k: 1.2, col: [1.7, 0.8, 0.25], fuego: true, dia: 0.5, halo: 0.5 }, { x: 0.62, y: 0.2, r: 0.36, k: 1.2, col: [1.7, 0.8, 0.25], fuego: true, dia: 0.5, halo: 0.5 }],
    yo: [yo('jack', 0.42, 0.4, { x: 0.2, vida: 'cuelga', pende: 0.95, s: 0, m: { e: 0.32, x: 0, y: 0.27 } })],
    cosas: [
      ...lejos(['arbol-seco', 'pino', 'arbol-seco', 'arbol-seco', 'pino'], NOCHE), cosa('luna', 0.2, 0.52, 0.72, -1, { m: { y: 0.36 }, p: 0.62, s: 0, vida: 'flota', tin: [2.1, 1.9, 1.55] }), cosa('arbol-seco', 0.5, 0.17, 1.26, 6, { d: true, tin: [0.5, 0.42, 0.55], m: { x: 0.2, y: 0.06, e: 1.02 } }), cosa('arbol-seco', -1.0, 0.21, 0.84, 1, { tin: [0.5, 0.42, 0.55] }),
      cosa('cerca', -0.62, 0.195, 0.5, 5, { tin: [0.42, 0.34, 0.4], giro: 0.035 }), cosa('cerca', 0.98, 0.18, 0.5, 5, { tin: [0.42, 0.34, 0.4], giro: -0.05 }), cosa('calabaza', -0.3, 0.115, 0.42, 11, { luz: 'fuego', vida: 'respira' }), cosa('calabaza', 0.62, 0.085, 0.5, 13, { luz: 'fuego', vida: 'respira', d: true }), cosa('calabaza', -0.64, 0.085, 0.32, 13, { luz: 'fuego', vida: 'respira' }), cosa('calabaza', 0.92, 0.155, 0.28, 8, { luz: 'fuego' }), cosa('calabaza', 0.1, 0.205, 0.2, 6.5, { luz: 'fuego' }),
      cosa('hongo-lila', 0.3, 0.08, 0.32, 13), flor('mata', 0.02, 0.03, 0.42, { z: 16, tin: [1.3, 0.8, 0.7] }), flor('mata', -0.46, 0.02, 0.44, { z: 16, tin: [1.3, 0.8, 0.7] }), ...marco('helecho', 'calabaza', [0.7, 0.5, 0.6], 0.6),
    ],
    vuelos: [{ t: 'hoja', n: 26, e: 0.032, modo: 'cae', tin: [1.2, 0.7, 0.5] }], brillos: [{ tono: 1, n: 16, r: 0.026, modo: 'flota', al: 0.7 }],
  },
  {
    id: 'gengar', nombre: 'Gengar', lugar: 'El bosque de las sombras',
    frase: 'Llegó desde las sombras. Y le gustó quedarse.',
    historia: 'Si sientes que alguien se ríe bajito, no estás solo. Vive donde la neblina se enreda en las ramas, y apaga las luciérnagas solo para volver a prenderlas.',
    tipo: 'Llavero tejido', detalles: 'Cuerpo morado de orejas en punta, ojos rojos y una sonrisa enorme aplicada a mano.',
    fotos: [{ archivo: 'gengar', alt: 'Llavero de Gengar tejido a crochet en hilo morado con sonrisa blanca' }], mensaje: pide('Gengar'),
    tela: [0.62, 0.5, 0.95], hora: 0.52, cielo: [1.15, 0.8, 1.3], suelo: [1.05, 0.72, 1.6], luces: [{ x: 0.2, y: 0.46, r: 0.5, k: 1.2, col: [1.4, 0.92, 1.15] }, { x: -0.44, y: 0.36, r: 0.4, k: 0.8, col: [0.8, 0.5, 1.4], halo: 0.8, tono: 2 }, { x: 0.8, y: 0.5, r: 0.4, k: 0.8, col: [0.8, 0.5, 1.4], halo: 0.7, tono: 2 }],
    yo: [yo('gengar', 0.43, 0.14, { vida: 'flota', x: 0.21, s: 1, m: { e: 0.31 } })],
    cosas: [
      ...lejos(['arbol-seco', 'arbol-seco', 'pino', 'arbol-seco', 'pino', 'arbol-seco'], [0.7, 0.55, 1.0]), cosa('arbol-seco', -0.72, 0.205, 1.0, 3), cosa('arbol-seco', 0.86, 0.2, 1.08, 3.2, { d: true }), cosa('arbol-seco', 0.2, 0.25, 0.72, 1.5, { p: 0.9, f: 0.14, d: true }),
      cosa('hongo-lila', -0.42, 0.11, 0.52, 11), cosa('hongo-lila', 0.62, 0.09, 0.6, 12, { d: true }), cosa('hongo-lila', 0.54, 0.13, 0.34, 10), cosa('piedras', -0.62, 0.09, 0.46, 12, { tin: [0.7, 0.6, 0.95] }), { t: 'campanilla', x: 0.98, y: 0.16, e: 0.56, z: 8, v: 0.3, luz: 'turno', tin: [1.05, 0.75, 1.5] }, { t: 'campanilla', x: -0.3, y: 0.2, e: 0.44, z: 6, v: 0.3, luz: 'turno', d: true, tin: [1.05, 0.75, 1.5] },
      flor('flor-luna', -0.16, 0.05, 0.4, { z: 15 }), flor('flor-luna', 0.48, 0.03, 0.4, { z: 16, d: true }), flor('helecho', 0.04, 0.02, 0.42, { z: 16, tin: [0.8, 0.7, 1.2] }), flor('helecho', -0.8, 0.03, 0.5, { z: 16, tin: [0.8, 0.7, 1.2] }), ...marco('arbol-seco', 'helecho', [0.5, 0.4, 0.7], 0.8),
    ],
    brillos: [{ tono: 2, n: 14, r: 0.36, modo: 'flota', al: 0.2, halo: true, y: 0.2 }, { tono: 2, n: 26, r: 0.034, modo: 'flota', al: 0.9 }],
  },
  {
    id: 'zenitsu', nombre: 'Zenitsu', lugar: 'El camino de las glicinias',
    frase: 'Tiembla un poco, pero nunca se devuelve.',
    historia: 'Entre el bambú y las flores colgantes hay un sendero que solo se cruza de noche. Lo hace con los ojos cerrados: dice que así oye mejor el hilo.',
    tipo: 'Amigurumi', detalles: 'Cabello amarillo con visos naranja, haori degradado con triangulitos claros, uniforme café y calcetas a juego.',
    fotos: [{ archivo: 'zenitsu', alt: 'Zenitsu tejido a crochet con cabello amarillo y haori naranja' }], mensaje: pide('Zenitsu'),
    tela: [1.1, 0.76, 0.32], hora: 0.55, cielo: [0.92, 0.88, 1.2], suelo: [0.85, 0.9, 1.05], luces: [{ x: 0.2, y: 0.48, r: 0.52, k: 1.15, col: [1.35, 1.0, 0.55] }, { x: 0.66, y: 0.3, r: 0.4, k: 1.1, col: [1.5, 0.95, 0.42], halo: 0.7, dia: 0.3 }, { x: -0.36, y: 0.32, r: 0.4, k: 1.1, col: [1.5, 0.95, 0.42], halo: 0.7, dia: 0.3 }],
    yo: [yo('zenitsu', 0.49, 0.11, { vida: 'rueda' })],
    cosas: [
      ...lejos(['bambu', 'pino', 'bambu', 'bambu', 'pino', 'bambu'], [0.7, 0.8, 1.0]), cosa('glicinia', -0.7, 0.215, 0.94, 2, { v: 0.05 }), cosa('glicinia', 0.62, 0.22, 1.0, 2.2, { v: 0.05, d: true }), cosa('bambu', -1.08, 0.2, 0.98, 4, { v: 0.06 }), cosa('bambu', 1.02, 0.19, 1.06, 5, { v: 0.06, d: true }), cosa('bambu', 0.16, 0.235, 0.78, 1.4, { v: 0.06, p: 0.92, f: 0.1 }),
      cosa('farol-piedra', 0.66, 0.13, 0.52, 9, { luz: 'noche' }), cosa('farol-piedra', -0.36, 0.165, 0.42, 8, { luz: 'noche', d: true }), cosa('piedras', 0.46, 0.09, 0.36, 12), cosa('piedras', -0.6, 0.1, 0.42, 11), flor('lirio', 0.86, 0.06, 0.44), flor('flor-luna', -0.12, 0.06, 0.36), flor('mata', 0.4, 0.02, 0.4, { z: 16 }), flor('mata', -0.44, 0.02, 0.44, { z: 16 }), ...marco('bambu', 'bambu', undefined, 0.7),
    ],
    vuelos: [{ t: 'petalo', n: 30, e: 0.024, modo: 'cae', tin: [0.85, 0.72, 1.35] }], brillos: [{ tono: 0, n: 16, r: 0.03, modo: 'chispa', x: 0.2, y: 0.34, ancho: 0.5 }, { tono: 0, n: 18, r: 0.03, modo: 'flota', al: 0.8 }],
  },
  {
    id: 'pikachu', nombre: 'Pikachu', lugar: 'El prado de la tormenta',
    frase: 'Se le nota la chispa.',
    historia: 'Sobre este prado las nubes traen rayitos colgando, como un móvil de cuna. Cuando Pikachu estornuda, se encienden todos a la vez.',
    tipo: 'Amigurumi', detalles: 'Cuerpo amarillo de cola gruesa, orejas de punta negra, mejillas rojas y sonrisa bordada.',
    fotos: [{ archivo: 'pikachu', alt: 'Pikachu tejido a crochet en hilo amarillo con mejillas rojas' }], mensaje: pide('Pikachu'),
    tela: [1.15, 0.92, 0.3], hora: 0.585, cielo: [0.95, 0.94, 1.25], suelo: [1.7, 1.12, 0.62], luces: [{ x: 0.18, y: 0.5, r: 0.58, k: 1.25, col: [1.4, 1.1, 0.5] }, { x: -0.32, y: 0.6, r: 0.4, k: 0.9, col: [1.4, 1.1, 0.4], halo: 0.5 }, { x: 0.72, y: 0.62, r: 0.4, k: 0.9, col: [1.4, 1.1, 0.4], halo: 0.5 }],
    yo: [yo('pikachu', 0.45, 0.12, { vida: 'saltito' })], rayo: true,
    cosas: [
      ...lejos(['pino', 'arbol', 'pino', 'pino', 'arbol', 'pino'], [1.1, 0.95, 0.75]), cosa('nube-rayo', -0.34, 0.6, 0.48, 7, { vida: 'flota', luz: 'fuego', s: 0, m: { x: -0.12, y: 0.48, e: 0.22 } }), cosa('nube-rayo', 0.74, 0.62, 0.52, 7.2, { vida: 'flota', luz: 'fuego', d: true, s: 0, m: { x: 0.15, y: 0.53, e: 0.2 } }), cosa('nube-rayo', 0.26, 0.76, 0.34, 0.5, { vida: 'flota', luz: 'fuego', p: 0.86, s: 0 }), cosa('nube-2', -0.86, 0.8, 0.36, 0, { p: 0.86, vida: 'flota', s: 0, tin: [0.62, 0.58, 0.8] }), cosa('nube-1', 1.1, 0.84, 0.36, 0, { p: 0.86, vida: 'flota', s: 0, tin: [0.62, 0.58, 0.8] }),
      cosa('pino', -1.0, 0.225, 0.94, 1), cosa('arbol', 1.04, 0.225, 0.9, 1.1), cosa('arbusto', 0.56, 0.225, 0.46, 4), cosa('arbusto', -0.5, 0.225, 0.42, 4), cosa('tocon', 0.62, 0.105, 0.4, 11), cosa('piedras', -0.52, 0.1, 0.44, 11),
      ...([[-0.76, 0.12], [-0.26, 0.13], [0.46, 0.15], [0.84, 0.12]] as const).map(([x, y], i) => flor('girasol', x, y, 0.46, { d: i % 2 === 0 })), flor('girasol', -0.62, 0.01, 0.48, { z: 16 }), flor('mata', 0.02, 0.03, 0.42, { z: 16, tin: [1.4, 1.1, 0.7] }), flor('mata', 0.42, 0.02, 0.42, { z: 16, tin: [1.4, 1.1, 0.7] }), ...marco('girasol', 'girasol', undefined, 0.62),
    ],
    brillos: [{ tono: 0, n: 20, r: 0.036, modo: 'chispa', x: 0.2, y: 0.32, ancho: 0.56 }, { tono: 0, n: 22, r: 0.03, modo: 'flota', al: 0.8 }],
  },
  {
    id: 'rapunzel', nombre: 'Rapunzel', lugar: 'La torre de los faroles',
    frase: 'Una noche al año el cielo se llena de luz. Aquí, todas.',
    historia: 'Los farolitos suben uno por uno desde el otro lado del prado. Los cuenta en voz alta y siempre pierde la cuenta en el mismo, porque ese se queda un ratito.',
    tipo: 'Muñeca tejida', detalles: 'Trenza dorada larguísima con flores, vestido lila y rosado de manga larga y zapatos morados.', pie: 'De un encargo de cuatro princesas.',
    fotos: [{ archivo: 'princesas', alt: 'Cuatro princesas tejidas a crochet: Rapunzel, Ariel, Mulan y Jazmín' }], mensaje: pide('Rapunzel'),
    tela: [0.9, 0.7, 1.0], hora: 0.615, cielo: [1.12, 0.92, 1.2], suelo: [1.0, 0.98, 1.05], luces: [{ x: 0.2, y: 0.5, r: 0.55, k: 1.15, col: [1.35, 0.95, 0.7] }, { x: 0.6, y: 0.7, r: 0.5, k: 0.8, col: [1.4, 0.85, 0.4], halo: 0.7 }, { x: -0.3, y: 0.62, r: 0.4, k: 0.7, col: [1.4, 0.85, 0.4], halo: 0.6 }],
    yo: [yo('rapunzel', 0.49, 0.11, { vida: 'rueda' })],
    cosas: [
      ...lejos(['pino', 'arbol', 'pino', 'arbol', 'pino'], [0.8, 0.8, 1.1]), cosa('torre', -0.34, 0.225, 0.56, 3, { luz: 'noche', m: { x: -0.13, y: 0.28, e: 0.42 } }), cosa('sakura-b', 0.92, 0.225, 0.86, 2, { v: 0.05 }), cosa('arbol', -1.04, 0.225, 0.9, 1),
      cosa('orilla', 0.6, 0.2, 0.34, 4, { s: 0 }), { t: '', x: 0.6, y: 0.2, e: 0.34, z: 4.1, agua: [0.362, 0.096] },
      ...([[-0.62, 0.16, 0.2], [-0.05, 0.3, 0.16], [0.4, 0.22, 0.24], [0.62, 0.26, 0.18], [0.8, 0.2, 0.3], [0.05, 0.24, 0.13], [1.0, 0.28, 0.2], [-0.85, 0.26, 0.17], [0.52, 0.3, 0.12]] as const).map(([x, y, e], i): Cosa => ({ t: 'farolillo', x, y, e: e * 1.15, z: i % 3 === 0 ? 11 : 2.5, p: 0.8 + e * 0.8, vida: 'sube', luz: 'fuego' })),
      cosa('arbusto', -0.62, 0.215, 0.44, 4), cosa('piedras', 0.46, 0.1, 0.34, 11), flor('margarita', -0.5, 0.1, 0.4), flor('lirio', 0.72, 0.07, 0.44), flor('flor-malva', -0.14, 0.09, 0.38), flor('mata', 0.4, 0.02, 0.4, { z: 16 }), flor('margarita', 0.02, 0.02, 0.36, { z: 16 }), flor('flor-malva', -0.72, 0.02, 0.46, { z: 16 }), ...marco('lirio', 'flor-malva', undefined, 0.8),
    ],
    brillos: [{ tono: 0, n: 30, r: 0.03, modo: 'sube', al: 0.8, v: 0.045 }], vuelos: [{ t: 'petalo', n: 12, e: 0.022, modo: 'cae' }],
  },
  {
    id: 'mulan', nombre: 'Mulan', lugar: 'El puente de las flores tardías',
    frase: 'La flor que abre de última abre distinta.',
    historia: 'Aquí el jardín amanece rosado y nadie barre los pétalos del puente. Ella viene temprano, antes que el ruido, a practicar lo que todavía no le cuenta a nadie.',
    tipo: 'Muñeca tejida', detalles: 'Cabello negro largo con una flor blanca, blusa verde agua, faja azul con cinta roja y falda amarilla.', pie: 'De un encargo de cuatro princesas.',
    fotos: [{ archivo: 'princesas', alt: 'Cuatro princesas tejidas a crochet: Rapunzel, Ariel, Mulan y Jazmín' }], mensaje: pide('Mulan'),
    tela: [1.05, 0.62, 0.58], hora: 0.74, cielo: [1.1, 0.94, 0.98], suelo: [1.0, 1.02, 0.84], luces: [{ x: 0.2, y: 0.5, r: 0.6, k: 0.7, col: [1.2, 0.85, 0.75], dia: 0.12 }, { x: 0.76, y: 0.32, r: 0.34, k: 0.8, col: [1.4, 0.9, 0.45], dia: 0.4, halo: 0.4 }],
    yo: [yo('mulan', 0.49, 0.11, { vida: 'rueda' })],
    cosas: [
      ...lejos(['sakura-a', 'bambu', 'sakura-b', 'bambu', 'sakura-a']), cosa('sakura-a', -0.84, 0.225, 0.96, 2, { v: 0.05 }), cosa('sakura-b', 0.9, 0.23, 0.96, 2.2, { v: 0.05, d: true }), cosa('orilla', -0.3, 0.175, 0.52, 4, { s: 0 }), { t: '', x: -0.3, y: 0.175, e: 0.52, z: 4.1, agua: [0.555, 0.148] }, cosa('puente', -0.32, 0.105, 0.46, 6, { s: 0 }),
      cosa('nenufar', -0.62, 0.16, 0.22, 5, { vida: 'flota', s: 0 }), cosa('nenufar', 0.0, 0.2, 0.18, 4.6, { vida: 'flota', d: true, s: 0 }), cosa('farol-piedra', 0.76, 0.145, 0.5, 9, { luz: 'fuego' }), cosa('bambu', 1.16, 0.2, 0.92, 4, { v: 0.06 }), cosa('piedras', 0.52, 0.1, 0.4, 11), cosa('arbusto', 0.42, 0.225, 0.4, 3.5),
      flor('cala', 0.92, 0.06, 0.46), flor('lirio-blanco', -0.74, 0.05, 0.44, { z: 15 }), flor('mata', 0.42, 0.02, 0.4, { z: 16 }), flor('margarita', 0.0, 0.03, 0.36, { z: 16 }), flor('mata', -0.4, 0.0, 0.4, { z: 16 }), ...marco('lirio-blanco', 'bambu', undefined, 0.7),
    ],
    vuelos: [{ t: 'petalo', n: 46, e: 0.026, modo: 'cae' }], brillos: [{ tono: 3, n: 8, r: 0.26, modo: 'flota', al: 0.16, halo: true, y: 0.2 }],
  },
  {
    id: 'jigglypuff', nombre: 'Jigglypuff', lugar: 'El escenario de las nubes',
    frase: 'Canta tan bonito que nadie ha oído el final.',
    historia: 'El escenario es de algodón para que caigas suave. Si te da sueño a media canción no te preocupes: es la reacción correcta.',
    tipo: 'Amigurumi', detalles: 'Cuerpito rosado y redondo, copete enrollado, orejas de fieltro y mejillas sonrojadas.', pie: 'Salió de una caja sorpresa de Moonflower.',
    fotos: [{ archivo: 'jigglypuff', alt: 'Jigglypuff tejido a crochet en hilo rosado con mejillas sonrojadas' }], mensaje: pide('Jigglypuff'),
    tela: [1.1, 0.74, 0.86], hora: 0.8, cielo: [1.16, 0.92, 1.06], suelo: [3.4, 1.62, 3.3], luces: [{ x: 0.2, y: 0.46, r: 0.5, k: 1.25, col: [1.75, 1.0, 1.35], dia: 0.85, halo: 0.6, tono: 0 }],
    yo: [yo('jigglypuff', 0.27, 0.19, { x: 0.12, vida: 'saltito', z: 12.5, m: { x: -0.06, e: 0.21, y: 0.19 } })],
    cosas: [
      ...([[-1.0, 0.36, 0.5, 0], [-0.5, 0.4, 0.42, 1], [0.1, 0.38, 0.5, 0], [0.62, 0.41, 0.4, 1], [1.05, 0.36, 0.5, 0]] as const).map(([x, y, e, d], i): Cosa => ({ t: d ? 'nube-1' : 'nube-2', x, y: y - 0.06, e, z: -2 + i * 0.01, p: 0.72, f: 0.16, d: !!d, tin: [1.9, 1.35, 1.6] })),
      ...([[-0.8, 0.2, 0.6, 3], [-0.24, 0.215, 0.5, 3.1], [0.7, 0.205, 0.6, 3.2], [1.12, 0.16, 0.56, 6], [-0.52, 0.09, 0.44, 12], [0.6, 0.06, 0.46, 14], [-0.98, 0.04, 0.6, 15]] as const).map(([x, y, e, z], i): Cosa => ({ t: i % 2 ? 'nube-1' : 'nube-2', x, y, e, z, vida: 'flota', d: i % 3 === 0, tin: [[2.0, 1.36, 1.6], [1.95, 1.62, 1.85], [1.7, 1.55, 1.95]][i % 3] as V3 })),
      cosa('cojin', 0.2, 0.13, 0.56, 12, { tin: [2.6, 1.15, 1.5] }), ...([[-0.32, 0.18, 0.13, 0], [0.52, 0.22, 0.15, 1], [-0.08, 0.3, 0.1, 2], [0.72, 0.3, 0.11, 0], [0.42, 0.34, 0.09, 1], [-0.62, 0.26, 0.12, 1]] as const).map(([x, y, e, k], i): Cosa => ({ t: 'nota', x, y, e, z: i % 2 ? 11 : 13.5, vida: 'sube', tin: ([[1.8, 0.75, 1.15], [1.15, 1.0, 1.9], [1.9, 1.45, 0.6]] as V3[])[k] })),
      cosa('destello', -0.66, 0.78, 0.1, 5, { vida: 'flota', s: 0, tin: [2.6, 2.2, 1.6] }), cosa('destello', 0.8, 0.82, 0.12, 5, { vida: 'flota', s: 0, tin: [2.6, 2.2, 1.6] }), cosa('destello', 0.42, 0.9, 0.08, 5, { vida: 'flota', s: 0, tin: [2.6, 2.2, 1.6] }), { t: 'nube-1', x: -0.9, y: -0.1, e: 0.66, p: 1.35, z: 80, b: 2.7, tin: [1.8, 1.4, 1.65] }, { t: 'nube-2', x: 0.95, y: -0.1, e: 0.66, p: 1.35, z: 81, b: 2.7, tin: [1.8, 1.4, 1.65] },
    ],
    brillos: [{ tono: 0, n: 24, r: 0.03, modo: 'sube', al: 0.7, v: 0.05 }], vuelos: [{ t: 'petalo', n: 14, e: 0.022, modo: 'sube', tin: [1.1, 0.8, 0.95] }],
  },
];

/**
 * Dónde vive cada quien en el mapa. c = lugar (ver terreno.ts), k = qué tan grande se ve su rincón desde el camino,
 * y = qué tan atrás está (0.1 junto al camino, 0.5 en la otra orilla del lago), ancho = hasta dónde llega lo suyo,
 * sin = lo que ya pone el paisaje (el lago, el puente, la cascada) y no hace falta repetir, con = piezas de fondo que sí se quedan.
 */
export interface Lugar { c: number; k: number; y?: number; ancho?: number; sin?: RegExp; con?: RegExp; /** altura fija del suelo: bajo el agua */ g?: number; /** dónde se para, si no es sobre el pasto */ yo?: Partial<Cosa> }
export const LUGARES: Record<string, Lugar> = {
  tulipan: { c: 1.62, k: 0.52, ancho: 0.8, sin: /sakura|arbusto|nube/ },
  chikorita: { c: 2.95, k: 0.6, ancho: 0.85, sin: /^arbol/ },
  disfraces: { c: 5.82, k: 0.58, y: 0.1, ancho: 1.1, sin: /^$|barco|nube/ },
  jazmin: { c: 6.95, k: 0.36, y: 0.5, ancho: 0.95, sin: /lampara|flor-luna|lirio|canasta/, con: /palacio/ },
  rapunzel: { c: 8.02, k: 0.36, y: 0.5, ancho: 0.85, sin: /^$|orilla|sakura|mata/, con: /farolillo/ },
  ariel: { c: 8.0, k: 0.8, ancho: 1.3, g: -3.05, con: /coral/ },
  luffy: { c: 9.22, k: 0.58, y: 0.1, ancho: 0.8, sin: /^$|barco|nube/ },
  // en pleno puente, detrás de la baranda
  mulan: { c: 11.52, k: 0.6, ancho: 0.95, sin: /^$|orilla|puente|nenufar|piedra|arbusto|sakura-b|cala|mata|lirio|margarita|bambu/, yo: { y: 0.47, z: 18.9, s: 0, m: { y: 0.215 } } },
  bulbasaur: { c: 14.62, k: 0.58, ancho: 0.8, sin: /^$|risco|orilla|nenufar|juncos/ },
  mamones: { c: 19.42, k: 0.56, ancho: 0.8 },
  gengar: { c: 23.95, k: 0.64, ancho: 1.0 },
  zenitsu: { c: 25.32, k: 0.58, ancho: 0.95 },
  guts: { c: 29.45, k: 0.64, ancho: 1.0 },
  pikachu: { c: 33.98, k: 0.62, ancho: 0.8 },
  dinosaurito: { c: 35.35, k: 0.6, ancho: 0.75, sin: /palmera/ },
  jigglypuff: { c: 36.72, k: 0.68, ancho: 1.05 },
  jack: { c: 39.2, k: 0.64, ancho: 0.9 },
  mimikyu: { c: 49.12, k: 0.6, ancho: 0.95 },
  kuromi: { c: 50.62, k: 0.64, ancho: 0.95, sin: /casita-lila/ },
};
/** En el orden en que uno se los encuentra al caminar. */
export const MUNDOS = [...LISTA].sort((a, b) => LUGARES[a.id].c - LUGARES[b.id].c);
/** Pasa una altura del rincón a la del paisaje. */
export const alPaisaje = (L: Lugar, y: number) => (L.y ?? 0.12) + (y - 0.12) * L.k;
/** Los rincones, ya puestos en el mapa: el muñeco y lo que lo rodea, a la escala del paisaje. */
export const PIEZAS_MUNDOS: Pieza[] = MUNDOS.flatMap((w, i) => {
  const L = LUGARES[w.id], atras = (L.y ?? 0.12) > 0.3;
  const mio = w.cosas.filter((q) => (L.con?.test(q.t) || ((!q.p || q.p === 1) && Math.abs(q.x - YO) <= (L.ancho ?? 0.9))) && !(q.mar || q.agua || q.caida) && !L.sin?.test(q.t || '-'));
  return [...mio.map((q) => ({ ...q, m: undefined })), ...w.yo.map((q) => ({ ...q, m: undefined, ...L.yo }))].map((q, n): Pieza => {
    const o = q, yo = n === mio.length, fondo = !!L.con?.test(q.t) && !atras && !!q.p;
    return { ...o, c: L.c, x: q.x * L.k, y: alPaisaje(L, q.y), e: q.e * L.k, p: fondo ? q.p : undefined, z: atras ? 1.1 + (q.z ?? 0) * 0.05 : q.z, f: atras ? 0.05 : q.f, b: fondo ? q.b : undefined, mundo: i, g: L.g, ...(yo ? { id: 'm:' + w.id } : {}) };
  });
});
export const matizMundo = (w: MundoDe) => { const L = LUGARES[w.id]; return { x: L.c + 0.1, r: 0.55 + L.k * 0.75, suelo: (L.y ?? 0) > 0.3 || L.g ? ([1, 1, 1] as V3) : w.suelo, cielo: L.g ? ([1, 1, 1] as V3) : (w.cielo.map((v) => 1 + (v - 1) * 0.7) as V3) }; };
