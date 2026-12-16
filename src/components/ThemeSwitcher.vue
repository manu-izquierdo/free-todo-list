<script setup>
import AppIcon from './AppIcon.vue'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'
import { usePopover } from '../composables/usePopover'

const { t } = useLang()
const { theme, themes, setTheme } = useTheme()
const { open, root, toggleBtn, toggle, onOptionKeydown, setOption } = usePopover(
  () => themes.findIndex((th) => th.id === theme.value),
)
</script>

<template>
  <div ref="root" class="theme-switcher">
    <!-- en el móvil el panel es una hoja inferior: el fondo oscurecido la cierra -->
    <Transition name="fade">
      <div v-if="open" class="sheet-backdrop" aria-hidden="true" @click="toggle"></div>
    </Transition>
    <Transition name="pop">
      <div
        v-if="open"
        id="theme-panel"
        class="theme-panel animated popIn"
        role="radiogroup"
        :aria-label="t('themeChoose')">
        <button
          v-for="(th, i) in themes"
          :key="th.id"
          :ref="(el) => setOption(el, i)"
          type="button"
          role="radio"
          class="theme-option"
          :aria-checked="theme === th.id"
          :tabindex="theme === th.id ? 0 : -1"
          @click="setTheme(th.id)"
          @keydown="onOptionKeydown($event, i)">
          <span class="theme-swatch" :data-theme="th.id" aria-hidden="true">
            <span></span><span></span><span></span>
          </span>
          <span class="theme-name">{{ t(`theme_${th.id}`) }}</span>
        </button>
      </div>
    </Transition>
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
