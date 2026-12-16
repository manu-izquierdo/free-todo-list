<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useLang } from '../composables/useLang'
import AppLogo from './AppLogo.vue'
import PriorityButton from './PriorityButton.vue'
import { parseQuickPriority } from '../composables/useTodos'

const emit = defineEmits(['add'])
const { t } = useLang()

const newTodoTitle = ref('')
const checkEmpty = ref(false)
const newPriority = ref(null)

// El botón Añadir se ajusta a su texto (en alemán es más largo): su ancho se publica como
// --submit-w para que el campo reserve ese hueco.
const submitBtn = ref(null)
let observer
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    submitBtn.value.parentElement.style.setProperty('--submit-w', `${Math.ceil(entry.borderBoxSize[0].inlineSize)}px`)
  })
  observer.observe(submitBtn.value)
})
onBeforeUnmount(() => observer?.disconnect())
const emptyChecked = computed(() => newTodoTitle.value.length === 0 && checkEmpty.value)

function addTodo() {
  // "!alta" y similares en el texto fijan la prioridad (y mandan sobre el botón)
  const { title, priority } = parseQuickPriority(newTodoTitle.value)
  if (title === '') {
    newTodoTitle.value = ''
    checkEmpty.value = true
    return
  }
  emit('add', { title, priority: priority ?? newPriority.value })
  newTodoTitle.value = ''
  newPriority.value = null
  checkEmpty.value = false
}
</script>

<template>
  <div class="todo-input">
    <!-- el logo no es el h1: el h1 de la página es el de la sección indexable (seo/plugin.js) -->
    <div class="title">
      <AppLogo />
    </div>
    <div class="add-content-wrapper">
      <input
        v-model="newTodoTitle"
        type="text"
        class="add-content"
        :placeholder="t('placeholder')"
        :aria-label="t('placeholder')"
        :class="{ empty: emptyChecked }"
        @keyup.enter="addTodo">
      <transition name="tips">
        <div v-if="emptyChecked" class="tips" style="color: var(--danger-ink)">{{ t('emptyInput') }}</div>
      </transition>
      <PriorityButton v-model="newPriority" class="add-priority" />
      <button ref="submitBtn" class="btn submit-btn" type="button" @click="addTodo">{{ t('add') }}</button>
    </div>
  </div>
</template>
