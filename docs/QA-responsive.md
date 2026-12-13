# Responsive & Visual Polish QA (`S10.1`)

Checked all routes across **375px** (mobile), **768px** (tablet), **1024px** (laptop), and **1440px** (wide) in **light** and **dark** themes against PLAN §9.2 and §10.4.

## Fixes Applied in S10.1

- **Mobile 44px (`2.75rem`) touch targets:** Raised mobile `ui-button--sm`, `ui-pagination` controls, `ui-filter-*` chips/clear buttons, `ui-table-action`, `.app-bottom-nav` items, `.dashboard-link-btn`, `.visitors-tab`, and `.announcement-checkbox` to `min-height: 2.75rem`.
- **1440px wide layout centering:** Added `width: 100%; max-width: var(--content-max); margin-inline: auto;` to `.app-main` in `app-shell.component.css` so non-template pages center cleanly at `1440px+`.
- **Pagination wrapping:** Added `flex-wrap: wrap` to `.ui-pagination` in `ui.css` to prevent horizontal overflow on 375px viewports.
- **Micro-interactions:** Added token-timed border/shadow transitions on `.ui-card` / `.ui-stat-card` (`--motion-fast`, disabled under `prefers-reduced-motion`).

## Route × Breakpoint Matrix

| Route | 375px (Mobile) | 768px (Tablet) | 1024px (Laptop) | 1440px (Wide) | Themes (Light / Dark) | Notes |
|---|---|---|---|---|---|---|
| `/login` | Pass | Pass | Pass | Pass | Pass | Split hero >= 1024px, single column below |
| `/403`, `/404` | Pass | Pass | Pass | Pass | Pass | Centered `tpl-state-page` |
| `/admin/dashboard` | Pass | Pass | Pass | Pass | Pass | KPIs 4→2→1, deferred charts, mobile card tables |
| `/admin/properties` | Pass | Pass | Pass | Pass | Pass | Filter bar wraps, card list < 768px, bottom-sheet drawer |
| `/admin/properties/:id` | Pass | Pass | Pass | Pass | Pass | Detail aside drops below < 1024px |
| `/admin/spaces` | Pass | Pass | Pass | Pass | Pass | Collapsible floors, bed drawer → bottom sheet < 768px |
| `/admin/approvals` | Pass | Pass | Pass | Pass | Pass | Table → cards < 768px, decision modal |
| `/admin/tenants` | Pass | Pass | Pass | Pass | Pass | Table → cards < 768px, mobile filters |
| `/admin/tenants/new` | Pass | Pass | Pass | Pass | Pass | Wizard stepper + sticky form bar |
| `/admin/tenants/:id` | Pass | Pass | Pass | Pass | Pass | Aside drops below < 1024px |
| `/admin/billing` | Pass | Pass | Pass | Pass | Pass | KPI row + table → cards, detail drawer |
| `/admin/complaints` | Pass | Pass | Pass | Pass | Pass | Filter row wraps, table → cards < 768px |
| `/admin/complaints/:id` | Pass | Pass | Pass | Pass | Pass | Timeline + aside reflow |
| `/admin/notifications` | Pass | Pass | Pass | Pass | Pass | Unread/type filters, 44px action buttons |
| `/admin/settings` | Pass | Pass | Pass | Pass | Pass | Side nav >= 1024px, stacked sections below |
| `/admin/mess` | Pass | Pass | Pass | Pass | Pass | 3→2→1 weekly grid, drawer → bottom sheet |
| `/admin/visitors` | Pass | Pass | Pass | Pass | Pass | Tabs + filter row wrap, table → cards < 768px |
| `/admin/announcements` | Pass | Pass | Pass | Pass | Pass | Pinned-first card feed, drawer → bottom sheet |
| `/admin/expenses` | Pass | Pass | Pass | Pass | Pass | 3→1 summary cards, table → cards, CSV export |
| `/admin/reports` | Pass | Pass | Pass | Pass | Pass | Scrollable/wrapping tabs, table → cards < 768px |
| `/admin/audit` | Pass | Pass | Pass | Pass | Pass | Timeline + actor/entity filters + pagination |
| `/manager/dashboard` | Pass | Pass | Pass | Pass | Pass | Scoped KPIs & occupancy bars, conditional visitors |
| `/manager/requests` | Pass | Pass | Pass | Pass | Pass | Table → cards < 768px |
| `/manager/mess` | Pass | Pass | Pass | Pass | Pass | Read-only 3→2→1 grid |
| `/manager/visitors` | Pass | Pass | Pass | Pass | Pass | Visitor log & gate pass tabs |
| `/manager/announcements` | Pass | Pass | Pass | Pass | Pass | Assigned-property create/edit drawer |
| `/tenant/home` | Pass | Pass | Pass | Pass | Pass | Mobile-first 1→2→12 col grid, 44px quick actions |
| `/tenant/bills`, `/tenant/bills/:id` | Pass | Pass | Pass | Pass | Pass | Mobile cards + print stylesheet |
| `/tenant/complaints` | Pass | Pass | Pass | Pass | Pass | Inline create form + list |
| `/tenant/mess` | Pass | Pass | Pass | Pass | Pass | Read-only 3→2→1 grid |
| `/tenant/gate-pass` | Pass | Pass | Pass | Pass | Pass | Request drawer + history cards |
| `/tenant/announcements` | Pass | Pass | Pass | Pass | Pass | Pinned-first feed |
| `/profile` | Pass | Pass | Pass | Pass | Pass | Form + read-only tenant stay summary |
