<script setup>
import { computed } from 'vue'

// Iconos SVG en línea: así heredan el color del tema (currentColor / variables CSS)
// en vez de quedar con el color fijo que tendrían en un <img>.
const files = import.meta.glob(
  ['../assets/icons/*.svg', '../assets/img/*.svg', '../assets/img/social/*.svg'],
  { query: '?raw', import: 'default', eager: true },
)
const icons = Object.fromEntries(
  Object.entries(files).map(([path, raw]) => {
    const name = path.split('/').pop().replace('.svg', '')
    const attrs = raw.match(/<svg([^>]*)>/)[1]
    const attr = (n) => attrs.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1]
    const inner = raw
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"')
    return [name, { viewBox: attr('viewBox'), width: attr('width'), height: attr('height'), inner }]
  }),
)

const props = defineProps({ name: { type: String, required: true } })
const icon = computed(() => icons[props.name])
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="icon.viewBox"
    :width="icon.width"
    :height="icon.height"
    fill="none"
    aria-hidden="true"
    focusable="false"
    v-html="icon.inner" />
</template>
