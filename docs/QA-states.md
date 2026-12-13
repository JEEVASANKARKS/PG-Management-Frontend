# Performance & State Audit (S10.4)

## 1. Bundle & Lazy Route Analysis
- **Initial bundle (`ng build`):** `785.05 kB` raw (`174.22 kB` estimated transfer size: `main` `743.57 kB` / `166.29 kB` transfer, `styles.css` `41.49 kB` / `7.92 kB` transfer). Within the `1 MB` error budget; exceeds `500 kB` warning because `environment.demoMode = true` bundles the in-browser mock API (`src/app/mocks/`) and deterministic demo seed generator (`seed-data.ts`) into `main`. Setting `demoMode: false` for a real backend tree-shakes the mock layer out of `main`.
- **Lazy routes:** All 20+ feature routes (`admin`, `manager`, `tenant` children and `/dev/kit`) load lazily across 23 lazy chunks (`38.49 kB` max chunk raw / `7.94 kB` max transfer).
- **Deferred heavy widgets:** `AdminDashboardChartsComponent` renders inside `@defer (on idle)` (`chunk-BnTHnL1e.js`, `7.50 kB` raw / `2.00 kB` transfer), keeping SVG chart rendering off the initial dashboard paint.
- **Virtual scrolling:** `UiDataTableComponent` supports `[virtualScroll]="true"` via `@angular/cdk/scrolling` (`cdk-virtual-scroll-viewport`, `itemSize="44"`) for unpaginated tables exceeding 50 rows.

## 2. Subscription & Listener Cleanup Audit
| Location | Pattern | Status |
|---|---|---|
| `VisitorCreateDrawerComponent` (`propertyId.valueChanges`) | `takeUntilDestroyed()` | Fixed in S10.4 |
| `AppShellComponent` (`document.addEventListener('keydown')`) | `DestroyRef.onDestroy` (`removeEventListener`) | Fixed in S10.4 |
| `ThemeService` (`matchMedia` listener) | Root singleton (`providedIn: 'root'`) | OK |
| `UiDialogService` / `UiDrawerService` (`closed`, `backdropClick`, `keydownEvents`, `detachments`) | Completes automatically on close/dispose | OK |
| `AuthService`, feature stores (`firstValueFrom(http...)`) | Single-emission HTTP observables | OK |

## 3. Page State Audit (Loading / Empty / Error)
| Page | Loading | Empty | Error | Notes |
|---|---|---|---|---|
| `announcements.page.html` | Yes | Yes | Yes | Feature-off empty state + list states |
| `approvals.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `my-requests.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `audit.page.html` | Yes | Yes | Yes | Feature-off empty state + list states |
| `login.page.html` | Yes | N/A | Yes | Auth form submit loading + alert |
| `billing.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `tenant-bills.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `tenant-bill-detail.page.html` | Yes | Yes | Yes | Added `store.error()` alert in S10.4 |
| `complaints.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `complaint-detail.page.html` | Yes | Yes | Yes | Added loading/error/not-found states in S10.4 |
| `admin-dashboard.page.html` | Yes | Yes | Yes | `tpl-dashboard-page` + `@defer` charts |
| `manager-dashboard.page.html` | Yes | Yes | Yes | `tpl-dashboard-page` |
| `tenant-home.page.html` | Yes | Yes | Yes | `tpl-dashboard-page` |
| `expenses.page.html` | Yes | Yes | Yes | Feature-off empty state + list states |
| `mess.page.html` | Yes | Yes | Yes | Feature-off empty state + menu states |
| `notifications.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `properties.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `property-detail.page.html` | Yes | Yes | Yes | Added loading/error/not-found states in S10.4 |
| `reports.page.html` | Yes | Yes | Yes | Feature-off empty state + tab states |
| `profile.page.html` | Yes | N/A | Yes | Form submit loading + feedback |
| `settings.page.html` | Yes | N/A | Yes | Form submit loading + feedback |
| `occupancy.page.html` | Yes | Yes | Yes | `tpl-occupancy-page` |
| `tenants.page.html` | Yes | Yes | Yes | `tpl-list-page` |
| `tenant-detail.page.html` | Yes | Yes | Yes | `tpl-detail-page` |
| `tenant-onboarding.page.html` | N/A | N/A | Yes | Multi-step wizard with validation alerts |
| `visitors.page.html` | Yes | Yes | Yes | Feature-off empty state + list states |

## 4. Lighthouse & Runtime Notes
- **Change detection:** `provideZonelessChangeDetection()` + `ChangeDetectionStrategy.OnPush` across all components minimizes CD cycles.
- **Zero third-party chart/UI bloat:** Custom accessible SVG charts (`ui-bar-chart`, `ui-donut-chart`), inlined `ui-icon` SVGs, and `@angular/cdk` overlays/scrolling keep total transferred JS under `175 kB` initial.
- **Accessibility & Best Practices:** Verified in `docs/QA-a11y.md` (single `<main>`, labeled `<nav>` landmarks, focus restore, WCAG AA tokens) and `docs/QA-responsive.md` (375 / 768 / 1280 breakpoints, 44px mobile touch targets).
