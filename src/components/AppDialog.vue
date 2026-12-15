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

// Se cierra con la misma animación que los demás paneles (.closing → pop-out) y, al
// acabar, devuelve el resultado; si la animación no llega a terminar, a los 500 ms.
let pending = null
function finish(result) {
  if (closing.value) return
  closing.value = true
  pending = result
  setTimeout(done, 500)
}
function done() {
  if (!closing.value) return
  closing.value = false
  close(pending)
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
      :class="{ closing }"
      @animationend="closing && done()">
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
