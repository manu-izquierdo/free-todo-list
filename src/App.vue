<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import TodoInput from './components/TodoInput.vue'
import TodoList from './components/TodoList.vue'
import QuickActions from './components/QuickActions.vue'
import AppNav from './components/AppNav.vue'
import AppDialog from './components/AppDialog.vue'
import ThemeSwitcher from './components/ThemeSwitcher.vue'
import ListTabs from './components/ListTabs.vue'
import { ALL_LISTS, inList, sortByPriority, useTodos } from './composables/useTodos'
import { useLang } from './composables/useLang'
import { useDialog } from './composables/useDialog'
import { useTheme } from './composables/useTheme'
import { useLiquidGlass } from './composables/useLiquidGlass'
import { useKeyboardInset } from './composables/useKeyboardInset'
import AppIcon from './components/AppIcon.vue'

const store = useTodos()
const { state, activeListId, sortMode } = store
const { t, tl } = useLang()
const dialog = useDialog()
useTheme() // aplica el tema guardado o el del sistema
useLiquidGlass() // refracción del tema Liquid Glass (solo Chromium)
useKeyboardInset() // el campo de nueva tarea, por encima del teclado en iOS

// ---- Tareas y filtros ----
const intention = ref('all') // all | ongoing | completed | removed
const delayFactor = ref(1)

// Todo lo que se ve y se cuenta es de la lista visible
const listTodos = computed(() => state.todos.filter((todo) => inList(todo, activeListId.value)))
const activeTodos = computed(() => listTodos.value.filter((todo) => !todo.removed))
const recycleBin = computed(() => listTodos.value.filter((todo) => todo.removed))
const leftTodos = computed(() => activeTodos.value.filter((todo) => !todo.completed))
const completedTodos = computed(() => activeTodos.value.filter((todo) => todo.completed))

const filteredTodos = computed(() => {
  const todos = intentionTodos.value
  return sortMode.value === 'priority' && intention.value !== 'removed' ? sortByPriority(todos) : todos
})
const intentionTodos = computed(() => {
  switch (intention.value) {
    case 'ongoing': return leftTodos.value
    case 'completed': return completedTodos.value
    case 'removed': return recycleBin.value
    default: return activeTodos.value
  }
})
const showEmptyTips = computed(
  () => !activeTodos.value.length && filteredTodos.value.length === 0 && intention.value !== 'removed',
)

function addTodo({ title, priority }) {
  store.addTodo(title, { priority })
  delayFactor.value = 0 // la nueva tarea aparece sin esperar
}

async function markAllAsCompleted() {
  if (await dialog.confirm(t('confirmMarkAll'))) store.markAllAsCompleted()
}
async function clearCompleted() {
  if (await dialog.confirm(t('confirmClearCompleted'))) store.clearCompleted()
}
async function clearAll() {
  if (await dialog.confirm(t('confirmClearAll'))) store.clearAll()
}
async function emptyTrash() {
  if (await dialog.confirm(t('confirmEmptyTrash', recycleBin.value.length))) store.emptyTrash()
}
// Si la papelera se queda vacía (vaciada o todo restaurado), vuelve a la vista normal
watch(() => recycleBin.value.length, (n) => {
  if (!n && intention.value === 'removed') intention.value = 'all'
})

// ---- Eslogan (doble clic para editar) ----
const slogan = computed(() => state.slogan || t('defaultSlogan'))
const isEditingSlogan = ref(false)
const sloganDraft = ref('')
const sloganInput = ref(null)

async function editSlogan() {
  sloganDraft.value = slogan.value
  isEditingSlogan.value = true
  await nextTick()
  sloganInput.value.focus()
}
function saveSlogan() {
  store.setSlogan(sloganDraft.value)
  isEditingSlogan.value = false
}
function cancelSlogan() {
  isEditingSlogan.value = false
}

// ---- Panel de acciones rápidas ----
const folded = ref(false)

function toggleShortcut() {
  folded.value = !folded.value
}

// ---- Exportar / importar ----
function exportData() {
  const text = JSON.stringify(store.exportData(), null, 2)
  const date = new Date().toISOString().replace(/-|:|\.\d+/g, '')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = `todos-${date.slice(0, 8)}-${date.slice(9, 15)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

async function importData(file) {
  if (!file) return dialog.alert(t('importNoFile'), t('errorTitle'))
  let content
  try {
    content = await file.text()
  } catch (e) {
    return dialog.alert(t('importReadError', { msg: e.name || e.message }), t('errorTitle'))
  }
  try {
    store.importData(JSON.parse(content.trim()))
  } catch (e) {
    return dialog.alert(t('importParseError', { msg: e.message }), t('errorTitle'))
  }
  dialog.alert(t('importOk'))
}

// ---- Móvil: el panel empieza plegado ----
onMounted(() => {
  if (document.documentElement.clientWidth < 768) {
    folded.value = true
  }
})
</script>

<template>
  <div class="container header">
    <TodoInput @add="addTodo" />
  </div>

  <div class="container lists">
    <ListTabs />
  </div>

  <div class="container main">
    <div
      id="todo-panel"
      class="todo-list-box"
      :role="state.lists.length > 1 ? 'tabpanel' : null"
      :aria-labelledby="state.lists.length > 1 ? `list-tab-${activeListId}` : null">
      <div class="bar-message">
        <input
          v-if="listTodos.length"
          type="button"
          class="btn btn-label btn-allFinish"
          :value="t('markAllDone')"
          @click="markAllAsCompleted">
        <div>
          <div v-if="!isEditingSlogan" class="bar-message-text" @dblclick="editSlogan">
            {{ slogan }}
          </div>
          <div v-else>
            <input
              ref="sloganInput"
              v-model="sloganDraft"
              class="slogan-input"
              @keyup.enter="saveSlogan"
              @keyup.esc="cancelSlogan">
            <div
              class="todo-btn btn-edit-submit slogan-btn"
              role="button"
              tabindex="0"
              :aria-label="t('submit')"
              @click="saveSlogan">
              <AppIcon name="submit" />
            </div>
          </div>
        </div>
      </div>

      <ul v-if="showEmptyTips" class="empty-tips">
        <li v-for="tip in tl('tips')" :key="tip">{{ tip }}</li>
      </ul>

      <TodoList
        v-model:delay-factor="delayFactor"
        :todos="filteredTodos"
        :sortable="sortMode === 'manual'" :show-list="activeListId === ALL_LISTS && state.lists.length > 1" />

      <div class="bar-message bar-bottom">
        <div class="bar-message-text">
          <span v-if="leftTodos.length">{{ t('remaining', leftTodos.length) }}</span>
          <span v-else-if="completedTodos.length">{{ t('allDone') }}</span>
        </div>
      </div>
    </div>

    <QuickActions
      v-model:intention="intention"
      :sort-mode="sortMode"
      @update:sort-mode="store.setSortMode"
      :left-count="leftTodos.length"
      :completed-count="completedTodos.length"
      :active-count="activeTodos.length"
      :trash-count="recycleBin.length"
      :folded="folded"
      @toggle="toggleShortcut"
      @complete-all="markAllAsCompleted"
      @clear-completed="clearCompleted"
      @clear-all="clearAll"
      @empty-trash="emptyTrash"
      @export="exportData"
      @import="importData" />
  </div>

  <AppNav />
  <ThemeSwitcher />
  <AppDialog />
</template>
