/** Carpeta donde vive el sitio: «/» en la computadora o con dominio propio, «/MOONFLOWER/» en GitHub Pages. */
const base = import.meta.env.BASE_URL;
export const RAIZ = base.endsWith('/') ? base : `${base}/`;
