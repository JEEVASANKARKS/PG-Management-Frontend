# PG Management Frontend

A responsive Angular 19 frontend for a Paying Guest (PG) management application. It uses standalone components, Signals, RxJS, and Tailwind CSS, with role-specific feature folders and a local mock workflow state that can be replaced by Spring Boot APIs.

See [the technical and functional overview](./docs/technical-functional-overview.md) for the architecture, route/service map, end-to-end workflows, and current implementation gaps.

## What is included

- Separate Admin, Manager, and Tenant workspaces with role-based route guards.
- Mock login and optional Admin PG setup; Manager accounts can switch between Manager and Tenant portals, while Tenant accounts cannot access Manager routes.
- Responsive shared portal shell with desktop navigation, mobile bottom navigation, notification actions, live system date/time, and a persisted light/dark theme.
- Admin property, floor/room/bed, tenant/eKYC, finance, maintenance, mess, visitors, inventory, and staff workflows.
- Manager property overview, floor plan, tenant/eKYC view, maintenance updates, read-only menu, gate-pass approvals, and rule proposals.
- Tenant home summary, monthly invoices with separate rent/electricity totals, eKYC file selection, maintenance requests, mess-menu viewing, gate-pass requests, and read-only rules/notices.
- Admin module controls, rule-proposal approvals, and escalated gate-pass oversight.
- Central mock workflow data and shared contracts in `src/app/core/`; role-specific screens stay inside `src/app/features/<role>/`.

The login is a frontend mock and does not authenticate credentials against a server. Workflow mock state is in-memory and resets on a full page reload. Theme preference is stored locally in the browser; date/time is read from the system clock. Files selected in the UI are not uploaded.

## Architecture

```text
src/app/
├── app.config.ts
├── app.routes.ts
├── core/
│   ├── auth/                 # Mock session and role/feature guards
│   ├── data/                 # Central sample data
│   ├── models/               # Shared PG/domain contracts
│   ├── notifications/
│   ├── preferences/          # Theme and workspace date/time
│   └── pg-mock-state.service.ts
├── shared/
│   └── components/portal-shell/ # Shared navigation/header only
└── features/
    ├── auth/                 # Login, registration, and PG setup
    ├── admin/                # Admin screens, state, and API boundary
    ├── manager/              # Manager portal and workflows
    └── tenant/               # Tenant self-service portal
```

Role-specific business logic belongs in its role folder. Cross-role contracts, preferences, and mock state live in `core`; the shared portal shell contains navigation and common controls only.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/login` | Signed out | Admin or User login entry |
| `/register` | Signed out | Admin or User registration entry |
| `/setup` | Admin | Optional first-time PG setup |
| `/admin` | Admin | Operations dashboard |
| `/admin/properties` | Admin | Property registry |
| `/admin/spaces` | Admin | Floors, rooms, and beds |
| `/admin/tenants` | Admin | Tenant onboarding and eKYC |
| `/admin/finance` | Admin | Billing and expenses |
| `/admin/maintenance` | Admin | Maintenance desk |
| `/admin/mess` | Admin, when enabled | Menu management |
| `/admin/visitors` | Admin, when enabled | Visitors and gate passes |
| `/admin/inventory` | Admin, when enabled | Inventory and assets |
| `/admin/staff` | Admin, when enabled | Staff and access |
| `/admin/settings` | Admin | Module toggles and approvals |
| `/manager` | Manager, when enabled | Property operations and approvals |
| `/tenant` | Tenant or Manager | Resident self-service |

Unauthenticated routes redirect to `/login`; unauthorized role routes redirect to the appropriate portal.

## Run locally

Requirements: Node.js 20.11+ and npm 10+.

```bash
npm install
npm start
npm run build
```

On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`:

```powershell
npm.cmd install
npm.cmd start
npm.cmd run build
```

The app is designed for static hosting and Capacitor wrapping. Configure SPA fallback on a static host so deep links such as `/admin` resolve to `index.html`. The mock frontend itself has no paid SDK or cloud dependency.

## Connecting Spring Boot

Use the shared domain contracts in `src/app/core/models/` and keep UI components independent of transport details. Replace mock service methods with `HttpClient` integrations behind role-appropriate service boundaries. The existing Admin property screens currently call `http://localhost:8080/api/admin/properties`; start the local Spring Boot service for those specific workflows or change that API boundary for the target environment.
