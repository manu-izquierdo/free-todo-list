import { shallowRef } from 'vue'
import { useLang } from './useLang'

// Sustituye a los window.alert / window.confirm reescritos del original:
// una sola ventana a la vez; si llegan varias, se encolan.
const current = shallowRef(null)
const queue = []

function open(dialog) {
  return new Promise((resolve) => {
    queue.push({ ...dialog, resolve })
    if (!current.value) current.value = queue.shift()
  })
}

function close(result) {
  const dialog = current.value
  if (!dialog) return
  current.value = queue.shift() ?? null
  dialog.resolve(result)
}

export function useDialog() {
  const { t } = useLang()
  return {
    current,
    close,
    alert: (message, title = t('alertTitle')) => open({ type: 'alert', message, title }),
    confirm: (message, title = t('confirmTitle')) => open({ type: 'confirm', message, title }),
  }
}
