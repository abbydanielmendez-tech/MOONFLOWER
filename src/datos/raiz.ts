/** Carpeta donde vive el sitio: «/», salvo que en astro.config.mjs se ponga una subcarpeta en `base`. */
const base = import.meta.env.BASE_URL;
export const RAIZ = base.endsWith('/') ? base : `${base}/`;
