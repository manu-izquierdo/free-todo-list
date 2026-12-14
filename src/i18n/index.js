import { createI18n } from 'vue-i18n'
import es from './es.json'
import en from './en.json'
import zh from './zh.json'
import de from './de.json'
import fr from './fr.json'

// Los JSON se precompilan en el build (@intlify/unplugin-vue-i18n): se usa la versión
// de vue-i18n sin compilador, más ligera y sin eval.
export const DEFAULT_LANG = 'es'
export const LANG_KEY = 'lang'
const LEGACY_LANG_KEY = 'uiineed-todos-lang' // clave del proyecto original

const messages = { es, en, zh, de, fr }

// Nombre de cada idioma en su propio idioma (no se traduce)
export const LANGS = [
  { code: 'es', name: 'Español' },
  { code: 'en', name: 'English' },
  { code: 'zh', name: '中文' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
]

// Primero el idioma guardado; si no, el primero de los preferidos del navegador que
// tengamos; si ninguno, español.
function detect() {
  let saved
  try {
    saved = localStorage.getItem(LANG_KEY) || localStorage.getItem(LEGACY_LANG_KEY)
  } catch {}
  const candidates = [saved, ...(navigator.languages ?? []), navigator.language]
  for (const c of candidates) {
    const code = c?.split('-')[0].toLowerCase()
    if (code && code in messages) return code
  }
  return DEFAULT_LANG
}

export const i18n = createI18n({
  legacy: false,
  locale: detect(),
  fallbackLocale: DEFAULT_LANG,
  messages,
})
