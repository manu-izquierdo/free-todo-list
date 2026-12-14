<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useLang } from '../composables/useLang'
import AppIcon from './AppIcon.vue'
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
    <h1 class="title">
      <AppIcon name="todo" class="title-1" role="img" aria-hidden="false" aria-label="Todo" />
      <div class="ani-vector">
        <span></span>
        <span></span>
      </div>
      <div class="pendulums" aria-hidden="true">
        <div class="pendulum">
          <div class="bar"></div>
          <div class="motion">
            <div class="string"></div>
            <div class="weight"></div>
          </div>
        </div>
        <div class="pendulum shadow">
          <div class="bar"></div>
          <div class="motion">
            <div class="string"></div>
            <div class="weight"></div>
          </div>
        </div>
      </div>
    </h1>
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
