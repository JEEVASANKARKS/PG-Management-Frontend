# PG Management Frontend

Angular 22 rebuild of the PG Management web application using standalone components, zoneless change detection, signals, strict TypeScript, Tailwind CSS, Angular CDK overlays/scrolling, and custom accessible SVG charts.

## Quick Start

```bash
npm install
npm start
```

Open `http://localhost:4200`. First load seeds a deterministic demo workspace ("Greenfield Stays") in `localStorage` (`pgm.v2.db`).

### Demo Accounts (Shared password: `demo1234`)
- **Admin:** `admin@demo.pg` (all properties, approvals, billing, settings, reports, audit)
- **Manager A:** `manager@demo.pg` (assigned to *Sunrise Residency* and *Lotus Court*)
- **Manager B:** `manager2@demo.pg` (assigned to *Urban Nest*)
- **Tenant:** `tenant1@demo.pg` (placed at *Sunrise Residency*)

## Scripts
- `npm start` — Run Angular dev server
- `npm run lint` — Run ESLint (`angular-eslint`)
- `npm test` — Run Vitest unit suite (`ng test --watch=false`)
- `npm run build` — Production build (`dist/pg-management-frontend`)
- `npm run check` — Run `lint`, `test`, and `build`
- `npm run e2e` — Run Playwright e2e smoke suite against the production build
- `npm run docs:api` — Regenerate `docs/api-contract.md` from the mock route registry

## Project Layout
- `src/app/core/` — Auth, permissions, feature access, property context, HTTP/storage, models, utilities
- `src/app/shared/` — `ui-*` primitives, `tpl-*` page templates, `app-shell`, directives, pipes
- `src/app/features/` — Lazy-loaded feature modules (`dashboard`, `properties`, `spaces`, `approvals`, `tenants`, `billing`, `complaints`, `notifications`, `mess`, `visitors`, `announcements`, `expenses`, `reports`, `audit`, `settings`, `auth`)
- `src/app/mocks/` — In-browser `HttpInterceptorFn` mock API, route registry, and deterministic seed data (`demoMode: true`)

## Documentation Map
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System architecture, layering, and backend swap guide
- [`docs/DEMO.md`](./docs/DEMO.md) — Role-by-role demo walkthrough script
- [`docs/api-contract.md`](./docs/api-contract.md) — Generated REST API contract (81 endpoints)
- [`docs/data-model.md`](./docs/data-model.md) — Domain entities, ER diagram, and enums
- [`docs/RELEASE_CHECKLIST.md`](./docs/RELEASE_CHECKLIST.md) — Release verification checklist
- [`docs/QA-responsive.md`](./docs/QA-responsive.md) · [`docs/QA-a11y.md`](./docs/QA-a11y.md) · [`docs/QA-states.md`](./docs/QA-states.md) — QA audits
- [`docs/PLAN.md`](./docs/PLAN.md) · [`docs/PROGRESS.md`](./docs/PROGRESS.md) — Build plan and session log
