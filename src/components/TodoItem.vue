<script setup>
import { useLang } from '../composables/useLang'
import { listDisplayName } from '../composables/useTodos'
import AppIcon from './AppIcon.vue'
import PriorityButton from './PriorityButton.vue'

defineProps({
  todo: { type: Object, required: true },
  list: { type: Object, default: null }, // lista de la tarea, solo en la vista "Todas"
  editing: { type: Boolean, default: false },
  sortable: { type: Boolean, default: true },
})
const emit = defineEmits(['complete', 'uncomplete', 'remove', 'restore', 'purge', 'edit', 'update-title', 'update-priority', 'edit-done', 'edit-cancel'])
const { t } = useLang()

const vFocus = { mounted: (el) => el.focus() }

// En pantallas táctiles no hay doble clic: un toque en el texto la edita. El arrastre nativo
// tampoco funciona con el dedo; TodoList lo hace con una pulsación larga.
const touchOnly = matchMedia('(hover: none) and (pointer: coarse)').matches
function onContentClick(e) {
  if (e.pointerType ? e.pointerType === 'touch' : touchOnly) emit('edit')
}
</script>

<template>
  <li class="todo-item" :data-id="todo.id" :data-priority="todo.priority" :draggable="sortable && !editing && !touchOnly">
    <div class="todo-content" :class="{ completed: todo.completed }" @click="onContentClick" @dblclick="emit('edit')">
      <span
        v-if="list"
        class="list-chip"
        :data-color="list.color ?? ''">{{ listDisplayName(list, t) }}</span>{{ todo.title }}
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
      <AppIcon name="complete" class="icon-finish" />
    </div>
    <PriorityButton
      v-if="!todo.removed"
      :model-value="todo.priority"
      class="item-priority"
      @update:model-value="emit('update-priority', $event)" />
    <!-- en la papelera: borrar para siempre ocupa el sitio de la prioridad -->
    <div
      v-if="todo.removed"
      class="todo-btn btn-delete btn-purge"
      role="button"
      tabindex="0"
      :aria-label="t('deleteForever')"
      :title="t('deleteForever')"
      @click="emit('purge')"
      @keyup.enter="emit('purge')">
      <AppIcon name="delete" />
    </div>
    <div
      v-if="todo.removed"
      class="todo-btn btn-restore"
      role="button"
      tabindex="0"
      :aria-label="t('restore')"
      :title="t('restore')"
      @click="emit('restore')"
      @keyup.enter="emit('restore')">
      <AppIcon name="restore" />
    </div>
    <div
      v-else
      class="todo-btn btn-delete"
      role="button"
      tabindex="0"
      :aria-label="t('delete')"
      @click="emit('remove')"
      @keyup.enter="emit('remove')">
      <AppIcon name="delete" />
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
        <AppIcon name="submit" />
      </div>
    </div>
  </li>
</template>
