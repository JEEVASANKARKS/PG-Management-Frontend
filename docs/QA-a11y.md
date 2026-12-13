# Accessibility QA (`S10.2`)

Verified against WCAG 2.1 AA and PLAN §10.2 across all routes in light and dark themes.

## Automated Template & Lint Checks

- `eslint.config.js` enables `angular.configs.templateRecommended` and `angular.configs.templateAccessibility` for all `**/*.html` templates (plus `angular.configs.tsRecommended` for inline templates).
- `ng lint` passes with zero accessibility or TypeScript violations.

## Fixes Applied in S10.2

- **Single `<main>` landmark per route:** Replaced nested `<main>` tags in `tpl-dashboard-page.component.html`, `tenant-home.page.html`, `mess.page.html`, `announcements.page.html`, `reports.page.html`, and `audit.page.html` with `<section aria-label="...">`, leaving `#app-main` in `app-shell.component.html` as the sole `<main>` landmark.
- **Unique `<nav>` labels:** Added `aria-label="Sidebar navigation"` and `aria-label="More navigation links"` in `app-shell.component.html` alongside `aria-label="Mobile navigation"`.
- **Drawer focus management:** Updated `UiDrawerService` (`drawer.service.ts`) to move focus into the opened drawer and restore focus to the triggering element on close/Escape/backdrop click.
- **Command palette Escape handling:** Added `(keydown.escape)="paletteOpen.set(false)"` directly on `.app-palette` in `app-shell.component.html`.

## Accessibility Checklist

| Criterion | Status | Implementation |
|---|---|---|
| Landmarks & skip link | Pass | Skip link `<a href="#app-main">`, single `<main id="app-main">`, `<header>`, `<aside aria-label="Primary navigation">`, uniquely labeled `<nav>` regions |
| Keyboard navigation | Pass | All interactive controls are native `<button>`, `<a>`, `<select>`, `<input>`, or CDK dialogs/drawers with Esc & Tab support; `Ctrl/Cmd+K` opens command palette |
| Focus visible & return | Pass | `:focus-visible` 3px `--color-brand` outline in `base.css`; CDK Dialog and `UiDrawerService` restore focus on close |
| Labels & roles | Pass | Form fields bind `for`/`id`, required markers, `aria-invalid`/`aria-describedby`; charts include `aria-label` + `.sr-only` data tables |
| Live announcements (`aria-live`) | Pass | `UiToastHostComponent` uses `aria-live="polite"` and `role="status"`; error states use `role="alert"` |
| Contrast (Light & Dark) | Pass | All semantic token pairs verified AA (4.5:1 text, 3:1 UI) in `tokens.css` and demonstrated on `/dev/kit` |
| Reduced motion | Pass | `@media (prefers-reduced-motion: reduce)` in `base.css` collapses animation/transition durations to `0.01ms` |
