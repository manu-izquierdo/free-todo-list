import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'
import seoPages from './seo/plugin.js'

export default defineConfig(({ mode }) => {
  // SITE_URL vive en .env (se puede sobrescribir con una variable de entorno)
  const { SITE_URL } = loadEnv(mode, process.cwd(), '')

  return {
    // Rutas relativas: el build funciona en GitHub Pages (subcarpeta) y abriendo dist/ en cualquier ruta.
    base: './',
    plugins: [
      vue(),
      // Precompila src/i18n/*.json y usa la versión de vue-i18n sin compilador.
      VueI18nPlugin({ include: fileURLToPath(new URL('./src/i18n/*.json', import.meta.url)) }),
      // /es/, /en/, /de/, /fr/, /zh/ con su <head> y su contenido; sitemap y robots
      seoPages(SITE_URL),
    ],
  }
})
