# Architecture Overview

## Stack & Runtime
- **Framework:** Angular 22 (`provideZonelessChangeDetection()`, `withComponentInputBinding()`, standalone components, `ChangeDetectionStrategy.OnPush`)
- **State:** Signal-based feature stores (`@features/<name>/store`) with `computed()` selectors
- **UI & Styling:** Token-backed CSS (`tokens.css`, `base.css`, `print.css`), Tailwind CSS, Angular CDK (`DialogModule`, `OverlayModule`, `ScrollingModule`), inlined SVG `ui-icon`, and custom SVG charts
- **Testing:** Vitest unit/integration tests + Playwright e2e smoke tests

## Layering & Request Flow

```mermaid
flowchart LR
  UI["Page / Presentational Components (OnPush)"] -->|"Actions / Signals"| Store["Feature Store (Signal State)"]
  Store -->|"Typed Observable"| Api["Feature API Service (HttpClient)"]
  Api -->|"/api/v1/*"| Guards["Auth & Error Interceptors"]
  Guards -->|"demoMode: true"| Mock["MockApiInterceptor + RouteRegistry + MockDb (localStorage)"]
  Guards -->|"demoMode: false"| Backend["Real REST Backend"]
```

### Boundaries
1. **Pages (`*.page.ts`)** inject feature stores, `AuthService`, `PermissionService`, and `Router`; **presentational components** use `input()` / `output()` only and never call `HttpClient`.
2. **Features** never import another feature's internals; cross-feature access uses `@core/*` or the target feature's `index.ts`.
3. **Shared (`@shared/*`)** contains `ui-*` primitives, `tpl-*` page templates, and `AppShellComponent`, and never imports `@features/*`.
4. **Mocks (`@mocks/*`)** are wired only in `app.config.ts` when `environment.demoMode` is `true` and in unit tests. Setting `demoMode: false` removes the mock layer from the production bundle.

## Security, Scoping & Feature Flags
- **Routing guards:** `authGuard`, `guestGuard`, `roleGuard`, `permissionGuard`, and `featureGuard` protect lazy-loaded feature routes.
- **Role & property scope:** `PropertyContextService` tracks the active property (`all` or `<propertyId>`) for Admin/Manager views. Handlers enforce `assignedPropertyIds` for Managers and `tenantId` isolation for Tenants.
- **Feature resolution:** Workspace master switches (`Workspace.featureCatalog`) AND property-level switches (`Property.features`) must both be enabled for a flagged module (`mess`, `visitors`, `announcements`, `expenses`, `reports`, `audit`) to be active.
