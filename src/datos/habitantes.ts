/** Los habitantes del valle: criaturas propias del mundo de Moonflower. No son productos publicados: por eso se dice que hay que consultar. */
import type { Ficha } from './piezas';

export type Habitat = 'agua' | 'bosque' | 'brasa' | 'chispa' | 'lila';
/** Color de cada hábitat (tela, franja y tinta de la tarjeta) y el dibujito que lo acompaña. */
export const HABITATS: Record<Habitat, { nombre: string; tela: string; honda: string; franja: string; cielo: [string, string]; suelo: string; signo: string }> = {
  agua: { nombre: 'Agua', tela: '#3f9a9c', honda: '#1f5f66', franja: '#c9ebe6', cielo: ['#bfe3e6', '#eaf6ee'], suelo: '#8fc0b4', signo: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z' },
  bosque: { nombre: 'Bosque', tela: '#7d9a5b', honda: '#43592f', franja: '#f3d3d8', cielo: ['#cfe0bf', '#f6f0dc'], suelo: '#9db27a', signo: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15Zm0 0c3-5 6-8 10-10' },
  brasa: { nombre: 'Brasa', tela: '#c4553a', honda: '#7d2a1c', franja: '#f7c877', cielo: ['#e9a07c', '#ffe0ac'], suelo: '#c98a5a', signo: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 1 2 2 2 2 2 0-4 0-6 2-9Z' },
  chispa: { nombre: 'Chispa', tela: '#5f4483', honda: '#38235a', franja: '#f6cf6a', cielo: ['#4a3b7c', '#c79dc0'], suelo: '#6d6a84', signo: 'M12 2.5c.8 5.6 3 8 9 9.5-6 1.5-8.2 3.9-9 9.5-.8-5.6-3-8-9-9.5 6-1.5 8.2-3.9 9-9.5Z' },
  lila: { nombre: 'Lila', tela: '#a487cf', honda: '#5a3b86', franja: '#fbd9e8', cielo: ['#6a4f9c', '#e6c3e4'], suelo: '#a58cc0', signo: 'M19 14.5A8 8 0 0 1 9.5 5 8 8 0 1 0 19 14.5Z' },
};
export interface Habitante extends Ficha { num: number; habitat: Habitat; vive: string; corta: string }

const CONSULTA = 'Consulta si se puede tejer';
const pide = (n: string) => `¡Hola, Moonflower! Conocí a ${n} en el valle de su mundo tejido. ¿Se puede encargar? ¿Me cuentas precio y tiempo de entrega?`;
type Datos = Pick<Habitante, 'id' | 'nombre' | 'tipo' | 'habitat' | 'frase' | 'historia' | 'corta' | 'vive'> & { cosas: Ficha['ambiente']['cosas'] };
const LISTA: Datos[] = [
  { id: 'rocio', nombre: 'Rocío', tipo: 'Ranita de vidrio', habitat: 'agua', vive: 'Sobre un nenúfar, en la poza', corta: 'Lleva el corazón a la vista, bordado en la panza.',
    frase: 'No sabe guardar secretos: se le ven.', historia: 'Es tan clarita que se le nota el corazón. Salta de hoja en hoja antes de que salga el sol, y donde cae deja una gota redonda, perfecta, de hilo.',
    cosas: [{ t: 'nenufar', x: 22, y: 6, h: 14, z: 2 }, { t: 'juncos', x: 86, y: 10, h: 48 }, { t: 'colinas', x: 46, y: 14, h: 34 }] },
  { id: 'remanso', nombre: 'Remanso', tipo: 'Nutria de río', habitat: 'agua', vive: 'En la orilla, junto a la cascada', corta: 'Guarda siempre la misma piedra. La presta poco.',
    frase: 'Flota boca arriba y piensa en nada.', historia: 'Encontró su piedra el primer verano y desde entonces la lleva a todas partes. Dice que el río cambia todos los días y que ella no, para que alguien lleve la cuenta.',
    cosas: [{ t: 'risco', x: 50, y: 14, h: 62 }, { t: 'juncos', x: 12, y: 8, h: 36, z: 2 }] },
  { id: 'musgo', nombre: 'Musgo', tipo: 'Perezoso', habitat: 'bosque', vive: 'En el tocón de la casita', corta: 'Le crecen flores porque nunca las apura.',
    frase: 'Llega tarde. Llega con flores.', historia: 'Se quedó quieto tanto rato que las semillas lo tomaron por jardín. Cuando por fin se mueve, todo el bosque espera, porque nadie quiere que se le caiga una.',
    cosas: [{ t: 'arbol', x: 14, y: 12, h: 66 }, { t: 'pino', x: 86, y: 12, h: 58 }, { t: 'hongo-lila', x: 88, y: 5, h: 26, z: 2 }] },
  { id: 'ovillo', nombre: 'Ovillo', tipo: 'Cusuco', habitat: 'bosque', vive: 'Entre los hongos del camino', corta: 'Cuando se asusta, se hace bolita. De hilo.',
    frase: 'Es el único que se puede perder a sí mismo.', historia: 'Su caparazón es un ovillo de verdad, con la aguja clavada por si hace falta un remiendo. Si rueda cuesta abajo deja un hilo, y así siempre encuentra el camino a casa.',
    cosas: [{ t: 'pino', x: 16, y: 12, h: 60 }, { t: 'hongo-rojo', x: 86, y: 6, h: 32, z: 2 }, { t: 'colinas', x: 60, y: 12, h: 34 }] },
  { id: 'turri', nombre: 'Turri', tipo: 'Volcancito', habitat: 'brasa', vive: 'Junto al fogón, casi siempre dormido', corta: 'Ronca nubes de lana. Es lo más bravo que hace.',
    frase: 'Tranquilo, solo está soñando.', historia: 'Se parece a un volcán que en Turrialba conocen bien, aunque este cabe en dos manos. Tiene las faldas llenas de flores y el pecho tibio, y echa nubecitas cuando sueña bonito.',
    cosas: [{ t: 'montes', x: 50, y: 14, h: 40 }, { t: 'nube-1', x: 82, y: 74, h: 12 }, { t: 'arbusto', x: 88, y: 5, h: 20, z: 2 }] },
  { id: 'tizon', nombre: 'Tizón', tipo: 'Pizote', habitat: 'brasa', vive: 'Al otro lado del fogón', corta: 'Cuida el fuego y se come lo que asen los demás.',
    frase: 'Huele el café antes que nadie.', historia: 'Se puso el poncho una noche de frío y descubrió que combinaba con el fuego. Tiene el hocico largo, la cola a rayas y una historia nueva cada vez que alguien se sienta cerca.',
    cosas: [{ t: 'fogata', x: 18, y: 7, h: 32, z: 2 }, { t: 'pino', x: 87, y: 12, h: 58 }, { t: 'colinas', x: 45, y: 12, h: 34 }] },
  { id: 'candela', nombre: 'Candela', tipo: 'Candelilla', habitat: 'chispa', vive: 'Entre las campanillas', corta: 'Enciende las flores una por una, sin saltarse ninguna.',
    frase: 'Nunca le ha tenido miedo a la oscuridad.', historia: 'Al caer la tarde pasa lista: toca una campanilla, espera a que prenda, y sigue con la otra. Por eso en este claro las luces nunca se encienden todas a la vez.',
    cosas: [{ t: 'campanilla', x: 15, y: 9, h: 62 }, { t: 'campanilla', x: 88, y: 7, h: 48 }, { t: 'montes', x: 50, y: 12, h: 34 }] },
  { id: 'centella', nombre: 'Centella', tipo: 'Colibrí', habitat: 'chispa', vive: 'En el aire, frente a la flor más alta', corta: 'Más rápida que el hilo: ni la aguja la alcanza.',
    frase: 'Si parpadeas, ya fue y volvió.', historia: 'Le queda la corona un poquito torcida porque no se está quieta ni para probársela. Visita mil flores al día y se acuerda del nombre de todas.',
    cosas: [{ t: 'campanilla', x: 86, y: 8, h: 66 }, { t: 'colinas', x: 40, y: 12, h: 34 }, { t: 'mata', x: 14, y: 3, h: 22, z: 2 }] },
  { id: 'vespera', nombre: 'Véspera', tipo: 'Polilla de luna', habitat: 'lila', vive: 'En su cojín, frente al estanque lila', corta: 'Lleva una luna en cada ala, por si se apaga la otra.',
    frase: 'Todo lo bonito empieza cuando oscurece.', historia: 'El rincón lila es suyo: lo fue bordando de noche, flor por flor, hasta que las glicinias aprendieron a colgar como lámparas. Recibe sentada, con cuello de lana y una flor detrás de la antena.',
    cosas: [{ t: 'casita-lila', x: 82, y: 13, h: 58 }, { t: 'flor-luna', x: 13, y: 7, h: 46, z: 2 }, { t: 'glicinia', x: 26, y: 22, h: 70 }, { t: 'cojin', x: 50, y: 5, h: 17, z: 2 }] },
  { id: 'algodon', nombre: 'Algodón', tipo: 'Murcielaguito blanco', habitat: 'lila', vive: 'Bajo su hoja, al lado de la casita', corta: 'Dobla una hoja y ya tiene casa.',
    frase: 'Pequeño como una bola de lana. Blanco como dos.', historia: 'Los de su especie existen y duermen bajo las hojas del Caribe. Este se vino al valle con hoja y todo, porque aquí la noche dura lo que uno necesite.',
    cosas: [{ t: 'glicinia', x: 78, y: 18, h: 78 }, { t: 'hongo-lila', x: 14, y: 6, h: 34, z: 2 }] },
];
export const HABITANTES: Habitante[] = LISTA.map(({ cosas, ...h }, i) => ({
  ...h, num: i + 1, vuelta: h.id, precio: null, disponibilidad: CONSULTA, mensaje: pide(h.nombre),
  ambiente: { cielo: HABITATS[h.habitat].cielo, suelo: HABITATS[h.habitat].suelo, cosas },
}));
