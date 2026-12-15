<script setup>
import AppIcon from './AppIcon.vue'
import { LANGS } from '../i18n'
import { useLang } from '../composables/useLang'
import { usePopover } from '../composables/usePopover'

const { lang, t, setLang } = useLang()
const { open, root, toggleBtn, toggle, close, onOptionKeydown, setOption } = usePopover(
  () => LANGS.findIndex((l) => l.code === lang.value),
)

function choose(code) {
  setLang(code)
  close({ focusToggle: true })
}
</script>

<template>
  <div ref="root" class="lang-switcher">
    <button
      ref="toggleBtn"
      type="button"
      class="lang-toggle"
      aria-haspopup="true"
      aria-controls="lang-panel"
      :aria-expanded="open"
      @click="toggle">
      <AppIcon name="globe" />
      <!-- nombre accesible: "Idioma: Español, ES" (incluye el texto visible) -->
      <span class="sr-only">{{ t('language') }}: {{ LANGS.find((l) => l.code === lang)?.name }}, </span>
      <span class="lang-code">{{ lang.toUpperCase() }}</span>
    </button>
    <Transition name="pop">
      <div
        v-if="open"
        id="lang-panel"
        class="lang-panel animated popIn"
        role="radiogroup"
        :aria-label="t('languageChoose')">
        <button
          v-for="(l, i) in LANGS"
          :key="l.code"
          :ref="(el) => setOption(el, i)"
          type="button"
          role="radio"
          class="lang-option"
          :lang="l.code"
          :aria-checked="lang === l.code"
          :tabindex="lang === l.code ? 0 : -1"
          @click="choose(l.code)"
          @keydown="onOptionKeydown($event, i)">
          {{ l.name }}
        </button>
      </div>
    </Transition>
  </div>
</template>
