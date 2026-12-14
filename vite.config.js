import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'

export default defineConfig({
  // Rutas relativas: el build funciona en GitHub Pages (subcarpeta) y abriendo dist/ en cualquier ruta.
  base: './',
  plugins: [
    vue(),
    // Precompila src/i18n/*.json y usa la versión de vue-i18n sin compilador.
    VueI18nPlugin({ include: fileURLToPath(new URL('./src/i18n/*.json', import.meta.url)) }),
  ],
})
