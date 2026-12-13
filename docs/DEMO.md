# Demo Walkthrough Script

Start the app (`npm start` or `node e2e/serve.mjs` after `npm run build`). To reset demo data at any time, go to **Admin -> Settings -> Reset demo data** (or clear `localStorage`). Shared password for all demo accounts: `demo1234`.

## 1. Role Routing & Shell
1. Sign in as `admin@demo.pg` -> lands on `/admin/dashboard` with KPIs, `@defer` SVG charts, and `All properties` context.
2. Sign in as `manager@demo.pg` -> lands on `/manager/dashboard` scoped to *Sunrise Residency* and *Lotus Court*.
3. Sign in as `tenant1@demo.pg` -> lands on `/tenant/home` with stay summary, current bill, complaints, and enabled property modules.
4. Attempting to visit another role's URL redirects to the signed-in user's role home.

## 2. Approvals & Tenant Placement (Manager -> Admin -> Manager)
1. **Manager (`manager@demo.pg`):** Open **Spaces**, click **Add room**, pick a floor, enter a room name and bed label(s), and click **Submit request**.
2. **Admin (`admin@demo.pg`):** Open **Approvals**, locate the pending `add_room` request, click **Approve**, choose a package for the new beds, and confirm **Approve**.
3. **Manager (`manager@demo.pg`):** Open **Tenants**, filter **Stay status** to **Onboarding**, click **View** on a tenant, open the **Stay** tab, enter a bed ID, and click **Assign bed** (or verify bed allocation controls).

## 3. Billing & Payments (Admin -> Tenant)
1. **Admin (`admin@demo.pg`):** Open **Billing**, choose period `2027-01` (or current unpaid period), click **Generate bills**, and confirm **Generate**.
2. Click **View** on an unpaid row (`due` / `overdue`), enter the outstanding amount, select payment method (`Bank transfer`), and click **Record payment**.
3. **Tenant (`tenant1@demo.pg`):** Open **Bills** to see the updated `paid` status, then open a bill to download/print the invoice.

## 4. Complaints Lifecycle (Tenant -> Manager -> Tenant)
1. **Tenant (`tenant1@demo.pg`):** Open **Complaints**, enter a title and description, and click **Submit complaint**.
2. **Manager (`manager@demo.pg`):** Open **Complaints**, search for the new complaint, click **View**, and click **Advance status** twice (`open -> in_progress -> resolved`).
3. **Tenant (`tenant1@demo.pg`):** Check **Notifications** for the status update and **Complaints** to confirm the `resolved` status (and optional one-time reopen).

## 5. Feature-Flag Gating (Admin -> Manager & Tenant)
1. **Admin (`admin@demo.pg`):** Open **Properties -> Sunrise Residency -> Features**, toggle **Mess** off, and confirm **Disable**.
2. **Manager (`manager@demo.pg`):** Switch property context to **Sunrise Residency** — **Mess** disappears from the sidebar navigation.
3. **Tenant (`tenant1@demo.pg`):** **Mess** disappears from both the sidebar and the tenant home quick cards.
4. *(Optional)* Note **Urban Nest** (`manager2@demo.pg`) has all optional modules (`mess`, `visitors`, `announcements`, `expenses`, `reports`, `audit`) disabled by default.
