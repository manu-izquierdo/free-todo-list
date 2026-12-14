<script setup>
import { computed, ref } from 'vue'
import { useLang } from '../composables/useLang'
import AppIcon from './AppIcon.vue'

const emit = defineEmits(['add'])
const { t } = useLang()

const newTodoTitle = ref('')
const checkEmpty = ref(false)
const emptyChecked = computed(() => newTodoTitle.value.length === 0 && checkEmpty.value)

function addTodo() {
  if (newTodoTitle.value.trim() === '') {
    newTodoTitle.value = ''
    checkEmpty.value = true
    return
  }
  emit('add', newTodoTitle.value)
  newTodoTitle.value = ''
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
      <button class="btn submit-btn" type="button" @click="addTodo">{{ t('add') }}</button>
    </div>
  </div>
</template>
