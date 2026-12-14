import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Rutas relativas: el build funciona en GitHub Pages (subcarpeta) y abriendo dist/ en cualquier ruta.
  base: './',
  plugins: [vue()],
})
