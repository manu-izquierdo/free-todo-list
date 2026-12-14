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

function detect() {
  let saved
  try {
    saved = localStorage.getItem(LANG_KEY) || localStorage.getItem(LEGACY_LANG_KEY)
  } catch {}
  const code = (saved || navigator.language || DEFAULT_LANG).split('-')[0].toLowerCase()
  return code in messages ? code : DEFAULT_LANG
}

export const i18n = createI18n({
  legacy: false,
  locale: detect(),
  fallbackLocale: DEFAULT_LANG,
  messages,
})
