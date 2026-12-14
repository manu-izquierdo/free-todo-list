<script setup>
import { useLang } from '../composables/useLang'
import iconComplete from '../assets/icons/complete.svg'
import iconRestore from '../assets/icons/restore.svg'
import iconDelete from '../assets/icons/delete.svg'
import iconSubmit from '../assets/icons/submit.svg'

defineProps({
  todo: { type: Object, required: true },
  editing: { type: Boolean, default: false },
})
const emit = defineEmits(['complete', 'uncomplete', 'remove', 'restore', 'edit', 'update-title', 'edit-done', 'edit-cancel'])
const { t } = useLang()

const vFocus = { mounted: (el) => el.focus() }
</script>

<template>
  <li class="todo-item" :draggable="!editing">
    <div class="todo-content" :class="{ completed: todo.completed }" @dblclick="emit('edit')">
      {{ todo.title }}
    </div>
    <div
      v-if="!todo.completed"
      class="todo-btn btn-finish"
      role="button"
      tabindex="0"
      :aria-label="t('markComplete')"
      @click="emit('complete')"
      @keyup.enter="emit('complete')"></div>
    <div
      v-else
      class="todo-btn btn-unfinish"
      role="button"
      tabindex="0"
      :aria-label="t('markIncomplete')"
      @click="emit('uncomplete')"
      @keyup.enter="emit('uncomplete')">
      <img :src="iconComplete" :alt="t('markIncomplete')" class="icon-finish" draggable="false">
    </div>
    <div
      v-if="todo.removed"
      class="todo-btn btn-restore"
      role="button"
      tabindex="0"
      :aria-label="t('restore')"
      @click="emit('restore')"
      @keyup.enter="emit('restore')">
      <img :src="iconRestore" :alt="t('restore')" draggable="false">
    </div>
    <div
      v-else
      class="todo-btn btn-delete"
      role="button"
      tabindex="0"
      :aria-label="t('delete')"
      @click="emit('remove')"
      @keyup.enter="emit('remove')">
      <img :src="iconDelete" :alt="t('delete')" draggable="false">
    </div>

    <div v-if="editing" class="edit-todo-wrapper">
      <input
        v-focus
        type="text"
        class="edit-todo"
        :value="todo.title"
        @input="emit('update-title', $event.target.value)"
        @keyup.enter="emit('edit-done')"
        @keyup.esc="emit('edit-cancel')"
        @dragstart.stop.prevent
        @mousedown.stop>
      <div
        class="todo-btn btn-edit-submit"
        role="button"
        tabindex="0"
        :aria-label="t('submit')"
        @click="emit('edit-done')">
        <img :src="iconSubmit" :alt="t('submit')" draggable="false">
      </div>
    </div>
  </li>
</template>
