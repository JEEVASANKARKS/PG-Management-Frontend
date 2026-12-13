# PG Management — API Contract

> Generated automatically from the mock route registry (`src/app/mocks/http/core-handlers.ts` and `src/app/mocks/handlers/*.ts`) via `npm run docs:api`.

## Conventions

- **Base path:** `/api/v1`
- **Authentication:** `Authorization: Bearer mock.<userId>` (except `POST /api/v1/auth/login`).
- **Success envelope:** `{ "data": T, "meta"?: { "page": number, "pageSize": number, "total": number } }`
- **Error envelope:** `{ "error": { "code": string, "message": string, "fields"?: Record<string, string> } }`
- **Error status codes:** `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND` / `FEATURE_DISABLED`, `409 CONFLICT`, `422 VALIDATION_FAILED`.
- **Mock dev query params:** `?latency=0` disables simulated latency; `?fail=0.2` simulates transient failures.

## Endpoint Index (81 endpoints)

| Method | Path | Roles | Response | Source |
|---|---|---|---|---|
| `GET` | `/api/v1/properties` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:58` |
| `GET` | `/api/v1/properties/:propertyId` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:79` |
| `POST` | `/api/v1/properties` | admin | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:84` |
| `PATCH` | `/api/v1/properties/:propertyId` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:119` |
| `PATCH` | `/api/v1/properties/:propertyId/status` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:152` |
| `GET` | `/api/v1/users/managers` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:169` |
| `PATCH` | `/api/v1/properties/:propertyId/features/:feature` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:178` |
| `POST` | `/api/v1/properties/:propertyId/managers` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:214` |
| `DELETE` | `/api/v1/properties/:propertyId/managers/:managerId` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:234` |
| `GET` | `/api/v1/packages` | admin | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:251` |
| `POST` | `/api/v1/packages` | admin | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:275` |
| `PATCH` | `/api/v1/packages/:packageId` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:310` |
| `PATCH` | `/api/v1/packages/:packageId/status` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:342` |
| `POST` | `/api/v1/auth/login` | public | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:357` |
| `GET` | `/api/v1/auth/me` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:369` |
| `GET` | `/api/v1/notifications` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:376` |
| `PATCH` | `/api/v1/notifications/:notificationId/read` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:388` |
| `POST` | `/api/v1/notifications/read-all` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:398` |
| `GET` | `/api/v1/settings` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:412` |
| `PATCH` | `/api/v1/settings` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:423` |
| `POST` | `/api/v1/settings/demo/reset` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:446` |
| `GET` | `/api/v1/spaces` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:453` |
| `POST` | `/api/v1/spaces/floors` | admin, manager | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:556` |
| `POST` | `/api/v1/spaces/rooms` | admin, manager | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:580` |
| `POST` | `/api/v1/spaces/beds` | admin, manager | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:618` |
| `PATCH` | `/api/v1/spaces/floors/:floorId/status` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:645` |
| `PATCH` | `/api/v1/spaces/rooms/:roomId` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:663` |
| `PATCH` | `/api/v1/spaces/beds/:bedId` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:691` |
| `PATCH` | `/api/v1/spaces/beds/:bedId/maintenance` | admin, manager | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:717` |
| `PATCH` | `/api/v1/auth/profile` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:732` |
| `GET` | `/api/v1/bills` | admin, manager | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:765` |
| `GET` | `/api/v1/bills/:billId` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:803` |
| `POST` | `/api/v1/bills/generate` | admin | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:816` |
| `POST` | `/api/v1/bills/:billId/payments` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:868` |
| `PATCH` | `/api/v1/bills/:billId/void` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:889` |
| `PATCH` | `/api/v1/bills/:billId/adjustment` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:900` |
| `GET` | `/api/v1/tenant/bills` | tenant | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:917` |
| `GET` | `/api/v1/tenant/bills/:billId` | tenant | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:928` |
| `POST` | `/api/v1/electricity` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:937` |
| `GET` | `/api/v1/complaints` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:999` |
| `GET` | `/api/v1/complaints/:complaintId` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1019` |
| `POST` | `/api/v1/complaints` | tenant | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:1026` |
| `PATCH` | `/api/v1/complaints/:complaintId/status` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1065` |
| `PATCH` | `/api/v1/complaints/:complaintId/assign` | admin, manager | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1098` |
| `POST` | `/api/v1/complaints/:complaintId/comments` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1117` |
| `GET` | `/api/v1/tenants` | admin, manager | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:1165` |
| `GET` | `/api/v1/tenants/:tenantId` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1198` |
| `POST` | `/api/v1/tenants` | admin, manager | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:1216` |
| `POST` | `/api/v1/tenants/:tenantId/kyc` | authenticated | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:1261` |
| `PATCH` | `/api/v1/tenants/:tenantId/kyc/:documentId` | admin, manager | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1284` |
| `POST` | `/api/v1/tenants/:tenantId/allocations` | admin, manager | JSON `{ data: T }` (201 Created) | `src/app/mocks/http/core-handlers.ts:1322` |
| `PATCH` | `/api/v1/tenants/:tenantId/allocations/current` | admin, manager | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1370` |
| `PATCH` | `/api/v1/tenants/:tenantId/allocations/checkout` | admin, manager | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1394` |
| `PATCH` | `/api/v1/tenants/:tenantId/allocations/deposit` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1418` |
| `GET` | `/api/v1/change-requests` | admin, manager | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:1432` |
| `GET` | `/api/v1/change-requests/mine` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/http/core-handlers.ts:1462` |
| `PATCH` | `/api/v1/change-requests/:requestId/approve` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1484` |
| `PATCH` | `/api/v1/change-requests/:requestId/reject` | admin | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1510` |
| `PATCH` | `/api/v1/change-requests/:requestId/withdraw` | authenticated | JSON `{ data: T }` | `src/app/mocks/http/core-handlers.ts:1534` |
| `GET` | `/api/v1/announcements` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/handlers/announcements-handlers.ts:78` |
| `POST` | `/api/v1/announcements` | authenticated | JSON `{ data: T }` (201 Created) | `src/app/mocks/handlers/announcements-handlers.ts:138` |
| `PATCH` | `/api/v1/announcements/:id` | authenticated | JSON `{ data: T }` | `src/app/mocks/handlers/announcements-handlers.ts:201` |
| `GET` | `/api/v1/audit` | admin | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/handlers/audit-handlers.ts:34` |
| `GET` | `/api/v1/expenses` | admin | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/handlers/expenses-handlers.ts:63` |
| `POST` | `/api/v1/expenses` | admin | JSON `{ data: T }` (201 Created) | `src/app/mocks/handlers/expenses-handlers.ts:129` |
| `GET` | `/api/v1/expenses/export` | admin | JSON `{ data: T }` | `src/app/mocks/handlers/expenses-handlers.ts:182` |
| `GET` | `/api/v1/mess` | authenticated | JSON `{ data: T }` | `src/app/mocks/handlers/mess-handlers.ts:92` |
| `PUT` | `/api/v1/mess/:propertyId/days/:weekday` | admin | JSON `{ data: T }` | `src/app/mocks/handlers/mess-handlers.ts:126` |
| `PUT` | `/api/v1/mess/:propertyId/timings` | admin | JSON `{ data: T }` | `src/app/mocks/handlers/mess-handlers.ts:175` |
| `GET` | `/api/v1/reports/summary` | authenticated | JSON `{ data: T }` | `src/app/mocks/handlers/report-handlers.ts:85` |
| `GET` | `/api/v1/reports/manager-summary` | authenticated | JSON `{ data: T }` | `src/app/mocks/handlers/report-handlers.ts:299` |
| `GET` | `/api/v1/reports/tenant-home` | tenant | JSON `{ data: T }` | `src/app/mocks/handlers/report-handlers.ts:456` |
| `GET` | `/api/v1/reports/hub` | admin | JSON `{ data: T }` | `src/app/mocks/handlers/report-handlers.ts:715` |
| `GET` | `/api/v1/reports/export` | admin | JSON `{ data: T }` | `src/app/mocks/handlers/report-handlers.ts:738` |
| `GET` | `/api/v1/visitors` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/handlers/visitors-handlers.ts:76` |
| `POST` | `/api/v1/visitors` | authenticated | JSON `{ data: T }` (201 Created) | `src/app/mocks/handlers/visitors-handlers.ts:123` |
| `PATCH` | `/api/v1/visitors/:visitorId/status` | authenticated | JSON `{ data: T }` | `src/app/mocks/handlers/visitors-handlers.ts:180` |
| `GET` | `/api/v1/gate-passes` | authenticated | JSON `{ data: T[], meta: { page, pageSize, total } }` | `src/app/mocks/handlers/visitors-handlers.ts:227` |
| `POST` | `/api/v1/gate-passes` | tenant | JSON `{ data: T }` (201 Created) | `src/app/mocks/handlers/visitors-handlers.ts:277` |
| `PATCH` | `/api/v1/gate-passes/:passId/decide` | authenticated | JSON `{ data: T }` | `src/app/mocks/handlers/visitors-handlers.ts:347` |
| `PATCH` | `/api/v1/gate-passes/:passId/cancel` | tenant | JSON `{ data: T }` | `src/app/mocks/handlers/visitors-handlers.ts:408` |

## Endpoints by Resource

### properties

#### `GET /api/v1/properties`
- **Source:** `src/app/mocks/http/core-handlers.ts:58`
- **Access:** authenticated
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

#### `GET /api/v1/properties/:propertyId`
- **Source:** `src/app/mocks/http/core-handlers.ts:79`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 404 `NOT_FOUND` — Property not found.

#### `POST /api/v1/properties`
- **Source:** `src/app/mocks/http/core-handlers.ts:84`
- **Access:** admin
- **Request body fields:** `name`, `code`, `type`, `line1`, `city`, `state`, `pincode`, `status`, `gstEnabled`, `gstRatePercent`, `gstMode`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 422 `VALIDATION_FAILED` — Check the property fields.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/properties/:propertyId`
- **Source:** `src/app/mocks/http/core-handlers.ts:119`
- **Access:** admin
- **Request body fields:** `code`, `name`, `type`, `line1`, `city`, `state`, `pincode`, `status`, `gstEnabled`, `gstRatePercent`, `gstMode`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Property not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/properties/:propertyId/status`
- **Source:** `src/app/mocks/http/core-handlers.ts:152`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Property not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/properties/:propertyId/features/:feature`
- **Source:** `src/app/mocks/http/core-handlers.ts:178`
- **Access:** admin
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `enabled`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Property not found.; 409 `FEATURE_DISABLED` — Enable this feature in workspace settings first.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `POST /api/v1/properties/:propertyId/managers`
- **Source:** `src/app/mocks/http/core-handlers.ts:214`
- **Access:** admin
- **Scope & feature gates:** Manager scoped to `assignedPropertyIds`; Admin sees all properties.
- **Request body fields:** `managerId`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Manager not found.; 404 `NOT_FOUND` — Property not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `DELETE /api/v1/properties/:propertyId/managers/:managerId`
- **Source:** `src/app/mocks/http/core-handlers.ts:234`
- **Access:** admin
- **Scope & feature gates:** Manager scoped to `assignedPropertyIds`; Admin sees all properties.
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Property not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### users

#### `GET /api/v1/users/managers`
- **Source:** `src/app/mocks/http/core-handlers.ts:169`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### packages

#### `GET /api/v1/packages`
- **Source:** `src/app/mocks/http/core-handlers.ts:251`
- **Access:** admin
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required.

#### `POST /api/v1/packages`
- **Source:** `src/app/mocks/http/core-handlers.ts:275`
- **Access:** admin
- **Scope & feature gates:** Gated by feature flag `mess`.
- **Request body fields:** `propertyId`, `name`, `monthlyRent`, `deposit`, `inclusions`, `gstApplicable`, `status`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Property not found.; 422 `VALIDATION_FAILED` — Check the package fields.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/packages/:packageId`
- **Source:** `src/app/mocks/http/core-handlers.ts:310`
- **Access:** admin
- **Scope & feature gates:** Gated by feature flag `mess`.
- **Request body fields:** `propertyId`, `inclusions`, `monthlyRent`, `deposit`, `name`, `gstApplicable`, `status`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Package not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/packages/:packageId/status`
- **Source:** `src/app/mocks/http/core-handlers.ts:342`
- **Access:** admin
- **Request body fields:** `propertyId`, `status`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Package not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### auth

#### `POST /api/v1/auth/login`
- **Source:** `src/app/mocks/http/core-handlers.ts:357`
- **Access:** public
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — Invalid demo credentials.

#### `GET /api/v1/auth/me`
- **Source:** `src/app/mocks/http/core-handlers.ts:369`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

#### `PATCH /api/v1/auth/profile`
- **Source:** `src/app/mocks/http/core-handlers.ts:732`
- **Access:** authenticated
- **Request body fields:** `name`, `phone`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

### notifications

#### `GET /api/v1/notifications`
- **Source:** `src/app/mocks/http/core-handlers.ts:376`
- **Access:** authenticated
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

#### `PATCH /api/v1/notifications/:notificationId/read`
- **Source:** `src/app/mocks/http/core-handlers.ts:388`
- **Access:** authenticated
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Notification not found.

#### `POST /api/v1/notifications/read-all`
- **Source:** `src/app/mocks/http/core-handlers.ts:398`
- **Access:** authenticated
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

### settings

#### `GET /api/v1/settings`
- **Source:** `src/app/mocks/http/core-handlers.ts:412`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

#### `PATCH /api/v1/settings`
- **Source:** `src/app/mocks/http/core-handlers.ts:423`
- **Access:** admin
- **Request body fields:** `name`, `currency`, `featureCatalog`, `billing`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Workspace not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `POST /api/v1/settings/demo/reset`
- **Source:** `src/app/mocks/http/core-handlers.ts:446`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### spaces

#### `GET /api/v1/spaces`
- **Source:** `src/app/mocks/http/core-handlers.ts:453`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Property not found.

#### `POST /api/v1/spaces/floors`
- **Source:** `src/app/mocks/http/core-handlers.ts:556`
- **Access:** admin, manager
- **Request body fields:** `propertyId`, `label`, `level`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin or Manager access is required.; 404 `NOT_FOUND` — Property not found.; 409 `CONFLICT` — A floor with that label or level already exists.

#### `POST /api/v1/spaces/rooms`
- **Source:** `src/app/mocks/http/core-handlers.ts:580`
- **Access:** admin, manager
- **Request body fields:** `propertyId`, `floorId`, `name`, `type`, `capacity`, `bedLabels`, `amenities`, `packageId`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin or Manager access is required.; 404 `NOT_FOUND` — Floor not found.

#### `POST /api/v1/spaces/beds`
- **Source:** `src/app/mocks/http/core-handlers.ts:618`
- **Access:** admin, manager
- **Request body fields:** `propertyId`, `roomId`, `label`, `packageId`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin or Manager access is required.; 404 `NOT_FOUND` — Room not found.

#### `PATCH /api/v1/spaces/floors/:floorId/status`
- **Source:** `src/app/mocks/http/core-handlers.ts:645`
- **Access:** admin
- **Request body fields:** `status`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Floor not found.; 422 `VALIDATION_FAILED` — Invalid floor status.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/spaces/rooms/:roomId`
- **Source:** `src/app/mocks/http/core-handlers.ts:663`
- **Access:** admin
- **Request body fields:** `propertyId`, `capacity`, `status`, `name`, `type`, `amenities`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Room not found.

#### `PATCH /api/v1/spaces/beds/:bedId`
- **Source:** `src/app/mocks/http/core-handlers.ts:691`
- **Access:** admin
- **Request body fields:** `propertyId`, `status`, `label`, `packageId`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Bed not found.; 422 `VALIDATION_FAILED` — Invalid bed status.

#### `PATCH /api/v1/spaces/beds/:bedId/maintenance`
- **Source:** `src/app/mocks/http/core-handlers.ts:717`
- **Access:** admin, manager
- **Request body fields:** `propertyId`, `maintenance`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin or Manager access is required.; 404 `NOT_FOUND` — Bed not found.

### bills

#### `GET /api/v1/bills`
- **Source:** `src/app/mocks/http/core-handlers.ts:765`
- **Access:** admin, manager
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Billing access is required.

#### `GET /api/v1/bills/:billId`
- **Source:** `src/app/mocks/http/core-handlers.ts:803`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Bill not found.; 404 `NOT_FOUND` — Tenant not found.

#### `POST /api/v1/bills/generate`
- **Source:** `src/app/mocks/http/core-handlers.ts:816`
- **Access:** admin
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `period`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `POST /api/v1/bills/:billId/payments`
- **Source:** `src/app/mocks/http/core-handlers.ts:868`
- **Access:** admin
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `amount`, `method`, `reference`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Bill not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/bills/:billId/void`
- **Source:** `src/app/mocks/http/core-handlers.ts:889`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Bill not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/bills/:billId/adjustment`
- **Source:** `src/app/mocks/http/core-handlers.ts:900`
- **Access:** admin
- **Request body fields:** `amount`, `label`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Bill not found.; 409 `CONFLICT` — Paid or void bills cannot be adjusted.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### tenant-bills

#### `GET /api/v1/tenant/bills`
- **Source:** `src/app/mocks/http/core-handlers.ts:917`
- **Access:** tenant
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Tenant billing access is required.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `GET /api/v1/tenant/bills/:billId`
- **Source:** `src/app/mocks/http/core-handlers.ts:928`
- **Access:** tenant
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Tenant billing access is required.; 404 `NOT_FOUND` — Bill not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### electricity

#### `POST /api/v1/electricity`
- **Source:** `src/app/mocks/http/core-handlers.ts:937`
- **Access:** admin
- **Request body fields:** `propertyId`, `roomId`, `period`, `total`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Room not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### complaints

#### `GET /api/v1/complaints`
- **Source:** `src/app/mocks/http/core-handlers.ts:999`
- **Access:** authenticated
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

#### `GET /api/v1/complaints/:complaintId`
- **Source:** `src/app/mocks/http/core-handlers.ts:1019`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Complaint not found.

#### `POST /api/v1/complaints`
- **Source:** `src/app/mocks/http/core-handlers.ts:1026`
- **Access:** tenant
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Request body fields:** `title`, `description`, `category`, `priority`, `attachmentName`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 403 `FORBIDDEN` — Tenant complaint access is required.; 404 `NOT_FOUND` — Tenant not found.; 422 `VALIDATION_FAILED` — Check complaint fields.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/complaints/:complaintId/status`
- **Source:** `src/app/mocks/http/core-handlers.ts:1065`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Request body fields:** `status`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Complaint not found.; 403 `FORBIDDEN` — Complaint access is required.; 409 `CONFLICT` — Complaint was already reopened once.; 409 `CONFLICT` — Invalid complaint status transition.

#### `PATCH /api/v1/complaints/:complaintId/assign`
- **Source:** `src/app/mocks/http/core-handlers.ts:1098`
- **Access:** admin, manager
- **Request body fields:** `assigneeName`, `assigneeUserId`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Complaint staff access is required.; 404 `NOT_FOUND` — Complaint not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `POST /api/v1/complaints/:complaintId/comments`
- **Source:** `src/app/mocks/http/core-handlers.ts:1117`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Request body fields:** `text`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Complaint not found.

### tenants

#### `GET /api/v1/tenants`
- **Source:** `src/app/mocks/http/core-handlers.ts:1165`
- **Access:** admin, manager
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Tenant list access is required.

#### `GET /api/v1/tenants/:tenantId`
- **Source:** `src/app/mocks/http/core-handlers.ts:1198`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `NOT_FOUND` — Tenant not found.

#### `POST /api/v1/tenants`
- **Source:** `src/app/mocks/http/core-handlers.ts:1216`
- **Access:** admin, manager
- **Request body fields:** `fullName`, `email`, `phone`, `propertyId`, `gender`, `dob`, `occupation`, `emergencyName`, `emergencyPhone`, `relation`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 403 `FORBIDDEN` — Tenant onboarding access is required.; 422 `VALIDATION_FAILED` — Check tenant fields.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `POST /api/v1/tenants/:tenantId/kyc`
- **Source:** `src/app/mocks/http/core-handlers.ts:1261`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`. Scoped to `recipientUserId === user.id`.
- **Request body fields:** `type`, `fileName`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Tenant is outside your scope.; 404 `NOT_FOUND` — Tenant not found.; 403 `FORBIDDEN` — You can submit documents only for your own tenant profile.; 403 `FORBIDDEN` — Use document review endpoints.

#### `PATCH /api/v1/tenants/:tenantId/kyc/:documentId`
- **Source:** `src/app/mocks/http/core-handlers.ts:1284`
- **Access:** admin, manager
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `status`, `note`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — KYC review access is required.; 404 `NOT_FOUND` — Tenant not found.; 403 `FORBIDDEN` — Tenant is outside your scope.; 404 `NOT_FOUND` — KYC document not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `POST /api/v1/tenants/:tenantId/allocations`
- **Source:** `src/app/mocks/http/core-handlers.ts:1322`
- **Access:** admin, manager
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `bedId`, `depositPaid`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 403 `FORBIDDEN` — Allocation access is required.; 404 `NOT_FOUND` — Tenant not found.; 403 `FORBIDDEN` — Tenant is outside your scope.; 422 `VALIDATION_FAILED` — Check allocation fields.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/tenants/:tenantId/allocations/current`
- **Source:** `src/app/mocks/http/core-handlers.ts:1370`
- **Access:** admin, manager
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `bedId`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Allocation access is required.; 404 `NOT_FOUND` — Tenant not found.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/tenants/:tenantId/allocations/checkout`
- **Source:** `src/app/mocks/http/core-handlers.ts:1394`
- **Access:** admin, manager
- **Scope & feature gates:** Scoped to `recipientUserId === user.id`.
- **Request body fields:** `confirmDues`, `moveToMaintenance`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Allocation access is required.; 404 `NOT_FOUND` — Tenant not found.; 422 `VALIDATION_FAILED` — Check-out requires confirmation.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/tenants/:tenantId/allocations/deposit`
- **Source:** `src/app/mocks/http/core-handlers.ts:1418`
- **Access:** admin
- **Request body fields:** `status`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 409 `CONFLICT` — Tenant has no active allocation.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### change-requests

#### `GET /api/v1/change-requests`
- **Source:** `src/app/mocks/http/core-handlers.ts:1432`
- **Access:** admin, manager
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 403 `FORBIDDEN` — Approval access is required.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `GET /api/v1/change-requests/mine`
- **Source:** `src/app/mocks/http/core-handlers.ts:1462`
- **Access:** authenticated
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 403 `FORBIDDEN` — Manager access is required.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/change-requests/:requestId/approve`
- **Source:** `src/app/mocks/http/core-handlers.ts:1484`
- **Access:** admin
- **Request body fields:** `packageId`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Change request not found.; 409 `CONFLICT` — Only pending requests can be approved.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/change-requests/:requestId/reject`
- **Source:** `src/app/mocks/http/core-handlers.ts:1510`
- **Access:** admin
- **Request body fields:** `reason`
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Admin access is required.; 404 `NOT_FOUND` — Change request not found.; 409 `CONFLICT` — Only pending requests can be rejected.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

#### `PATCH /api/v1/change-requests/:requestId/withdraw`
- **Source:** `src/app/mocks/http/core-handlers.ts:1534`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 403 `FORBIDDEN` — Manager access is required.; 404 `NOT_FOUND` — Change request not found.; 403 `FORBIDDEN` — You can withdraw only your own requests.; 409 `CONFLICT` — Only pending requests can be withdrawn.; 401 `UNAUTHENTICATED` — Valid Bearer session required.

### announcements

#### `GET /api/v1/announcements`
- **Source:** `src/app/mocks/handlers/announcements-handlers.ts:78`
- **Access:** authenticated
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `FEATURE_DISABLED` — Announcements is disabled for this property.; 404 `FEATURE_DISABLED` — Announcements is disabled for the current scope.

#### `POST /api/v1/announcements`
- **Source:** `src/app/mocks/handlers/announcements-handlers.ts:138`
- **Access:** authenticated
- **Scope & feature gates:** Manager scoped to `assignedPropertyIds`; Admin sees all properties. Tenant scoped to own `user.tenantId`. Scoped to `recipientUserId === user.id`.
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Only admins and managers can publish announcements.

#### `PATCH /api/v1/announcements/:id`
- **Source:** `src/app/mocks/handlers/announcements-handlers.ts:201`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Only admins and managers can edit announcements.; 404 `NOT_FOUND` — Announcement not found.; 403 `FORBIDDEN` — You can only edit announcements for your assigned properties.

### audit

#### `GET /api/v1/audit`
- **Source:** `src/app/mocks/handlers/audit-handlers.ts:34`
- **Access:** admin
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required for audit logs.; 404 `FEATURE_DISABLED` — Audit is disabled for this property.; 404 `FEATURE_DISABLED` — Audit is disabled for the current scope.

### expenses

#### `GET /api/v1/expenses`
- **Source:** `src/app/mocks/handlers/expenses-handlers.ts:63`
- **Access:** admin
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required for expenses.

#### `POST /api/v1/expenses`
- **Source:** `src/app/mocks/handlers/expenses-handlers.ts:129`
- **Access:** admin
- **Request body fields:** `propertyId`, `category`, `amount`, `date`, `vendor`, `note`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required for expenses.; 404 `FEATURE_DISABLED` — Expenses is disabled for this property.; 422 `VALIDATION_FAILED` — Check expense fields.

#### `GET /api/v1/expenses/export`
- **Source:** `src/app/mocks/handlers/expenses-handlers.ts:182`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required for expenses.

### mess

#### `GET /api/v1/mess`
- **Source:** `src/app/mocks/handlers/mess-handlers.ts:92`
- **Access:** authenticated
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 404 `FEATURE_DISABLED` — Mess is disabled for this property.; 404 `FEATURE_DISABLED` — Mess is disabled for the current scope.

#### `PUT /api/v1/mess/:propertyId/days/:weekday`
- **Source:** `src/app/mocks/handlers/mess-handlers.ts:126`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Only admins can update the mess menu.; 404 `FEATURE_DISABLED` — Mess is disabled for this property.; 422 `VALIDATION_FAILED` — Check the meal fields.

#### `PUT /api/v1/mess/:propertyId/timings`
- **Source:** `src/app/mocks/handlers/mess-handlers.ts:175`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Only admins can update meal timings.; 404 `FEATURE_DISABLED` — Mess is disabled for this property.; 422 `VALIDATION_FAILED` — Check the meal timing fields.

### reports

#### `GET /api/v1/reports/summary`
- **Source:** `src/app/mocks/handlers/report-handlers.ts:85`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Summary reports are restricted to team roles.; 404 `NOT_FOUND` — Property not found in current scope.

#### `GET /api/v1/reports/manager-summary`
- **Source:** `src/app/mocks/handlers/report-handlers.ts:299`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Manager dashboard access is required.; 404 `NOT_FOUND` — Property not found in current scope.

#### `GET /api/v1/reports/tenant-home`
- **Source:** `src/app/mocks/handlers/report-handlers.ts:456`
- **Access:** tenant
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Tenant access is required.; 404 `NOT_FOUND` — Tenant profile not found.

#### `GET /api/v1/reports/hub`
- **Source:** `src/app/mocks/handlers/report-handlers.ts:715`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required for reports.

#### `GET /api/v1/reports/export`
- **Source:** `src/app/mocks/handlers/report-handlers.ts:738`
- **Access:** admin
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Admin access is required for report export.

### visitors

#### `GET /api/v1/visitors`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:76`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Visitor log access is restricted to team roles.

#### `POST /api/v1/visitors`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:123`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Request body fields:** `propertyId`, `tenantId`, `name`, `phone`, `purpose`, `expectedAt`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Visitor management access is required.; 404 `FEATURE_DISABLED` — Visitors is disabled or inaccessible for this property.; 422 `VALIDATION_FAILED` — Check visitor details.

#### `PATCH /api/v1/visitors/:visitorId/status`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:180`
- **Access:** authenticated
- **Request body fields:** `status`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Visitor management access is required.; 404 `NOT_FOUND` — Visitor not found.; 404 `FEATURE_DISABLED` — Visitors is disabled for this property.

### gate-passes

#### `GET /api/v1/gate-passes`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:227`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Query params:** `page`, `pageSize`, `sort`, `dir`, `search`
- **Response:** JSON `{ data: T[], meta: { page, pageSize, total } }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.

#### `POST /api/v1/gate-passes`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:277`
- **Access:** tenant
- **Scope & feature gates:** Manager scoped to `assignedPropertyIds`; Admin sees all properties. Tenant scoped to own `user.tenantId`. Scoped to `recipientUserId === user.id`.
- **Request body fields:** `type`, `from`, `to`, `reason`
- **Response:** JSON `{ data: T }` (201 Created)
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Only tenants can request gate passes.; 404 `FEATURE_DISABLED` — Gate passes are disabled for your property.; 422 `VALIDATION_FAILED` — Check gate pass details.

#### `PATCH /api/v1/gate-passes/:passId/decide`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:347`
- **Access:** authenticated
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`. Scoped to `recipientUserId === user.id`.
- **Request body fields:** `decision`
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Only managers or admins can decide gate passes.; 404 `NOT_FOUND` — Gate pass not found.; 404 `FEATURE_DISABLED` — Gate passes are disabled for this property.; 409 `CONFLICT` — Only pending gate passes can be decided.

#### `PATCH /api/v1/gate-passes/:passId/cancel`
- **Source:** `src/app/mocks/handlers/visitors-handlers.ts:408`
- **Access:** tenant
- **Scope & feature gates:** Tenant scoped to own `user.tenantId`.
- **Response:** JSON `{ data: T }`
- **Errors:** 401 `UNAUTHENTICATED` — A valid demo session is required.; 403 `FORBIDDEN` — Tenant access is required.; 404 `NOT_FOUND` — Gate pass not found.; 403 `FORBIDDEN` — You can cancel only your own gate passes.; 404 `FEATURE_DISABLED` — Gate passes are disabled for your property.; 409 `CONFLICT` — Only pending gate passes can be cancelled.
