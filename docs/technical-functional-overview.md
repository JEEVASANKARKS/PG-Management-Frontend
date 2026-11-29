# PG Management Frontend: Technical and Functional Overview

**Reviewed:** 2026-11-29
**Scope:** Current repository implementation. This document describes the working frontend and mock state, not a proposed backend.

## Executive summary

The project is an Angular 19 standalone-component application with separate Admin, Manager, and Tenant portals. It uses Signals for local reactive state and RxJS for the in-memory Admin property adapter. Shared entities such as rooms, beds, tenants, invoices, maintenance, rules, and gate passes are modeled in the core layer so the portal UI can later be connected to Spring Boot APIs.

There are no backend calls. Authentication is a frontend role selector, and business data is mock/in-memory state. The app is suitable for frontend development and responsive web use, but is not production-secure or persistent.

## 1. Architecture and modules

### 1.1 Technology and bootstrap

- Angular 19, TypeScript 5.8, RxJS 7.8, and Tailwind CSS 3.4.
- All screens are standalone components; there are no `NgModule` feature modules.
- `src/app/app.component.ts` hosts the router outlet.
- `src/app/app.config.ts` provides routing and `HttpClient`.
- Screens are lazy-loaded with route-level `loadComponent`.
- Tailwind uses class-based dark mode; shared global styles provide common surfaces, fields, and theme tokens.
- `HttpClient` is configured for future integration but current data adapters do not make HTTP requests.

### 1.2 Folder structure

```text
src/app/
├── app.component.ts                 # Root router outlet
├── app.config.ts                    # Router and HttpClient providers
├── app.routes.ts                    # Lazy routes and route guards
├── core/
│   ├── auth/
│   │   ├── auth.service.ts          # Mock session and role access checks
│   │   └── route.guards.ts          # Signed-in, role, and feature guards
│   ├── data/mock-pg-data.ts         # Shared sample data
│   ├── models/pg.models.ts          # Shared domain contracts
│   ├── notifications/
│   │   └── notification.service.ts  # In-memory notification list/read state
│   ├── preferences/
│   │   ├── date-time.service.ts     # Live system clock for shared shell
│   │   └── theme.service.ts         # Six persisted visual options
│   └── pg-mock-state.service.ts     # Shared signal-backed workflow state
├── shared/components/
│   ├── portal-shell/                # Role-aware navigation and common controls
│   └── theme-switcher/              # Shared theme selector
└── features/
    ├── auth/components/auth-page/   # Login, registration, and setup flow
    ├── admin/
    │   ├── components/             # Admin overview and operation screens
    │   ├── pages/workspace-settings/
    │   ├── services/
    │   │   ├── admin-api.service.ts # In-memory replaceable property adapter
    │   │   └── admin-state.service.ts
    │   └── models/                  # Shared model/data compatibility exports
    ├── manager/pages/manager-portal/
    └── tenant/pages/tenant-portal/
```

### 1.3 Routing and access

| Route | Access | Screen |
| --- | --- | --- |
| `/login`, `/register` | Signed out | Role-based login and registration |
| `/setup` | Admin | Optional PG setup wizard |
| `/admin` | Admin | Admin dashboard |
| `/admin/properties` | Admin | Property registry/configuration |
| `/admin/spaces` | Admin | Rooms, beds, and floors |
| `/admin/tenants` | Admin | Tenant directory and eKYC review |
| `/admin/finance` | Admin | Billing, receipts, and expenses |
| `/admin/maintenance` | Admin | Maintenance desk |
| `/admin/settings` | Admin | Modules, rule proposals, and escalations |
| `/admin/mess` | Admin + Mess enabled | Menus and food packages |
| `/admin/visitors` | Admin + Gate Pass enabled | Visitor and gate-pass management |
| `/admin/inventory` | Admin + Assets enabled | Inventory/assets |
| `/admin/staff` | Admin + Manager access enabled | Staff and access management |
| `/manager` | Manager + Manager access enabled | Manager portal; sections use `?section=` |
| `/tenant` | Tenant or Manager | Tenant portal; sections use `?section=` |
| `/auth` | Redirect | Legacy login alias |
| `/`, unknown routes | Redirect | Login |

`requireRole()` redirects signed-out visitors to login and routes signed-in users to their role landing page when unauthorized. `requireManagerAccess` additionally checks the shared Manager flag. `requireFeature()` protects optional Admin routes. Manager/Tenant portal areas are sections within their portal components; their optional navigation is conditionally rendered rather than individually routed.

There are no HTTP interceptors, token handling, `canMatch`, or `canActivateChild` guards.

### 1.4 Services and state ownership

| Service | Responsibility |
| --- | --- |
| `AuthService` | Stores the mock `{email, role}` session in `sessionStorage`; no credential verification. |
| `PgMockStateService` | Shared Signals for feature flags, property profile, rooms/beds, tenants, invoices, maintenance, menus, rules, passes, and other shared workflows. |
| `AdminStateService` | Admin-facing state for properties, billing, expenses, visitors, inventory, staff, and activity; bridges cross-role changes to shared state. |
| `AdminApiService` | In-memory RxJS adapter for property list/detail/dashboard, manager list, property create/update, assignment, inventory totals, status, and deletion. |
| `NotificationService` | Sample notifications and in-memory read/unread updates; not event-driven. |
| `DateTimeService` | Live local system time, refreshed automatically; no manual override. |
| `ThemeService` | Persists selected visual option in `localStorage` and applies it to the document root. |

The six global visual options are separated into two base Modes—Light Mode and Dark Mode—and four visually distinct Themes—Warm Sand Editorial, Oceanic Midnight, Aurora Glass, and Rose Quartz. `ThemeService` persists the selected option in `localStorage`, sets `data-theme` on the document root, and configures the dark color scheme where appropriate. Global styles transform page backgrounds, card and modal surfaces, borders, typography, and primary accents; Aurora adds glass/blur elevation. The shared shell exposes theme selection, automatic system date/time, notifications, portal switching where permitted, sign-out, desktop navigation, and responsive mobile navigation. The login/register screen remains focused on account entry and has no occupancy/rating metrics.

## 2. Features and functionality

### 2.1 Login, registration, and shared shell

- Provides Owner/Admin and User entry paths.
- User login can select Tenant or Manager in the current mock flow.
- Admin registration can proceed to the PG setup wizard; the wizard supports PG identity and module choices with a skip option.
- Admin/Manager/Tenant routes open their respective portals.
- A development role preview control remains in the shared shell for UI testing.
- The shell uses the system date/time and offers six themes across portal screens.

### 2.2 Admin portal

- **Overview:** Executive portfolio banner with occupancy, collections, and dues; click-through property/resident/occupancy/dues cards; occupancy visual; eKYC, maintenance, rule, and escalated-pass shortcuts; paid-versus-pending monthly billing chart; and recent activity.
- **Properties:** Property registry and configuration, including utilities, food-package assignment, and conditional Manager assignment when Manager access is enabled.
- **Rooms & beds:** Property and floor filters; property header with assigned-Manager badge when applicable; floor-grouped and room-number-sorted cards; per-room capacity and potential monthly income calculated from configured beds; edit-room modal for floor, sharing type, capacity, bed labels/rents/EB modes; bed detail modal for status and resident assignment; and bulk generation modal with floor range, rooms/floor, beds/room, package, rent, and EB rules. Bed/resident changes update the reactive stores.
- **Tenants & eKYC:** Active/KYC/deposit/agreement KPI cards; Pending Action and All Tenants tabs; live search over resident identity, contact, room, bed, and status; onboarding modal for photo/contact/stay/rent/deposit/eKYC metadata; detail and approval modal with KYC approve/reject and agreement sign-off. Documents are mock filenames, not uploaded binary content.
- **Finance:** Month/year selector and selected-month rent/billed/dues summaries; room EB entry modal; exact even split among active residents whose beds are EB-separated, with any cents remainder allocated so shares sum to the entered total; EB-included beds are excluded from separate charges. Search, room filter, unpaid-first sorting, 10-record pagination, conditional GST columns/receipt line, paid status action, printable statement, and receipt modal.
- **Maintenance:** Ticket creation, assignment, and status updates.
- **Mess:** Own or external-vendor workflows, vendor details/KYC state, named food packages, weekly menu management, property package assignment, and optional ratings.
- **Visitors/Gate Pass:** Visitor detail modal with phone, purpose, timings, and Verified checkbox required before submission; gate-pass detail/review modal, escalation display, verified approval/decline, and status history.
- **Inventory:** Asset/service/serial/purpose/issue details and status management.
- **Staff & access:** Manager and support-staff records (including cleaning and watch/security roles), property/branch coverage, headcount, status, and access settings. Manager assignment controls/navigation are conditional on Manager access being enabled.
- **Workspace settings:** Manager/Mess/Gate Pass/Assets, EB/GST options, rule proposal review, and escalated pass review.

### 2.3 Manager portal

- Manager records determine assigned properties; rooms, beds, and tenants are scoped to the active assigned property.
- Overview reports scoped activity and outstanding work.
- Floor, room, bed additions and room/bed edits are submitted as proposals and remain Waiting for Approval until Admin review. Proposed additions do not enter assignable inventory before approval; pending edits lock the affected room/bed assignment controls and show an Awaiting Admin Approval badge/explanation.
- After approval, an existing available bed is unlocked. Manager can assign an active, verified, unassigned resident from the same property immediately; core state validates property, KYC, availability, duplicate assignment, and pending proposal constraints. Changes stay synchronized with Admin state.
- The tenant directory is property-scoped and searchable by identity, contact, room/bed, and status. A review modal displays resident/stay/eKYC details, allows document metadata updates (which return KYC to Pending), and supports Manager verification/rejection.
- The Manager can view their own stay/eKYC when a linked resident profile exists; available-bed allocation is submitted for Admin approval.
- Maintenance tickets can be created and updated in shared state.
- Mess menu is view-only; no menu-editing controls are provided.
- Gate passes can be created, approved/rejected with verification, and reviewed in history. Unactioned passes can be escalated to Admin.
- Rules can be viewed and proposed; proposals remain pending Admin approval.
- Mess, Gate Pass, and Assets sections respond to the shared module flags.

### 2.4 Tenant portal

- Home shows stay/property/room/bed, package, status, and quick navigation.
- Profile/eKYC shows tenant information and document status; submitted file contents are not stored.
- Payments show month-by-month invoices and paid/unpaid state, with rent, EB, GST, and receipt details.
- Maintenance requests are created in shared state and can be tracked.
- Mess menus are view-only; no meal attendance or preference toggles are offered.
- Gate-pass requests show submitted details, dates, and current status/history.
- Rules and notices display approved records only and are view-only.

## 3. End-to-end workflows

### 3.1 Sign-in and role routing

1. User opens `/login` or `/register` and chooses Owner/Admin or User.
2. The current mock form checks for an email but does not validate the password or account.
3. `AuthService.signIn()` stores the selected role in the browser session.
4. Admin routes to `/admin`; Manager routes to `/manager`; Tenant routes to `/tenant`.
5. Admin registration may open `/setup`; completing or skipping returns to Admin.
6. A Manager may switch between Manager and Tenant portals. A Tenant-only session cannot enter Admin or Manager routes.

**Outcome:** Role-specific UI routing works for frontend testing only; it is not server-side authentication or authorization.

### 3.2 Admin room and bed generation

1. Admin opens `/admin/spaces`, chooses a property and floor view.
2. “Generate rooms / beds” opens a modal for floor range, rooms per floor, beds per room, base rent, package name, and EB inclusion.
3. The form previews room/bed totals, then `AdminStateService.addRoomBatch()` generates room and bed records.
4. The service updates the Admin room/bed state, shared `PgMockStateService`, and property inventory totals.
5. Admin clicks **Edit room** to open the room configuration modal; it supports floor movement, sharing type, adding/removing beds, labels, per-bed rent, and EB inclusion. Capacity and potential monthly income recalculate from the saved bed configuration.
6. Clicking an individual bed opens its detail modal for label, rent, EB mode, status, and property-scoped resident search/assignment.

**Outcome:** Generated layouts immediately appear in Admin and shared Manager views. Data resets on reload.

### 3.3 Manager space proposal and Admin review

1. Manager chooses an assigned property and proposes a floor, room, or bed change, or opens a room/bed edit dialog.
2. The proposal is recorded in shared state as Waiting for Approval; existing affected room/bed actions are locked.
3. Admin reviews the proposal in workspace settings and approves or rejects it.
4. Approval applies supported changes to Admin and shared property/room/bed state; rejection leaves inventory unchanged.
5. Manager sees the updated state or the resolved proposal. Approved available beds are unlocked; Manager can then assign an active, verified, unassigned tenant in that property directly. The shared state updates bed occupancy and the tenant's room/bed; duplicate assignments and assignments during a pending space change are rejected.

**Outcome:** Space edits initiated by Managers do not mutate inventory before Admin approval.

### 3.4 Tenant directory and eKYC

1. Admin selects Pending Action or All Tenants. The full-directory tab searches name, email, phone, room, bed, and status as the query changes.
2. Admin opens onboarding, enters tenant/stay details and document metadata, then submits.
3. The new record is written to shared state and becomes available to related Admin/Manager/Tenant screens.
4. Admin opens tenant detail, reviews the eKYC state, and approves or rejects.

**Outcome:** Status changes are reactive in mock state. File fields store metadata/filenames, not document bytes.

Managers use the same property-scoped directory with search and an eKYC review modal. They can inspect stay/contact/document details, update document metadata/file name (which marks the record Pending), and verify or reject eKYC. The Manager's own residential assignment and personal eKYC remain in a separate **My stay & eKYC** section.

### 3.5 Monthly billing and room EB split

1. Admin selects a month in Finance and reviews its totals.
2. Admin selects a property/room in the EB modal and records its month total. Only active occupants configured for separate EB share the amount; EB-included residents are excluded. The split uses cents and distributes any remainder across occupants so the allocated shares sum to the recorded amount.
3. Saving an EB entry updates existing monthly invoices for that room; generating bills later applies the same allocation. Base rent/EB settings are resolved from bed, room, then property defaults. GST is shown only when enabled and follows the included/additional configuration.
4. Admin searches/filters bills, views receipt details, and updates payment status.
5. Tenant invoice history reads the shared bills and displays monthly payment state and the rent/EB/GST breakdown.
6. Invoice results order Overdue/Pending before Paid, paginate at 10 records, and provide month selection, tenant/room search, room filter, receipt modal, and print action.

**Outcome:** Admin and Tenant share invoice/payment mock state. No payment gateway or tax filing integration exists.

### 3.6 Maintenance, gate pass, and rules

1. Tenant or Manager creates a maintenance ticket; the ticket is stored in shared state.
2. Manager/Admin updates status; corresponding portal views read the same ticket collection.
3. Tenant submits a gate-pass request with leave/return details and reason.
4. Manager reviews the pass and must verify before approval/rejection; pending/unactioned items can be escalated to Admin.
5. Manager submits a rule proposal; Admin approval publishes it to the approved rules visible to Tenants.

**Outcome:** Workflows update reactively within the browser session. They are not durable and do not send external notifications.

### 3.7 Preferences and feature controls

1. Admin changes a feature flag in settings; shared state updates synchronously.
2. Shell navigation and optional portal sections reflect the module flags; guarded Admin routes reject disabled features.
3. Users select one of six themes; `ThemeService` stores the choice in `localStorage`.
4. The shell reads system time and refreshes the displayed clock automatically.
5. Notification controls mark sample notifications read, individually or all at once.

**Outcome:** Theme choice persists in the browser. Mock business state and notifications do not persist across reloads.

### 3.8 Invoice download and setup controls

1. Tenant opens an invoice modal and selects the download action.
2. The frontend generates an HTML invoice for the selected month and tenant, including rent, EB, GST, due date, status and payment reference.
3. Admin registration can complete the setup wizard or skip it. Setup updates the in-memory workspace name, description and selected image filenames.
4. The development role-preview control is available only outside production builds and changes only the mock browser session.

**Outcome:** Downloaded invoices and setup selections are current mock/generated UI artifacts. They are not uploaded files or production records.

## 4. Audit and implementation gaps

### 4.1 Production/security gaps

- Authentication is a demo role selector. Password is not verified; users can select a role; no account, invitation acceptance, token, or server authorization exists.
- Client-side guards are UX controls only and are not security boundaries.
- Manager property scoping and role assignments are based on mock staff/session records.
- Admin properties use a replaceable in-memory RxJS adapter; shared portal data and Admin-only collections are in-memory signals.
- No Spring Boot API endpoints are connected. `HttpClient` is merely configured.
- The current mock state does not persist business records across reloads.

### 4.2 Workflow and data limitations

- eKYC/photo fields retain filenames and metadata only; no binary upload, preview/storage, or external identity verification.
- Bills and receipts are mock records; there is no payment processing, settlement, or persisted invoice service.
- Room/billing workflows are client-side and lack server-side concurrency, audit, and conflict resolution.
- Notifications are sample records rather than events from maintenance, bills, approvals, or gate passes.
- Manager/support staff entries do not provision real accounts. Displayed permissions are not enforced by a backend.
- Vendor KYC and visitor verification are UI checkbox/status workflows, not actual identity checks.
- Manager tenant eKYC review and bed assignment are in-memory UI permissions only; production role authorization must be enforced by the API.
- Dashboard/activity/financial sample values may include fixed demo values and should not be treated as operational reporting.
- There is no automated unit or end-to-end test suite configured in `package.json`.

### 4.3 Recommended integration sequence

1. Define Spring Boot DTOs and API contracts matching `core/models/pg.models.ts`.
2. Replace mock adapters/state mutations behind service boundaries while retaining portal components.
3. Implement server-authenticated sessions and authoritative role/property/module permissions.
4. Add persistent eKYC document storage, invoice/payment records, audit history, and event-driven notifications.
5. Add focused tests for route guards, Manager approval locks, billing/EB/GST calculations, and shared role workflows.
