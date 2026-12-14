import { ref, watch } from 'vue'

// Para añadir un tema: crea styles/themes/<id>.scss con [data-theme="<id>"] { …tokens… }
// y añádelo aquí. `dark` indica si es un tema oscuro (lo usa la detección del sistema).
export const THEMES = [
  { id: 'minimal', dark: false },
  { id: 'minimal-dark', dark: true },
  { id: 'neobrutal', dark: false },
  { id: 'neobrutal-dark', dark: true },
  { id: 'frost', dark: false },
  { id: 'frost-dark', dark: true },
  { id: 'liquid-glass', dark: false },
  { id: 'liquid-glass-dark', dark: true },
  { id: 'pixel', dark: true },
]

// Tema por defecto según prefers-color-scheme.
// Mantener en sincronía con el script inline de index.html.
export const DEFAULT_LIGHT = 'minimal'
export const DEFAULT_DARK = 'minimal-dark'

const STORAGE_KEY = 'theme'
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

const isValid = (id) => THEMES.some((t) => t.id === id)
const systemTheme = () => (darkQuery.matches ? DEFAULT_DARK : DEFAULT_LIGHT)

function readSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isValid(saved) ? saved : null
  } catch {
    return null
  }
}

const saved = ref(readSaved()) // null = seguir al sistema
const theme = ref(saved.value ?? systemTheme())

function apply(id) {
  document.documentElement.dataset.theme = id
}

watch(theme, apply, { immediate: true })

// Si el usuario no ha elegido tema, sigue los cambios claro/oscuro del sistema
darkQuery.addEventListener('change', () => {
  if (!saved.value) setTheme(systemTheme(), { persist: false })
})

/** Cambia de tema con View Transitions si el navegador lo soporta. */
export function setTheme(id, { persist = true } = {}) {
  if (!isValid(id) || id === theme.value) {
    if (persist && isValid(id)) save(id)
    return
  }
  if (persist) save(id)
  if (document.startViewTransition && !reducedMotion.matches) {
    document.startViewTransition(() => {
      theme.value = id
      apply(id) // aplicar ya, dentro de la transición, sin esperar al watcher
    })
  } else {
    theme.value = id
  }
}

function save(id) {
  saved.value = id
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // sin localStorage (modo privado estricto): el tema dura solo esta sesión
  }
}

export function useTheme() {
  return { theme, themes: THEMES, setTheme }
}
