import { watchEffect } from 'vue'
import { i18n, LANG_KEY, LANG_IN_PATH } from '../i18n'

// Envoltorio fino sobre vue-i18n: un solo sitio para cambiar de idioma y mantener
// <html lang> al día (el título de la pestaña es siempre «ToDo.», ya viene en el HTML).
const { locale, t, tm, rt } = i18n.global

const HTML_LANG = { zh: 'zh-CN' }

watchEffect(() => {
  document.documentElement.lang = HTML_LANG[locale.value] ?? locale.value
})

/** Lista de textos (p. ej. los consejos de la lista vacía). */
function tl(key) {
  return tm(key).map((m) => rt(m))
}

// Cambiar de idioma es ir a su página (/en/, /de/…): así el contenido indexable, el
// <head> y la URL coinciden con el idioma. Las tareas siguen ahí (mismo localStorage).
function setLang(code) {
  try {
    localStorage.setItem(LANG_KEY, code)
  } catch {}
  const { pathname, search, hash } = location
  const target = LANG_IN_PATH.test(pathname)
    ? pathname.replace(LANG_IN_PATH, `/${code}/`)
    : `${pathname.replace(/[^/]*$/, '')}${code}/`
  if (target === pathname) return
  location.assign(target + search + hash)
}

export function useLang() {
  return { lang: locale, t, tl, setLang }
}
