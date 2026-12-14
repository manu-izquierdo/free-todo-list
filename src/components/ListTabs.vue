<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useLang } from '../composables/useLang'
import { ALL_LISTS, listDisplayName, useTodos } from '../composables/useTodos'

const { t } = useLang()
const store = useTodos()
const { state, activeListId } = store

// Pestañas: "Todas" + las listas, con el número de tareas pendientes de cada una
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
    ...state.lists.map((l) => ({ id: l.id, name: listDisplayName(l, t), color: l.color, count: pending[l.id] ?? 0 })),
  ]
})

const tabEls = ref([])

// La pestaña activa siempre a la vista (en móvil la fila se desplaza en horizontal)
function revealActive(behavior = 'smooth') {
  const i = tabs.value.findIndex((tab) => tab.id === activeListId.value)
  tabEls.value[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior })
}
onMounted(() => revealActive('instant'))
watch(activeListId, () => nextTick(() => revealActive()))

// Patrón de pestañas WAI-ARIA: flechas / Inicio / Fin mueven y activan
async function onKeydown(e, index) {
  const last = tabs.value.length - 1
  const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }[e.key]
  if (next === undefined) return
  e.preventDefault()
  const i = (next + tabs.value.length) % tabs.value.length
  store.setActiveList(tabs.value[i].id)
  await nextTick()
  tabEls.value[i]?.focus()
}
</script>

<template>
  <div class="list-tabs" role="tablist" :aria-label="t('lists')">
    <button
      v-for="(tab, i) in tabs"
      :id="`list-tab-${tab.id}`"
      :key="tab.id"
      :ref="(el) => (tabEls[i] = el)"
      type="button"
      role="tab"
      class="list-tab"
      aria-controls="todo-panel"
      :aria-selected="activeListId === tab.id"
      :tabindex="activeListId === tab.id ? 0 : -1"
      @click="store.setActiveList(tab.id)"
      @keydown="onKeydown($event, i)">
      <span v-if="tab.color !== undefined" class="list-dot" :data-color="tab.color" aria-hidden="true"></span>
      <span class="list-tab-name">{{ tab.name }}</span>
      <template v-if="tab.count">
        <span class="list-tab-count" aria-hidden="true">{{ tab.count }}</span>
        <span class="sr-only">, {{ t('remaining', tab.count) }}</span>
      </template>
    </button>
  </div>
</template>
