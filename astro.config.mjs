import { defineConfig } from 'astro/config';

export default defineConfig({
  // al tener dominio propio, se cambia aquí
  site: 'https://moonflower-cr.netlify.app',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
});
