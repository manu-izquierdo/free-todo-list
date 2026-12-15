import { watch } from 'vue'
import { useTheme } from './useTheme'

// Refracción de Liquid Glass. Cada superficie de cristal recibe un filtro SVG con un mapa de
// desplazamiento hecho a su medida (tamaño y radio de las esquinas): cerca del borde, lo que
// hay detrás se toma de más adentro, como en el canto de una lente, y en el centro se ve tal
// cual. El filtro se aplica con `backdrop-filter: var(--lg-filter)`.
// Solo los navegadores Chromium pintan filtros SVG en backdrop-filter; el resto se queda con
// el cristal desenfocado de las reglas CSS (sin [data-refract]).

const SURFACES = [
  '.todo-list-box',
  '.side-bar',
  '.add-content',
  '.theme-toggle',
  '.theme-panel',
  '.lang-panel',
  '.list-tab',
  '.list-menu',
  '.custom-alert',
  '.popup',
].join(',')

// Menús y diálogos flotan sobre texto: más desenfoque para que no se mezcle con el suyo
const MENUS = '.theme-panel, .lang-panel, .list-menu, .custom-alert, .popup'

const SVG_NS = 'http://www.w3.org/2000/svg'
const MAP_SCALE = 0.5 // el mapa se calcula a media resolución y se estira (es muy suave)
const MAX_FILTERS = 60

export function supportsRefraction() {
  return !!navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium')
}

/** Mapa de desplazamiento de un rectángulo redondeado: R = x, G = y, 128 = sin desplazar. */
function displacementMap(w, h, radius, edge) {
  const cw = Math.max(2, Math.round(w * MAP_SCALE))
  const ch = Math.max(2, Math.round(h * MAP_SCALE))
  const s = 1 / MAP_SCALE
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(cw, ch)
  const hw = w / 2
  const hh = h / 2
  const r = Math.min(radius, hw, hh)
  for (let j = 0; j < ch; j++) {
    for (let i = 0; i < cw; i++) {
      const x = (i + 0.5) * s - hw
      const y = (j + 0.5) * s - hh
      const qx = Math.abs(x) - hw + r
      const qy = Math.abs(y) - hh + r
      let nx, ny, dist // normal hacia fuera y distancia al borde (positiva dentro)
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1
        nx = (Math.sign(x) * qx) / len
        ny = (Math.sign(y) * qy) / len
        dist = r - len
      } else if (qx > qy) {
        nx = Math.sign(x)
        ny = 0
        dist = r - qx
      } else {
        nx = 0
        ny = Math.sign(y)
        dist = r - qy
      }
      const t = Math.max(0, 1 - Math.max(0, dist) / edge)
      const m = t * t // perfil suave: máximo en el borde, nada a `edge` px hacia dentro
      const k = (j * cw + i) * 4
      img.data[k] = 128 - 127 * m * nx // tomar de dentro: contrario a la normal
      img.data[k + 1] = 128 - 127 * m * ny
      img.data[k + 2] = 128
      img.data[k + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL()
}

function setup() {
  const root = document.documentElement
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'
  document.body.appendChild(svg)

  const filters = new Map() // clave → id del filtro
  const keyOf = new Map() // superficie → clave de su filtro
  let seq = 0

  function filterFor(w, h, radius, menu) {
    const big = w * h > 60000 // paneles con texto: más desenfoque para que se lea
    const edge = Math.min(big ? 40 : 20, w / 2, h / 2)
    const shift = Math.min(big ? 36 : 18, edge)
    const blur = menu ? 14 : big ? 3 : 1
    const key = `${w}x${h}r${radius}b${blur}`
    if (filters.has(key)) return key
    const id = `lg-${++seq}`
    const f = document.createElementNS(SVG_NS, 'filter')
    f.id = id
    for (const [k, v] of Object.entries({
      filterUnits: 'userSpaceOnUse',
      primitiveUnits: 'userSpaceOnUse',
      x: 0,
      y: 0,
      width: w,
      height: h,
      'color-interpolation-filters': 'sRGB',
    })) f.setAttribute(k, v)
    f.innerHTML =
      `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" edgeMode="duplicate" result="b"/>` +
      `<feImage href="${displacementMap(w, h, radius, edge)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` +
      `<feDisplacementMap in="b" in2="m" scale="${shift * 2}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
      `<feColorMatrix in="d" type="saturate" values="1.6"/>`
    svg.appendChild(f)
    filters.set(key, id)
    if (filters.size > MAX_FILTERS) collect()
    return key
  }

  // Borra los filtros que ya no usa ninguna superficie visible
  function collect() {
    const used = new Set()
    for (const [el, key] of keyOf) {
      if (el.isConnected) used.add(key)
      else keyOf.delete(el)
    }
    for (const [key, id] of filters) {
      if (!used.has(key)) {
        svg.querySelector(`#${id}`)?.remove()
        filters.delete(key)
      }
    }
  }

  function update(el) {
    const w = Math.round(el.offsetWidth)
    const h = Math.round(el.offsetHeight)
    if (!w || !h) return
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
    const key = filterFor(w, h, Math.min(radius, w / 2, h / 2), el.matches(MENUS))
    if (keyOf.get(el) === key) return
    keyOf.set(el, key)
    el.style.setProperty('--lg-filter', `url(#${filters.get(key)})`)
  }

  // Los tamaños cambian mucho seguidos (animaciones de la lista): se espera a que paren.
  const pending = new Set()
  let timer = 0
  const resizeObserver = new ResizeObserver((entries) => {
    for (const e of entries) pending.add(e.target)
    clearTimeout(timer)
    timer = setTimeout(() => {
      for (const el of pending) if (el.isConnected) update(el)
      pending.clear()
    }, 120)
  })

  const watched = new WeakSet()
  function scan(node) {
    const found = node.matches?.(SURFACES) ? [node] : []
    found.push(...(node.querySelectorAll?.(SURFACES) ?? []))
    for (const el of found) {
      if (watched.has(el)) continue
      watched.add(el)
      update(el) // el primero, sin esperar
      resizeObserver.observe(el)
    }
  }
  const mutationObserver = new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n.nodeType === 1) scan(n)
  })
  mutationObserver.observe(document.body, { childList: true, subtree: true })
  scan(document.body)
  root.setAttribute('data-refract', '')

  return () => {
    clearTimeout(timer)
    resizeObserver.disconnect()
    mutationObserver.disconnect()
    for (const el of keyOf.keys()) el.style.removeProperty('--lg-filter')
    root.removeAttribute('data-refract')
    svg.remove()
  }
}

// Brillo especular: la posición del puntero, en --lg-px/--lg-py del documento (una vez por
// fotograma). Solo con ratón o lápiz y sin "reducir movimiento"; funciona en todos los
// navegadores (no depende de la refracción).
function followPointer() {
  const root = document.documentElement
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let x = 0
  let y = 0
  const paint = () => {
    frame = 0
    root.style.setProperty('--lg-px', `${x}px`)
    root.style.setProperty('--lg-py', `${y}px`)
  }
  const onMove = (e) => {
    if (!fine.matches || reduced.matches) return
    x = e.clientX
    y = e.clientY
    if (!frame) frame = requestAnimationFrame(paint)
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  return () => {
    window.removeEventListener('pointermove', onMove)
    cancelAnimationFrame(frame)
    root.style.removeProperty('--lg-px')
    root.style.removeProperty('--lg-py')
  }
}

// Logo de cristal: cada letra se rellena con el fondo del tema (ver liquid-glass.scss). Para
// que coincida con lo que hay detrás, se escribe en cada letra su posición en la ventana
// (--gx/--gy, con un pequeño desplazamiento que hace de refracción) y el tamaño del fondo
// fijo (--lg-vw/--lg-vh). Se recalcula al hacer scroll, al cambiar el tamaño de la ventana o
// del logo y cuando cargan las fuentes; una vez por fotograma como mucho.
const REFRACT_X = 3
const REFRACT_Y = 5

function followLogo() {
  let frame = 0
  const place = () => {
    frame = 0
    const bg = document.querySelector('.bg-pattern')
    const letters = document.querySelectorAll('.logo-letter')
    if (!bg || !letters.length) return
    const box = bg.getBoundingClientRect()
    for (const el of letters) {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--gx', `${box.left + REFRACT_X - r.left}px`)
      el.style.setProperty('--gy', `${box.top + REFRACT_Y - r.top}px`)
      el.style.setProperty('--lg-vw', `${box.width}px`)
      el.style.setProperty('--lg-vh', `${box.height}px`)
    }
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(place)
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  const resize = new ResizeObserver(schedule)
  // el logo puede no estar montado todavía cuando se activa el tema
  requestAnimationFrame(() => {
    const logo = document.querySelector('.logo')
    if (logo) resize.observe(logo)
    schedule()
  })
  document.fonts?.ready.then(schedule)
  return () => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    resize.disconnect()
    cancelAnimationFrame(frame)
    for (const el of document.querySelectorAll('.logo-letter')) {
      for (const v of ['--gx', '--gy', '--lg-vw', '--lg-vh']) el.style.removeProperty(v)
    }
  }
}

let teardown = null
let unfollow = null
let unlogo = null

/** Activa la refracción y el brillo mientras el tema activo sea Liquid Glass. Llamar una vez en App. */
export function useLiquidGlass() {
  const refraction = supportsRefraction()
  const { theme } = useTheme()
  watch(
    theme,
    (id) => {
      const on = id.startsWith('liquid-glass')
      if (on) {
        if (refraction && !teardown) teardown = setup()
        if (!unfollow) unfollow = followPointer()
        if (!unlogo) unlogo = followLogo()
      } else {
        teardown?.()
        unfollow?.()
        unlogo?.()
        teardown = unfollow = unlogo = null
      }
    },
    { immediate: true },
  )
}
