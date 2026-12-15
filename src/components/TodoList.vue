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

// Drag & drop (solo escritorio, como el original). La tarea se coloca antes o después de la
// que está bajo el puntero según en qué mitad esté: así no rebota cuando, tras moverse, el
// puntero queda encima de otra tarea (lo que pasaba al reordenar en cada dragenter).
const dragged = ref(null)
function dragstart(e, todo) {
  dragged.value = todo
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('text/plain', '') // Firefox no arranca el arrastre sin datos
}
function dragover(e, todo) {
  if (!dragged.value) return
  e.preventDefault()
  e.dataTransfer.dropEffect = 'move'
  if (dragged.value === todo) return
  const box = e.currentTarget.getBoundingClientRect()
  store.placeTodo(dragged.value, todo, e.clientY > box.top + box.height / 2)
}
function dragend() {
  dragged.value = null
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

// Salida (borrar, restaurar, cambiar de filtro): la tarea se fija donde está, se desliza a un
// lado y se funde, mientras las demás se recolocan (.drag-move).
function leave(el, done) {
  el.style.width = `${el.offsetWidth}px`
  el.classList.add('drag-leave-active')
  let finished = false
  const end = (e) => {
    if (finished || (e && e.target !== el)) return
    finished = true
    el.removeEventListener('transitionend', end)
    done()
  }
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('drag-leave-to')))
  el.addEventListener('transitionend', end)
  setTimeout(end, 700)
}
</script>

<template>
  <transition-group
    tag="ul"
    class="todo-list"
    :class="{ 'is-dragging': dragged }"
    name="drag"
    :css="false"
    appear
    @before-enter="beforeEnter"
    @enter="enter"
    @after-enter="afterEnter"
    @leave="leave"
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
      :class="{ dragging: dragged === todo }"
      @dragstart="dragstart($event, todo)"
      @dragenter.prevent
      @dragover="dragover($event, todo)"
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
