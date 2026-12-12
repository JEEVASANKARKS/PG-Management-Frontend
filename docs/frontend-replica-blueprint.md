# Frontend Replica Blueprint — PG Management

> Audit basis: source/configuration files currently in this repository. Claims below are verified against code. `UNVERIFIED` means the repository contains no evidence. This frontend is a demo/mock implementation, not a connected production client.

## 1. System Summary & Roles

PG Management is a role-based property/PG operations UI for an Admin, Branch Manager, and Tenant. Angular bootstraps a root router outlet; all feature components are standalone and lazy-loaded. State is split between:

- `PgMockStateService`: shared signal-backed business state for properties, rooms/beds, tenants, bills, menus, assets, tickets, gate passes, rules, feature flags, profile, and manager workflows.
- `AdminStateService`: Admin projection/state for property API data, ledger, expenses, visitors, staff, activity, food vendors/packages, and derived KPIs; bridges changes to shared state.
- `AdminApiService`: synchronous in-memory `Observable` adapter (`of()` / `throwError()`), shaped like a replaceable property API.
- `AuthService`: demo `{ email, role }` session in `sessionStorage`; no credential verification.

Roles and access:

| Role | Verified capabilities |
|---|---|
| Admin | Admin dashboard, property/space/tenant/finance/maintenance/settings plus feature-gated mess, visitors, inventory, staff; can approve Manager space/rule changes and escalated passes. |
| Manager | Manager portal when `enableManagers`; assigned-property scoped resident, space proposal, maintenance, gate-pass, rules and self eKYC workflows; can also access Tenant landing behavior. |
| Tenant | Tenant portal: stay, profile/eKYC, invoices, maintenance, view-only mess, gate passes, approved rules. |

No backend authentication, authorization, API persistence, payments, event bus, or server-side security is verified.

## 2. Stack & Config

### Declared stack (`package.json`)

- Angular packages, CLI/build/compiler: `^19.2.15`; Angular standalone bootstrap.
- TypeScript: `~5.8.3`; RxJS: `~7.8.2`; Zone.js: `~0.15.0`; tslib `^2.8.1`.
- Styling/build: Tailwind CSS `^3.4.17`, PostCSS `^8.5.3`, Autoprefixer `^10.4.20`.
- No icon/UI component library, chart library, state library, HTTP API client, test runner, or lint script is declared. Icons are text/emoji/inline visual treatments. Exact transitive installed versions are governed by `package-lock.json`.
- Scripts: `ng`, `start` (`ng serve`), `build` (`ng build`), `watch` (`ng build --watch --configuration development`).

### Angular/TypeScript settings

- [angular.json](../angular.json): source root `src`; browser entry `src/main.ts`; global `src/styles.css`; assets `src/assets`; `zone.js` polyfill; standalone component schematic; production default; production budgets 500 kB warning/1 MB error initial and 4/8 kB component styles; production file replacement for environment; analytics disabled.
- [tsconfig.json](../tsconfig.json): strict TypeScript, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, ES2022 target/module, bundler resolution, DOM libs, decorators, source maps; Angular strict injection/input/template checks.
- [tsconfig.app.json](../tsconfig.app.json): extends root, `src/main.ts` entry, no ambient `types`, `src/**/*.d.ts` include.
- [src/environments/environment.ts](../src/environments/environment.ts) and [environment.prod.ts](../src/environments/environment.prod.ts): `production` differs; both have `apiBaseUrl: ''`. No API host is configured.

## 3. Folder & File Map

```text
src/
  main.ts                         standalone bootstrap
  index.html                      document shell
  styles.css                      Tailwind layers, shared utilities, six theme overrides
  environments/                   dev/prod flags; empty API base URL
  app/
    app.component.ts              root RouterOutlet
    app.config.ts                 provideRouter + provideHttpClient
    app.routes.ts                 route tree and functional guards
    core/
      auth/                       AuthService and functional guards
      data/                       mock-pg-data.ts seed records
      models/                     pg.models.ts domain contracts
      notifications/              in-memory sample notifications/read state
      preferences/                theme persistence and live clock
      pg-mock-state.service.ts    shared signal store/workflow mutations
    shared/components/
      portal-shell/               role-aware shell/nav/header/mobile nav
      theme-switcher/             theme select control
    features/
      auth/components/auth-page/  login/register/setup UI
      admin/
        components/               Admin shell, dashboard, CRUD/operation screens and modals
        pages/workspace-settings/ feature flags, proposals, escalations
        services/                  AdminStateService + AdminApiService
        models/                    admin model compatibility exports and mock snapshot
      manager/pages/manager-portal/ one component with query-param sections
      tenant/pages/tenant-portal/   one component with query-param sections
```

Key Admin components: `admin-layout`, `admin-dashboard`, `kpi-overview`, `property-management`, `property-table`, `add-property-modal`, `space-management`, `room-grid`, `bed-occupancy-grid`, `tenant-management`, `finance-management`, `financial-ledger`, `maintenance-management`, `mess-management`, `visitor-management`, `inventory-management`, `staff-management`; workspace settings is a page component. Every component is `standalone: true`; there are no NgModules in `src/`.

Naming is Angular conventional kebab-case folders/files, `.component.ts/.html`, `.service.ts`, `.models.ts`; selectors use `app-...`. Templates use Angular control-flow blocks (`@if`, `@for`, `@empty`) and Tailwind utility classes. Components normally inject services with `inject()` and expose `readonly` signals/computed values.

## 4. Coding & State Patterns

### Component/template style

The common pattern is a standalone component with explicitly imported template dependencies:

```ts
@Component({
  selector: 'app-maintenance-management',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './maintenance-management.component.html'
})
export class MaintenanceManagementComponent {
  private readonly fb = inject(FormBuilder);
  readonly ticketForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(4)]],
    category: ['Plumbing' as MaintenanceCategory, Validators.required],
    priority: ['Medium' as Priority, Validators.required]
  });
}
```

Templates bind signals with `()`, use `@for (...; track id)`, `[(ngModel)]` for simple local forms, and reactive forms for validated create flows. Representative template style:

```html
@for (ticket of filteredTickets(); track ticket.id) {
  <article class="p-5">
    <h4 class="font-semibold">{{ ticket.title }}</h4>
    <button (click)="state.updateTicketStatus(ticket.id, nextStatus(ticket)">
      Move to {{ nextStatus(ticket) }}
    </button>
  </article>
} @empty { <p>No tickets match this priority.</p> }
```

The exact source contains a closing-parenthesis typo only in this condensed illustration; replica implementation must use valid `(click)="state.updateTicketStatus(ticket.id, nextStatus(ticket))"`.

### State/RxJS

- Angular `signal`, `computed`, `effect`, `asReadonly`, `inject`; no NgRx/Akita/Signals Store.
- `AdminStateService` subscribes to `AdminApiService.getSnapshot()`, `getProperties()`, `getPropertyDashboard()`, and `getManagers()`, sets loading/error signals, and uses an `effect()` to mirror shared rooms/beds into Admin state.
- Mutations are synchronous signal updates, often followed by `AdminApiService` adapter updates and shared-state synchronization.
- Loading/error handling is explicit for property loading (`propertiesLoading`, `propertiesError`); most other mock actions use local notice/error signals or early returns. Global error handling is `UNVERIFIED`.
- No HTTP interceptors, retry strategy, resolver, or server pagination is present.

### Forms, validation, files

Reactive forms use `Validators.required`, `minLength`, `email`, and `min`; `FormsModule` is used for local filters and CRUD controls. Common modal behavior is an inline `fixed inset-0` overlay, bottom sheet on small screens and centered rounded modal on larger screens.

`<input type="file">` accepts image/PDF extensions in tenant/admin/manager KYC and image in tenant photos. Handlers read only `file.name` into a signal/control. No `FileReader`, `FormData`, `URL.createObjectURL`, upload, binary persistence, or image preview is verified. Setup/property profile image selections are likewise filenames/mock strings.

## 5. Features & End-to-End Flows

### Authentication/setup

`/login` and `/register` share `AuthPageComponent`; the form requires an email but does not verify password/account. `AuthService.signIn()` lowercases email, writes `pg-management-session` to session storage, and sets a signal. Admin setup uses the same component at `/setup`, updates mock workspace profile, and returns to Admin; skip is supported. A development role preview exists in the shell and is not production authentication.

Flow: auth page → `AuthService.signIn()` → session signal/storage → functional guard → role landing (`/admin`, `/manager`, `/tenant`) → shell/portal. Reload restores only this role/email session; business mock state resets.

### Admin dashboard and shell

`/admin` lazy-loads `AdminLayoutComponent`, which renders `PortalShellComponent` plus child `RouterOutlet`; child dashboard derives KPIs, occupancy, billing chart totals, shortcuts, and recent activity from `AdminStateService`. Shell navigation is computed from role and feature flags, includes theme switcher, notifications, clock, sign-out, mobile nav, and allowed portal switching.

### Properties

`/admin/properties` uses property table/management and add-property modal. Inputs map `NewPropertyInput` to `PropertyApiResponse`; create/update/status/manager assignment/food package/inventory/floor update/delete call `AdminApiService` methods, which return `Observable` values and update its signal. `AdminStateService` maps API fields to domain `Property`, mirrors properties to `PgMockStateService`, and exposes loading/error. Verified adapter operations (the closest equivalents to backend APIs) are `getProperties`, `getProperty`, `getPropertyDashboard`, `getManagers`, `createProperty`, `updateProperty`, `assignPropertyManager`, `updatePropertyStatus`, `assignFoodPackage`, `updatePropertyInventory`, `updatePropertyFloors`, `deleteProperty`, `getSnapshot`; actual HTTP endpoints are `UNVERIFIED / absent`.

### Spaces: floors, rooms, beds

`/admin/spaces` filters property/floor, groups rooms, renders room and bed grids, and opens generate/edit-room/bed modals. Batch generation computes floors × rooms/floor × beds/room, then `AdminStateService.addRoomBatch()` creates `Room`/`Bed`, updates shared state and property inventory. Edit operations update floor, type/capacity/rent/package/EB and bed label/rent/status/tenant. Assignment requires same property, active + verified tenant, available bed, no duplicate assignment, and no pending proposal affecting the room/bed. Manager additions/edits create `ManagerSpaceProposal` with `Waiting for Approval`; Admin settings resolves Approved/Rejected and supported changes become shared state.

### Tenants/eKYC

`/admin/tenants` has Pending Action/All Tenants views, identity/contact/room/bed/status search, KPI cards, onboarding modal, and review modal. Onboarding validates identity/contact/stay/rent/deposit/document metadata, creates a `Tenant`, and stores KYC/photo filenames only. Admin approval/rejection and agreement sign-off update shared tenant signals. Manager uses a property-scoped directory and may update document metadata (returns status to Pending) then verify/reject; Tenant profile submits document metadata for review.

### Finance/billing

`/admin/finance` selects month/year, searches, filters by room, sorts unpaid first, paginates 10 rows, records room electricity, marks bills paid, opens receipts/print views, and records expenses. Electricity is split in cents across active separate-EB occupants; remainder cents are distributed so the sum equals the entry. EB-included residents are excluded. GST is conditional on `enableGst` and `gstIncluded`. Tenant reads the same `RentBill` state, sees rent/EB/GST/status and can generate an HTML invoice download using a Blob; no payment gateway or invoice API exists.

### Maintenance

Admin management uses reactive creation, priority filtering, assignee selection, and status progression. Tenant/Manager create tickets into shared state; Admin/Manager updates shared status/assignment. Ticket categories are Plumbing, Electrical, Wi-Fi, Food/Mess, Carpentry; statuses Open, In Progress, Resolved, Closed.

### Mess/food

Admin `/admin/mess` manages Own/External mode, vendors/KYC metadata, food packages, weekly menu, property package assignment, and optional ratings. Manager and Tenant mess sections are view-only. `enableMess` guards the Admin route and conditionally renders portal links/content. Vendor document content is `UNVERIFIED`; source stores document name/status only.

### Visitors/gate passes

Admin `/admin/visitors` handles visitor details, timings, purpose, phone, and a Verified checkbox; gate-pass review handles approval/decline, escalation, verification, and history. Tenant creates pass requests; Manager reviews/approves/rejects or escalates; Admin reviews escalated pending passes in settings. `enableGatePass` guards Admin route and portal content.

### Inventory/staff/settings

Inventory (`/admin/inventory`) is feature-gated by `enableAssets`; it filters categories, creates/views assets, and changes status (`In use`, `Repair`, `Replacement due`). Staff (`/admin/staff`) is gated by `enableManagers`; it displays manager/support roles, assigned properties and invite/active/suspended state. Settings toggles Manager/Mess/Gate Pass/Assets, EB/GST/ratings, reviews space/rule proposals, and reviews escalated passes. Feature toggles immediately alter shell navigation, portal sections, and guards.

### Rules and cross-role synchronization

Manager submits a rule proposal; Admin approves; Tenant sees `approvedRules` only. All browser-session workflows are connected through `PgMockStateService`; Manager property scoping uses mock staff assignment. No persistence or external notification is verified.

## 6. Shared UI & Layout

- `PortalShellComponent`: inputs are internal computed role/navigation; renders desktop/mobile navigation from route/query-param items, notification menu, live date/time, theme switcher, sign-out, and role switching. It wraps Admin layout and is directly used by Manager/Tenant.
- `ThemeSwitcherComponent`: standalone + `FormsModule`; selects `ThemeService` option.
- No custom shared directives or pipes are present. Angular `DatePipe` is imported where needed.
- Visual system: Tailwind utilities, shared `.surface-card`, `.field-label`, `.field-control`, `.no-scrollbar`; rounded cards, indigo/brand accents, responsive grid breakpoints (`sm`, `md`, `lg`, `xl`), mobile bottom-sheet modals, desktop centered modals, and mobile table/card alternatives.
- ThemeService supports six persisted options: Light, Dark, Warm Sand Editorial, Oceanic Midnight, Aurora Glass, Rose Quartz. It writes `localStorage`, sets `html[data-theme]`, and toggles dark class/color scheme. Inter/utility system font stack is declared; external font/icon loading is `UNVERIFIED`.

## 7. Routing, Guards & Interceptors

```text
/admin [requireRole(Admin)]
  /                 AdminDashboard
  /properties       PropertyManagement
  /spaces           SpaceManagement
  /tenants          TenantManagement
  /finance          FinanceManagement
  /maintenance      MaintenanceManagement
  /settings         WorkspaceSettings
  /mess             [requireFeature(enableMess)]
  /visitors         [requireFeature(enableGatePass)]
  /inventory        [requireFeature(enableAssets)]
  /staff            [requireFeature(enableManagers)]
/manager            [requireManagerAccess] ManagerPortal (?section=...)
/tenant             [requireRole(Tenant)] TenantPortal (?section=...)
/login, /register   [redirectSignedIn] AuthPage
/setup              [requireRole(Admin)] AuthPage
/auth, /, **        redirect to /login
```

All screens are `loadComponent()` lazy routes. `requireRole` sends signed-out users to login and unauthorized users to `AuthService.landingRoute()`. Manager access additionally requires `enableManagers`. `requireFeature` checks the shared flag and redirects disabled Admin features to `/admin`. Manager/Tenant sections (`overview`, `profile`, `payments`, `maintenance`, optional `mess`, `gate`, `rules`) are not child routes; components read `ActivatedRoute.queryParamMap` and navigate with `queryParamsHandling: 'merge'`.

`provideHttpClient()` is configured in [app.config.ts](../src/app/app.config.ts), but no `HttpClient` call or `HttpInterceptor` class/provider is verified. No `canMatch`, `canActivateChild`, resolver, token refresh, auth header, error interceptor, or global loading interceptor exists.

Representative guard:

```ts
export const requireRole = (role: PortalRole): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) return router.createUrlTree(['/login']);
  return auth.canAccess(role) ? true : router.createUrlTree([auth.landingRoute()]);
};
```

## 8. Data Models, Edge Cases & Build

Core contracts in [pg.models.ts](../src/app/core/models/pg.models.ts) include `Property`, `PropertyApiResponse`, `Room`, `Bed`, `Tenant`, `KycDocument`, `RentBill`, `RoomElectricityEntry`, `Expense`, `MaintenanceTicket`, `MenuDay`, `Visitor`, `GatePass`, `ManagerSpaceProposal`, `InventoryAsset`, `FoodPackage`, `FoodVendor`, `StaffMember`, and `ActivityEvent`. Admin compatibility models extend/re-export these in `features/admin/models`.

Important verified rules/edge cases:

- Invalid/empty sign-in email throws; malformed saved session is removed.
- Manager is denied when feature disabled; Manager may fall back to Tenant landing.
- Disabled optional routes redirect to Admin; stale disabled query sections show an unavailable state and offer Overview.
- Property API adapter throws not-found errors; floors cannot be reduced; numeric inventory totals clamp at zero.
- Bed assignment rejects non-available, wrong-property, inactive/unverified, duplicate-name, or proposal-locked cases.
- Finance page is fixed page size 10; bill status order prioritizes unpaid/overdue; GST/EB totals depend on feature flags and per-bed/per-bill overrides.
- Empty states are explicitly rendered in grids/lists. Form validation is client-side only.
- Mock business state resets on reload; session survives session-tab lifetime; theme survives via local storage.
- `apiBaseUrl` is empty; backend URL, deployment host, CORS, secrets, upload limits, and server DTO contract are `UNVERIFIED`.
- No automated tests are configured in `package.json`; coverage and CI commands are `UNVERIFIED`.

Build/run:

```bash
npm install
npm start                 # ng serve, development configuration
npm run build             # production default per angular.json
npm run watch             # development watch build
```

## 9. Replica Build Order

1. Create an Angular 19 standalone app with the declared TypeScript/RxJS/Tailwind versions and strict compiler settings.
2. Reproduce `index.html`, global Tailwind/PostCSS configuration, shared utility classes, and six theme tokens/overrides.
3. Add domain models and deterministic seed fixtures; preserve the exact status unions and field names.
4. Implement `PgMockStateService`-equivalent signals and pure mutation/derived selectors, including validation for bed assignment, proposals, EB split, and GST.
5. Implement `AuthService`, session restore/sign-out, functional guards, route tree, lazy components, and query-param section navigation.
6. Build `PortalShell`, theme switcher, notifications, live clock, Admin layout, and role-aware/feature-aware navigation.
7. Build Admin property adapter/state bridge and property CRUD screen; verify loading/error states and field mapping.
8. Build spaces/room-bed generation and edit/assignment modals, then Manager proposal/approval synchronization.
9. Build tenants/eKYC metadata flows and shared tenant views.
10. Build finance ledger, bills, EB allocation, GST rules, receipts/print/HTML invoice generation.
11. Add maintenance, mess, visitor/gate-pass, inventory, staff, rules, workspace settings, and optional feature gates.
12. Reproduce responsive templates/modals and empty/error/disabled states at mobile and desktop breakpoints.
13. Add tests before backend replacement: guard routing, feature flags, proposal locks, assignment invariants, cents remainder allocation, GST included/additional calculations, and cross-role state synchronization.
14. Replace only the adapter/state mutation internals with real HTTP services after defining authenticated server contracts; add interceptor/token handling, server authorization, persistence, uploads, payment integration, audit history, and event-driven notifications. Those production integrations are not part of the current verified frontend.
