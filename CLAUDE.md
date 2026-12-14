# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Todo Temas: a no-login todo app that keeps its data in `localStorage`, built with Vue 3 + Vite and Sass. It is a fork of uiineed-todo-list by Ricocc and is being extended phase by phase following `SPEC.md` (themes, i18n, lists, due dates, PWA). There is no backend, no tests and no linter.

## Commands

- `npm run dev` — Vite dev server with hot reload.
- `npm run build` — production build into `dist/` (relative `base: './'`, so it works from any subfolder).
- `npm run preview` — serve the built `dist/`.

## Architecture

- `index.html` is the Vite entry; it mounts `src/App.vue` on `#todo-app`. An inline script in `<head>` sets `<html data-theme>` before the CSS loads (saved `localStorage['theme']`, else the light/dark default from `prefers-color-scheme`) so there is no flash; keep its defaults in sync with `DEFAULT_LIGHT`/`DEFAULT_DARK` in `useTheme.js`.
- **Components** (`src/components/`): `TodoInput` (title + new todo field), `TodoList` (transition-group with the staggered enter animation and drag & drop), `TodoItem`, `QuickActions` (side panel: filters, batch actions, export/import), `ListTabs` (tabs above the todo box: All + lists with color dot and pending count; + creates, double-click or F2 renames, the ⋯ menu edits the name live, sets the color or deletes), `AppNav` (About popup + `LangSwitcher`), `AppDialog` (styled alert/confirm), `ThemeSwitcher` (fixed bottom-left button + panel), `LangSwitcher` (top-right globe button + list; both use `usePopover` for open/close, Esc, click outside and arrow keys), `AppIcon` (renders SVGs from `src/assets` inline with `currentColor` so they follow the theme; use it instead of `<img>` for icons; a theme can override an icon with `src/assets/icons/<theme>/<name>.svg`, as Pixel does).
- **State** lives in `src/composables/useTodos.js`: one shared reactive object saved to `localStorage['todos-v2']` (`{ version: 2, lists, todos, slogan }`, see SPEC.md §6). Tabs are optional: with a single list there are no tabs (everything is shown, `activeListId` is `'all'`) and only a New list button; tabs appear with the second list. The visible list is `activeListId` (`'all'` or a list id, kept in `localStorage['active-list']`); todos, filters, counter and batch actions are scoped to it, and new todos go into it (into the first list from All). Any list can be deleted while at least one remains; its todos, trash included, move to the first remaining list (`deleteTarget`). Todos without a valid list go to the visible list, or to the first list from All. List colors are stored as names (`LIST_COLORS`), never hex. Trash is the `removed` flag; array order is the manual order and is written to `todo.order` on save. Import accepts both the v2 format and the original array format and appends.
- **Migration**: if `todos-v2` is missing and the original `uiineed-todos` key exists, it is converted (all tasks into the `personal` list, slogan from `uiineed-slogan`) and the raw original is kept in `uiineed-todos-backup`. An unreadable `todos-v2` is copied to `todos-v2-corrupt` before starting empty.
- **Dialogs**: call `useDialog().alert()` / `.confirm()`, which return Promises; never use `window.alert`/`confirm`.
- **Language**: vue-i18n (Composition mode, `legacy: false`) set up in `src/i18n/index.js` with `es` (default and fallback), `en`, `zh`, `de`, `fr` JSON files, precompiled at build time by `@intlify/unplugin-vue-i18n` (runtime-only build; keep `@ | { } $` out of messages or escape them). All five files must have the same keys. Detection: `localStorage['lang']` (then the original `uiineed-todos-lang`), then `navigator.languages`, then `es`. No page redirects. Every UI string goes through `t()`; components get `t`, `tl` (string arrays such as `tips`) and `setLang` from `useLang()`, which also keeps `<html lang>` and the page title in sync. Plurals use `a | b` messages with `t(key, n)`. `LANGS` in `src/i18n/index.js` lists the languages with their native names for `LangSwitcher`.
- **Themes**: `useTheme.js` holds the `THEMES` array, applies `data-theme`, follows the system color scheme until the user picks a theme, and switches with the View Transitions API when available. To add a theme: create `src/styles/themes/<id>.scss` with `[data-theme="<id>"] { …tokens… }` (it is picked up by a glob in `main.js`), add it to `THEMES` and add `theme_<id>` to the i18n files.
- **Styles**: components use only `var(--…)` tokens, never literal colors. Required tokens are listed in SPEC.md §3.1; every theme also defines `--ok-soft`, `--warn`, `--highlight`, `--on-accent` (text on accent backgrounds), `--ink-soft`, `--overlay`, `--danger-ink` and `--bg-pattern-color/opacity`; optional ones with defaults in `tokens.scss` are `--logo-face/line/shade` (the TODO logo) and `--swatch-bg` (switcher thumbnail), plus `--list-red/orange/yellow/green/blue/purple` and `--list-none` (list dots; every theme sets its own six). Neobrutal builds its hard shadow from `--shadow-x/y`; Frost sets `--shadow` directly and adds `--edge` (light card border) and `--tint-ink` (what colored text on tints is mixed with to reach AA). Theme-specific rules live at the end of the theme file (`[data-theme^="frost"] …` covers both frost variants); `frost.scss` also has an `@supports not (backdrop-filter…)` opaque fallback. Pixel self-hosts its fonts in `public/fonts` (latin woff2 with `unicode-range`, declared in `pixel.scss`, so they are only downloaded when that theme is active). Defaults: `frost` (light) / `frost-dark` (dark). `src/styles/tokens.scss` holds shared/derived values inside `:where()` (zero specificity) so themes always override them regardless of CSS order; theme selectors must not overlap (the light fallback is `:root:not([data-theme])`). `base.scss` has layout and components; `_mixins.scss` the `respond-to` breakpoints. Global `* { transition: all var(--transition) }` comes from the original. Always write `-webkit-backdrop-filter` **before** `backdrop-filter`: the build minifier keeps only the last of the two, and Chrome ignores the prefixed one.
- **Assets**: images/icons imported from `src/assets`; `public/` only holds files served as-is (`icons/favicon.png`, README screenshots in `public/img/screenshots`).

## Git y commits
- Sigue las fases de SPEC.md. Trabaja en una fase cada vez y no empieces la siguiente sin que te lo pida.
- Haz un commit después de cada paso que funcione, no uno grande al final de la fase.
- Antes de cada commit, comprueba que `npm run build` funciona sin errores (si aún no existe build, sáltate este paso).
- Mensajes en inglés con Conventional Commits: `tipo(ámbito): descripción`.
  - Tipos: feat, fix, refactor, style, perf, docs, build, ci, chore.
  - Ámbitos habituales: todos, theme, i18n, lists, pwa, a11y, styles, fonts.
  - Descripción en imperativo, en minúscula, sin punto final y de menos de 72 caracteres.
- Usa como guía la sección "Commits" de SPEC.md.
- Un commit = un cambio lógico. Si un paso toca dos cosas distintas, sepáralas con `git add <archivos>`.
- No hagas git push, ni --force, ni reescribas el historial sin que te lo pida.
- No toques el LICENSE ni quites el crédito a Ricocc.
- Al terminar una fase, enséñame `git log --oneline` de lo que has hecho.
