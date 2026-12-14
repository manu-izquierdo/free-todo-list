<script setup>
import { ref } from 'vue'
import { useLang } from '../composables/useLang'

defineProps({
  intention: { type: String, required: true },
  leftCount: { type: Number, required: true },
  completedCount: { type: Number, required: true },
  activeCount: { type: Number, required: true },
  trashCount: { type: Number, required: true },
  folded: { type: Boolean, required: true },
  shortcutLabel: { type: String, required: true },
  sortMode: { type: String, required: true },
})
const emit = defineEmits(['update:intention', 'update:sortMode', 'toggle', 'complete-all', 'clear-completed', 'clear-all', 'export', 'import'])
const { t } = useLang()

const fileInput = ref(null)
function onFile(e) {
  emit('import', e.target.files[0])
  e.target.value = '' // permite volver a importar el mismo archivo
}
</script>

<template>
  <div class="footer side-bar">
    <div class="side-shortcut" :class="{ fold: folded }" @click="emit('toggle')">
      <div class="shortcut-switch">
        <span class="shortcut-title">{{ shortcutLabel }}</span>
        <span class="shortcut-name">{{ t('quicks') }}</span>
      </div>
    </div>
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
</template>
