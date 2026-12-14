# Todo Temas

**[Abrir la app](https://manu-izquierdo.github.io/todo-temas/)** · [English below](#english)

## Español

<img src="docs/screenshots/minimal.jpg" alt="Todo Temas con el tema Minimal: tareas con prioridad y listas Compra y Uni" width="720">

### Qué es

Una lista de tareas sencilla, sin registro ni login, que guarda los datos en tu navegador (`localStorage`). Es una versión ampliada de [uiineed-todo-list](https://github.com/ricocc/uiineed-todo-list) con temas que cambian todo el estilo, varios idiomas, listas y prioridad.

### Funciones

- **Temas:** Minimal (blanco y sencillo, el predeterminado), Neobrutal (el estilo original), Frost (cristal esmerilado de iOS) y Liquid Glass (el cristal de iOS 26, que refracta el fondo en Chrome y Edge), todos en claro y oscuro, más Pixel (retro de 8 bits). Sin elegir tema, sigue el modo claro u oscuro del sistema. El selector está abajo a la izquierda.
- **5 idiomas:** español, inglés, chino, alemán y francés, detectados según tu navegador.
- **Listas opcionales:** si las creas, aparecen pestañas para separar tareas (Compra, Uni, Casa…), cada una teñida de su color. Sin listas, todo está junto.
- **Prioridad** baja, media o alta, con el botón de barras o escribiendo `!alta`, `!media` o `!baja` al añadir. Orden manual (arrastrando, en escritorio) o por prioridad.
- Completar, editar con doble clic, papelera con restaurar y filtros (todas, en curso, completadas, papelera).
- Panel de atajos: completar todas, limpiar completadas, borrar todas, exportar e importar en JSON.
- Accesible con teclado y lector de pantalla, contraste AA en todos los temas y respeta "reducir movimiento".
- Sin servidor ni cuentas: todo se queda en tu navegador.

<img src="docs/screenshots/themes.jpg" alt="Los nueve temas: Minimal, Neobrutal, Frost y Liquid Glass en claro y oscuro, y Pixel" width="720">

<img src="docs/screenshots/mobile.jpg" alt="La app en el móvil con Minimal, Minimal oscuro y Liquid Glass" width="540">

### Ejecutar en local

Necesitas [Node.js](https://nodejs.org/) 20 o superior.

```bash
git clone https://github.com/manu-izquierdo/todo-temas.git
cd todo-temas
npm install
npm run dev
```

Después abre la dirección que aparece en la terminal (normalmente http://localhost:5173). Para generar la versión de producción usa `npm run build`; el resultado queda en `dist/`. Cada push a `main` se publica solo en GitHub Pages.

### Créditos

Basado en uiineed-todo-list de Ricocc (https://github.com/ricocc/uiineed-todo-list), licencia MIT.

El diseño original es de Ricocc, que a su vez se inspiró en el sistema de diseño Noted de aakarshna en la comunidad de Figma.

El tema Pixel usa las fuentes Press Start 2P (CodeMan38) y Pixelify Sans (Stefie Justprince), con licencia SIL Open Font License 1.1. Las licencias están en `public/fonts`.

### Autor

Manu Izquierdo: [GitHub](https://github.com/manu-izquierdo) · [LinkedIn](https://www.linkedin.com/in/manuizquierdo/) · [manuizq.contact@gmail.com](mailto:manuizq.contact@gmail.com)

---

<a id="english"></a>

## English

**[Open the app](https://manu-izquierdo.github.io/todo-temas/)**

### What it is

A simple to-do list with no sign-up or login that keeps your data in your browser (`localStorage`). It is an extended version of [uiineed-todo-list](https://github.com/ricocc/uiineed-todo-list) with themes that change the whole look, several languages, lists and priority.

### Features

- **Themes:** Minimal (plain white, the default), Neobrutal (the original style), Frost (iOS frosted glass) and Liquid Glass (iOS 26 glass, which refracts the background in Chrome and Edge), each in light and dark, plus Pixel (8-bit retro). Until you pick one, it follows the system's light or dark mode. The switcher is in the bottom-left corner.
- **5 languages:** Spanish, English, Chinese, German and French, detected from your browser.
- **Optional lists:** if you create them, tabs appear to group tasks (Shopping, Uni, Home…), each tinted with its color. Without lists, everything stays together.
- **Priority** low, medium or high, with the bars button or by typing `!high`, `!medium` or `!low` when adding. Manual order (drag and drop, on desktop) or by priority.
- Complete, double-click to edit, trash with restore and filters (all, in progress, completed, trash).
- Shortcuts panel: complete all, clear completed, clear all, export and import as JSON.
- Works with keyboard and screen readers, AA contrast in every theme, and honors reduced motion.
- No server, no accounts: everything stays in your browser.

### Run locally

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
git clone https://github.com/manu-izquierdo/todo-temas.git
cd todo-temas
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173). To build for production run `npm run build`; the output goes to `dist/`. Every push to `main` is published to GitHub Pages automatically.

### Credits

Based on uiineed-todo-list by Ricocc (https://github.com/ricocc/uiineed-todo-list), MIT license.

The original design is by Ricocc, who in turn drew on the Noted design system by aakarshna in the Figma community.

The Pixel theme uses the Press Start 2P (CodeMan38) and Pixelify Sans (Stefie Justprince) fonts, under the SIL Open Font License 1.1. The licenses are in `public/fonts`.

### Author

Manu Izquierdo: [GitHub](https://github.com/manu-izquierdo) · [LinkedIn](https://www.linkedin.com/in/manuizquierdo/) · [manuizq.contact@gmail.com](mailto:manuizq.contact@gmail.com)

---

## License / Licencia

MIT. See / Ver [LICENSE](./LICENSE).
