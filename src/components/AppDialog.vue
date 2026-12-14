<script setup>
import { nextTick, ref, watch } from 'vue'
import { useDialog } from '../composables/useDialog'
import { useLang } from '../composables/useLang'

const { current, close } = useDialog()
const { t } = useLang()
const closing = ref(false)
const focusBtn = ref(null)

// Igual que el original: foco en "OK" para avisos y en "Cancelar" para confirmaciones
watch(current, async (dialog) => {
  closing.value = false
  if (dialog) {
    await nextTick()
    focusBtn.value?.focus()
  }
})

function finish(result) {
  if (closing.value) return
  closing.value = true
  setTimeout(() => close(result), 300)
}

function onKeydown(e) {
  if (e.key === 'Escape') finish(current.value.type === 'alert')
}
</script>

<template>
  <div v-if="current" class="custom-alert-overlay" @keydown="onKeydown">
    <div
      class="custom-alert"
      role="dialog"
      aria-modal="true"
      :style="closing ? { animation: 'popOut 0.3s forwards' } : null">
      <div class="custom-alert-title">{{ current.title }}</div>
      <div class="custom-alert-content">{{ current.message }}</div>
      <div class="custom-alert-buttons">
        <template v-if="current.type === 'confirm'">
          <button ref="focusBtn" class="custom-alert-btn cancel" @click="finish(false)">{{ t('cancel') }}</button>
          <button class="custom-alert-btn confirm" @click="finish(true)">{{ t('ok') }}</button>
        </template>
        <button v-else ref="focusBtn" class="custom-alert-btn confirm" @click="finish(true)">{{ t('ok') }}</button>
      </div>
    </div>
  </div>
</template>
