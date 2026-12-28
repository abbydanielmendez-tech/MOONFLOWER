# Moonflower, un mundo tejido a crochet

Generado por House Studio.

    npm install
    npm run dev        # http://localhost:4340
    npm run build      # sale en dist/ (sitio estático)
    npm run preview    # http://localhost:4342

## Qué hay hecho

- Un solo paisaje continuo, en este orden: jardín, sendero cuesta abajo, lago (con el arrecife debajo), valle, bosque, montaña donde nace el río, taller de Moonlight, corredor de Doña Elena, rincón lila, colección, y la luna con la historia. El desplazamiento mueve la cámara y la hora (día, atardecer, noche); el reloj de abajo permite fijarla.
- Se recorre con la rueda, el dedo, arrastrando el paisaje, el panel táctil hacia los lados o las flechas. El desplazamiento vertical del navegador siempre queda libre.
- Un hilo rojo que sale de las manos de Moonlight, con un ovillo rodando delante, une todas las zonas.
- Seis personajes y siete grupos de piezas, cada uno con su ficha, su historia, vuelta completa y pedido por WhatsApp.
- Cuatro objetos del taller que cuentan algo al tocarlos.
- El valle: diez habitantes originales, cada uno con su hábitat, su capullo que se abre y su tarjeta coleccionable (álbum en el rincón lila).
- Los 19 muñecos que Moonflower ha tejido y publicado viven repartidos por ese paisaje, cada uno en su ambiente. Algunos también se ven a lo lejos, entre los árboles. Al tocarlos la cámara se acerca y cuenta su historia. Cada uno tiene su enlace directo (`#mundo-kuromi`).
- El catálogo del taller: un libro tejido con cinco capítulos (personajes, mascotas, flores, Navidad y fe), con las fotos de Instagram, el detalle de cada pieza y el pedido por WhatsApp. En el teléfono se pasa con el dedo. Enlace directo: `#catalogo`.
- Doña Elena, la mamá de Moonlight, tejiendo en su corredor (`arte/elena.py`).
- Teclado, lectores de pantalla, movimiento reducido y una versión sencilla si el equipo no tiene WebGL2.

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| Teléfono, precios, disponibilidad, textos de personajes y piezas | `src/datos/piezas.ts` (`precio: null` se muestra como «Por consultar») |
| **Precios confirmados del catálogo** | `PRECIOS` en `src/datos/catalogo.ts` (vacío: todo dice «Por consultar») |
| Qué piezas salen en el catálogo, en qué página y con qué foto | `src/datos/catalogo.ts`, fotos en `public/fotos` y sus miniaturas en `public/fotos/m` |
| El libro: hojas, cintas y detalle | `src/componentes/Catalogo.astro`, `src/estilos/catalogo.css`, `src/mundo/catalogo.ts` |
| Los personajes: textos, fotos, luz, lo que los rodea y en qué punto del mapa viven (`LUGARES`) | `src/datos/mundos.ts` |
| Acercarse a un personaje, volver y pasar al vecino | `src/mundo/viaje.ts`, `src/componentes/Visita.astro`, `src/estilos/visita.css` |
| Textos de cada zona | `src/pages/index.astro` |
| Qué hay en el paisaje, posiciones y recorrido de la cámara | `src/mundo/escena.ts`; lomas, ríos y alturas en `src/mundo/terreno.ts` |
| Arrastre, inercia y flechas | `src/mundo/paseo.ts` |
| Colores de cada hora | `src/mundo/luz.ts` |
| Dibujo (WebGL2 propio, sin librerías) | `src/mundo/motor.ts`, `src/mundo/mundo.ts` |

## Agregar un personaje nuevo

El muñeco es siempre el real, recortado de su foto; nunca se redibuja.

1. Guardar la foto en `arte/fotos/<id>.png` (mejor la original que una captura) y su contorno aproximado en `arte/fotos/recortes.json`.
2. `python arte/recortar.py <id>` (necesita numpy, Pillow y opencv-python-headless) y luego `node scripts/imagenes.mjs`.
3. Poner la foto que verá la gente en `public/fotos/<id>.webp`, sin nombres ni caras de otras cuentas.
4. Agregar una entrada en `src/datos/mundos.ts`, copiando la de un mundo parecido. Darle un sitio en `LUGARES`. El acercamiento, la navegación y la ficha salen solos.
5. Para que salga en el catálogo, sumarlo a `ARTICULOS` y a una página en `src/datos/catalogo.ts`.

Los elementos que ya existen para armar mundos (casas, árboles, cascada, volcán, corales y demás) están en `arte/escenas.py` y se pueden reutilizar con otro color.

## Imágenes

Todo está tejido puntada por puntada con Python y Blender en `arte/`. Las imágenes que usa la página ya están en `public/mundo`; esto solo hace falta para cambiarlas:

    pip install bpy==5.3.1 pillow numpy
    sh arte/hacer.sh 1    # y 2 y 3, en paralelo; tarda horas
    npm run imagenes      # las convierte y actualiza src/datos/atlas.json

## Publicar

- Está en GitHub Pages: https://abbydanielmendez-tech.github.io/MOONFLOWER/. Cada cambio que llega a `main` se compila y se publica solo (`.github/workflows/publicar.yml`).
- Ahí el sitio vive en una subcarpeta. Por eso toda ruta a `public/` se escribe con `RAIZ` (`src/datos/raiz.ts`), nunca con `/` al inicio; en los estilos no hace falta.
- `npm run build` deja el sitio en `dist/`, para la raíz de cualquier otro alojamiento.
- Mientras sea una prueba, se les pide a los buscadores que no la muestren: la línea `robots` de `src/layouts/Base.astro` y `X-Robots-Tag` en `netlify.toml`. Al lanzarla de verdad se quitan las dos.
- Con dominio propio: cambiar `site` en `astro.config.mjs` y quitar `CARPETA` de `publicar.yml`. De `site` sale la portada que se ve al compartir.
- Las fotos originales de `arte/fotos` no están en el repositorio. Solo hacen falta para volver a recortar un muñeco.

## Imágenes (2026-12-24)

- Todas las piezas están en su versión final, incluidas las 12 que giran en las fichas.
- Si se vuelve a tejer una pieza: `node scripts/imagenes.mjs` y luego `npm run build`.
- Si se vuelve a tejer `taller`: borrar antes su copia de `arte/salida/originales` y correr después `python retoque_taller.py` dentro de `arte` (prolonga la corteza hasta el arco).

## Fluidez (medida el 2026-12-24, versión compilada)

- Computadora: 120 cuadros por segundo de mediana recorriendo el mundo entero. Teléfono simulado cuatro veces más lento: unos 40.
- Al abrir se piden 61 imágenes (1,4 MB). El resto llega por cercanía; hay un tope de memoria y se suelta lo que quedó atrás. El teléfono nunca baja las versiones grandes.
- Si el equipo no llega, baja un poco la nitidez. Si eso no ayuda, la devuelve.
- Lo que más costaba no era el dibujo sino la página encima: por eso los colores de la noche se aplican solo a los textos del paisaje y los rótulos lejanos sueltan su capa. Conviene mantenerlo así.
