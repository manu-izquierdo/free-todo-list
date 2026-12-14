<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t } = useLang()
const { theme, themes, setTheme } = useTheme()

const open = ref(false)
const root = ref(null)
const toggleBtn = ref(null)
const options = ref([])

async function openPanel() {
  open.value = true
  await nextTick()
  // el foco va al tema activo, como en un grupo de radio
  options.value[themes.findIndex((th) => th.id === theme.value)]?.focus()
}

function close({ focusToggle = false } = {}) {
  open.value = false
  if (focusToggle) toggleBtn.value?.focus()
}

function toggle() {
  open.value ? close() : openPanel()
}

// Flechas / Inicio / Fin mueven el foco; Enter o espacio eligen (botón nativo); Esc cierra
function onKeydown(e, index) {
  const last = themes.length - 1
  const next = { ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: last }[e.key]
  if (next === undefined) return
  e.preventDefault()
  options.value[(next + themes.length) % themes.length]?.focus()
}

function onEscape(e) {
  if (e.key === 'Escape' && open.value) close({ focusToggle: true })
}

function onPointerDown(e) {
  if (open.value && !root.value.contains(e.target)) close()
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onEscape)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onEscape)
})
</script>

<template>
  <div ref="root" class="theme-switcher">
    <div
      v-if="open"
      id="theme-panel"
      class="theme-panel animated popIn"
      role="radiogroup"
      :aria-label="t('themeChoose')">
      <button
        v-for="(th, i) in themes"
        :key="th.id"
        :ref="(el) => (options[i] = el)"
        type="button"
        role="radio"
        class="theme-option"
        :aria-checked="theme === th.id"
        :tabindex="theme === th.id ? 0 : -1"
        @click="setTheme(th.id)"
        @keydown="onKeydown($event, i)">
        <span class="theme-swatch" :data-theme="th.id" aria-hidden="true">
          <span></span><span></span><span></span>
        </span>
        <span class="theme-name">{{ t(`theme_${th.id}`) }}</span>
      </button>
    </div>
    <button
      ref="toggleBtn"
      type="button"
      class="theme-toggle"
      :aria-label="t('theme')"
      :title="t('theme')"
      aria-haspopup="true"
      aria-controls="theme-panel"
      :aria-expanded="open"
      @click="toggle">
      <AppIcon name="palette" />
    </button>
  </div>
</template>
