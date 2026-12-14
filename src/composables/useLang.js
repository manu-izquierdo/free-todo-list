import { ref, watchEffect } from 'vue'
import en from '../i18n/en.json'
import zh from '../i18n/zh.json'

// Fase 1: solo los dos idiomas del original (inglés y chino), sin redirección entre páginas.
// En la fase 5 esto se sustituye por vue-i18n con 5 idiomas.
const messages = { en, zh }
const LANG_KEY = 'lang'
const LEGACY_LANG_KEY = 'uiineed-todos-lang'

function detect() {
  const saved = localStorage.getItem(LANG_KEY) || localStorage.getItem(LEGACY_LANG_KEY)
  const code = (saved || navigator.language || 'en').split('-')[0].toLowerCase()
  return code in messages ? code : 'en'
}

const lang = ref(detect())

watchEffect(() => {
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en'
  document.title = messages[lang.value].pageTitle
})

function t(key, params = {}) {
  const msg = messages[lang.value][key] ?? messages.en[key] ?? key
  if (typeof msg !== 'string') return msg
  return msg.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? '')
}

function setLang(code) {
  lang.value = code
  localStorage.setItem(LANG_KEY, code)
}

export function useLang() {
  return { lang, t, setLang }
}
