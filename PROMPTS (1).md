# PG Management — Session Prompts

One block per session. The build agent reads **Global rules** plus **only the block for the session it is running** (see `RUN_PROMPT.md`). Each block lists the `PLAN.md` sections to read; do not read others.

## Global rules (apply to every session)

1. **Context:** read only the PLAN sections the session lists. Never read or reuse legacy code. Do not explore the repo broadly; work in the folders the session names.
2. **Scope:** do this session only. If an earlier session left a small gap you must fix to proceed, fix it and log it in PROGRESS. Do not start later work.
3. **Standards:** follow PLAN §7 (conventions) and §9 (design tokens and templates). No hardcoded colours, magic pixel values or role-name checks. Once the UI kit exists, use it instead of ad-hoc markup.
4. **Data:** dummy data comes only through the mock API layer. No hardcoded arrays in components.
5. **Definition of done:** PLAN §10.4. `npm run check` must be green.
6. **Questions:** do not ask during a session unless blocked. Choose sensibly and log under "Decisions made" in PROGRESS. If a choice changes the plan, append `D-xx (proposed)` to PLAN §12.
7. **Finish:** follow `RUN_PROMPT.md` steps 8–10 (update PROGRESS, commit, report, ask before continuing).

---

# Phase 0 — Scaffold

### S0.1 — Scaffold Angular app, Tailwind, CDK, tooling, folder skeleton
**Read:** PLAN §7, §10, §12
**Build:**
- Create a fresh Angular app in the repo root (not a subfolder) with the latest stable CLI (`npm view @angular/cli version`): standalone, routing, CSS, strict, no SSR. Record all chosen versions in PLAN §12 as D-15.
- Add Tailwind CSS (a version compatible with the CLI) with PostCSS, `@angular/cdk`, `@fontsource-variable/inter`, and the icon set (`lucide-angular` if compatible with the chosen Angular version; otherwise a local `ui-icon` component with inlined Lucide SVGs).
- ESLint (angular-eslint) + Prettier + EditorConfig; strict TypeScript flags; path aliases `@core/* @shared/* @features/* @mocks/* @env/*`.
- Create the folder skeleton from PLAN §7.2 (with `.gitkeep`), `app.config.ts`, `app.routes.ts`, `app.component.ts`, and `environments` with `demoMode: true`.
- npm scripts: `start`, `build`, `lint`, `test` (single run), `check` (= lint + test + build). Bundle budgets 500 kB warning / 1 MB error (initial).
- Short `README.md`: how to run, scripts, and a map of `docs/`.
**Done when:** `npm run check` passes on the empty shell and `npm start` serves a placeholder page.

---

# Phase 1 — Foundation

### S1.1 — Domain models, status unions, utils
**Read:** PLAN §3, §4, §11
**Build:**
- `core/models`: every type in PLAN §4, one file per aggregate (workspace, user, property, space, package, tenant, allocation, billing, complaint, change-request, notification, extended). Status unions as `const` arrays with derived types and label maps.
- `core/utils`: `money` (INR formatting, minor-unit math, `splitEvenly` per §11.1), `dates` (period helpers, overdue check, relative time), `ids` (prefixed generator), `list` (`paginate`, `sortBy`, `groupBy`), `assertNever`.
- Unit tests for utils: split sums exactly, half-up rounding, period edges.
**Done when:** no UI work; tests green; models import cleanly through aliases.

### S1.2 — Mock backend core
**Read:** PLAN §8.1, §8.2, §7.5
**Build:**
- `mocks/db`: typed in-memory collections, CRUD helpers, batch apply, persistence to `localStorage` (`pgm.v2.db`) with schema version (migrate or reset), `resetDb()`.
- `mocks/http`: `HttpInterceptorFn` registered only when `demoMode`; route registry (method + path pattern → handler); handler context (params, query, body, current user); latency 250–600 ms; uniform success and error envelopes; shared list helper (search, filter, sort, paginate); `?latency=` and `?fail=` dev switches.
- Mock auth middleware reading `Authorization: Bearer mock.<userId>`.
- Handlers only for `auth/login`, `auth/me`, `settings`. Other handlers arrive with their feature sessions.
- `core/http`: `ApiResponse`, `ListQuery`, params builder.
**Done when:** tests cover registry matching, list helper, persistence and error envelopes; a typed `HttpClient` call returns enveloped data.

### S1.3 — Seed data generator and invariants
**Read:** PLAN §8.3, §4, §11
**Build:**
- Deterministic seed (fixed-seed PRNG) producing the full §8.3 scenario through the db layer: realistic Indian-context names, phones, addresses, packages, allocations, bills, electricity entries, complaints, change requests, gate passes, visitors, announcements, expenses, menus, notifications, audit events. Dates relative to the seeding day.
- `seedIfEmpty()` on first load; wire "reset" to `resetDb()` + reseed.
- Tests for invariants: each bed has at most one active allocation; occupied beds have an allocation; bill totals equal line sums; payments never exceed totals; managers reference real properties; counts match §8.3; seed output is deterministic.
**Done when:** invariants green; first app load populates the db.

### S1.4 — Auth, session, guards, route skeleton
**Read:** PLAN §2, §5.1, §6, §8
**Build:**
- `AuthService` (signals: `user`, `isAuthenticated`), login via the mock API, token in `sessionStorage` (`pgm.v2.session`), restore, discard malformed sessions, logout. `authInterceptor` adds the bearer token and handles 401 by logging out.
- Guards: `authGuard`, `guestGuard`, role-home redirect for `/`.
- Full route tree from PLAN §6 with lazy placeholder pages showing their title and "arrives in Sx.y"; `/403`, `/404`; route `data` convention (`permission`, `feature`, `title`).
- Expose demo accounts from config (UI comes in S2.9). No role switcher anywhere.
**Done when:** guard and auth unit tests pass; every role lands on the right home; unauthorized URLs redirect correctly.

### S1.5 — Permissions, feature access, property context, error handling
**Read:** PLAN §2, §3.2, §7.5
**Build:**
- `PermissionService`: role → permission map from §2, `can()`, `canAny()`; `permissionGuard`.
- `FeatureAccessService`: `isEnabled(key, propertyId?)`, `isEnabledInContext(key)`, workspace catalog and property flags; `featureGuard`.
- `PropertyContextService`: accessible properties by scope, active context (`'all'` or an id; Tenant fixed), persisted in `pgm.v2.context`; scope helpers for stores.
- `ApiError`, global `ErrorHandler`, `errorInterceptor` (maps envelope errors), `Logger`, namespaced `StorageService` (try/catch, JSON-safe).
- Read-only mock handlers for `properties` (list/get) so context can be tested.
**Done when:** table-driven tests cover the full permission matrix per role, feature resolution (workspace × property × role) and context scoping.

---

# Phase 2 — Design system and shell

### S2.1 — Design tokens, light/dark theme, typography
**Read:** PLAN §9.1, §9.2, §7.4
**Build:**
- `styles/tokens.css` with semantic light and dark tokens (§9.1); Tailwind theme extension mapped to the variables (colours, radius, shadows, spacing, fonts, breakpoints); type scale classes; tabular-number utility; base styles (focus ring, selection, scrollbars, reduced motion); `print.css` base.
- `ThemeService` (light | dark | system, persisted, sets `data-theme` and `color-scheme`) and an inline script in `index.html` to avoid a theme flash.
- Dev-only lazy route `/dev/kit`, excluded from production builds, showing swatches, type scale, radii and shadows in both themes plus a contrast table.
**Done when:** all text and UI pairs meet AA in both themes (tune tokens if needed and record the final values on the kit page); theme switch works without flash.

### S2.2 — UI primitives
**Read:** PLAN §9.3, §7.4
**Build** in `shared/ui`: button (primary, secondary, ghost, danger; sizes; loading; icon slots), icon button, icon, badge and status chip (status → tone map), avatar and avatar group, card (header and footer slots), stat card (value, delta, sparkline slot), skeleton, spinner, progress, tooltip, divider.
Signal inputs, OnPush, ARIA. Show every variant and state on `/dev/kit`. Tests for button and status chip.
**Done when:** kit page is complete for these components in both themes.

### S2.3 — Form controls
**Read:** PLAN §9.3, §7.6
**Build:** form field (label, hint, error, required), input (text, email, tel, number, password; prefix and suffix), textarea, select (CDK, searchable), checkbox, radio group, switch, search input (debounced), date input, money input (₹, minor units), file picker (name, type, size only). All are `ControlValueAccessor`s with a shared validation-message map.
Kit page shows default, focus, error and disabled states. Tests for CVA behaviour and error display.
**Done when:** every control works in a reactive form and passes keyboard use.

### S2.4 — Overlays and feedback
**Read:** PLAN §9.3
**Build with CDK:** dialog and `DialogService` (focus trap, Esc, sizes); confirm dialog (danger variant, optional typed confirmation); drawer (right side at 768 and above, bottom sheet with drag handle below); menu; popover; `ToastService` and toast host (success, error, info, warning; action; auto-dismiss; `aria-live`). Animations honour reduced motion.
Kit demos. Tests: open, close, focus return, toast queue.
**Done when:** all overlays are keyboard and screen-reader sound.

### S2.5 — Data display
**Read:** PLAN §9.3, §9.4
**Build:** data table (typed columns, sortable, sticky header, row select, row actions, skeleton rows, empty slot, **mobile card mode**), pagination (10/25/50), filter bar (search, chips, "Filters" drawer on mobile, clear all), empty state, error state with retry, tabs (route-aware variant), stepper, timeline, breadcrumb, key-value list.
Tests for table sort and selection, filter-bar events, pagination.
**Done when:** table and filter bar work at 375, 768 and 1280 on the kit page.

### S2.6 — Charts (SVG)
**Read:** PLAN §9.1, §9.3, §10.2
**Build** themable SVG components (no chart library): sparkline, bar chart (grouped and stacked), donut, line chart (multi-series, tooltip, legend), occupancy bar. Responsive via viewBox or ResizeObserver, token colours (6-colour categorical palette, dark variants), `aria-label` plus a visually hidden data-table fallback.
Pure-function tests for scale and path math.
**Done when:** charts render correctly in both themes on the kit page.

### S2.7 — Responsive app shell
**Read:** PLAN §9.2, §5.1, §6, §3.2
**Build** `shared/layout` shell used by all roles: sidebar at 1024 and above (collapsible, groups, active state, tooltips when collapsed); icon rail at 768–1023; top bar plus bottom tab bar below 768 (max 5 items, "More" drawer). Top bar: title or breadcrumb, **property switcher** (searchable; "All properties" for multi-property users), command palette (Ctrl/Cmd+K: navigate and quick actions, permission and flag aware), notification bell (unread count only; panel is S7.2), theme toggle, user menu. Nav config per role filtered by permissions and feature flags. Skip link and landmarks.
**Done when:** each role shows the right nav; turning a flag off hides its item; works at 375, 768 and 1280 in both themes.

### S2.8 — Page templates A
**Read:** PLAN §9.4
**Build** in `shared/templates`: `tpl-dashboard-page`, `tpl-list-page` (header, actions, filter slot, table or cards, pagination, built-in loading, empty and error handling, bulk bar), `tpl-detail-page` (header with status and actions, route-aware tabs, aside that drops below the main column under 1024, back link). Document slots and responsive behaviour on `/dev/kit` with sample content at three widths.
**Done when:** the three templates behave as specified at 375, 768 and 1280.

### S2.9 — Page templates B and login page
**Read:** PLAN §9.4, §5.1
**Build:** `tpl-form-page` (sections, sticky action bar, wizard mode), `tpl-occupancy-page`, `tpl-settings-page`, `tpl-state-page`, `tpl-auth`. Build the real **Login page** (email and password, validation, error toast, demo-account quick-fill cards for Admin, Manager and Tenant when `demoMode`, theme toggle) and the real 403 and 404 pages.
**Done when:** `/dev/kit` demonstrates all eight templates; login works for all three demo accounts and lands on the right home.

---

# Phase 3 — Properties, features, packages

### S3.1 — Properties list and create/edit
**Read:** PLAN §5.2, §4, §8.2
**Build:** `features/properties` api and store; mock handlers (list with search, filter, sort and pagination; get; create; update; status). `/admin/properties` on `tpl-list-page` (columns: name, city, type, floors/rooms/beds, occupancy %, managers, status; filters: status, type, city, feature on/off). Create and edit in a drawer with a typed form and validation. Manager `/manager/properties` read-only list of assigned properties. Occupancy stats come from the seeded spaces.
Tests: store, validators, handler filters and scope.
**Done when:** Admin sees all properties, Manager sees only assigned ones, filters and pagination work.

### S3.2 — Property detail, feature toggles, manager assignment
**Read:** PLAN §5.2, §3.2
**Build:** `/admin/properties/:propertyId` on `tpl-detail-page`, tabs as child routes: Overview (stats, address, quick actions), Spaces and Packages (placeholders linking to S4.1 and S3.3), **Features** (per-property toggles; disabled with an explanation if the workspace switch is off; confirm dialog when turning off a module that has data), **Team** (assign and unassign managers). Handlers for features and managers; emit `property.feature_changed` notifications. Manager `/manager/properties/:propertyId` read-only overview.
Test: toggling `mess` for a property changes `FeatureAccessService` results for that property's Manager and Tenant.
**Done when:** logging in as the Manager and Tenant of that property shows or hides Mess accordingly.

### S3.3 — Packages
**Read:** PLAN §3.3, §5.2
**Build:** Packages tab (Admin only): list, create and edit drawer (name, monthly rent, deposit, inclusions, GST applicable, status), archive and restore, "used by N beds" count. Enforce §3.3 rules: `food` only when mess is on; no hard delete when in use; edits do not touch existing snapshots. Mock handlers and tests. Money input in ₹.
**Done when:** rules are enforced in UI and handlers; tests green.

### S3.4 — Workspace settings and profile
**Read:** PLAN §5.15, §3.2
**Build:** `/admin/settings` on `tpl-settings-page`: Workspace (name, currency display), Feature catalog (master switches), Billing defaults (due day, GST defaults), Demo data (reset with confirm), Appearance (theme). `/profile` for all roles (name, phone, theme; Tenant also sees a read-only stay summary). Settings handlers and store.
**Done when:** turning a workspace switch off hides the module for every property and role.

---

# Phase 4 — Spaces and approvals

### S4.1 — Spaces data layer and occupancy map
**Read:** PLAN §3.1, §5.3, §9.4, §2
**Build:** floors, rooms and beds api, store and selectors (occupancy stats per property, floor and room); handlers (list by property with filters). Spaces tab on Property detail and global `/admin/spaces` on `tpl-occupancy-page`: floor-grouped rooms with bed tiles (status colours, legend, tooltip, click → bed drawer with details and history); filters (floor, room type, status, tenant search). Manager `/manager/spaces` for assigned properties with no package or pricing information. Responsive tiles; collapsible floors on mobile.
**Done when:** map is correct for all seeded properties at 375, 768 and 1280 in both themes.

### S4.2 — Add and edit spaces
**Read:** PLAN §3.4, §5.3, §11.5
**Build:** forms for add floor, add room (type, capacity, amenities, bed labels auto-generated and editable), add bed, edit room and bed, deactivate (guards from §11.5), bed maintenance toggle. **Admin:** immediate, choosing packages. **Manager:** submits a ChangeRequest; created entities are `pending_approval`, shown with a Pending badge, and cannot be assigned. Handlers validate and emit `change_request.submitted` notifications.
Tests: validators and handler rules (all §11.5 cases, pending-parent rule).
**Done when:** a Manager request creates pending entities visible on the map; Admin changes apply instantly.

### S4.3 — Approvals inbox and my requests
**Read:** PLAN §3.4, §5.4, §3.7
**Build:** Admin `/admin/approvals` (tabs Pending and Decided; filters property, type, requester, date); detail drawer showing exactly what will be created; Approve dialog (package selection for new beds, default from the room) and Reject dialog (reason required). Manager `/manager/requests` (own requests, status timeline, withdraw while pending). Effects per §3.4; notifications both ways; pending-count badge in nav.
Tests: state machine, table-driven (every transition and its side effects).
**Done when:** approve makes beds `available`, reject marks them `rejected`, notifications arrive for the right users.

---

# Phase 5 — Tenants and allocation

### S5.1 — Tenant list and detail
**Read:** PLAN §5.5, §4, §2
**Build:** `/admin/tenants` and `/manager/tenants` (scope-aware) on `tpl-list-page` (tenant, phone, property, room and bed, KYC status, stay status, dues badge; filters property, status, KYC, floor; search name or phone). Detail on `tpl-detail-page` with tabs Profile, Stay (current and history), KYC (documents metadata and review notes), Billing and Complaints (placeholders). Edit profile in a drawer. Handlers and tests.
**Done when:** scope is correct for Admin and Manager; filters and search work.

### S5.2 — Onboarding wizard and KYC review
**Read:** PLAN §5.5, §3.5, §3.7
**Build:** onboarding wizard on `tpl-form-page` (Personal → Emergency contact → Stay with optional bed via occupancy picker → KYC metadata → Review) with unique-phone and format validation; creates tenant `onboarding`. KYC review (Admin and Manager): verify or reject each document with a note; derive `kycStatus` per §3.5. Tenant self-service KYC submission on `/tenant/profile`. Notifications per §3.7.
Tests: KYC status derivation, validators, uniqueness.
**Done when:** a new tenant can be onboarded and reviewed end to end.

### S5.3 — Allocation lifecycle
**Read:** PLAN §3.5, §11.4, §5.5
**Build:** assign (from the tenant page and from the bed drawer on the occupancy map), move bed, check-out (dues warning, confirm, optional bed → maintenance), deposit status updates (Admin). Package snapshot captured at assignment. Handlers enforce §11.4 and return field-level errors that the UI shows. Notifications to the tenant.
Tests: validator table-driven for every rejection reason; snapshot immutability after package edits.
**Done when:** all lifecycle actions work and keep bed, tenant and allocation states consistent.

---

# Phase 6 — Billing

### S6.1 — Billing engine
**Read:** PLAN §3.6, §11, §4
**Build:** pure TypeScript in `features/billing/engine` (no Angular imports): `buildBill`, `splitElectricity`, GST calculation (both modes, half-up), status derivation (including overdue), ordering comparator. No UI.
Table-driven tests: remainder cents, zero occupants, packages including electricity, GST exempt packages, both GST modes, partial payments, overdue edge dates.
**Done when:** coverage on the engine is at least 95% and all tests pass.

### S6.2 — Billing screens (Admin and Manager)
**Read:** PLAN §5.6, §3.6, §2
**Build:** `/admin/billing` (Manager read-only, status and totals only) on `tpl-list-page`: period selector, filters (property, status, room, tenant search), unpaid-first ordering, page size 10, KPI strip (billed, collected, outstanding, overdue count); bill detail drawer (lines, payments, receipt). Admin actions: generate bills for a period (confirm, idempotent), record payment (partial allowed), void, add adjustment; electricity entry screen per room and period with live split preview. Handlers use the engine; emit `bill.generated`, `bill.paid`, `bill.overdue`.
**Done when:** generate → pay → statuses update everywhere; totals match line sums.

### S6.3 — Tenant bills and invoice
**Read:** PLAN §5.6
**Build:** `/tenant/bills` (current-due card, history) and `/tenant/bills/:billId` (line items, status timeline, payment history). HTML invoice download via Blob and a print stylesheet. A "Pay" area shows an informational state that payments are recorded by the PG team. Loading, empty and error states.
**Done when:** a Tenant can read and download every one of their bills; nothing from other tenants is reachable.

---

# Phase 7 — Complaints and notifications

### S7.1 — Complaints
**Read:** PLAN §5.7, §3.7
**Build:** Tenant `/tenant/complaints` (list, create with category, priority, description, optional attachment name, detail timeline, comment, reopen once, confirm close). Manager and Admin `/…/complaints` and `/:id` on `tpl-list-page` and `tpl-detail-page` with filters (property, status, priority, category, assignee), status transitions, assign (names from the property team), comment. Notifications per §3.7.
Tests: transition table and permission scope.
**Done when:** the full tenant → manager → tenant loop works with correct notifications.

### S7.2 — Notifications
**Read:** PLAN §3.7, §5.8
**Build:** bell panel (latest 10, unread dot, mark all read), `/…/notifications` page (filters unread and type, pagination), deep links through `entityRef`, read-state API. Verify every event in §3.7 is produced by mock handlers with a test per event → recipients. Empty state; refresh on navigation.
**Done when:** the event-to-recipient table in §3.7 is fully covered by tests.

---

# Phase 8 — Dashboards

### S8.1 — Admin dashboard
**Read:** PLAN §5.9, §9.4
**Build:** `/admin/dashboard` on `tpl-dashboard-page`: KPI row (occupancy %, vacant beds, collected vs billed, outstanding dues, open complaints, pending approvals); charts (occupancy by property, 6-month collections, dues aging, complaints by category); tables (pending approvals, overdue tenants, recent activity). Data from aggregate endpoints (`reports/summary`); respects the property context; skeleton loading; `@defer` for charts.
**Done when:** all numbers derive from API responses and change with the property context.

### S8.2 — Manager and Tenant dashboards
**Read:** PLAN §5.9
**Build:** `/manager/dashboard` (occupancy, open complaints, pending KYC, my pending requests, upcoming dues, today's visitors if flag) and `/tenant/home` (stay card, current bill and due date, open complaints, announcements and today's menu if flags, quick actions). Tenant home is mobile-first.
**Done when:** both dashboards respect scope and feature flags and look right at 375, 768 and 1280.

---

# Phase 9 — Extended modules (all feature-flagged)

> For each module: route, nav item, dashboard widgets, command-palette entries and mock handlers must all respect `FeatureAccessService`; add a test for the flag-off path.

### S9.1 — Mess
**Read:** PLAN §5.10, §3.2
**Build:** weekly menu grid per property and timings. Admin manages; Manager and Tenant view. Today's meals card on Tenant home.

### S9.2 — Visitors and gate pass
**Read:** PLAN §5.11, §3.2, §3.7
**Build:** visitor log (expected, check-in, check-out, deny) with filters for Manager and Admin; Tenant gate-pass requests; Manager and Admin approve or reject; history for all roles; notifications.

### S9.3 — Announcements
**Read:** PLAN §5.12, §3.2, §3.7
**Build:** create and edit (title, body, properties, pinned, expiry) for Admin and Manager (assigned properties); Tenant feed with pinned first; widget on Tenant home.

### S9.4 — Expenses
**Read:** PLAN §5.13, §3.2
**Build:** expense log by property and category with filters, monthly summary against collections, CSV export (Admin).

### S9.5 — Reports and audit
**Read:** PLAN §5.14, §3.2
**Build:** reports hub (occupancy, collections, dues aging, complaint resolution times) with filters and CSV export; audit timeline with actor and entity filters.

**Done when (each):** module works for permitted roles, is invisible and unreachable when its flag is off, and has loading, empty and error states.

---

# Phase 10 — Hardening

### S10.1 — Responsive and visual polish sweep
**Read:** PLAN §9.2, §10
**Build:** walk every route at 375, 768, 1024 and 1440 in both themes. Fix overflow, spacing, touch targets (44px minimum on mobile), table → card behaviour, sticky bars, consistent loading, empty and error visuals, subtle micro-interactions. Write `docs/QA-responsive.md` with a pass/fail table per route and breakpoint.
**Done when:** every row of the QA table is pass.

### S10.2 — Accessibility pass
**Read:** PLAN §10.2
**Build:** keyboard path for every flow, focus order and return, labels and roles, `aria-live`, contrast re-check in both themes, reduced motion, landmarks. Add the Angular template accessibility lint rules. Write `docs/QA-a11y.md`.
**Done when:** the a11y checklist passes and lint has no a11y violations.

### S10.3 — Tests and e2e smoke
**Read:** PLAN §10.1, §10.3
**Build:** close coverage gaps to the §10.1 targets. Add Playwright and the five smoke flows from §10.3 with `npm run e2e`. Keep flows deterministic by resetting demo data before each run.
**Done when:** coverage targets met and all five e2e flows pass.

### S10.4 — Performance and state audit
**Read:** PLAN §10.2
**Build:** verify lazy routes and bundle budgets; analyse the bundle; `@defer` for heavy widgets; virtual scroll for very long tables; check subscription cleanup (`takeUntilDestroyed`); audit loading, empty and error states across all pages in `docs/QA-states.md`; record Lighthouse notes.
**Done when:** budgets pass and the state-audit table is fully green.

---

# Phase 11 — Handoff (the 110%)

### S11.1 — API contract and data-model docs
**Read:** PLAN §8, §4
**Build:** generate `docs/api-contract.md` from the mock route registry (script `npm run docs:api`): every endpoint with method, path, query, request and response types, errors, required permission and scope rules. Add `docs/data-model.md` (entities, relations, enums). Prefer generated over hand-written.
**Done when:** a backend developer can implement the API from these docs alone.

### S11.2 — README, architecture doc, demo script, release checklist
**Read:** PLAN §7, §12
**Build:** final `README.md`; `docs/ARCHITECTURE.md` (one page, with a Mermaid diagram); tidy PLAN §12; `docs/DEMO.md` (walkthrough scripts per role covering approvals, allocation, billing, complaints and flag gating); release checklist; final `npm run check` and `npm run e2e` green; tag `v2.0.0-frontend`.
**Done when:** the checklist is complete and the tag exists locally (do not push).
