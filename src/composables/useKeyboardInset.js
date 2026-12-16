// Teclado virtual: en Android basta con interactive-widget=resizes-content (index.html), que
// encoge la página al abrirlo. Safari en iOS no lo hace y el campo fijo de abajo quedaría
// tapado: aquí se mide cuánto ocupa el teclado con visualViewport y se escribe en --kb.
export function useKeyboardInset() {
  const vv = window.visualViewport
  if (!vv) return
  const root = document.documentElement
  const update = () => {
    // con zoom de pellizco el visor también encoge: eso no es el teclado
    const kb = Math.abs(vv.scale - 1) < 0.01 ? window.innerHeight - vv.height - vv.offsetTop : 0
    root.style.setProperty('--kb', `${Math.max(0, Math.round(kb))}px`)
  }
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
  update()
}
