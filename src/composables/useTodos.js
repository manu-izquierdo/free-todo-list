import { reactive, ref, watch } from 'vue'

// Claves de localStorage
export const STORAGE_KEY = 'todos-v2'
export const LEGACY_KEY = 'uiineed-todos' // formato del original (array de tareas)
export const LEGACY_BACKUP_KEY = 'uiineed-todos-backup' // copia intacta del original tras migrar
export const LEGACY_SLOGAN_KEY = 'uiineed-slogan'
export const ACTIVE_LIST_KEY = 'active-list' // pestaña elegida (estado de la interfaz, no datos)
export const SORT_KEY = 'sort' // 'manual' | 'priority' (estado de la interfaz)

// Lista general: siempre existe, es la primera y nunca sale como pestaña. Guarda las tareas
// que no están en ninguna lista creada por el usuario (se ven en "Todas") y recibe las de
// una lista borrada. El id se conserva por compatibilidad con los datos ya guardados.
export const DEFAULT_LIST_ID = 'personal'
const DEFAULT_LIST_NAME = 'Personal'
export const ALL_LISTS = 'all' // pestaña "Todas"
// Nombres de color: cada tema define el tono exacto con --list-<color>
export const LIST_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple']
export const LIST_NAME_MAX = 40
export const PRIORITIES = ['low', 'med', 'high']
const DUE_RE = /^\d{4}-\d{2}-\d{2}$/

// crypto.randomUUID solo existe en contextos seguros (https / localhost)
function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
}

function defaultList(now = Date.now()) {
  return { id: DEFAULT_LIST_ID, name: DEFAULT_LIST_NAME, color: null, createdAt: now }
}

function emptyState() {
  return { version: 2, lists: [defaultList()], todos: [], slogan: null }
}

function toTimestamp(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

// Convierte una tarea cualquiera (formato antiguo o v2) en una tarea v2 válida, con id nuevo.
function normalizeTodo(raw, { listIds, fallbackListId, now }) {
  if (!raw || typeof raw !== 'object') return null
  if (raw.title === undefined || raw.title === null) return null
  const completed = !!raw.completed
  return {
    id: uid(),
    title: String(raw.title),
    listId: listIds.has(raw.listId) ? raw.listId : fallbackListId,
    completed,
    removed: !!raw.removed,
    priority: PRIORITIES.includes(raw.priority) ? raw.priority : null,
    due: typeof raw.due === 'string' && DUE_RE.test(raw.due) ? raw.due : null,
    order: 0,
    createdAt: toTimestamp(raw.createdAt) ?? now,
    completedAt: completed ? toTimestamp(raw.completedAt) ?? now : null,
  }
}

function normalizeList(raw, now) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id) return null
  return {
    id: raw.id,
    name: typeof raw.name === 'string' && raw.name ? raw.name : DEFAULT_LIST_NAME,
    color: LIST_COLORS.includes(raw.color) ? raw.color : null,
    createdAt: toTimestamp(raw.createdAt) ?? now,
  }
}

/**
 * Acepta el formato antiguo (array de tareas) o el v2 ({ version: 2, lists, todos, slogan })
 * y devuelve { lists, todos, slogan } normalizados. Lanza un error si no reconoce el formato.
 * Las tareas con una lista desconocida van a fallbackListId (al importar: la lista visible)
 * o, si no se da, a la primera lista; sin ninguna lista se crea "Personal".
 * knownListIds: listas que ya existen en la app (al importar).
 */
export function parseData(data, { fallbackListId = null, knownListIds = [] } = {}) {
  const now = Date.now()
  let rawLists = []
  let rawTodos
  let slogan = null

  if (Array.isArray(data)) {
    rawTodos = data
  } else if (data && typeof data === 'object' && Array.isArray(data.todos)) {
    rawLists = Array.isArray(data.lists) ? data.lists : []
    rawTodos = data.todos
    slogan = typeof data.slogan === 'string' ? data.slogan : null
  } else {
    throw new Error('Unrecognized data format')
  }

  let lists = rawLists.map((l) => normalizeList(l, now)).filter(Boolean)
  if (!fallbackListId) {
    // al cargar: la lista general va siempre la primera (se crea si falta)
    const general = lists.find((l) => l.id === DEFAULT_LIST_ID) ?? defaultList(now)
    lists = [general, ...lists.filter((l) => l !== general)]
  }
  const listIds = new Set([...knownListIds, ...lists.map((l) => l.id)])
  const fallback = fallbackListId ?? lists[0].id

  const todos = rawTodos
    .map((t, i) => ({ t, i }))
    // respeta el orden manual guardado; las tareas sin "order" (formato antiguo) mantienen su posición
    .sort((a, b) => (a.t?.order ?? a.i) - (b.t?.order ?? b.i))
    .map(({ t }) => normalizeTodo(t, { listIds, fallbackListId: fallback, now }))
    .filter(Boolean)

  return { lists, todos, slogan }
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw !== null) {
    try {
      return { version: 2, ...parseData(JSON.parse(raw)) }
    } catch (err) {
      // No perder nunca datos: se aparta el contenido ilegible antes de empezar de cero.
      console.error('todos-v2 ilegible, se guarda copia en todos-v2-corrupt', err)
      localStorage.setItem(STORAGE_KEY + '-corrupt', raw)
      return emptyState()
    }
  }

  const legacyRaw = localStorage.getItem(LEGACY_KEY)
  if (legacyRaw !== null) {
    let state
    try {
      state = { version: 2, ...parseData(JSON.parse(legacyRaw)) }
    } catch (err) {
      console.error('No se pudo migrar uiineed-todos', err)
      state = emptyState()
    }
    // el original solo guardaba las tareas no borradas; la papelera no se persistía
    state.slogan = localStorage.getItem(LEGACY_SLOGAN_KEY) || null
    localStorage.setItem(LEGACY_BACKUP_KEY, legacyRaw)
    localStorage.removeItem(LEGACY_KEY)
    save(state)
    return state
  }

  return emptyState()
}

function save(s) {
  s.todos.forEach((todo, i) => {
    if (todo.order !== i) todo.order = i
  })
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: 2, lists: s.lists, todos: s.todos, slogan: s.slogan }),
  )
}

// Estado único compartido por toda la app
const state = reactive(load())

/** ¿Es una lista creada por el usuario (con pestaña)? La general no lo es. */
function isUserList(id) {
  return id !== DEFAULT_LIST_ID && state.lists.some((l) => l.id === id)
}
watch(state, () => save(state), { deep: true })

// Lista visible: "all" o el id de una lista. Si la guardada ya no existe, vuelve a "Todas".
function loadActiveList() {
  let saved
  try {
    saved = localStorage.getItem(ACTIVE_LIST_KEY)
  } catch {}
  return isUserList(saved) ? saved : ALL_LISTS
}
const activeListId = ref(loadActiveList())
watch(activeListId, (id) => {
  try {
    localStorage.setItem(ACTIVE_LIST_KEY, id)
  } catch {}
})

// Atajos de prioridad al escribir ("Pagar alquiler !alta"). Se aceptan en los 5 idiomas,
// sin distinguir mayúsculas ni tildes.
const PRIORITY_WORDS = {
  high: ['alta', 'high', 'hoch', 'haute', '高'],
  med: ['media', 'medium', 'med', 'mittel', 'moyenne', '中'],
  low: ['baja', 'low', 'niedrig', 'basse', '低'],
}
const fold = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const WORD_TO_PRIORITY = Object.fromEntries(
  Object.entries(PRIORITY_WORDS).flatMap(([p, words]) => words.map((w) => [fold(w), p])),
)

/** Quita del título los atajos de prioridad reconocidos y devuelve { title, priority }. */
export function parseQuickPriority(text) {
  let priority = null
  const title = text.replace(/(^|\s)!(\S+)(?=\s|$)/g, (match, space, word) => {
    const p = WORD_TO_PRIORITY[fold(word)]
    if (!p) return match // "!hola" no es un atajo: se queda en el título
    priority = p // si hay varios, gana el último
    return '' // fuera el atajo y el espacio que lo precede
  })
  // sin atajos, el texto queda tal cual
  return priority ? { title: title.trim(), priority } : { title: text.trim() === '' ? '' : text, priority }
}

/** Nombre para mostrar: la lista por defecto sin renombrar sale traducida. */
export function listDisplayName(list, t) {
  return list.id === DEFAULT_LIST_ID && list.name === DEFAULT_LIST_NAME ? t('listPersonal') : list.name
}

// Orden de la vista: el manual (arrastrar) o por prioridad. Solo cambia cómo se muestra,
// nunca el orden guardado.
export const SORT_MODES = ['manual', 'priority']
function loadSort() {
  let saved
  try {
    saved = localStorage.getItem(SORT_KEY)
  } catch {}
  return SORT_MODES.includes(saved) ? saved : 'manual'
}
const sortMode = ref(loadSort())
watch(sortMode, (mode) => {
  try {
    localStorage.setItem(SORT_KEY, mode)
  } catch {}
})

const PRIORITY_RANK = { high: 0, med: 1, low: 2 }
/** Alta → media → baja → sin prioridad; dentro de cada nivel, el orden manual (sort estable). */
export function sortByPriority(todos) {
  return [...todos].sort((a, b) => (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3))
}

/** ¿La tarea pertenece a la lista indicada? ("all" incluye todas) */
export function inList(todo, listId) {
  return listId === ALL_LISTS || todo.listId === listId
}

// Saca la tarea de su posición y la pone la primera (la papelera muestra primero lo último borrado).
function moveToFront(todos) {
  const set = new Set(todos)
  state.todos = [...todos, ...state.todos.filter((t) => !set.has(t))]
}

function complete(todo) {
  todo.completed = true
  todo.completedAt = Date.now()
}

export function useTodos() {
  return {
    state,
    activeListId,
    sortMode,

    setSortMode(mode) {
      if (SORT_MODES.includes(mode)) sortMode.value = mode
    },

    setActiveList(id) {
      activeListId.value = isUserList(id) ? id : ALL_LISTS
    },

    // Va a la lista visible; desde "Todas", a la general
    addTodo(title, { priority = null, listId = activeListId.value } = {}) {
      state.todos.unshift({
        id: uid(),
        title,
        listId: state.lists.some((l) => l.id === listId) ? listId : state.lists[0].id,
        completed: false,
        removed: false,
        priority: PRIORITIES.includes(priority) ? priority : null,
        due: null,
        order: 0,
        createdAt: Date.now(),
        completedAt: null,
      })
    },

    markAsCompleted: complete,

    markAsUncompleted(todo) {
      todo.completed = false
      todo.completedAt = null
    },

    // Las acciones en bloque solo tocan la lista indicada (por defecto, la visible)
    markAllAsCompleted(listId = activeListId.value) {
      state.todos.forEach((t) => {
        if (inList(t, listId) && !t.removed && !t.completed) complete(t)
      })
    },

    removeTodo(todo) {
      todo.removed = true
      moveToFront([todo])
    },

    restoreTodo(todo) {
      todo.removed = false
      moveToFront([todo])
    },

    // Borrar para siempre (solo desde la papelera)
    purgeTodo(todo) {
      state.todos = state.todos.filter((t) => t !== todo)
    },

    emptyTrash(listId = activeListId.value) {
      state.todos = state.todos.filter((t) => !(t.removed && inList(t, listId)))
    },

    clearCompleted(listId = activeListId.value) {
      const done = state.todos.filter((t) => inList(t, listId) && !t.removed && t.completed)
      done.forEach((t) => (t.removed = true))
      moveToFront(done)
    },

    clearAll(listId = activeListId.value) {
      const active = state.todos.filter((t) => inList(t, listId) && !t.removed)
      active.forEach((t) => (t.removed = true))
      moveToFront(active)
    },

    setTitle(todo, title) {
      todo.title = title
    },

    setPriority(todo, priority) {
      todo.priority = PRIORITIES.includes(priority) ? priority : null
    },

    // Drag & drop: coloca "source" justo antes o después de "target". Si ya está ahí no
    // toca nada, para no provocar renders (ni saltos) mientras se arrastra.
    placeTodo(source, target, after) {
      if (source === target) return
      const rest = state.todos.filter((t) => t !== source)
      const at = rest.indexOf(target)
      if (at === -1 || !state.todos.includes(source)) return
      const to = after ? at + 1 : at
      if (state.todos.indexOf(source) === to) return
      rest.splice(to, 0, source)
      state.todos.splice(0, state.todos.length, ...rest)
    },

    // ---- Listas ----

    /** Crea una lista con el primer color libre y devuelve su id. */
    addList(name) {
      const used = new Set(state.lists.map((l) => l.color))
      const color = LIST_COLORS.find((c) => !used.has(c)) ?? LIST_COLORS[state.lists.length % LIST_COLORS.length]
      const list = { id: uid(), name: name.trim().slice(0, LIST_NAME_MAX), color, createdAt: Date.now() }
      state.lists.push(list)
      return list.id
    },

    renameList(id, name) {
      const list = state.lists.find((l) => l.id === id)
      const clean = name.trim().slice(0, LIST_NAME_MAX)
      if (list && clean) list.name = clean
    },

    setListColor(id, color) {
      const list = state.lists.find((l) => l.id === id)
      if (list) list.color = LIST_COLORS.includes(color) ? color : null
    },

    /**
     * Borra una lista del usuario; sus tareas (también las de la papelera) vuelven a la
     * general, así que nunca se pierden. La general no se puede borrar.
     */
    deleteList(id) {
      if (!isUserList(id)) return
      state.todos.forEach((t) => {
        if (t.listId === id) t.listId = DEFAULT_LIST_ID
      })
      state.lists = state.lists.filter((l) => l.id !== id)
      if (activeListId.value === id) activeListId.value = ALL_LISTS
    },

    setSlogan(slogan) {
      state.slogan = slogan || null
    },

    exportData() {
      return { version: 2, lists: state.lists, todos: state.todos, slogan: state.slogan }
    },

    // Igual que el original: lo importado se añade al final de lo que ya hay
    importData(data) {
      // lo que no traiga lista (p. ej. el formato antiguo) va a la lista visible o a la primera
      const fallbackListId = activeListId.value !== ALL_LISTS ? activeListId.value : state.lists[0].id
      const parsed = parseData(data, { fallbackListId, knownListIds: state.lists.map((l) => l.id) })
      const known = new Set(state.lists.map((l) => l.id))
      parsed.lists.forEach((l) => {
        if (!known.has(l.id)) state.lists.push(l)
      })
      state.todos.push(...parsed.todos)
      return parsed.todos.length
    },
  }
}
