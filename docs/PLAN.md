# PG Management — Frontend Rebuild Plan (v2)

> Source of truth for scope, rules, architecture and design. Agents: read only the sections your session lists. Never edit this file except to append to §12 (Decision log).

## 1. Product and scope

A multi-property PG (paying-guest accommodation) management web app. One business (workspace) owns many properties. Three roles: **Admin** (owner), **Manager** (assigned properties only), **Tenant**.

**This phase is frontend only (Angular).** All data is dummy and served through a mock HTTP layer shaped like a real REST API (§8). A real backend can replace the mock layer later without touching components.

Goals
1. Production-grade structure and code quality.
2. Enterprise-SaaS-grade UI: polished, consistent, light and dark, fully responsive (mobile, tablet, laptop).
3. Realistic dummy data with working search, filters, sorting and pagination.
4. Every workflow complete end to end across the three roles.

The old app lives on a separate git branch and is never read or reused. Only the business rules in §11 are carried over. Out of scope: §13.

---

## 2. Roles, scope and permissions

| Role | Data scope | Lands on |
|---|---|---|
| Admin | All properties in the workspace | `/admin/dashboard` |
| Manager | Only `assignedPropertyIds` | `/manager/dashboard` |
| Tenant | Own property and own records only | `/tenant/home` |

Rules
- Components, guards and nav check **permission keys** through `PermissionService.can(key)`, never role names.
- Data scope is enforced in store selectors and in mock API handlers.
- "needs flag" means the feature flag must also be on for that property (§3.2).
- **Package definitions and per-bed pricing are Admin-only.** Managers and Tenants never see package setup. Managers see bill status and totals, not package definitions. Tenants see their own bill line items.

| Permission key | Admin | Manager | Tenant | Notes |
|---|---|---|---|---|
| property.view | all | assigned | own (summary) | |
| property.manage | yes | no | no | create, edit, deactivate |
| property.features.manage | yes | no | no | per-property flags |
| property.managers.assign | yes | no | no | |
| space.view | yes | yes | no | |
| space.manage | yes | no | no | direct create/edit/deactivate |
| space.request | no | yes | no | add floor/room/bed, needs approval |
| space.maintenance | yes | yes | no | bed available ↔ maintenance |
| package.manage | yes | no | no | includes viewing packages |
| approval.decide | yes | no | no | |
| approval.view | all | own requests | no | |
| tenant.view | yes | assigned | self | |
| tenant.manage | yes | assigned | no | create, edit |
| tenant.kyc.submit | no | no | self | metadata only |
| tenant.kyc.review | yes | assigned | no | |
| tenant.allocate | yes | assigned | no | place, move, check-out |
| billing.view | yes | assigned (status and totals) | self | |
| billing.manage | yes | no | no | generate, record payment, electricity entries |
| complaint.create | no | yes (on behalf) | yes | |
| complaint.view | yes | assigned | own | |
| complaint.manage | yes | assigned | no | status, assignee, comment |
| notification.view | yes | yes | yes | own only |
| mess.view | yes | yes | yes | needs flag |
| mess.manage | yes | no | no | needs flag |
| visitor.manage | yes | yes | no | needs flag |
| gatepass.request | no | no | yes | needs flag |
| gatepass.decide | yes | yes | no | needs flag |
| announcement.view | yes | yes | yes | needs flag |
| announcement.manage | yes | assigned | no | needs flag |
| expense.manage | yes | no | no | needs flag |
| report.view | yes | no | no | needs flag |
| audit.view | yes | no | no | needs flag |
| settings.manage | yes | no | no | workspace settings |

---

## 3. Core concepts and business rules

### 3.1 Hierarchy
Workspace → Property → Floor → Room → Bed → Allocation (a tenant occupying a bed over a period).

### 3.2 Feature flags
- **Core modules are always on:** properties, spaces, packages, approvals, tenants, billing, complaints, notifications, dashboards.
- **Flaggable modules (`FeatureKey`):** `mess`, `visitors` (visitors and gate pass), `announcements`, `expenses`, `reports`, `audit`.
- `isEnabled(key, propertyId) = workspace.featureCatalog[key] AND property.features[key]`.
- Admin toggles the workspace catalog in Settings (master switch) and each property in Property → Features.
- A disabled feature hides: nav item, route (guard redirects to the role home with a toast), dashboard widgets, command-palette entries, and mock handlers return 404. Data is kept, not deleted.
- Multi-property users: a nav item shows if the feature is enabled for the active property context. In the "All properties" context it shows if it is enabled for at least one accessible property, and lists include only the properties that have it, with a visible hint.
- Tenants see a feature only if their own property has it.

### 3.3 Packages
- A package belongs to one property and is managed by Admin only: `name`, `monthlyRent`, `deposit`, `inclusions[]` (`food`, `electricity`, `wifi`, `laundry`, `housekeeping`, `ac`), `gstApplicable`, `status` (`active` | `archived`).
- `food` can be selected only if the property's `mess` flag is on.
- Every bed has exactly one `packageId` before it can be `available`. `Room.defaultPackageId` pre-fills new beds. Different beds in one room may have different packages.
- On placement, the allocation stores a **`packageSnapshot`**. Later package edits never change existing allocations or bills.
- Archived packages cannot be newly assigned. Packages in use cannot be hard-deleted.

### 3.4 Approval workflow (Manager-created spaces)
- Admin creates floors, rooms and beds directly (immediately active).
- Manager creates them through a **ChangeRequest**. The new entities are created with status `pending_approval` and cannot receive tenants.
- Request types: `add_floor`, `add_room` (with bed labels), `add_bed` (into an existing active room). A room or bed cannot be requested under a floor or room that is itself pending.
- Lifecycle: `pending → approved | rejected | withdrawn`. Reject requires a reason. Manager can withdraw while pending.
- On approve: Admin must choose a package for new beds (pre-filled from the room default). Entities become `active` / `available`.
- On reject or withdraw: entities become `rejected`. They are hidden from maps by default and visible via a filter.
- Both sides get notifications (§3.7). Managers can toggle a bed between `available` and `maintenance` without approval. Deactivating a floor, room or bed is Admin-only.

### 3.5 Tenant and allocation lifecycle
- Tenant status: `onboarding` (record created, not placed) → `active` (placed in a bed) → `checked_out`.
- KYC status: `not_submitted` → `pending` → `verified` | `rejected`. KYC derivation: all required document types verified → `verified`; any rejected → `rejected`; any pending → `pending`.
- Placement rules are in §11.4. Move bed ends the current allocation as `transferred` and starts a new one with the new bed's package snapshot. Check-out ends the allocation, frees the bed, and warns if dues are outstanding (confirm to continue).
- Deposit is tracked on the allocation: `pending | paid | refunded` (Admin updates). No bill proration in v1 (D-14).

### 3.6 Billing
- Bills are generated per period (`YYYY-MM`) for each allocation active during that period. Line items: `rent` (from package snapshot), `electricity` (share, §11.1), `gst` (§11.2), `adjustment`.
- Status: `draft | due | partially_paid | paid | overdue | void`. A bill is `overdue` when its due date has passed and it is not fully paid. Due day comes from workspace billing settings (default: 5th).
- Payments are **recorded** by Admin (method, reference, amount, date). There is no payment gateway.
- Money is stored in integer minor units (paise). Default currency INR (₹), configurable for display.

### 3.7 Notification events (created by mock handlers, read by the UI)

| Event | Recipients |
|---|---|
| change_request.submitted | Admins |
| change_request.approved / rejected | Requesting Manager |
| tenant.created (by Manager) | Admins |
| kyc.submitted | Property Managers and Admins |
| kyc.verified / rejected | Tenant |
| allocation.created / moved / ended | Tenant |
| bill.generated / paid | Tenant |
| bill.overdue | Tenant and property Managers |
| complaint.created | Property Managers (Admins if priority is urgent) |
| complaint.status_changed / commented | Complaint author |
| complaint.assigned | Assignee (if a user) |
| gatepass.requested | Property Managers |
| gatepass.decided | Tenant |
| announcement.published | Property Tenants and Managers |
| property.feature_changed | Property Managers |

---

## 4. Domain model

All types live in `core/models`. Status values are `const` arrays with derived union types and a label map. IDs are prefixed strings. Dates are ISO strings. Periods are `YYYY-MM`.

```ts
type ID = string;              // prop_, flr_, room_, bed_, pkg_, ten_, alloc_, bill_, usr_, ...
type Money = number;           // integer minor units (paise)

type Role = 'admin' | 'manager' | 'tenant';
type FeatureKey = 'mess' | 'visitors' | 'announcements' | 'expenses' | 'reports' | 'audit';

Workspace   { id, name, currency, featureCatalog: Record<FeatureKey, boolean>,
              billing: { dueDay: number } }
User        { id, role, name, email, phone?, assignedPropertyIds?: ID[], tenantId?: ID }

Property    { id, name, code, type: 'men' | 'women' | 'co_ed',
              address: { line1, city, state, pincode },
              status: 'draft' | 'active' | 'inactive',
              managerIds: ID[], features: Record<FeatureKey, boolean>,
              billing: { gstEnabled, gstRatePercent, gstMode: 'included' | 'additional' } }
Floor       { id, propertyId, label, level: number, status: SpaceStatus }
Room        { id, propertyId, floorId, name, type: 'single' | 'double' | 'triple' | 'dorm',
              capacity, amenities: string[], defaultPackageId?, status: SpaceStatus }
Bed         { id, propertyId, roomId, label, packageId?, status: BedStatus }
SpaceStatus = 'pending_approval' | 'active' | 'inactive' | 'rejected'
BedStatus   = 'pending_approval' | 'available' | 'occupied' | 'maintenance' | 'inactive' | 'rejected'

Package     { id, propertyId, name, monthlyRent: Money, deposit: Money,
              inclusions: Inclusion[], gstApplicable, status: 'active' | 'archived' }

Tenant      { id, propertyId, fullName, phone, email, gender?, dob?, occupation?,
              emergencyContact: { name, phone, relation },
              status: 'onboarding' | 'active' | 'checked_out',
              kycStatus: 'not_submitted' | 'pending' | 'verified' | 'rejected',
              documents: KycDocument[] }
KycDocument { id, type: 'id_proof' | 'address_proof' | 'photo' | 'institution_or_employer_id',
              fileName, status: 'pending' | 'verified' | 'rejected', reviewedBy?, reviewNote? }
Allocation  { id, tenantId, propertyId, bedId, startDate, endDate?,
              status: 'active' | 'ended' | 'transferred',
              packageSnapshot: { packageId, name, monthlyRent, deposit, inclusions, gstApplicable },
              deposit: { amount: Money, status: 'pending' | 'paid' | 'refunded' } }

Bill        { id, tenantId, propertyId, allocationId, period, dueDate,
              lines: BillLine[], total: Money, paid: Money,
              status: 'draft' | 'due' | 'partially_paid' | 'paid' | 'overdue' | 'void' }
BillLine    { type: 'rent' | 'electricity' | 'gst' | 'adjustment', label, amount: Money }
Payment     { id, billId, amount: Money, method: 'cash' | 'upi' | 'bank_transfer' | 'card',
              paidAt, reference?, recordedBy }
ElectricityEntry { id, propertyId, roomId, period, units, total: Money }

Complaint   { id, propertyId, tenantId, roomId?, category: 'plumbing' | 'electrical' | 'wifi' | 'food'
              | 'carpentry' | 'housekeeping' | 'other',
              priority: 'low' | 'medium' | 'high' | 'urgent',
              status: 'open' | 'in_progress' | 'resolved' | 'closed',
              title, description, attachmentName?, assignee?: { userId?, name },
              timeline: { at, actorId, kind: 'created' | 'status' | 'comment' | 'assigned', text }[] }

ChangeRequest { id, propertyId, type: 'add_floor' | 'add_room' | 'add_bed', payload,
                status: 'pending' | 'approved' | 'rejected' | 'withdrawn',
                requestedBy, reviewedBy?, reviewNote?, createdAt, decidedAt?, createdEntityIds: ID[] }

Notification { id, recipientUserId, type, title, body, entityRef: { kind, id }, createdAt, readAt? }
AuditEvent   { id, actorId, action, entityRef, summary, at }

// Extended (flagged)
MenuDay { id, propertyId, weekday, meals: { breakfast, lunch, snacks, dinner } }
Visitor { id, propertyId, tenantId, name, phone, purpose, expectedAt?, inAt?, outAt?,
          status: 'expected' | 'checked_in' | 'checked_out' | 'denied' }
GatePass { id, propertyId, tenantId, type: 'late_entry' | 'overnight_out' | 'guest_stay',
           from, to, reason, status: 'pending' | 'approved' | 'rejected' | 'cancelled', decidedBy? }
Announcement { id, propertyIds: ID[], title, body, pinned, publishedAt, expiresAt?, authorId }
Expense { id, propertyId, category, amount: Money, date, vendor?, note? }
```

---

## 5. Feature specs by module

### 5.1 Auth and shell
- Login page: email and password, demo-account quick-fill cards (Admin, Manager, Tenant) shown only when `environment.demoMode`. Validation, error toast. No role switcher inside the app; switching role means logging out.
- Signed-out users go to `/login`; signed-in users hitting `/login` go to their role home; unauthorized routes go to the role home or `/403`.
- Shell (§9.2): sidebar, rail or bottom nav by width; top bar with title or breadcrumb, **property switcher**, command palette (Ctrl/Cmd+K), notification bell, theme toggle, user menu. Nav is generated from a config filtered by permissions and feature flags.

### 5.2 Properties
- Admin list: name, city, type, floors/rooms/beds, occupancy %, managers, status; filters (status, type, city, feature on/off); search. Create and edit in a drawer with a typed form.
- Property detail (tabs): **Overview** (stats, address, quick actions), **Spaces** (occupancy map), **Packages** (§3.3), **Features** (per-property toggles; disabled with an explanation if the workspace switch is off; confirm when disabling a module that has data), **Team** (assign or unassign managers).
- Manager: read-only list and overview of assigned properties.

### 5.3 Spaces
- Occupancy map grouped by floor then room; bed tiles coloured by status with a legend: available (green), occupied (brand), pending approval (amber, dashed outline), maintenance (orange), inactive (grey). Rejected is hidden unless filtered.
- Bed drawer: label, room, status, tenant (name only for Manager), history. Admin also sees and edits the package.
- Admin forms: add floor, add room (type, capacity, amenities, bed labels auto-generated and editable), add bed, edit, deactivate (guards §11.5). Manager forms submit ChangeRequests (§3.4) and can toggle maintenance.
- Filters: floor, room type, status, tenant search. Mobile: floors collapsible, tiles reflow.

### 5.4 Approvals
- Admin `/admin/approvals`: tabs Pending / Decided; filters (property, type, requester, date). Detail drawer shows exactly what will be created. Approve dialog asks for a package for new beds. Reject dialog requires a reason.
- Manager `/manager/requests`: own requests, status timeline, withdraw while pending.
- Pending count shows as a badge in nav and on the Admin dashboard.

### 5.5 Tenants
- List (Admin all, Manager assigned): tenant, phone, property, room and bed, KYC status, stay status, dues badge; filters (property, status, KYC, floor); search name or phone.
- Detail tabs: Profile, Stay (current allocation and history), KYC (documents metadata with review notes), Billing, Complaints.
- Onboarding wizard: Personal → Emergency contact → Stay (property, optional bed via occupancy picker) → KYC metadata → Review. Unique phone, required-field and format validation.
- KYC review (Admin and Manager): verify or reject each document with a note. Tenant submits own documents (metadata only) from `/tenant/profile`.
- Allocation actions: assign, move bed, check-out (§3.5, §11.4).

### 5.6 Billing
- Admin `/admin/billing` (Manager read-only): period selector, filters (property, status, room, tenant search), unpaid-first ordering, page size 10 with 25/50 options, KPI strip (billed, collected, outstanding, overdue count), bill detail drawer (lines, payments, receipt).
- Admin actions: generate bills for a period (confirm, idempotent), record payment (partial allowed), void, add adjustment, enter room electricity for a period with a live split preview.
- Tenant `/tenant/bills`: current-due card, history, detail with line items and payment history, downloadable HTML invoice (Blob) and a print stylesheet. "Pay" is informational only (payments are recorded by the PG team).

### 5.7 Complaints
- Tenant: list, create (category, priority, description, optional attachment name), detail timeline, comment, reopen once after resolved, confirm close.
- Manager and Admin: list with filters (property, status, priority, category, assignee), status transitions `open → in_progress → resolved → closed`, assign (name from the property team), comment.

### 5.8 Notifications
- Bell panel (latest 10, unread dot, mark all read) and full page (filters: unread, type; pagination). Each item deep-links through `entityRef`. No real-time push; refresh on navigation.

### 5.9 Dashboards
- **Admin:** KPI row (occupancy %, vacant beds, collected vs billed this month, outstanding dues, open complaints, pending approvals); charts (occupancy by property, 6-month collections, dues aging, complaints by category); tables (pending approvals, overdue tenants, recent activity). Respects the property context.
- **Manager:** assigned-property occupancy, open complaints, pending KYC, my pending requests, upcoming dues, today's visitors (if flag).
- **Tenant home (mobile-first):** stay card (property, room, bed), current bill and due date, open complaints, latest announcements (flag), today's menu (flag), quick actions (raise complaint, request gate pass if flag).

### 5.10 Mess (flag `mess`)
- Weekly menu grid per property (four meals per day) and timings. Admin manages; Manager and Tenant view. Today's meals card on Tenant home.

### 5.11 Visitors and gate pass (flag `visitors`)
- Manager and Admin: visitor log (expected, check-in, check-out, deny) with filters. Tenant requests gate passes (late entry, overnight out, guest stay). Manager and Admin approve or reject. History for all.

### 5.12 Announcements (flag `announcements`)
- Admin and Manager create (title, body, property or properties, pinned, optional expiry). Tenant feed with pinned first.

### 5.13 Expenses (flag `expenses`)
- Admin logs expenses by property and category; monthly summary against collections; CSV export.

### 5.14 Reports and audit (flags `reports`, `audit`)
- Reports hub: occupancy, collections, dues aging, complaint resolution times; each with filters and CSV export.
- Audit timeline: who did what and when (approvals, allocations, payments, feature changes); filter by actor and entity.

### 5.15 Settings and profile
- Admin `/admin/settings`: Workspace (name, currency display), Feature catalog (master switches), Billing defaults (due day, GST defaults), Demo data (reset with confirm), Appearance (theme).
- `/profile` for all roles: name, phone, theme; Tenant also sees a read-only stay summary.

---

## 6. Routes (all lazy; child routes, no query-param sections)

```text
/login                              guestGuard
/403  /404
/admin            authGuard + role admin, shell
  dashboard  properties  properties/:propertyId (tabs as child routes: overview|spaces|packages|features|team)
  spaces  tenants  tenants/:tenantId  billing  complaints  complaints/:id  approvals
  notifications  settings  profile
  mess*  visitors*  announcements*  expenses*  reports*  audit*       (* featureGuard)
/manager          authGuard + role manager, shell
  dashboard  properties  properties/:propertyId  spaces  requests  tenants  tenants/:tenantId
  billing  complaints  complaints/:id  notifications  profile
  mess*  visitors*  announcements*
/tenant           authGuard + role tenant, shell
  home  bills  bills/:billId  complaints  complaints/new  complaints/:id  notifications  profile
  mess*  gate-pass*  announcements*
/dev/kit          dev-only (excluded from production build)
/                 redirects to the role home; ** redirects to /404
```

Route `data` convention: `{ permission?: PermissionKey, feature?: FeatureKey, title: string }`. Titles come from route `title`.

---

## 7. Architecture and conventions

### 7.1 Stack
Angular (latest stable at S0.1, version recorded in §12), strict TypeScript, standalone components, signals for state, RxJS only for HTTP and genuine streams, Tailwind CSS, Angular CDK (overlay, a11y, listbox), Lucide icons, Inter variable font (self-hosted via npm). No UI component library, no chart library, no state library.

### 7.2 Folder structure
```text
src/app/
  core/        auth/  permissions/  features/  context/  http/  errors/  storage/  models/  utils/
  shared/      ui/  templates/  pipes/  directives/  layout/ (shell)
  mocks/       db/  handlers/  seed/  http/ (interceptor)
  features/<feature>/   api/  store/  pages/  components/  models?/  index.ts
  styles/      tokens.css  base.css  print.css
  app.config.ts  app.routes.ts  app.component.ts
```
Features: `properties, spaces, packages, approvals, tenants, billing, complaints, notifications, dashboard, mess, visitors, announcements, expenses, reports, audit, settings, auth`.

### 7.3 Layering rules
- Page (smart) → components (presentational: inputs and outputs only) → store → api → `HttpClient`.
- A feature never imports another feature's internals. Cross-feature needs go through `core` or the other feature's `index.ts` public API.
- `shared` never imports `features`. Models live in `core/models`. `mocks` is imported only by `app.config.ts` and tests.
- Path aliases: `@core/*`, `@shared/*`, `@features/*`, `@mocks/*`, `@env/*`.

### 7.4 Component rules
Standalone, `ChangeDetectionStrategy.OnPush`, `inject()`, signal `input()` / `output()` / `model()`, `@if` / `@for` (with `track`) / `@switch`, external templates when over about 30 lines, one component per file, files under about 300 lines. No `any`. No inline styles. No `console.log`. Selector prefix `ui-` for `shared/ui` and `tpl-` for templates, `app-` elsewhere. Colours and spacing come from tokens only.

### 7.5 State and data
- One signal store per feature (`providedIn: 'root'` or route-scoped). Pattern: private `state` signal, public `computed` selectors, methods for actions, `loading` and `error` signals, `ApiError` handling.
- API classes are thin typed wrappers over `HttpClient`. Components never call `HttpClient`.
- List endpoints take `ListQuery` (`page, pageSize, q, sort, filters, propertyId`) and return `{ data, meta: { page, pageSize, total } }`.
- Property context and permissions are injected; stores scope queries to accessible properties.

### 7.6 Forms
Typed reactive forms. Shared validators in `core/utils/validators`. Field-level server errors (`error.fields`) are mapped onto controls. Disable submit while pending. Money inputs use minor units internally.

### 7.7 Routing
Lazy `loadComponent` / `loadChildren`. Guards: `authGuard`, `guestGuard`, `permissionGuard`, `featureGuard`. Tabs are child routes so every view has a deep-linkable URL.

### 7.8 Naming and git
kebab-case files (`tenant-list.page.ts`, `tenants.store.ts`, `tenants.api.ts`). Conventional commits, one commit per session minimum. Branch: the rebuild branch only.

---

## 8. Mock backend and seed data

### 8.1 Principles
- The mock layer is an `HttpInterceptorFn` active only when `environment.demoMode`. Services call `HttpClient` against `/api/v1/...` exactly as they would against a real server. Removing the interceptor is the backend switch.
- The mock DB is typed in-memory collections, persisted to `localStorage` (`pgm.v2.db`) with a schema version (migrate or reset). Settings has "Reset demo data".
- Handlers do filtering, search, sorting and pagination server-style, enforce permissions and scope, apply side effects (notifications, audit events) and validate input with field-level errors.
- Dev switches: `?latency=0` removes delay, `?fail=0.2` fails about 20% of requests.

### 8.2 Conventions
- Success: `{ data: T, meta?: { page, pageSize, total } }`.
- Error: HTTP status plus `{ error: { code, message, fields?: Record<string,string> } }`. Codes: `UNAUTHENTICATED` 401, `FORBIDDEN` 403, `NOT_FOUND` 404, `VALIDATION_FAILED` 422, `CONFLICT` 409, `FEATURE_DISABLED` 404.
- Auth: `Authorization: Bearer mock.<userId>`. Latency default 250–600 ms.
- Resources (all under `/api/v1`): `auth/login`, `auth/me`, `settings`, `properties` (+ `/:id/features`, `/:id/managers`), `packages`, `floors`, `rooms`, `beds`, `change-requests` (+ `/:id/decision`, `/:id/withdraw`), `tenants` (+ documents, `/:id/allocate`, `/:id/move`, `/:id/checkout`), `allocations`, `bills` (+ `/generate`, `/:id/payments`, `/:id/void`), `electricity-entries`, `complaints` (+ comments, status, assign), `notifications` (+ `/read`), `menus`, `visitors`, `gate-passes`, `announcements`, `expenses`, `reports/*`, `audit-events`.

### 8.3 Seed scenario (deterministic, fixed seed; dates relative to the day of seeding)
- Workspace "Greenfield Stays", currency INR, Indian-context names, `+91` phones, `₹` amounts (GST in the legacy rules implies India; currency stays configurable).
- Users: 1 Admin; 2 Managers (Manager A: Sunrise Residency and Lotus Court; Manager B: Urban Nest); every seeded tenant has a login.
- Properties:
  1. **Sunrise Residency** — men, 4 floors, about 64 beds; mess on, visitors on, announcements on, expenses on.
  2. **Lotus Court** — women, 3 floors, about 48 beds; mess on, visitors off, announcements on.
  3. **Urban Nest** — co-ed, 2 floors, about 24 beds; all optional modules off (to demonstrate flag gating).
- Around 120 tenants: about 105 active (about 77% occupancy), 6 onboarding, 12 checked out; KYC mix about 80% verified, 12% pending, 3% rejected, rest not submitted.
- Packages: 4 to 5 per property, rents about ₹5,500–₹14,000 per month, deposit one to two months.
- Six months of bills for active allocations with realistic status mix; three months of room electricity entries; about 45 complaints across all statuses; about 10 change requests (4 pending, 4 approved, 2 rejected); about 20 gate passes; about 40 visitors; 6 announcements; about 60 expenses; menus for the two mess properties; notifications for every user; audit events derived from actions.
- Demo accounts (config): `admin@demo.pg`, `manager@demo.pg` (Manager A), `tenant@demo.pg` (placed at Sunrise), shared password `demo1234`.

---

## 9. Design system

### 9.1 Principles and tokens
Calm, confident enterprise-SaaS look: generous whitespace, one elevation system, subtle depth, refined type, restrained colour with a strong brand accent. Gradients only on hero or brand surfaces. No emoji in the UI; Lucide icons at 20px, stroke 1.75. Sentence-case copy. Motion 150–250 ms ease-out and fully disabled under `prefers-reduced-motion`.

Tokens are CSS variables (`:root` and `[data-theme=dark]`) mapped into the Tailwind theme. The values below are the **starting palette**. S2.1 must verify WCAG AA (4.5:1 for text, 3:1 for UI) and may tune values, recording the final table in the kit page.

| Token | Light | Dark |
|---|---|---|
| bg | `#F5F6FA` | `#0B1020` |
| surface | `#FFFFFF` | `#111830` |
| surface-subtle | `#F0F2F8` | `#161F3B` |
| border | `#E3E7F0` | `#25304F` |
| border-strong | `#CBD2E1` | `#34416A` |
| text | `#0E1424` | `#E8ECF8` |
| text-muted | `#586179` | `#A3AECB` |
| text-subtle | `#68718A` | `#8793B3` |
| brand (solid) | `#4F46E5` | `#6366F1` |
| brand-text | `#4338CA` | `#A5B4FC` |
| brand-soft | `#EEF0FF` | `#1E2547` |
| success / soft | `#15803D` / `#E8F7EE` | `#4ADE80` / 14% tint |
| warning / soft | `#B45309` / `#FEF3C7` | `#FBBF24` / 14% tint |
| danger / soft | `#B91C1C` / `#FDECEC` | `#F87171` / 14% tint |
| info / soft | `#0369A1` / `#E0F2FE` | `#38BDF8` / 14% tint |

Chart categorical palette (6, with lighter dark-mode variants): indigo `#4F46E5`, teal `#0D9488`, amber `#F59E0B`, pink `#EC4899`, sky `#0EA5E9`, lime `#84CC16`. Teal is decorative or chart-only (fails AA as small text on white).

Scales: radius 6 / 10 / 14 / 20; shadow sm / md / lg; spacing on a 4px grid; type Inter variable at 12, 13, 14 (body), 16, 18, 20, 24, 30, 36 with headings at weight 600; tabular figures for all money and numbers.

### 9.2 Responsive model
| Mode | Width | Navigation | Content padding |
|---|---|---|---|
| Mobile | < 768 | Top bar plus bottom tab bar (max 5; "More" opens a drawer); drawers become bottom sheets | 16 |
| Tablet | 768–1023 | Icon rail (72px) that expands as an overlay | 24 |
| Laptop | ≥ 1024 | Full collapsible sidebar (264px) | 32 |
| Wide | ≥ 1440 | Same; content max-width 1440 centred | 32 |

Top bar 64px (56 on mobile). Touch targets at least 44px on mobile. Tables become card lists on mobile. Safe-area insets respected. Test widths: 375, 768, 1024, 1440, in both themes.

### 9.3 UI kit inventory (`shared/ui`)
Button, icon button, icon, badge, status chip (status to tone map), avatar and group, card, stat card, skeleton, spinner, progress, tooltip, divider; form field, input, textarea, select (searchable), checkbox, radio group, switch, search input, date input, money input, file picker (metadata only); dialog, confirm dialog, drawer / bottom sheet, menu, popover, toast; data table (sort, select, sticky header, row actions, mobile card mode), pagination, filter bar, empty state, error state, tabs (route-aware), stepper, timeline, breadcrumb, key-value list; SVG charts (sparkline, bar, donut, line, occupancy bar) with accessible data-table fallback. Every kit component appears on `/dev/kit` in all states.

### 9.4 Page templates (`shared/templates`, content-projection slots)
1. **tpl-dashboard-page:** title, actions, KPI row, 12-column grid areas. Reflows 4 → 2 → 1 columns.
2. **tpl-list-page:** header and actions, filter-bar slot, table or cards, pagination, built-in loading, empty and error handling, bulk-action bar. Table switches to cards on mobile.
3. **tpl-detail-page:** header with status and actions, tabs, main column plus aside panel. Aside drops below the main column under 1024.
4. **tpl-form-page:** sectioned form with a sticky action bar; wizard mode with stepper (stepper becomes a compact progress header on mobile).
5. **tpl-occupancy-page:** filters, legend, floor-grouped grid; floors collapsible on mobile.
6. **tpl-settings-page:** side navigation at 1024 and above, stacked sections below.
7. **tpl-state-page:** empty, error, 403, 404, maintenance.
8. **tpl-auth:** split hero at 1024 and above, single column below.

---

## 10. Quality bar

### 10.1 Testing
Unit-test all logic: billing engine, electricity split, permissions, feature resolution, validators, approval state machine, allocation rules, money utils, seed invariants, store behaviour, mock handlers. Component tests for key UI-kit parts (button, form controls, table, dialog). Targets: logic modules at least 90% coverage, overall at least 70%.

### 10.2 Accessibility and performance
WCAG 2.1 AA: keyboard operable everywhere, visible focus, correct labels and roles, `aria-live` for toasts, contrast checked in both themes, reduced motion respected, landmarks and skip link. Performance: lazy routes, initial bundle budget 500 kB warning / 1 MB error, `@defer` for charts, virtual scrolling for very long tables, no subscription leaks.

### 10.3 e2e smoke (Playwright, S10.3)
1. Login per role lands on the correct home; wrong-role URLs are blocked.
2. Manager requests a bed → Admin approves with a package → Manager places a tenant.
3. Tenant raises a complaint → Manager resolves → Tenant is notified and sees it.
4. Admin generates bills → records a payment → Tenant sees the paid status.
5. Admin turns mess off for a property → its Manager and Tenant no longer see it.

### 10.4 Definition of done (every session)
`npm run check` is green (lint, unit tests, production build); no `any`, TODO or `console.log`; responsive at 375 / 768 / 1280 and correct in light and dark (from S2.1 and S2.7 onward); loading, empty and error states present; UI-kit additions shown on `/dev/kit`; logic has unit tests; PROGRESS updated; one commit.

---

## 11. Carried-over rules (from the legacy app; the old code is not reused)

1. **Electricity split.** For room total T (minor units) in a period, eligible occupants are active allocations in that room during the period whose package snapshot does NOT include `electricity`, sorted by allocation `startDate` then `id`. With n occupants: `base = floor(T / n)`, `r = T − base·n`; the first `r` occupants get `base + 1`. The shares must sum exactly to T. If n = 0, no split and a warning is shown.
2. **GST.** Property billing settings: `gstEnabled`, `gstRatePercent`, `gstMode`. Taxable base is the rent line, and only for packages with `gstApplicable`. `additional`: `tax = round(rent × rate / 100)` and the tax is added to the total. `included`: `tax = round(rent × rate / (100 + rate))`, shown for information and the total is unchanged. Rounding is half-up to the nearest minor unit.
3. **Bill ordering.** Overdue, then due, then partially paid, then draft, then paid, then void; ties by due date ascending. List page size defaults to 10.
4. **Bed assignment must satisfy all of:** bed status is `available`; bed's property equals the tenant's property; tenant status is not `checked_out`; tenant KYC is `verified`; tenant has no active allocation; the bed's room and floor are `active`. Each failure returns its own field-level error. (The legacy "proposal lock" is replaced by the `pending_approval` status.)
5. **Space safety.** A floor cannot be deactivated while it has active rooms; a room or bed cannot be deactivated while it has an active allocation; capacity cannot be reduced below occupied beds.
6. **Session.** An invalid stored session is discarded. Signed-out users go to login. Unauthorized users go to their role home.
7. **Files.** KYC and photo inputs store only file name, type and size. No upload, no preview.
8. **Validation** is client-side and mirrored in mock handlers. Every list has an explicit empty state.
9. **Invoices.** A tenant can download an HTML invoice generated with a Blob, and print it with a dedicated print stylesheet.

---

## 12. Decision log (append only)

| ID | Decision |
|---|---|
| D-01 | Full rebuild on a new branch; old code preserved on a separate legacy branch and never read. |
| D-02 | Frontend only. Mock HTTP interceptor mirrors a REST API so a backend can replace it later. |
| D-03 | Light and dark themes only; token-based so more themes can be added cheaply. |
| D-04 | Feature flags resolve per property with a workspace master switch (§3.2). |
| D-05 | Packages are property-scoped, assigned per bed, Admin-only; allocations store a package snapshot. |
| D-06 | Manager billing is view-only; Manager can verify KYC and place tenants for assigned properties. |
| D-07 | Approval is required only for Manager-created floors, rooms and beds; Admin changes are immediate. |
| D-08 | Single business (no multi-organisation). |
| D-09 | Money in integer minor units; INR default. |
| D-10 | Mock DB persists in `localStorage` with a reset action. |
| D-11 | No chart library; custom accessible SVG charts. |
| D-12 | Tailwind + Angular CDK, no component library, to keep a distinctive look. |
| D-13 | Visitors and gate pass are one flagged module (`visitors`). |
| D-14 | No bill proration in v1. |
| D-15 | Angular CLI 22.3.1 / Angular 22.3.3, TypeScript ~6.0.2, Tailwind CSS 4.3.5 with @tailwindcss/postcss 4.3.5, Angular CDK 22.3.3, Inter 5.3.2, angular-eslint 22.8.0, Prettier 3.10.2; lucide-angular was not compatible with Angular 22, so S0.1 uses a local SVG ui-icon fallback. |

---

## 13. Out of scope (this phase)

Backend, real authentication and authorization, payment gateway, real file upload and storage, real-time or push notifications, multi-organisation tenancy, internationalisation, inventory/assets, staff management, native mobile apps.
