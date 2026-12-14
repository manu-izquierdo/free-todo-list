import { watchEffect } from 'vue'
import { i18n, LANG_KEY } from '../i18n'

// Envoltorio fino sobre vue-i18n: un solo sitio para cambiar de idioma y mantener
// <html lang> y el título de la página al día.
const { locale, t, tm, rt } = i18n.global

const HTML_LANG = { zh: 'zh-CN' }

watchEffect(() => {
  document.documentElement.lang = HTML_LANG[locale.value] ?? locale.value
  document.title = t('pageTitle')
})

/** Lista de textos (p. ej. los consejos de la lista vacía). */
function tl(key) {
  return tm(key).map((m) => rt(m))
}

function setLang(code) {
  locale.value = code
  try {
    localStorage.setItem(LANG_KEY, code)
  } catch {}
}

export function useLang() {
  return { lang: locale, t, tl, setLang }
}
