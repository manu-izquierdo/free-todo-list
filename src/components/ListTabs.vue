<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLang } from '../composables/useLang'
import { useDialog } from '../composables/useDialog'
import { usePopover } from '../composables/usePopover'
import {
  ALL_LISTS,
  DEFAULT_LIST_ID,
  LIST_COLORS,
  LIST_NAME_MAX,
  listDisplayName,
  useTodos,
} from '../composables/useTodos'

const { t } = useLang()
const dialog = useDialog()
const store = useTodos()
const { state, activeListId } = store

// Pestañas: "Todas" + las listas del usuario (la general no tiene pestaña: sus tareas se
// ven en "Todas"), con el número de tareas pendientes de cada una
const tabs = computed(() => {
  const pending = {}
  let total = 0
  for (const todo of state.todos) {
    if (todo.removed || todo.completed) continue
    pending[todo.listId] = (pending[todo.listId] ?? 0) + 1
    total++
  }
  return [
    { id: ALL_LISTS, name: t('listAll'), color: undefined, count: total },
    ...userLists.value.map((l) => ({ id: l.id, name: listDisplayName(l, t), color: l.color, count: pending[l.id] ?? 0 })),
  ]
})
const userLists = computed(() => state.lists.filter((l) => l.id !== DEFAULT_LIST_ID))
// Las pestañas son opcionales: sin listas propias no hay pestañas (se ve todo) y solo queda
// el botón de crear lista. Aparecen al crear la primera.
const multi = computed(() => userLists.value.length > 0)
const activeList = computed(() => userLists.value.find((l) => l.id === activeListId.value) ?? null)

const tabEls = ref([])

async function focusTab(id) {
  await nextTick()
  tabEls.value[tabs.value.findIndex((tab) => tab.id === id)]?.focus()
}

// La pestaña activa siempre a la vista (en móvil la fila se desplaza en horizontal)
function revealActive(behavior = 'smooth') {
  const i = tabs.value.findIndex((tab) => tab.id === activeListId.value)
  tabEls.value[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior })
}
onMounted(() => revealActive('instant'))
watch(activeListId, () => nextTick(() => revealActive()))

// Patrón de pestañas WAI-ARIA: flechas / Inicio / Fin mueven y activan
function onTabKeydown(e, index) {
  if (e.key === 'F2' && tabs.value[index].id !== ALL_LISTS) {
    e.preventDefault()
    return startRename(tabs.value[index].id)
  }
  const last = tabs.value.length - 1
  const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }[e.key]
  if (next === undefined) return
  e.preventDefault()
  const id = tabs.value[(next + tabs.value.length) % tabs.value.length].id
  store.setActiveList(id)
  focusTab(id)
}

// ---- Crear ----
const creating = ref(false)
const newName = ref('')
const vFocus = { mounted: (el) => el.focus() }

function startCreate() {
  newName.value = ''
  creating.value = true
}
function commitCreate() {
  if (!creating.value) return
  creating.value = false
  if (!newName.value.trim()) return
  const id = store.addList(newName.value)
  store.setActiveList(id)
  focusTab(id)
}
function cancelCreate() {
  creating.value = false
}

// ---- Renombrar (doble clic, F2 o desde el menú) ----
const renamingId = ref(null)
const renameDraft = ref('')

function startRename(id) {
  const list = state.lists.find((l) => l.id === id)
  if (!list) return
  closeMenu()
  store.setActiveList(id)
  renameDraft.value = listDisplayName(list, t)
  renamingId.value = id
}
function commitRename() {
  const id = renamingId.value
  if (id === null) return
  renamingId.value = null
  store.renameList(id, renameDraft.value)
  focusTab(id)
}
function cancelRename() {
  const id = renamingId.value
  renamingId.value = null
  focusTab(id)
}

// ---- Menú de la lista activa: color y borrar ----
const {
  open: menuOpen,
  root: menuRoot,
  toggleBtn: menuBtn,
  toggle: toggleMenu,
  close: closeMenu,
  onOptionKeydown,
  setOption,
} = usePopover(() => Math.max(0, LIST_COLORS.indexOf(activeList.value?.color)), {
  initialFocus: () => menuName.value,
})

// Nombre en el menú: cada cambio se aplica al momento en la pestaña. Un campo vacío no
// borra el nombre: la pestaña conserva el último válido y el campo lo recupera al salir.
const menuName = ref(null)
const menuNameDraft = ref('')
watch(menuOpen, (isOpen) => {
  if (isOpen && activeList.value) menuNameDraft.value = listDisplayName(activeList.value, t)
})
function onMenuNameInput() {
  if (activeList.value) store.renameList(activeList.value.id, menuNameDraft.value)
}
function onMenuNameBlur() {
  if (activeList.value && !menuNameDraft.value.trim()) menuNameDraft.value = listDisplayName(activeList.value, t)
}

async function deleteActive() {
  const list = activeList.value
  if (!list) return
  closeMenu()
  const n = state.todos.filter((todo) => todo.listId === list.id).length
  const name = listDisplayName(list, t)
  if (await dialog.confirm(t('confirmDeleteList', { name, n, all: t('listAll') }, n))) {
    store.deleteList(list.id)
    focusTab(ALL_LISTS)
  } else {
    menuBtn.value?.focus()
  }
}
</script>

<template>
  <div class="list-bar">
    <!-- contenedor que se desplaza en horizontal: las pestañas y el botón de crear -->
    <div class="list-tabs">
      <div v-if="multi" class="list-tablist" role="tablist" :aria-label="t('lists')">
      <template v-for="(tab, i) in tabs" :key="tab.id">
        <input
          v-if="renamingId === tab.id"
          v-model="renameDraft"
          v-focus
          class="list-tab list-tab-input"
          :maxlength="LIST_NAME_MAX"
          :aria-label="t('listRename')"
          @keydown.enter.prevent="commitRename"
          @keydown.esc.prevent="cancelRename"
          @blur="commitRename">
        <button
          v-else
          :id="`list-tab-${tab.id}`"
          :ref="(el) => (tabEls[i] = el)"
          type="button"
          role="tab"
          class="list-tab"
          :data-color="tab.color === undefined ? null : tab.color ?? ''"
          aria-controls="todo-panel"
          :aria-selected="activeListId === tab.id"
          :tabindex="activeListId === tab.id ? 0 : -1"
          @click="store.setActiveList(tab.id)"
          @dblclick="tab.id !== ALL_LISTS && startRename(tab.id)"
          @keydown="onTabKeydown($event, i)">
          <span class="list-tab-name">{{ tab.name }}</span>
          <template v-if="tab.count">
            <span class="list-tab-count" aria-hidden="true">{{ tab.count }}</span>
            <span class="sr-only">, {{ t('remaining', tab.count) }}</span>
          </template>
        </button>
      </template>
      </div>

      <input
        v-if="creating"
        v-model="newName"
        v-focus
        class="list-tab list-tab-input"
        :maxlength="LIST_NAME_MAX"
        :placeholder="t('listNamePlaceholder')"
        :aria-label="t('listNew')"
        @keydown.enter.prevent="commitCreate"
        @keydown.esc.prevent="cancelCreate"
        @blur="commitCreate">
      <button
        v-else
        type="button"
        class="list-tab list-icon-btn"
        :class="{ 'list-new': !multi }"
        :aria-label="multi ? t('listNew') : null"
        :title="t('listNew')"
        @click="startCreate">
        <AppIcon name="plus" />
        <span v-if="!multi">{{ t('listNew') }}</span>
      </button>
    </div>

    <div v-if="activeList" ref="menuRoot" class="list-menu-wrap">
      <button
        ref="menuBtn"
        type="button"
        class="list-tab list-icon-btn"
        :aria-label="`${t('listOptions')}: ${listDisplayName(activeList, t)}`"
        :title="t('listOptions')"
        aria-haspopup="true"
        aria-controls="list-menu"
        :aria-expanded="menuOpen"
        @click="toggleMenu">
        <AppIcon name="more" />
      </button>
      <Transition name="pop">
        <div v-if="menuOpen" id="list-menu" class="list-menu animated popIn">
          <input
            ref="menuName"
            v-model="menuNameDraft"
            class="list-menu-name"
            :maxlength="LIST_NAME_MAX"
            :aria-label="t('listName')"
            @input="onMenuNameInput"
            @blur="onMenuNameBlur"
            @keydown.enter.prevent="closeMenu({ focusToggle: true })">
          <div class="list-colors" role="radiogroup" :aria-label="t('listColor')">
            <button
              v-for="(c, i) in LIST_COLORS"
              :key="c"
              :ref="(el) => setOption(el, i)"
              type="button"
              role="radio"
              class="list-color"
              :aria-checked="activeList.color === c"
              :aria-label="t(`color_${c}`)"
              :title="t(`color_${c}`)"
              :tabindex="(activeList.color ?? LIST_COLORS[0]) === c ? 0 : -1"
              @click="store.setListColor(activeList.id, c)"
              @keydown="onOptionKeydown($event, i)">
              <span class="list-swatch" :data-color="c" aria-hidden="true"></span>
            </button>
          </div>
          <button
            type="button"
            class="list-menu-item list-menu-danger"
            @click="deleteActive">
            {{ t('listDelete') }}
          </button>
        </div>
      </Transition>
    </div>
  </div>
</template>
