<script setup>
import { computed, useId } from 'vue'
import { useTheme } from '../composables/useTheme'

// Iconos SVG en línea: así heredan el color del tema (currentColor / variables CSS)
// en vez de quedar con el color fijo que tendrían en un <img>.
// Cada familia de temas puede tener su juego en assets/icons/<familia>/<nombre>.svg; lo que
// falte sale del juego por defecto (Minimal, assets/icons/<nombre>.svg).
const files = import.meta.glob(
  ['../assets/icons/*.svg', '../assets/icons/*/*.svg', '../assets/img/*.svg', '../assets/img/social/*.svg'],
  { query: '?raw', import: 'default', eager: true },
)
const icons = Object.fromEntries(
  Object.entries(files).map(([path, raw]) => {
    const parts = path.replace('.svg', '').split('/')
    const name = parts.at(-2) === 'icons' || parts.at(-2) === 'img' || parts.at(-2) === 'social'
      ? parts.at(-1)
      : `${parts.at(-2)}/${parts.at(-1)}` // icono propio de un tema: "pixel/delete"
    const attrs = raw.match(/<svg([^>]*)>/)[1]
    const attr = (n) => attrs.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1]
    const inner = raw
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"')
    return [name, { viewBox: attr('viewBox'), width: attr('width'), height: attr('height'), shapeRendering: attr('shape-rendering'), inner }]
  }),
)

// Familia de iconos de cada tema (las variantes oscuras usan los mismos)
const FAMILY = {
  neobrutal: 'neobrutal',
  'neobrutal-dark': 'neobrutal',
  frost: 'frost',
  'frost-dark': 'frost',
  'liquid-glass': 'frost',
  'liquid-glass-dark': 'frost',
  pixel: 'pixel',
}

const props = defineProps({ name: { type: String, required: true } })
const { theme } = useTheme()
// Un id propio por icono: si un SVG usa <mask id>, cada copia apunta a la suya (si no, todas
// usarían la primera del documento y su animación).
const uid = useId()
const icon = computed(() => {
  const found = icons[`${FAMILY[theme.value]}/${props.name}`] ?? icons[props.name]
  if (!found.inner.includes('id="')) return found
  return { ...found, inner: found.inner.replace(/(id="|url\(#)([\w-]+)/g, `$1$2-${uid}`) }
})
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="icon.viewBox"
    :width="icon.width"
    :height="icon.height"
    :shape-rendering="icon.shapeRendering"
    fill="none"
    aria-hidden="true"
    focusable="false"
    v-html="icon.inner" />
</template>
