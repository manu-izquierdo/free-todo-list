# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Todo Temas: a no-login todo app that keeps its data in `localStorage`, built with Vue 3 + Vite and Sass. It is a fork of uiineed-todo-list by Ricocc and is being extended phase by phase following `SPEC.md` (themes, i18n, lists, due dates, PWA). There is no backend, no tests and no linter.

## Commands

- `npm run dev` — Vite dev server with hot reload.
- `npm run build` — production build into `dist/` (relative `base: './'`, so it works from any subfolder).
- `npm run preview` — serve the built `dist/`.

## Architecture

- `index.html` is the Vite entry; it mounts `src/App.vue` on `#todo-app` and has `data-theme="neobrutal"` on `<html>`.
- **Components** (`src/components/`): `TodoInput` (title + new todo field), `TodoList` (transition-group with the staggered enter animation and drag & drop), `TodoItem`, `QuickActions` (side panel: filters, batch actions, export/import), `AppNav` (About popup + language switch), `AppDialog` (styled alert/confirm).
- **State** lives in `src/composables/useTodos.js`: one shared reactive object saved to `localStorage['todos-v2']` (`{ version: 2, lists, todos, slogan }`, see SPEC.md §6). Trash is the `removed` flag; array order is the manual order and is written to `todo.order` on save. Import accepts both the v2 format and the original array format and appends.
- **Migration**: if `todos-v2` is missing and the original `uiineed-todos` key exists, it is converted (all tasks into the `personal` list, slogan from `uiineed-slogan`) and the raw original is kept in `uiineed-todos-backup`. An unreadable `todos-v2` is copied to `todos-v2-corrupt` before starting empty.
- **Dialogs**: call `useDialog().alert()` / `.confirm()`, which return Promises; never use `window.alert`/`confirm`.
- **Language** (temporary until phase 5): `src/composables/useLang.js` with `src/i18n/en.json` and `zh.json`, key `localStorage['lang']` (falls back to the old `uiineed-todos-lang`). No page redirects. Every UI string goes through `t()`.
- **Styles**: `src/styles/base.scss` (layout and components), `src/styles/themes/neobrutal.scss` (CSS custom properties), `_mixins.scss` (`respond-to` breakpoints). Global `* { transition: all .35s }` comes from the original.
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
