# PG Management — Progress Tracker

Agents update this file at the end of every session (see `RUN_PROMPT.md`). You can also edit it by hand.
Status: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked

**NEXT:** Complete
**Last updated:** 2026-12-13
**Rebuild branch:** Dev
**Legacy branch (old code, never read):** features

## Pre-flight

- [x] P-0 — Cleanup done (`docs/CLEANUP_PROMPT.md`) — date: 2026-12-12

## Session checklist

### Phase 0 — Scaffold
- [x] S0.1 — Scaffold Angular app, Tailwind, CDK, tooling, folder skeleton — completed: 2026-12-12

### Phase 1 — Foundation
- [x] S1.1 — Domain models, status unions, utils (money, dates, ids) — completed: 2026-12-12
- [x] S1.2 — Mock backend core (db, persistence, interceptor, envelope) — completed: 2026-12-12
- [x] S1.3 â€” Seed data generator and invariants â€” completed: 2026-12-12
- [x] S1.4 â€” Auth, session, guards, route skeleton â€” completed: 2026-12-12
- [x] S1.5 â€” Permissions, feature access, property context, error handling â€” completed: 2026-12-12

### Phase 2 — Design system and shell
- [x] S2.1 — Design tokens, light/dark theme, typography — completed: 2026-12-12
- [x] S2.2 — UI primitives (button, badge, card, avatar, stat card, skeleton) — completed: 2026-12-12
- [x] S2.3 — Form controls — completed: 2026-12-12
- [x] S2.4 — Overlays and feedback (dialog, drawer, menu, toast) — completed: 2026-12-12
- [x] S2.5 — Data display (table, pagination, filter bar, tabs, stepper, timeline) — completed: 2026-12-13
- [x] S2.6 — Charts (SVG) — completed: 2026-12-13
- [x] S2.7 — Responsive app shell — completed: 2026-12-13
- [x] S2.8 — Page templates A (dashboard, list, detail) — completed: 2026-12-13
- [x] S2.9 — Page templates B (form/wizard, occupancy, settings, states, auth) and login page — completed: 2026-12-13

### Phase 3 — Properties, features, packages
- [x] S3.1 — Properties list and create/edit — completed: 2026-12-13
- [x] S3.2 — Property detail, feature toggles, manager assignment — completed: 2026-12-13
- [x] S3.3 — Packages — completed: 2026-12-13
- [x] S3.4 — Workspace settings and profile — completed: 2026-12-13

### Phase 4 — Spaces and approvals
- [x] S4.1 — Spaces data layer and occupancy map — completed: 2026-12-13
- [x] S4.2 — Add/edit spaces (Admin direct, Manager request) — completed: 2026-12-13
- [x] S4.3 — Approvals inbox and my requests — completed: 2026-12-13

### Phase 5 — Tenants and allocation
- [x] S5.1 — Tenant list and detail — completed: 2026-12-13
- [x] S5.2 — Onboarding wizard and KYC review — completed: 2026-12-13
- [x] S5.3 — Allocation lifecycle (assign, move, check-out) — completed: 2026-12-13

### Phase 6 — Billing
- [x] S6.1 — Billing engine (pure logic and tests) — completed: 2026-12-13
- [x] S6.2 — Billing screens (Admin/Manager) — completed: 2026-12-13
- [x] S6.3 — Tenant bills and invoice — completed: 2026-12-13

### Phase 7 — Complaints and notifications
- [x] S7.1 — Complaints — completed: 2026-12-13
- [x] S7.2 — Notifications — completed: 2026-12-13

### Phase 8 — Dashboards
- [x] S8.1 — Admin dashboard — completed: 2026-12-13
- [x] S8.2 — Manager and Tenant dashboards — completed: 2026-12-13

### Phase 9 — Extended modules (feature-flagged)
- [x] S9.1 — Mess — completed: 2026-12-13
- [x] S9.2 — Visitors and gate pass — completed: 2026-12-13
- [x] S9.3 — Announcements — completed: 2026-12-13
- [x] S9.4 — Expenses — completed: 2026-12-13
- [x] S9.5 — Reports and audit — completed: 2026-12-13

### Phase 10 — Hardening
- [x] S10.1 — Responsive and visual polish sweep — completed: 2026-12-13
- [x] S10.2 — Accessibility pass — completed: 2026-12-13
- [x] S10.3 — Tests and e2e smoke — completed: 2026-12-13
- [x] S10.4 — Performance and state audit — completed: 2026-12-13

### Phase 11 — Handoff (the 110%)
- [x] S11.1 — API contract and data-model docs — completed: 2026-12-13
- [x] S11.2 — README, architecture doc, demo script, release checklist — completed: 2026-12-13

## Session log

| Date | Session | Summary (max 2 lines) | Commit | Notes |
|---|---|---|---|---|
| 2026-12-12 | S0.1 | Angular/Tailwind/CDK scaffold, strict tooling, aliases, environments, folder skeleton, local ui-icon fallback | 7a862ec | Root app and placeholder smoke-tested |
| 2026-12-12 | S1.1 | Domain models, status unions, and tested money/date/id/list utilities | 052e117 | Core model aliases and utility tests |
| 2026-12-12 | S1.2 | Typed mock DB, persistence/reset, route registry, interceptor, auth/settings handlers, envelopes and list helper | c97af7d | 16 tests cover the mock seam |
| 2026-12-12 | S1.3 | Deterministic full demo seed, startup seeding, reset/reseed, and relational/financial invariants | c9da677 | 19 tests pass; first app load seeds the mock DB |
| 2026-12-12 | S1.4 | Auth service, session restore/logout, bearer interceptor, guards, demo accounts, and lazy route skeleton | 67fc921 | 24 tests pass; role-home and unauthorized redirects covered |
| 2026-12-12 | S1.5 | Permission matrix, feature/context access, scoped property handlers, error mapping and safe storage | 6b28035 | 32 tests pass; stale seed data is refreshed by completeness check |
| 2026-12-12 | S2.1 | Semantic tokens, light/dark theme service, typography utilities, print/base styles, and development kit | 165e5e7 | 32 tests pass; production build includes kit as a lazy chunk |
| 2026-12-12 | S2.2 | Shared button, badge, status, avatar, card, stat, loading, progress, tooltip, and divider primitives | 73017c0 | 34 tests pass; all primitive variants shown on the development kit |
| 2026-12-12 | S2.3 | Reactive ControlValueAccessor form controls, validation messaging, INR money and file metadata inputs | 00b7099 | 36 tests pass; form states and controls shown on the development kit |
| 2026-12-12 | S2.4 | CDK dialogs, typed confirmation, responsive drawer, menu, popover, and signal-based toast host | 4b82bdc | 37 tests pass; production build initial chunk remains under 500 kB |
| 2026-12-13 | S2.5 | Data table, pagination, filter bar, states, tabs, stepper, timeline, breadcrumb, key-value list, and page templates | 749b8ff | 41 tests pass; initial bundle warning is 16.65 kB above the 500 kB warning budget |
| 2026-12-13 | S2.6 | Themable SVG sparkline, grouped/stacked bar, donut, multi-series line, occupancy bar, and accessible fallbacks | 8e22196 | 45 tests pass; initial bundle warning is 27.13 kB above the 500 kB warning budget |
| 2026-12-13 | S2.7 | Responsive role-aware sidebar, tablet rail, mobile tabs and More drawer, command palette, property context, and top-bar actions | 357fec4 | 48 tests pass; build warns for 500 kB initial and 4 kB component CSS budgets |
| 2026-12-13 | S2.8 | Dashboard, list, and detail page templates with loading/empty/error/bulk states, slot docs, and responsive kit demos | 88f8982 | 50 tests pass; build has existing bundle and CSS budget warnings |
| 2026-12-13 | S2.9 | Form, occupancy, settings, state, auth templates, real login and 403/404 pages | a105421 | 52 tests pass; login works for Admin, Manager and Tenant demo accounts |
| 2026-12-13 | S3.1 | Properties API/store, scoped mock list/create/update/status handlers, responsive list page, typed edit/create drawer | 9ccd7de | 56 tests pass; Admin can manage properties and Manager sees assigned properties |
| 2026-12-13 | S3.2 | Property detail tabs, feature toggles, manager assignment, feature-change notifications, workspace-aware feature access | c32ac50 | 58 tests pass; property feature changes update Manager and Tenant access |
| 2026-12-13 | S3.3 | Property package API/store, create/edit drawers, archive/restore status, bed usage counts, and Mess-dependent food validation | 9ecf830 | 61 tests pass; existing allocation snapshots remain separate |
| 2026-12-13 | S3.4 | Workspace settings, feature master switches, confirmed demo reset, and role-wide profile/theme pages | 927ac60 | 64 tests pass; workspace feature switches update FeatureAccessService |
| 2026-12-13 | S4.1 | Spaces API/store, filtered occupancy handlers, floor-room-bed map, bed drawer, tenant/history details | 4197e7d | 67 tests pass; seeded occupancy totals verified |
| 2026-12-13 | S4.2 | Admin/Manager space mutations, pending entities and change requests, maintenance, room/bed/floor deactivation guards | cdaafc0 | 71 tests pass; Manager requests appear pending on the map |
| 2026-12-13 | S4.3 | Approval inbox/my-requests, approve/reject/withdraw state machine, package selection, request notifications and pending nav badge | 1a7edbb | 74 tests pass; pending, decided, and requester flows covered |
| 2026-12-13 | S5.1 | Tenant scoped list/detail API, location and dues summary, allocation/bill/complaint tabs, filters and pagination | 5690e8e | 78 tests pass; Admin and Manager tenant scope covered |
| 2026-12-13 | S5.2 | Tenant onboarding wizard, phone uniqueness, KYC metadata submission/review, derived KYC status and notifications | 8a1519c | 82 tests pass; onboard and verify/reject flows covered |
| 2026-12-13 | S5.3 | Allocation assign/move/check-out API, field-level guards, package snapshots, deposit updates and tenant notifications | 08c711a | 87 tests pass; lifecycle consistency and snapshot coverage verified |
| 2026-12-13 | S6.1 | Pure billing engine: bill building, electricity splitting, GST modes, overdue status and unpaid-first ordering | 145d3d7 | 101 tests pass; engine 100% line and function coverage |
| 2026-12-13 | S6.2 | Team billing list, KPIs, detail drawer, payment/void/adjustment actions, generation and electricity split handlers | 23eabc4 | 103 tests pass; totals and line sums verified in handlers |
| 2026-12-13 | S6.3 | Tenant current bill/history, scoped bill detail, payment history, Blob HTML invoice and print stylesheet | b3b7588 | 104 tests pass; cross-tenant bill access is blocked |
| 2026-12-13 | S7.1 | Complaint creation, scoped lists/detail, status transitions, reopen/close, assignment, comments and notifications | e7b7765 | 108 tests pass; tenant-manager complaint loop covered |
| 2026-12-13 | S7.2 | Notification API/store, bell panel, read/read-all actions, unread/type filters, deep links and recipient tests | 1580ef1 | 111 tests pass; notification recipient and read-state flows covered |
| 2026-12-13 | S8.1 | Admin dashboard on `tpl-dashboard-page` with `reports/summary` API, property-context reactivity, deferred charts, and tables | 8bd5535 | 115 tests pass; touched features/dashboard, mocks/handlers, core/models, shared/ui |
| 2026-12-13 | S8.2 | Manager dashboard and mobile-first Tenant home with `reports/manager-summary` & `reports/tenant-home` APIs, scope and flag gating | 1af89a9 | 120 tests pass; touched features/dashboard, mocks/handlers, core/models |
| 2026-12-13 | S9.1 | Feature-flagged Mess weekly menu grid and meal timings (`mess` routes, drawers, mock handlers, Tenant home timings, flag-off tests) | 0231353 | 124 tests pass; touched features/mess, mocks/handlers, core/models, features/dashboard |
| 2026-12-13 | S9.2 | Feature-flagged Visitors log and Tenant gate-pass workflow (drawers, notifications, status transitions, flag-off tests) | 20beabd | 128 tests pass; touched features/visitors, mocks/handlers, app.routes.ts |
| 2026-12-13 | S9.3 | Feature-flagged Announcements feed, create/edit drawer with multi-property & expiry, notifications, pinned-first tenant feed, flag-off tests | 0ae4b8a | 132 tests pass; touched features/announcements, mocks/handlers, app.routes.ts |
| 2026-12-13 | S9.4 | Feature-flagged Admin Expenses log with category/month filters, collections summary, create drawer, CSV export, flag-off tests | de3df58 | 135 tests pass; touched features/expenses, mocks/handlers, app.routes.ts |
| 2026-12-13 | S9.5 | Feature-flagged Admin Reports hub (4 report tabs + CSV export) and Audit timeline (actor/entity filters), flag-off tests | 36be137 | 139 tests pass; touched features/reports, features/audit, mocks/handlers, app.routes.ts |
| 2026-12-13 | S10.1 | Responsive & visual polish sweep (44px mobile touch targets, 1440px shell centering, pagination wrap, card transitions, `QA-responsive.md`) | 3c86229 | 139 tests pass; touched shared/layout, shared/ui, features/dashboard/visitors/announcements, docs/QA-responsive.md |
| 2026-12-13 | S10.2 | Accessibility pass (single `<main>`, unique `<nav>` labels, drawer focus restore, palette Esc, template a11y lint, `QA-a11y.md`) | a59404b | 139 tests pass; touched shared/layout, shared/templates, shared/ui/overlays, features, docs/QA-a11y.md |
| 2026-12-13 | S10.3 | Closed unit coverage gaps (71.14% overall lines), added 5 Playwright smoke flows under `npm run e2e`, and fixed e2e-surfaced bugs | 109f71a | 142 unit tests + 5/5 e2e pass; touched e2e, core, shared/ui, features/* |
| 2026-12-13 | S10.4 | Bundle/lazy-route audit (`174.22 kB` transfer), subscription/listener cleanup, `UiDataTableComponent` virtual scroll, and `QA-states.md` | a79fbf9 | 142 tests pass; touched shared/layout, shared/ui, features/*, docs/QA-states.md |
| 2026-12-13 | S11.1 | Generated `docs/api-contract.md` (81 endpoints across 20 resources via `npm run docs:api`) and wrote `docs/data-model.md` | 2f36992 | 142 tests pass; touched package.json, scripts/, docs/api-contract.md, docs/data-model.md |
| 2026-12-13 | S11.2 | Final `README.md`, `docs/ARCHITECTURE.md` (with Mermaid), `docs/DEMO.md`, `docs/RELEASE_CHECKLIST.md`, and local tag `v2.0.0-frontend` | ad72e9a | Final `npm run check` (142 tests) and `npm run e2e` (5/5) green |

## Decisions made during sessions

(Agents: log small choices here as `S-id: decision — reason`. If a choice changes the plan, also append `D-xx (proposed)` to PLAN §12.)

- S1.3: First-load seeding is wired at the mock API provider so low-level MockDb tests and callers retain an explicit empty/reset contract.
- S1.5: Seed completeness checks require current scenario IDs so persisted partial demo data is refreshed safely after the schema bump.
- S2.1: Warning and dark-theme semantic values were tuned for readable text pairs; the final token pairs are demonstrated on the development kit page.
- S2.2: UI primitive variants share one token-backed stylesheet so states remain consistent across light and dark themes.
- S2.3: File inputs intentionally expose metadata only; upload transport remains outside the frontend rebuild scope.
- S2.4: Dialogs use CDK focus and restore behavior; drawers use CDK Overlay and become bottom sheets below tablet width.
- S8.1: Added GET /api/v1/reports/summary in mocks/handlers/report-handlers.ts — keeps core-handlers.ts focused while enforcing role and PropertyContext scope.
- S8.1: Added .ui-chart-tone-0..5 classes in ui.css and 1-column mobile KPI reflow (<36rem) — fixes bar/donut palette rendering and prevents 375px KPI cramping.
- S8.2: Added GET /api/v1/reports/manager-summary and GET /api/v1/reports/tenant-home — enforces role isolation and property feature flags at both mock API and FeatureAccessService layers.
- S9.1: Added optional messTimings on Property with DEFAULT_MESS_TIMINGS fallback — keeps existing seed data compatible while persisting per-property meal timings in MockDb.
- S9.2: VisitorsPageComponent serves /admin/visitors, /manager/visitors, and /tenant/gate-pass via PermissionService — shares table, filter, and drawer flows while enforcing role and feature-flag rules.
- S9.3: AnnouncementsPageComponent serves Admin, Manager, and Tenant with pinned-first ordering and tenant expiry filtering — enforces manager assigned-property scope in AnnouncementDrawerComponent and mock handlers.
- S9.4: Implemented GET /api/v1/expenses/export on the mock API alongside Blob download — ensures CSV export obeys expenses feature-flag and filter scope.
- S9.5: Added GET /api/v1/reports/hub, GET /api/v1/reports/export, and GET /api/v1/audit with independent reports/audit flag gates — removed unused featurePage helper from app.routes.ts now that all feature routes are wired.
- S10.1: Enforced 2.75rem (44px) mobile touch targets across ui-button--sm, pagination, filters, table actions, tabs, and bottom nav, centered .app-main at 1440px, and added docs/QA-responsive.md.
- S10.2: Removed nested <main> landmarks in templates/features, labeled all <nav> regions, added drawer focus capture/restore in UiDrawerService, and documented docs/QA-a11y.md.
- S10.3: Enabled withComponentInputBinding(), untracked SpacesStore.load() default filter read, wired TenantDetailPageComponent tab selection, role-scoped tenant/complaint detail links, and coerced payment amounts.
- S10.4: Added takeUntilDestroyed() and DestroyRef listener cleanup, optional CDK virtual scroll in UiDataTableComponent, loading/error/empty states on detail pages, and documented docs/QA-states.md.
- S11.1: Added scripts/generate-api-docs.mjs (npm run docs:api) to generate docs/api-contract.md directly from the mock route registry, plus docs/data-model.md with Mermaid ER diagram and core/extended entity schemas.
- S11.2: Finalized handoff documentation (README.md, docs/ARCHITECTURE.md, docs/DEMO.md, docs/RELEASE_CHECKLIST.md), verified npm run check and npm run e2e green, and tagged v2.0.0-frontend locally.

## Open questions

- (none yet)

## Known issues / follow-ups

- (none yet)
