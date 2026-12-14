# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Uiineed Todo List: a static, no-build-required todo app (Vue 2 via a vendored `public/js/vue.js`, Sass for styles). The README is mostly in Chinese with an English section. There is no backend, no tests, and no linter.

## Commands

- `npm run dev` — watches `public/css/style.scss` → `public/css/style.min.css` (compressed) with `sass`, and serves the repo root with `serve`.
- No test suite (`npm test` is a placeholder that fails).
- To open the app without tooling, just open `index.html` (English) or `index-zh.html` (Chinese).

## Architecture

- **Two parallel pages**: `index.html` (EN) and `index-zh.html` (ZH) are full, self-contained copies — each holds its own markup, inline scripts and Vue app. Any behavior or markup change generally must be made in both files.
- **Language switching**: an inline script in `<head>` reads `navigator.language` and stores it in `localStorage['uiineed-todos-lang']`; if `zh`, it redirects to `index-zh.html`. The in-page En/中 switch updates the same key.
- **Inline scripts in each HTML file** (in order): language redirect, a custom `window.alert` override (styled modal returning a Promise), the Vue app (`new Vue`), and a later script handling data import/export against localStorage.
- **Persistence**: all state lives in `localStorage` (todos under a `STORAGE_KEY`, slogan under `uiineed-slogan`, language under `uiineed-todos-lang`). Import appends to the existing list.
- **Styles**: edit `public/css/style.scss` only. `style.min.css` is the file actually linked by the HTML and is generated output, but it is committed — rebuild it (via `npm run dev` or `sass public/css/style.scss public/css/style.min.css --style=compressed`) before committing. `public/css/style.css` is also committed; it appears to be an older/uncompiled output. Theme values are CSS custom properties in `:root`; responsive breakpoints use the `respond-to` mixin.
- **Assets** are in `public/img` (icons, social SVGs, previews). The optional author/social "nav" block in the HTML is commented out by default.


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
