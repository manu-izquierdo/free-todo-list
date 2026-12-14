# Todo Temas

[English below](#english)

## Español

<img src="public/img/screenshots/preview-uiineed-todo-list-en.jpg" alt="Captura de Todo Temas" width="640" style="border-radius:12px;margin:12px;">

### Qué es

Una lista de tareas sencilla, sin registro ni login, que guarda los datos en tu navegador (`localStorage`). Es una versión ampliada de [uiineed-todo-list](https://github.com/ricocc/uiineed-todo-list) con temas que cambian todo el estilo, varios idiomas, listas, fechas y prioridad.

### Funciones actuales

- Añadir tareas con Enter o con el botón.
- Completar y desmarcar tareas.
- Editar una tarea o el eslogan con doble clic.
- Papelera con restaurar.
- Filtros: todas, en curso, completadas y papelera.
- Acciones rápidas en el panel lateral: completar todas, limpiar completadas y borrar todas.
- Reordenar con arrastrar y soltar (solo en escritorio).
- Exportar e importar los datos en JSON (lo importado se añade a lo que ya hay).
- Todo se guarda en el navegador: no hay servidor ni cuentas.

### Funciones previstas

El plan completo está en [SPEC.md](./SPEC.md). En resumen:

- **Temas:** Neobrutal (el estilo original, claro y oscuro), Frost (cristal esmerilado de iOS, claro y oscuro), Pixel (retro de 8 bits) y Liquid Glass (el cristal de iOS 26), con un selector abajo a la izquierda.
- **5 idiomas:** español, inglés, chino, alemán y francés.
- **Listas:** pestañas para separar tareas (Personal, Uni, Casa…), cada una con su color.
- **Fecha límite y prioridad**, con etiquetas como "hoy" o "atrasada" y orden por fecha o prioridad.
- **PWA:** instalable y con funcionamiento sin conexión.

### Ejecutar en local

Necesitas [Node.js](https://nodejs.org/) 20 o superior.

```bash
git clone https://github.com/manu-izquierdo/todo-temas.git
cd todo-temas
npm install
npm run dev
```

Después abre la dirección que aparece en la terminal (normalmente http://localhost:5173). Para generar la versión de producción usa `npm run build`; el resultado queda en `dist/`.

### Créditos

Basado en uiineed-todo-list de Ricocc (https://github.com/ricocc/uiineed-todo-list), licencia MIT.

El diseño original es de Ricocc, que a su vez se inspiró en el sistema de diseño Noted de aakarshna en la comunidad de Figma.

El tema Pixel usa las fuentes Press Start 2P (CodeMan38) y Pixelify Sans (Stefie Justprince), con licencia SIL Open Font License 1.1. Las licencias están en `public/fonts`.

### Autor

Manu Izquierdo: [GitHub](https://github.com/manu-izquierdo) · [LinkedIn](https://www.linkedin.com/in/manuizquierdo/) · [manuizq.contact@gmail.com](mailto:manuizq.contact@gmail.com)

---

<a id="english"></a>

## English

<img src="public/img/screenshots/preview-uiineed-todo-list-en-2.jpg" alt="Todo Temas screenshot" width="640" style="border-radius:12px;margin:12px;">

### What it is

A simple to-do list with no sign-up or login that keeps your data in your browser (`localStorage`). It is an extended version of [uiineed-todo-list](https://github.com/ricocc/uiineed-todo-list) with themes that change the whole look, several languages, lists, due dates and priority.

### Current features

- Add tasks with Enter or the button.
- Mark tasks as done or not done.
- Double-click a task or the slogan to edit it.
- Trash with restore.
- Filters: all, in progress, completed and trash.
- Quick actions in the side panel: complete all, clear completed and clear all.
- Drag and drop to reorder (desktop only).
- Export and import your data as JSON (imported tasks are added to the existing ones).
- Everything is stored in the browser: no server, no accounts.

### Planned features

The full plan is in [SPEC.md](./SPEC.md) (in Spanish). In short:

- **Themes:** Neobrutal (the original style, light and dark), Frost (iOS frosted glass, light and dark), Pixel (8-bit retro) and Liquid Glass (iOS 26 glass), with a switcher in the bottom-left corner.
- **5 languages:** Spanish, English, Chinese, German and French.
- **Lists:** tabs to group tasks (Personal, Uni, Home…), each with its own color.
- **Due date and priority**, with labels such as "today" or "overdue" and sorting by date or priority.
- **PWA:** installable and works offline.

### Run locally

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
git clone https://github.com/manu-izquierdo/todo-temas.git
cd todo-temas
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173). To build for production run `npm run build`; the output goes to `dist/`.

### Credits

Based on uiineed-todo-list by Ricocc (https://github.com/ricocc/uiineed-todo-list), MIT license.

The original design is by Ricocc, who in turn drew on the Noted design system by aakarshna in the Figma community.

The Pixel theme uses the Press Start 2P (CodeMan38) and Pixelify Sans (Stefie Justprince) fonts, under the SIL Open Font License 1.1. The licenses are in `public/fonts`.

### Author

Manu Izquierdo: [GitHub](https://github.com/manu-izquierdo) · [LinkedIn](https://www.linkedin.com/in/manuizquierdo/) · [manuizq.contact@gmail.com](mailto:manuizq.contact@gmail.com)

---

## License / Licencia

MIT. See / Ver [LICENSE](./LICENSE).
