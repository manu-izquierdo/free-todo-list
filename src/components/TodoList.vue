<script setup>
import { computed, ref } from 'vue'
import TodoItem from './TodoItem.vue'
import { useTodos, DEFAULT_LIST_ID } from '../composables/useTodos'

const props = defineProps({
  todos: { type: Array, required: true },
  // 1 = las tareas aparecen escalonadas (150 ms entre una y otra); 0 = aparece al instante
  delayFactor: { type: Number, default: 1 },
  // en la vista "Todas", cada tarea muestra el punto de color de su lista
  showList: { type: Boolean, default: false },
  // con el orden por prioridad no se puede arrastrar: el orden lo marca la prioridad
  sortable: { type: Boolean, default: true },
})
const emit = defineEmits(['update:delayFactor'])

const store = useTodos()
const listsById = computed(() => Object.fromEntries(store.state.lists.map((l) => [l.id, l])))
const editedTodo = ref(null) // { id, title } con el título original para poder cancelar

function startEdit(todo) {
  editedTodo.value = { id: todo.id, title: todo.title }
}

function editDone(todo) {
  if (todo.title.trim() === '') store.removeTodo(todo)
  editedTodo.value = null
}

function cancelEdit(todo) {
  store.setTitle(todo, editedTodo.value.title)
  editedTodo.value = null
}

// Drag & drop (solo escritorio, como el original)
let dragged = null
function dragstart(e, todo) {
  dragged = todo
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('text/plain', '') // Firefox no arranca el arrastre sin datos
}
function dragenter(e, todo) {
  e.preventDefault()
  if (dragged && dragged !== todo) store.moveTodo(dragged, todo)
}
function dragend() {
  dragged = null
}

// Animación de entrada escalonada (hooks JS del original)
function beforeEnter(el) {
  el.classList.add('drag-enter-active')
}
function enter(el, done) {
  setTimeout(() => {
    emit('update:delayFactor', 1)
    el.classList.remove('drag-enter-active')
    el.classList.add('drag-enter-to')
    let finished = false
    const end = () => {
      if (finished) return
      finished = true
      el.removeEventListener('transitionend', end)
      done()
    }
    el.addEventListener('transitionend', end)
    setTimeout(end, 600) // por si no llega transitionend (p. ej. pestaña en segundo plano)
  }, Number(el.dataset.delay) || 0)
}
function afterEnter(el) {
  el.classList.remove('drag-enter-to')
}
</script>

<template>
  <transition-group
    tag="ul"
    class="todo-list"
    :css="false"
    appear
    @before-enter="beforeEnter"
    @enter="enter"
    @after-enter="afterEnter"
    @dragover.prevent
    @drop.prevent>
    <TodoItem
      v-for="(todo, index) in props.todos"
      :key="todo.id"
      :todo="todo"
      :sortable="props.sortable"
      :list="props.showList && todo.listId !== DEFAULT_LIST_ID ? listsById[todo.listId] : null"
      :editing="editedTodo !== null && editedTodo.id === todo.id"
      :data-delay="index * 150 * delayFactor"
      @dragstart="dragstart($event, todo)"
      @dragenter="dragenter($event, todo)"
      @dragend="dragend"
      @complete="store.markAsCompleted(todo)"
      @uncomplete="store.markAsUncompleted(todo)"
      @remove="store.removeTodo(todo)"
      @restore="store.restoreTodo(todo)"
      @edit="startEdit(todo)"
      @update-title="store.setTitle(todo, $event)"
      @update-priority="store.setPriority(todo, $event)"
      @edit-done="editDone(todo)"
      @edit-cancel="cancelEdit(todo)" />
  </transition-group>
</template>
