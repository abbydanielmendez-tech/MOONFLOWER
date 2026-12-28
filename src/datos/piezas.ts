/** Lo que Moonflower ha publicado en Instagram. Sin precios: no los publica, y aquí no se inventan. */
export const MARCA = {
  nombre: 'Moonflower', whatsapp: '50663347576', telefono: '+506 6334-7576',
  instagram: 'https://www.instagram.com/moonflowercr/', lugar: 'Turrialba, Costa Rica',
};
const ig = (id: string) => `https://www.instagram.com/moonflowercr/p/${id}/`;
export const pedir = (texto: string) => `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(texto)}`;

export interface Ficha {
  id: string; nombre: string; tipo: string; frase: string; historia: string; vuelta?: string; grupo?: string[]; foto?: string;
  precio: string | null; disponibilidad: string; mensaje: string;
  ambiente: { cielo: [string, string]; suelo: string; cosas: { t: string; x: number; y: number; h: number; z?: number }[] };
}
const ENCARGO = 'Por encargo, con agenda abierta';
const pradera = ['#cfe3e4', '#f4e6d6'] as [string, string], tarde = ['#c79dc0', '#ffd2a6'] as [string, string], noche = ['#262a5e', '#6c5a92'] as [string, string], nieve = ['#b9d3e6', '#f3eef2'] as [string, string];

export const PERSONAJES: Ficha[] = [
  { id: 'pinguino', nombre: 'Pingüinito', tipo: 'Amigurumi', vuelta: 'pinguino', foto: ig('DfS6z6psDfZ'),
    frase: 'El que siempre está listo para despegar.',
    historia: 'Se puso el gorro de aviador el primer día y no se lo ha vuelto a quitar. No vuela, pero cuando sopla el viento abre las aletas, por si acaso.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Conocí al pingüinito en su mundo y quiero encargar uno. ¿Me cuentas precio y tiempo de entrega?',
    ambiente: { cielo: nieve, suelo: '#dfe6ee', cosas: [{ t: 'montes', x: 50, y: 16, h: 40 }, { t: 'piedras', x: 16, y: 6, h: 17, z: 2 }, { t: 'pino', x: 86, y: 14, h: 52 }] } },
  { id: 'gatito-crema', nombre: 'Gatito crema', tipo: 'Mascota tejida', vuelta: 'gatito-crema', foto: ig('DgGY-g3sysE'),
    frase: 'Duerme donde da el sol, aunque el sol se mueva.',
    historia: 'Nació de un encargo: una clienta quiso que sus gatos también estuvieran en el arbolito. Le quedaron las manchas exactas y el gorrito un poco de lado.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero que tejan a mi mascota, como el gatito crema. ¿Qué fotos necesitan y cuánto cuesta?',
    ambiente: { cielo: tarde, suelo: '#a9b88a', cosas: [{ t: 'colinas', x: 50, y: 14, h: 40 }, { t: 'hongo-rojo', x: 86, y: 7, h: 34, z: 2 }, { t: 'margarita', x: 12, y: 5, h: 26, z: 2 }] } },
  { id: 'gatito-arena', nombre: 'Gatito arena', tipo: 'Mascota tejida', vuelta: 'gatito-arena', foto: ig('DgGZcxFoywA'),
    frase: 'Vigila el bosque. O eso dice.',
    historia: 'Llegó en el mismo encargo que el gatito crema, y desde entonces no se separan. Si oyes rodar un ovillo de noche, fue él.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero que tejan a mi mascota, como el gatito arena. ¿Qué fotos necesitan y cuánto cuesta?',
    ambiente: { cielo: noche, suelo: '#4a5a55', cosas: [{ t: 'colinas', x: 40, y: 14, h: 40 }, { t: 'hongo-lila', x: 14, y: 6, h: 42, z: 2 }, { t: 'mata', x: 86, y: 3, h: 20, z: 2 }] } },
  { id: 'paloma', nombre: 'Palomita', tipo: 'Figura de rosario', vuelta: 'paloma', foto: ig('DfsW5ZsGIGv'),
    frase: 'Lleva recados y nunca cuenta de quién.',
    historia: 'Aprendió a volar colgada de un rosario de cuentas rosadas. Por eso, cuando llega a un lugar, todo se pone un poquito más callado.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Me gustó la palomita y quiero encargar un rosario personalizado. ¿Me cuentas precio y colores?',
    ambiente: { cielo: pradera, suelo: '#b9c79c', cosas: [{ t: 'nube-1', x: 20, y: 66, h: 17 }, { t: 'nube-2', x: 82, y: 50, h: 14 }, { t: 'colinas', x: 55, y: 8, h: 34 }] } },
  { id: 'perrito-chocolate', nombre: 'Perrito chocolate', tipo: 'Mascota tejida', vuelta: 'perrito-chocolate', foto: ig('DgGZxF7s1z7'),
    frase: 'Te reconoce por los pasos.',
    historia: 'Una clienta quería llevar al arbolito «un pedacito de su corazón». El pedacito resultó tener cejas doradas y el hocico enorme.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero que tejan a mi perrito, como el perrito chocolate. ¿Qué fotos necesitan y cuánto cuesta?',
    ambiente: { cielo: tarde, suelo: '#8fa56c', cosas: [{ t: 'arbol', x: 87, y: 12, h: 62 }, { t: 'colinas', x: 30, y: 12, h: 36 }, { t: 'arbusto', x: 13, y: 4, h: 21, z: 2 }] } },
  { id: 'perrito-carbon', nombre: 'Perrito carbón', tipo: 'Mascota tejida', vuelta: 'perrito-carbon', foto: ig('DgGZxF7s1z7'),
    frase: 'Guarda el secreto mejor guardado del bosque: dónde están los ovillos.',
    historia: 'Es hermano de encargo del perrito chocolate. De noche casi no se ve, salvo por las cejas y por lo contento que está.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero que tejan a mi perrito, como el perrito carbón. ¿Qué fotos necesitan y cuánto cuesta?',
    ambiente: { cielo: noche, suelo: '#4f6150', cosas: [{ t: 'pino', x: 14, y: 12, h: 60 }, { t: 'colinas', x: 60, y: 12, h: 36 }, { t: 'helecho', x: 84, y: 3, h: 22, z: 2 }] } },
];

export const PIEZAS: (Ficha & { zona: string })[] = [
  { id: 'lirios', zona: 'flores', nombre: 'Ramo de lirios', tipo: 'Ramo personalizado', vuelta: 'lirios', foto: ig('Dg-NgU_kbnF'),
    frase: 'Para una graduación, o para cualquier día que lo merezca.',
    historia: 'Lirios tejidos en fucsia y blanco, envueltos y con lazo. Se personaliza según la ocasión y tu gusto.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero encargar un ramo de lirios personalizado. ¿Me cuentas precio, colores y tiempo de entrega?',
    ambiente: { cielo: tarde, suelo: '#c98aa0', cosas: [{ t: 'colinas', x: 50, y: 10, h: 36 }] } },
  { id: 'flores', zona: 'flores', nombre: 'Flores tejidas', tipo: 'Flores sueltas', vuelta: 'flores', foto: ig('DdrbTM8EfcX'),
    frase: 'Girasol, cala y botón amarillo.',
    historia: 'Flores hechas a mano, una por una, para regalar o consentirte. Hay disponibles y también personalizadas: consulta por el diseño que tienes en mente.',
    precio: null, disponibilidad: 'Consultar disponibles y personalizadas', mensaje: '¡Hola, Moonflower! Me interesan las flores tejidas (girasol, cala…). ¿Cuáles tienen disponibles y qué precio tienen?',
    ambiente: { cielo: pradera, suelo: '#a9b88a', cosas: [{ t: 'colinas', x: 40, y: 10, h: 36 }, { t: 'nube-1', x: 80, y: 72, h: 14 }] } },
  { id: 'bolitas', zona: 'arbolito', nombre: 'Bolitas para el arbolito', tipo: 'Navidad', grupo: ['b-reno', 'b-santa', 'b-nieve', 'b-gato-rojo', 'b-arbolito', 'b-gato-verde', 'b-osito', 'b-bolita'], foto: ig('DfX8Bi1hS9s'),
    frase: 'La magia de la Navidad también se teje a crochet.',
    historia: 'Reno, Santa, muñeco de nieve, arbolito, gatitos, osito con bufanda y bolita roja. Tejidas a mano para decorar tu árbol.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero bolitas tejidas para mi arbolito. ¿Qué modelos hay y qué precio tienen?',
    ambiente: { cielo: noche, suelo: '#54703f', cosas: [{ t: 'pino', x: 50, y: 4, h: 100 }] } },
  { id: 'denario-1', zona: 'fe', nombre: 'Denario de la Virgen', tipo: 'Denario personalizado', vuelta: 'denario-1', foto: ig('Dg83kOPRS3r'),
    frase: 'Fe y originalidad en un mismo detalle.',
    historia: 'Virgencita de manto celeste con un rosarito dorado, cuentas tejidas en celeste y blanco y cuentas de madera.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero encargar un denario de la Virgen personalizado. ¿Me cuentas precio y colores?',
    ambiente: { cielo: pradera, suelo: '#b9c79c', cosas: [{ t: 'nube-2', x: 22, y: 60, h: 14 }] } },
  { id: 'denario-2', zona: 'fe', nombre: 'Denario de la Virgen, versión 2', tipo: 'Denario personalizado', vuelta: 'denario-2', foto: ig('DhMcDBxkZVu'),
    frase: 'Un regalo para tus seres queridos.',
    historia: 'Manto turquesa, manos en oración y crucifijo dorado. Las cuentas van en turquesa y lavanda, con madera entre una y otra.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero encargar el denario de la Virgen versión 2. ¿Me cuentas precio y colores?',
    ambiente: { cielo: pradera, suelo: '#8fa56c', cosas: [{ t: 'arbusto', x: 14, y: 4, h: 20 }, { t: 'arbusto', x: 86, y: 4, h: 24 }] } },
  { id: 'rosario', zona: 'fe', nombre: 'Rosario de palomita', tipo: 'Rosario personalizado', vuelta: 'rosario', foto: ig('DfsW5ZsGIGv'),
    frase: 'La fe, de la mano del don de tejer.',
    historia: 'Cuentas rosadas tejidas, cuentas de madera y una palomita blanca con detalles dorados. Salieron de un pedido de varios iguales.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero encargar rosarios de palomita. ¿Me cuentas precio y desde cuántas unidades?',
    ambiente: { cielo: tarde, suelo: '#c98aa0', cosas: [{ t: 'nube-1', x: 24, y: 62, h: 15 }, { t: 'nube-2', x: 80, y: 30, h: 13 }] } },
  { id: 'maria-jose', zona: 'nacimiento', nombre: 'María y José', tipo: 'Nacimiento', vuelta: 'maria-jose', foto: ig('DgJPmBbxZqX'),
    frase: 'Para completar un pesebre que ya tenía historia.',
    historia: 'La clienta pidió los colores y el tamaño exactos para que calzaran con las piezas de su nacimiento. Así se puede encargar el tuyo.',
    precio: null, disponibilidad: ENCARGO, mensaje: '¡Hola, Moonflower! Quiero encargar piezas para mi nacimiento, como María y José. ¿Me cuentas precio y medidas?',
    ambiente: { cielo: noche, suelo: '#6d5a4a', cosas: [{ t: 'destello', x: 50, y: 80, h: 12 }] } },
];

export const TALLER = [
  { id: 'canasta', titulo: 'Los ovillos', texto: 'Todo empieza por el color. Para un pesebre, una clienta pidió los tonos y el tamaño exactos de las piezas que ya tenía en casa.' },
  { id: 'a-medias', titulo: 'Todavía sin nombre', texto: 'Antes de cerrar la última vuelta se rellena y se le da forma. Es el momento en que un tejido empieza a parecerse a alguien.' },
  { id: 'frasco', titulo: 'Las agujas', texto: 'Un amigurumi se teje en redondo: nace de un anillo pequeñito y crece una vuelta a la vez, sin prisa.' },
  { id: 'cuaderno', titulo: 'El cuaderno de encargos', texto: 'Ramos para graduaciones, mascotas convertidas en adorno, denarios para regalar. La agenda está abierta.' },
  { id: 'elena', titulo: 'Doña Elena', texto: 'Es la mamá de Moonlight y también teje. En su regazo crece una cobija de cuadritos, de esas que se hacen de a uno y se unen al final.' },
];
