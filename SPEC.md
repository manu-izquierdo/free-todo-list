# Todo Temas — Especificación

Basado en [uiineed-todo-list](https://github.com/ricocc/uiineed-todo-list) de Ricocc (licencia MIT).
Objetivo: la misma todo list sencilla, sin login y con datos en el navegador, pero con temas que cambian el estilo completo, 5 idiomas, listas, fechas y prioridad.

---

## 1. Stack

| Pieza | Decisión | Motivo |
|---|---|---|
| Framework | **Vue 3 + Vite** | Vue 2 dejó de tener soporte en 2023. Con componentes (`TodoItem`, `ThemeSwitcher`…) el código se puede mantener; un único HTML de 800 líneas no |
| Estilos | **Sass + variables CSS** | Cada tema es un archivo que define tokens y algunas reglas propias |
| Idiomas | **vue-i18n** | Un JSON por idioma; añadir uno es añadir un archivo |
| Datos | **localStorage** | Igual que el original, sin backend |
| Despliegue | **GitHub Pages con GitHub Actions** | Se publica solo con cada push a `main` |

Nada más: sin Tailwind, sin librerías de componentes, sin TypeScript (se puede añadir más adelante).

## 2. Estructura

```
src/
  main.js
  App.vue
  components/
    TodoInput.vue        # campo nuevo + fecha + prioridad + lista
    TodoItem.vue         # una tarea (completar, editar con doble clic, borrar)
    TodoList.vue         # lista filtrada y ordenable con drag & drop
    ListTabs.vue         # pestañas de listas (Todas, Uni, Casa…)
    FilterBar.vue        # Pendientes / Completadas / Papelera + ordenar
    ThemeSwitcher.vue    # botón fijo abajo a la izquierda
    LangSwitcher.vue     # selector arriba a la derecha
    QuickActions.vue     # panel lateral del original (completar todo, limpiar…)
  composables/
    useTodos.js          # estado, CRUD, persistencia, migración
    useTheme.js          # tema activo, persistencia, prefers-color-scheme
  i18n/
    es.json en.json zh.json de.json fr.json
  styles/
    base.scss            # reset, layout, componentes con var(--…)
    themes/
      neobrutal.scss
      neobrutal-dark.scss
      frost.scss
      frost-dark.scss
      pixel.scss
public/
  fonts/                 # woff2 alojadas en el repo (pixel)
  icons/                 # iconos PWA y favicon
index.html               # incluye script inline de tema antes del CSS
```

## 3. Temas

### 3.1 Sistema

- `<html data-theme="frost">`. Cada tema define **tokens**. Los componentes solo usan `var(--…)`, nunca colores escritos a mano.
- Tokens mínimos que todo tema define:

```
--bg            fondo de la página
--bg-pattern    background-image del fondo (puntos, gradiente, cuadrícula, none)
--surface       tarjetas y panel
--surface-2     tarea en hover / editando
--ink           texto principal
--ink-muted     texto secundario, placeholder
--line          color de borde
--border-w      grosor de borde
--radius        radio de tarjetas
--radius-btn    radio de botones
--shadow        sombra de tarjetas
--blur          backdrop-filter (none o blur(..))
--accent        botones principales, foco
--ok            completada
--danger        borrar / atrasada
--prio-high --prio-med --prio-low
--font-body --font-title
--dur-fast --dur --dur-slow   duraciones (estado, paneles, entrada/salida de tareas)
--ease --ease-out             curvas (Pixel usa steps(); Liquid Glass, una elástica)
--press                       cómo se hunde un botón al pulsarlo
```

- Un tema puede añadir reglas propias en su archivo, por ejemplo `[data-theme="pixel"] .todo-item { image-rendering: pixelated; }`.
- El script inline en `<head>` lee `localStorage['theme']` y, si no hay nada guardado, `prefers-color-scheme`, y pone `data-theme` **antes** de pintar, para que no haya flash.
- Tema por defecto: `minimal` si el sistema está en claro, `minimal-dark` si está en oscuro (un tema blanco y sencillo añadido al final; el resto quedan para personalizar).

### 3.2 Temas iniciales

**Minimal** (`minimal`, `minimal-dark`): el tema por defecto. Fondo blanco (oscuro: casi negro) sin decoración, bordes de 1px, sombras apenas visibles, fuente del sistema y negro (oscuro: blanco) como único acento.


**Neobrutal** (`neobrutal`, `neobrutal-dark`): el original de Rico.
- Borde de 2px, sombra dura `4px 4px 0 var(--line)`, radio 12px, colores pastel y fondo de puntos.
- Versión oscura: fondo `#17161a`, superficie `#24232a`, tinta `#ece7dc`. Mantiene la sombra dura, en color claro.

**Frost** (`frost`, `frost-dark`): cristal esmerilado al estilo de iOS 7–17, limpio y minimal. *(Se implementó en la fase 3 con el nombre Glass y se renombró para dejar ese nombre a Liquid Glass.)*
- Fondo: gradiente suave con 2 o 3 manchas de color difuminadas (`--bg-pattern`).
- Tarjetas: superficie translúcida `rgba(255,255,255,.55)` (oscuro: `rgba(30,30,35,.55)`), `backdrop-filter: blur(20px) saturate(180%)`, borde de 1px `rgba(255,255,255,.4)`, radio 20px, sombra suave y difusa.
- Fuente del sistema (`-apple-system, "SF Pro", "Segoe UI", system-ui`).
- Checkbox redondo con relleno `--accent` y animación suave.
- Si el navegador no soporta `backdrop-filter`, superficie opaca (`@supports`).
- Accesibilidad: el texto sobre el cristal debe pasar contraste AA. Si no lo pasa, sube la opacidad de la superficie.

**Pixel** (`pixel`): retro de 8 bits.
- Fuente de títulos: *Press Start 2P*. Cuerpo: *Pixelify Sans* o *VT323* (Press Start en todo el texto cansa a la vista). Ambas en woff2 dentro de `public/fonts`.
- Radio 0, bordes de 4px, sombra en escalón `4px 4px 0` y, opcionalmente, bordes "dentados" con `box-shadow` múltiple.
- Paleta limitada tipo NES/GameBoy: fondo oscuro, 4 o 5 colores saturados.
- Iconos pixelados (SVG con `shape-rendering: crispEdges`).
- Animaciones con `steps()` en vez de easing suave.

**Liquid Glass** (`liquid-glass`, `liquid-glass-dark`): el material de iOS 26. *Hecho en la fase 8.*
- A diferencia de Frost (un desenfoque plano), el cristal **refracta**: los bordes de cada superficie deforman lo que hay detrás como una lente (filtro SVG `feDisplacementMap` aplicado con `backdrop-filter: url(#…)`).
- Brillos especulares en el borde superior y reflejos que reaccionan a la posición del puntero o del dispositivo.
- Superficies muy transparentes con un tinte mínimo; el contenido de detrás se ve nítido en el centro y distorsionado en los bordes.
- Botones y controles con forma de cápsula que se "funden" entre sí al acercarse y se deforman ligeramente al pulsarlos.
- La refracción con filtros SVG solo funciona en navegadores Chromium: en el resto, respaldo a un cristal tipo Frost con brillo en los bordes (`@supports`).
- Mismos requisitos de contraste AA que Frost, medidos sobre el resultado pintado.

### 3.3 Selector de temas

- Botón circular fijo **abajo a la izquierda** (`position: fixed; left: 20px; bottom: 20px`), con el estilo del tema activo. En pantallas estrechas o bajas (≤ 1100 px de ancho o ≤ 500 de alto) sube a la barra de arriba y el panel se abre como hoja inferior.
- Al pulsarlo se abre un panel hacia arriba con una tarjeta por tema: una miniatura con 3 colores y el nombre traducido.
- Cambiar de tema hace una transición corta (`View Transitions API` si existe; si no, cambio directo).
- Se cierra con Esc o al hacer clic fuera, y se puede manejar con teclado (flechas + Enter).
- Añadir un tema nuevo = crear `themes/<nombre>.scss` y añadirlo al array `THEMES` en `useTheme.js`.

## 4. Idiomas

- Español (por defecto), inglés, chino, alemán y francés.
- Cada idioma tiene su URL (`/es/`, `/en/`, `/de/`, `/fr/`, `/zh/`), generada en el build con su `<head>` y su contenido (ver §7). Manda el idioma de la URL; sin él (la raíz en desarrollo), `localStorage['lang']`, después `navigator.language` y, por último, `es`. La raíz publicada redirige al idioma guardado o del navegador, o a `/en/`. El selector navega a la URL del otro idioma.
- Selector arriba a la derecha (sustituye el "En / 中").
- Se traducen todos los textos de la interfaz: placeholder, botones, filtros, estados vacíos, alertas, nombres de temas, prioridades y fechas relativas ("hoy", "mañana", "atrasada"), usando `Intl.RelativeTimeFormat` y `Intl.DateTimeFormat`.
- Se actualiza `<html lang>` al cambiar de idioma.

## 5. Funciones nuevas

### 5.1 Listas

- Hay una lista general que no se ve como pestaña: guarda las tareas que no están en ninguna lista propia, que se ven en **Todas**.
- Las pestañas son opcionales: sin listas propias no hay pestañas, solo un botón "Nueva lista". Al crear la primera aparecen **Todas** + una pestaña por lista, y desaparecen si se borran todas.
- Crear, renombrar (doble clic, F2 o desde el menú de la lista) y borrar lista. Al borrar una lista, sus tareas (también las de la papelera) vuelven a la lista general y nunca se borran en silencio.
- Cada lista tiene un color (6 a elegir) que tiñe su pestaña y la etiqueta de sus tareas en **Todas**; cada tema ajusta el tinte para que el texto pase AA.

### 5.2 Prioridad

- En el input de nueva tarea: botón de prioridad que rota entre ninguna, baja, media y alta.
- Formato rápido opcional al escribir: `!alta`, `!media`, `!baja`.
- En la tarea: una barra o marca lateral con el color de prioridad.
- Ordenar por: manual (drag & drop, como ahora) o prioridad.
- *Descartado:* fecha límite (el calendario nativo del navegador no encaja con el diseño).

### 5.3 Se mantiene del original

Completar o desmarcar, editar con doble clic, papelera con restaurar, completar todas, limpiar completadas, eslogan editable, exportar e importar JSON, y Enter para enviar.

## 6. Modelo de datos

```js
// localStorage['todos-v2']
{
  version: 2,
  lists: [{ id, name, color, createdAt }],
  todos: [{
    id, title,
    listId,
    completed: false,
    removed: false,
    priority: null | 'low' | 'med' | 'high',
    due: null | 'YYYY-MM-DD', // reservado: la fecha límite se descartó; se conserva al importar
    order,            // para el orden manual
    createdAt, completedAt
  }],
  slogan
}
```

- **Migración:** si existe la clave del original (`uiineed-todos`), se convierte a v2, se meten todas las tareas en la lista general y se guarda la antigua como copia de seguridad.
- El exportar e importar usa este formato. El import acepta también el formato antiguo.

## 7. Rendimiento y calidad (objetivo: Lighthouse ≥ 95 en todo, en móvil)

- Build de Vite minificado; las fuentes de pixel se cargan solo si ese tema está activo (`@font-face` dentro del archivo del tema, con `font-display: swap`).
- `v-cloak` innecesario con Vite (SPA montada), pero el HTML inicial lleva un esqueleto con el fondo del tema para que no haya pantalla en blanco.
- ~~PWA~~: descartada.
- Accesibilidad: `aria-label` en todos los botones de icono, foco visible en cada tema, `prefers-reduced-motion` desactiva las animaciones y contraste AA comprobado en cada tema.
- SEO: una página prerenderizada por idioma (`seo/plugin.js` y `seo/pages.js`) con `title` «ToDo.» (solo la marca, por decisión de diseño), `description` (< 155), canonical, `hreflang` recíproco + `x-default`, Open Graph traducido y JSON-LD (`WebApplication` + `FAQPage`); debajo de la app, una tarjeta con H1, ventajas y preguntas frecuentes plegables. `sitemap.xml` y `robots.txt` se generan en el build. Todas las URL absolutas salen de `SITE_URL` en `.env`.

## 8. Fases (un commit o PR por fase)

1. **Base:** Vite + Vue 3, misma funcionalidad que el original, tema Neobrutal, migración de datos. *Criterio de terminado: se ve y funciona igual que todo.uiineed.com.*
2. **Sistema de temas:** tokens, `useTheme`, selector abajo a la izquierda, Neobrutal oscuro.
3. **Tema Glass** (claro y oscuro), renombrado después a **Frost**.
4. **Tema Pixel.**
5. **Idiomas:** vue-i18n con los 5 JSON y el selector.
6. **Listas.**
7. **Prioridad** + ordenar (la fecha límite se descartó).
8. **Tema Liquid Glass** (claro y oscuro), estilo iOS 26.
9. **Revisión final:** accesibilidad, rendimiento (Lighthouse), SEO y README con capturas; después, publicación en GitHub Pages. Sin PWA.
10. **Pulido:** logo «ToDo.» con péndulo, movimiento coherente con tokens, móvil (barra superior, hojas inferiores, tocar para editar, mantener para arrastrar, objetivos de 44 px), repo renombrado a `free-todo-list` con páginas por idioma para buscadores, e iconos propios por familia de temas.
## 9. Commits

Commits previstos por fase (Conventional Commits, en inglés). Son una guía: si un paso se divide o se junta, se ajusta.

**Fase 0 — Preparación**
- `chore: add SPEC.md with v2 roadmap`
- `docs: credit original project by Ricocc in README`

**Fase 1 — Base**
- `build: set up Vite + Vue 3 project structure`
- `refactor: split app into TodoInput, TodoItem and TodoList components`
- `feat(todos): add useTodos composable with localStorage persistence`
- `feat(todos): migrate data from original uiineed-todos format`
- `style: port original neobrutalist styles to Sass partials`
- `chore: remove legacy index.html, index-zh.html and vue.js`

**Fase 2 — Sistema de temas**
- `refactor(styles): replace hardcoded colors with design tokens`
- `feat(theme): add useTheme composable with prefers-color-scheme fallback`
- `feat(theme): apply saved theme before first paint to avoid flash`
- `feat(theme): add ThemeSwitcher button in bottom-left corner`
- `feat(theme): add neobrutal dark theme`

**Fase 3 — Tema Glass (renombrado a Frost)**
- `feat(theme): add glass light theme with backdrop blur`
- `feat(theme): add glass dark theme`
- `fix(theme): add opaque fallback when backdrop-filter is unsupported`
- `refactor(theme): rename glass theme to frost`

**Fase 4 — Tema Pixel**
- `feat(theme): add pixel retro theme`
- `perf(fonts): self-host pixel fonts and load only when theme is active`

**Fase 5 — Idiomas**
- `feat(i18n): set up vue-i18n with Spanish as default`
- `feat(i18n): add English, Chinese, German and French translations`
- `feat(i18n): add LangSwitcher and detect browser language`

**Fase 6 — Listas**
- `feat(lists): add list model and ListTabs component`
- `feat(lists): create, rename and delete lists with color`

**Fase 7 — Prioridad**
- `feat(todos): add priority levels`
- `feat(todos): parse !priority shortcuts in input`
- `feat(todos): sort by manual order or priority`

**Fase 8 — Tema Liquid Glass**
- `feat(theme): add liquid glass light theme with svg refraction`
- `feat(theme): add liquid glass dark theme`
- `feat(theme): add specular highlights that follow the pointer`
- `fix(theme): fall back to frosted glass where svg backdrop filters are unsupported`

**Fase 9 — Revisión final y despliegue**
- `fix(a11y): add aria-labels, visible focus and reduced motion`
- `perf: reach Lighthouse 95+ on mobile`
- `feat(seo): add meta description and social preview`
- `docs: add screenshots and feature list to README`
- `ci: deploy to GitHub Pages with GitHub Actions`
