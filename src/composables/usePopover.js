import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Panel desplegable con una lista de opciones de selección única (radio), como el
 * selector de temas o el de idioma.
 * - Al abrir, el foco va a la opción marcada (activeIndex()), o a initialFocus() si se da.
 * - Flechas / Inicio / Fin mueven el foco (roving tabindex); Enter o espacio eligen,
 *   porque las opciones son <button>.
 * - Esc cierra y devuelve el foco al botón; un clic fuera cierra.
 */
export function usePopover(activeIndex, { initialFocus } = {}) {
  const open = ref(false)
  const root = ref(null)
  const toggleBtn = ref(null)
  const options = ref([])

  async function openPanel() {
    open.value = true
    await nextTick()
    ;(initialFocus?.() ?? options.value[activeIndex()])?.focus()
  }

  function close({ focusToggle = false } = {}) {
    open.value = false
    if (focusToggle) toggleBtn.value?.focus()
  }

  function toggle() {
    open.value ? close() : openPanel()
  }

  function onOptionKeydown(e, index) {
    const count = options.value.length
    const next = { ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: count - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    options.value[(next + count) % count]?.focus()
  }

  /** Para usar en :ref de cada opción del v-for. */
  function setOption(el, index) {
    options.value[index] = el
  }

  function onEscape(e) {
    if (e.key === 'Escape' && open.value) close({ focusToggle: true })
  }

  function onPointerDown(e) {
    if (open.value && !root.value.contains(e.target)) close()
  }

  onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onEscape)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onEscape)
  })

  return { open, root, toggleBtn, toggle, close, onOptionKeydown, setOption }
}
