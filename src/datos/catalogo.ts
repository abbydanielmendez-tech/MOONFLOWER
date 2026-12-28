/** El catálogo que está en el atril del taller. Junta lo que ya se sabe de cada pieza y sus fotos originales de Instagram.
 *  Sin precios: la marca no los publica. Cuando se confirme uno, se pone en PRECIOS y aparece en su hoja. */
import { MUNDOS } from './mundos';
import { MARCA, PERSONAJES, PIEZAS, pedir, type Ficha } from './piezas';

export interface Foto { archivo: string; alt: string }
export interface Articulo {
  id: string; nombre: string; tipo: string; detalles: string; pie?: string; fotos: Foto[]; /** sin foto publicable: el recorte del muñeco */ recorte?: string;
  precio: string | null; disponibilidad: string; mensaje: string; instagram: string;
  /** personajes que se pueden visitar */ mundos?: { id: string; nombre: string }[]; /** o dónde está en el paisaje */ toque?: string;
}
export interface Capitulo { id: string; nombre: string; titulo: string; texto: string; color: string; adorno: string; paginas: string[][] }

/** id de la pieza → precio confirmado, por ejemplo '₡5 000'. */
export const PRECIOS: Record<string, string> = {};

const FOTOS: Record<string, Foto[]> = {
  pinguino: [{ archivo: 'pinguino', alt: 'Pingüinito tejido a crochet en celeste y crema, con gorro de aviador rojo y mostaza' }],
  'gatito-crema': [{ archivo: 'gatito-crema', alt: 'Cabecita de gato crema con manchas naranja y gorro navideño, tejida a crochet' }],
  'gatito-arena': [{ archivo: 'gatito-arena', alt: 'Cabecita de gato color arena con gorro navideño, tejida a crochet' }],
  'perrito-chocolate': [{ archivo: 'perrito-chocolate', alt: 'Cabecita de perro color chocolate con cejas doradas y gorro navideño, tejida a crochet' }],
  'perrito-carbon': [{ archivo: 'perrito-carbon', alt: 'Cabecita de perro negro con hocico dorado y gorro navideño, tejida a crochet' }],
  lirios: [{ archivo: 'lirios', alt: 'Ramo de lirios tejidos en fucsia y blanco, visto de cerca' }, { archivo: 'lirios-2', alt: 'El mismo ramo de lirios completo, envuelto y con lazo' }],
  flores: [{ archivo: 'flores', alt: 'Girasol, cala blanca y botón amarillo tejidos a crochet' }, { archivo: 'flores-2', alt: 'Girasol tejido a crochet con su tallo y una hoja' }],
  bolitas: [{ archivo: 'bolitas', alt: 'Volante de Moonflower con las bolitas tejidas para el arbolito: reno, Santa, muñeco de nieve, gatitos, arbolito, osito y bolita roja' }],
  'denario-1': [{ archivo: 'denario-1', alt: 'Denario tejido con la Virgen de manto celeste, rosarito dorado y cuentas celestes y blancas' }],
  'denario-2': [{ archivo: 'denario-2', alt: 'Virgencita tejida de manto turquesa, sostenida en la mano' }, { archivo: 'denario-2-2', alt: 'El denario completo, con cuentas turquesa y lavanda, sobre hojas verdes' }],
  rosario: [{ archivo: 'rosario', alt: 'Cuatro rosarios tejidos de cuentas rosadas con palomitas blancas' }, { archivo: 'rosario-2', alt: 'Rosarios tejidos de cuentas blancas con virgencitas y rosas rojas' }],
  'maria-jose': [{ archivo: 'maria-jose', alt: 'María y José tejidos a crochet, ella de manto azul y él de túnica café' }],
};

const encargo = 'Se teje por encargo. Consulta si hay campo.';
const deMundo = (id: string, o: Partial<Articulo> = {}): Articulo => {
  const w = MUNDOS.find((x) => x.id === id)!;
  return { id, nombre: w.nombre, tipo: w.tipo, detalles: w.detalles, pie: w.pie, fotos: w.fotos, recorte: w.fotos.length ? undefined : w.retrato ?? w.yo[0].t, precio: null, disponibilidad: encargo, mensaje: w.mensaje, instagram: MARCA.instagram, mundos: [{ id, nombre: w.nombre }], ...o };
};
const dePieza = (id: string, o: Partial<Articulo> = {}): Articulo => {
  const p = PERSONAJES.find((x) => x.id === id), f = (p ?? PIEZAS.find((x) => x.id === id)) as Ficha;
  return { id, nombre: f.nombre, tipo: f.tipo, detalles: p ? f.frase : f.historia, fotos: FOTOS[id], precio: f.precio, disponibilidad: f.disponibilidad, mensaje: f.mensaje, instagram: f.foto ?? MARCA.instagram, toque: `${p ? 'p' : 'c'}:${id}`, ...o };
};
const mascota = 'Se teje a partir de las fotos de tu mascota, con sus manchas y sus colores.';
const princesas = ['rapunzel', 'ariel', 'mulan', 'jazmin'].map((id) => ({ id, nombre: MUNDOS.find((w) => w.id === id)!.nombre }));

const LISTA: Articulo[] = [
  deMundo('ariel', { id: 'princesas', nombre: 'Cuatro princesas', tipo: 'Muñecas tejidas', detalles: 'Rapunzel, Ariel, Mulan y Jazmín, cada una con su peinado y su vestido tejidos a mano.', pie: 'Salieron juntas de un mismo encargo.', mundos: princesas, mensaje: '¡Hola, Moonflower! Vi las princesas en el catálogo y quiero encargar una (o las cuatro). ¿Me cuentas precio y tiempo de entrega?' }),
  ...['pikachu', 'gengar', 'chikorita', 'bulbasaur', 'kuromi', 'jack', 'guts', 'zenitsu', 'mimikyu', 'jigglypuff', 'dinosaurito', 'disfraces', 'luffy', 'mamones', 'tulipan'].map((id) => deMundo(id)),
  dePieza('pinguino', { detalles: 'Celeste y crema, con gorro de aviador rojo y mostaza y dos aletas listas para el viento.' }),
  dePieza('gatito-crema', { detalles: 'Crema con manchas naranja, orejitas y gorro navideño.', pie: mascota }), dePieza('gatito-arena', { detalles: 'Color arena, mejillas rosadas y gorro navideño.', pie: mascota }),
  dePieza('perrito-chocolate', { detalles: 'Color chocolate, cejas doradas, hocico grande y gorro navideño.', pie: mascota }), dePieza('perrito-carbon', { detalles: 'Negro con hocico dorado y gorro navideño.', pie: mascota }),
  dePieza('lirios'), dePieza('flores'), dePieza('bolitas'), dePieza('maria-jose'), dePieza('denario-1'), dePieza('denario-2'),
  dePieza('rosario', { pie: 'También los ha tejido de cuentas blancas, con virgencita y rosas.' }),
];
export const ARTICULOS: Record<string, Articulo> = Object.fromEntries(LISTA.map((a) => [a.id, { ...a, precio: PRECIOS[a.id] ?? a.precio }]));

/** Cada lista de `paginas` es una hoja del libro; la primera lleva el título del capítulo. */
export const CAPITULOS: Capitulo[] = [
  { id: 'personajes', nombre: 'Personajes', titulo: 'Personajes', texto: 'Los que viven en el valle, el bosque y la montaña.', color: '#b8325c', adorno: 'mariposa-lila',
    paginas: [['princesas'], ['pikachu', 'gengar'], ['chikorita', 'bulbasaur'], ['kuromi', 'jack'], ['guts', 'zenitsu'], ['mimikyu', 'jigglypuff', 'dinosaurito'], ['disfraces', 'luffy'], ['mamones', 'pinguino']] },
  { id: 'mascotas', nombre: 'Mascotas', titulo: 'Tus mascotas', texto: 'Gatos y perros de verdad, en versión de hilo.', color: '#c98a1e', adorno: 'canasta', paginas: [['gatito-crema'], ['gatito-arena', 'perrito-chocolate', 'perrito-carbon']] },
  { id: 'flores', nombre: 'Flores', titulo: 'Flores', texto: 'Ramos y flores sueltas que no se marchitan.', color: '#5d7747', adorno: 'margarita', paginas: [['lirios'], ['flores', 'tulipan']] },
  { id: 'navidad', nombre: 'Navidad', titulo: 'Navidad', texto: 'Para el arbolito y para el pesebre.', color: '#a5342f', adorno: 'b-reno', paginas: [['bolitas'], ['maria-jose']] },
  { id: 'fe', nombre: 'Fe', titulo: 'Fe', texto: 'Denarios y rosarios, cuenta por cuenta.', color: '#4f7fa3', adorno: 'p-paloma', paginas: [['denario-1'], ['denario-2', 'rosario']] },
];
/** En el orden del libro: así se pasa de una pieza a la siguiente. */
export const ORDEN = CAPITULOS.flatMap((c) => c.paginas.flat());
export const PEDIDO = pedir('¡Hola, Moonflower! Estuve viendo el catálogo y tengo una idea para encargar. ¿Me ayudan?');
