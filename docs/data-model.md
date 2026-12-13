# PG Management — Data Model

All domain interfaces, status `const` tuples, and label maps live in `src/app/core/models/`. Money is stored as integer minor units (`Money = number`, INR paise). Dates are ISO-8601 strings; billing periods are `YYYY-MM`. IDs are prefixed strings (`prop_`, `flr_`, `room_`, `bed_`, `pkg_`, `ten_`, `alloc_`, `bill_`, `pay_`, `usr_`, `req_`, `notif_`, `audit_`).

## Entity-Relationship Diagram

```mermaid
erDiagram
  Workspace ||--o{ Property : "configures"
  Workspace ||--o{ User : "contains"
  Property ||--o{ Floor : "has"
  Floor ||--o{ Room : "has"
  Room ||--o{ Bed : "has"
  Property ||--o{ Package : "offers"
  Package ||--o{ Bed : "assigned to"
  Property ||--o{ Tenant : "hosts"
  Tenant ||--o{ Allocation : "holds"
  Bed ||--o{ Allocation : "occupied by"
  Allocation ||--o{ Bill : "generates"
  Bill ||--o{ Payment : "settled by"
  Room ||--o{ ElectricityEntry : "metered by"
  Property ||--o{ Complaint : "receives"
  Tenant ||--o{ Complaint : "files"
  Property ||--o{ ChangeRequest : "tracks"
  User ||--o{ Notification : "receives"
  Property ||--o{ MenuDay : "serves (mess)"
  Property ||--o{ Visitor : "logs (visitors)"
  Tenant ||--o{ GatePass : "requests (visitors)"
  Property ||--o{ Announcement : "publishes (announcements)"
  Property ||--o{ Expense : "records (expenses)"
```

## Core Entities

### Workspace & Users
- **`Workspace`**: `{ id, name, currency, featureCatalog: Record<FeatureKey, boolean>, billing: { dueDay: number } }`
  - `featureCatalog` acts as the global master switch; turning a feature off here disables it across all properties.
- **`User`**: `{ id, role: Role, name, email, phone?, assignedPropertyIds?: ID[], tenantId?: ID }`
  - `Role`: `'admin' | 'manager' | 'tenant'`
  - Managers are scoped to `assignedPropertyIds`; tenants are scoped to `tenantId`.

### Properties, Spaces & Packages
- **`Property`**: `{ id, name, code, type: PropertyType, address: { line1, city, state, pincode }, status: PropertyStatus, managerIds: ID[], features: Record<FeatureKey, boolean>, billing: { gstEnabled, gstRatePercent, gstMode: GstMode }, messTimings?: MessTimings }`
  - `PropertyType`: `'men' | 'women' | 'co_ed'`
  - `PropertyStatus`: `'draft' | 'active' | 'inactive'`
  - `GstMode`: `'included' | 'additional'`
- **`Floor`**: `{ id, propertyId, label, level: number, status: SpaceStatus }`
- **`Room`**: `{ id, propertyId, floorId, name, type: RoomType, capacity: number, amenities: string[], defaultPackageId?: ID, status: SpaceStatus }`
  - `RoomType`: `'single' | 'double' | 'triple' | 'dorm'`
- **`Bed`**: `{ id, propertyId, roomId, label, packageId?: ID, status: BedStatus }`
  - `SpaceStatus`: `'pending_approval' | 'active' | 'inactive' | 'rejected'`
  - `BedStatus`: `'pending_approval' | 'available' | 'occupied' | 'maintenance' | 'inactive' | 'rejected'`
- **`Package`**: `{ id, propertyId, name, monthlyRent: Money, deposit: Money, inclusions: Inclusion[], gstApplicable: boolean, status: PackageStatus }`
  - `Inclusion`: `'wifi' | 'food' | 'laundry' | 'housekeeping' | 'electricity' | 'parking'`
  - `PackageStatus`: `'active' | 'archived'`

### Tenants & Allocations
- **`Tenant`**: `{ id, propertyId, fullName, phone, email, gender?, dob?, occupation?, emergencyContact: { name, phone, relation }, status: TenantStatus, kycStatus: KycStatus, documents: KycDocument[] }`
  - `TenantStatus`: `'onboarding' | 'active' | 'checked_out'`
  - `KycStatus`: `'not_submitted' | 'pending' | 'verified' | 'rejected'`
- **`KycDocument`**: `{ id, type: KycDocumentType, fileName, status: 'pending' | 'verified' | 'rejected', reviewedBy?, reviewNote? }`
  - `KycDocumentType`: `'id_proof' | 'address_proof' | 'photo' | 'institution_or_employer_id'`
- **`Allocation`**: `{ id, tenantId, propertyId, bedId, startDate, endDate?, status: AllocationStatus, packageSnapshot: PackageSnapshot, deposit: { amount: Money, status: DepositStatus } }`
  - `AllocationStatus`: `'active' | 'ended' | 'transferred'`
  - `DepositStatus`: `'pending' | 'paid' | 'refunded'`
  - `packageSnapshot` freezes `{ packageId, name, monthlyRent, deposit, inclusions, gstApplicable }` at allocation time.

### Billing, Payments & Electricity
- **`Bill`**: `{ id, tenantId, propertyId, allocationId, period, dueDate, lines: BillLine[], total: Money, paid: Money, status: BillStatus }`
  - `BillLine`: `{ type: 'rent' | 'electricity' | 'gst' | 'adjustment', label, amount: Money }`
  - `BillStatus`: `'draft' | 'due' | 'partially_paid' | 'paid' | 'overdue' | 'void'`
- **`Payment`**: `{ id, billId, amount: Money, method: PaymentMethod, paidAt, reference?, recordedBy }`
  - `PaymentMethod`: `'cash' | 'upi' | 'bank_transfer' | 'card'`
- **`ElectricityEntry`**: `{ id, propertyId, roomId, period, units: number, total: Money }`

### Operations, Approvals & Observability
- **`Complaint`**: `{ id, propertyId, tenantId, roomId?, category: ComplaintCategory, priority: ComplaintPriority, status: ComplaintStatus, title, description, attachmentName?, assignee?: { userId?, name }, timeline: ComplaintTimelineEntry[] }`
  - `ComplaintCategory`: `'plumbing' | 'electrical' | 'wifi' | 'food' | 'carpentry' | 'housekeeping' | 'other'`
  - `ComplaintPriority`: `'low' | 'medium' | 'high' | 'urgent'`
  - `ComplaintStatus`: `'open' | 'in_progress' | 'resolved' | 'closed'`
- **`ChangeRequest`**: `{ id, propertyId, type: ChangeRequestType, payload, status: ChangeRequestStatus, requestedBy, reviewedBy?, reviewNote?, createdAt, decidedAt?, createdEntityIds: ID[] }`
  - `ChangeRequestType`: `'add_floor' | 'add_room' | 'add_bed'`
  - `ChangeRequestStatus`: `'pending' | 'approved' | 'rejected' | 'withdrawn'`
- **`Notification`**: `{ id, recipientUserId, type, title, body, entityRef: { kind, id }, createdAt, readAt? }`
- **`AuditEvent`**: `{ id, actorId, action, entityRef: { kind, id }, summary, at }`

### Feature-Flagged Extended Modules
- **`FeatureKey`**: `'mess' | 'visitors' | 'announcements' | 'expenses' | 'reports' | 'audit'`
- **`MenuDay`**: `{ id, propertyId, weekday, meals: { breakfast, lunch, snacks, dinner } }`
- **`Visitor`**: `{ id, propertyId, tenantId, name, phone, purpose, expectedAt?, inAt?, outAt?, status: 'expected' | 'checked_in' | 'checked_out' | 'denied' }`
- **`GatePass`**: `{ id, propertyId, tenantId, type: 'late_entry' | 'overnight_out' | 'guest_stay', from, to, reason, status: 'pending' | 'approved' | 'rejected' | 'cancelled', decidedBy? }`
- **`Announcement`**: `{ id, propertyIds: ID[], title, body, pinned: boolean, publishedAt, expiresAt?, authorId }`
- **`Expense`**: `{ id, propertyId, category, amount: Money, date, vendor?, note? }`
