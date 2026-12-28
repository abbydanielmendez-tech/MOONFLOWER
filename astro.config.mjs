import { defineConfig } from 'astro/config';

export default defineConfig({
  // al tener dominio propio, se cambia aquí y se quita CARPETA de .github/workflows/publicar.yml
  site: 'https://abbydanielmendez-tech.github.io',
  base: `/${process.env.CARPETA ?? ''}`,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
});
