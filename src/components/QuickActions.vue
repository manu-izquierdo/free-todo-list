<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLang } from '../composables/useLang'

defineProps({
  intention: { type: String, required: true },
  leftCount: { type: Number, required: true },
  completedCount: { type: Number, required: true },
  activeCount: { type: Number, required: true },
  trashCount: { type: Number, required: true },
  folded: { type: Boolean, required: true },
  sortMode: { type: String, required: true },
})
const emit = defineEmits(['update:intention', 'update:sortMode', 'toggle', 'complete-all', 'clear-completed', 'clear-all', 'empty-trash', 'export', 'import'])
const { t } = useLang()

const fileInput = ref(null)

// En el móvil el panel abierto es una hoja inferior: Esc o tocar fuera la cierran
const isSheet = () => matchMedia('(max-width: 768px)').matches
function closeSheet() {
  if (isSheet()) emit('toggle')
}
function onFile(e) {
  emit('import', e.target.files[0])
  e.target.value = '' // permite volver a importar el mismo archivo
}
</script>

<template>
  <Transition name="fade">
    <div v-if="!folded" class="sheet-backdrop side-backdrop" aria-hidden="true" @click="closeSheet"></div>
  </Transition>
  <div class="footer side-bar" :class="{ folded }" @keydown.esc="!folded && closeSheet()">
    <!-- cabecera: siempre "Atajos"; la flecha y aria-expanded dicen si está abierto -->
    <button
      type="button"
      class="shortcut-title side-toggle"
      :aria-expanded="!folded"
      aria-controls="side-panel"
      :title="t(folded ? 'shortcutShow' : 'shortcutHide')"
      @click="emit('toggle')">
      <AppIcon name="sliders" class="side-toggle-icon" />
      <span class="side-toggle-label">{{ t('quicks') }}</span>
      <AppIcon name="chevron" class="side-toggle-chevron" />
    </button>
    <!-- plegado: se anima la altura (grid 1fr → 0fr) y queda inerte para el teclado -->
    <div id="side-panel" class="side-body" :inert="folded">
    <div class="side-body-inner">
    <div class="todo-footer-box">
      <ul class="todo-func-list filter">
        <li>
          <input
            class="btn-small action-showAll"
            type="button"
            :value="t('filterAll')"
            :class="{ selected: intention === 'all' }"
            @click="emit('update:intention', 'all')">
        </li>
        <li v-if="completedCount">
          <input
            v-if="leftCount"
            class="btn-small action-progress"
            type="button"
            :value="t('filterOngoing')"
            :class="{ selected: intention === 'ongoing' }"
            @click="emit('update:intention', 'ongoing')">
        </li>
        <li v-if="completedCount">
          <input
            class="btn-small action-completed"
            type="button"
            :value="t('filterCompleted')"
            :class="{ selected: intention === 'completed' }"
            @click="emit('update:intention', 'completed')">
        </li>
        <li v-if="trashCount">
          <input
            class="btn-small action-deleted"
            type="button"
            :value="t('filterTrash')"
            :class="{ selected: intention === 'removed' }"
            @click="emit('update:intention', 'removed')">
        </li>
      </ul>
      <ul v-if="activeCount > 1" class="todo-func-list sort" :aria-label="t('sortBy')">
        <li>
          <input
            class="btn-small action-sort"
            type="button"
            :value="t('sortManual')"
            :class="{ selected: sortMode === 'manual' }"
            :aria-pressed="sortMode === 'manual'"
            @click="emit('update:sortMode', 'manual')">
        </li>
        <li>
          <input
            class="btn-small action-sort"
            type="button"
            :value="t('sortPriority')"
            :class="{ selected: sortMode === 'priority' }"
            :aria-pressed="sortMode === 'priority'"
            @click="emit('update:sortMode', 'priority')">
        </li>
      </ul>
      <ul class="todo-func-list batch">
        <li v-if="leftCount">
          <input type="button" class="btn-small completed-all" :value="t('finishAll')" @click="emit('complete-all')">
        </li>
        <li v-if="completedCount">
          <input type="button" class="btn-small completed-clear" :value="t('clearCompleted')" @click="emit('clear-completed')">
        </li>
        <li v-if="activeCount">
          <input type="button" class="btn-small clear-all" :value="t('clearAll')" @click="emit('clear-all')">
        </li>
        <li v-if="intention === 'removed' && trashCount">
          <input type="button" class="btn-small empty-trash" :value="t('emptyTrash')" @click="emit('empty-trash')">
        </li>
      </ul>
      <ul class="todo-func-list datasave">
        <li v-if="leftCount">
          <input type="button" class="btn-small action-download" :value="t('exportData')" @click="emit('export')">
        </li>
        <li>
          <input type="button" class="btn-small action-import" :value="t('importData')" @click="fileInput.click()">
          <input ref="fileInput" type="file" accept=".txt,.json" style="display: none" @change="onFile">
        </li>
      </ul>
    </div>
    </div>
    </div>
  </div>
</template>
