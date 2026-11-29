export type PropertyStatus = 'Active' | 'Inactive' | 'In progress' | 'Paused' | 'Setup';
export type PropertyApiStatus = 'ACTIVE' | 'INACTIVE' | 'IN_PROGRESS' | 'PAUSED';
export type RoomType = 'Single' | 'Double' | 'Triple' | 'Dormitory';
export type BedStatus = 'Available' | 'Occupied' | 'Notice' | 'Maintenance' | 'Reserved';
export type LedgerType = 'Rent' | 'Utility' | 'Maintenance';
export type LedgerStatus = 'Paid' | 'Pending' | 'Due';

export interface Property {
  id: string;
  name: string;
  city: string;
  address: string;
  addressLine1?: string;
  addressLine2?: string;
  state?: string;
  pincode?: string;
  manager: string;
  managerId?: number;
  managerContactNumber?: string;
  floors: number;
  rooms: number;
  totalCapacity?: number;
  occupancy: number;
  monthlyRevenue: number;
  status: PropertyStatus;
  createdAt: string;
  utilityIds?: number[];
  utilities?: PropertyUtility[];
  foodPackageId?: string | null;
}

export interface PropertyUtility {
  id: number;
  utilityId: number;
  name: string;
  description?: string;
  status: string;
}

export interface PropertyApiResponse {
  id: number | string;
  propertyName: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  pincode: string;
  managerId?: number | null;
  managerName?: string | null;
  managerContactNumber?: string | null;
  totalFloors: number;
  totalRooms: number;
  totalCapacity: number;
  status: PropertyApiStatus;
  createdAt: string;
  utilities?: PropertyUtility[];
  foodPackageId?: string | null;
}

export interface PropertyDashboardSummary {
  totalRegisteredBranches: number;
  totalFloors: number;
  totalRooms: number;
  totalBedCapacity: number;
}

export interface ManagerOption {
  id: number;
  name: string;
  contactNumber?: string;
  role: string;
}

export interface Room {
  id: string;
  propertyId: string;
  propertyName: string;
  floor: number;
  number: string;
  type: RoomType;
  rent: number;
  totalBeds: number;
  occupiedBeds: number;
  maintenanceBeds: number;
  packageName?: string;
  ebIncluded?: boolean;
  foodPackageId?: string | null;
}

export interface Bed {
  id: string;
  propertyId: string;
  propertyName: string;
  roomNumber: string;
  label: string;
  status: BedStatus;
  tenantName?: string;
  monthlyRent?: number;
  ebIncluded?: boolean;
  packageName?: string;
}

export interface LedgerEntry {
  id: string;
  propertyId: string;
  propertyName: string;
  type: LedgerType;
  description: string;
  amount: number;
  date: string;
  status: LedgerStatus;
}

export interface KpiMetric {
  label: string;
  value: string;
  detail: string;
  trend: 'positive' | 'neutral' | 'warning';
  icon: 'property' | 'tenant' | 'occupancy' | 'revenue' | 'ticket';
}

export interface NewPropertyInput {
  propertyName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  managerId: number | null;
  totalFloors: number;
  totalRooms: number;
  totalCapacity: number;
  status: PropertyApiStatus;
  utilityIds: number[];
  foodPackageId?: string | null;
}

export interface AdminSnapshot {
  properties: Property[];
  rooms: Room[];
  beds: Bed[];
  ledger: LedgerEntry[];
  tenants: Tenant[];
  bills: RentBill[];
  expenses: Expense[];
  tickets: MaintenanceTicket[];
  menu: MenuDay[];
  visitors: Visitor[];
  gatePasses: GatePass[];
  assets: InventoryAsset[];
  staff: StaffMember[];
  activities: ActivityEvent[];
}

export type TenantStatus = 'Active' | 'Notice' | 'Inactive';
export type KycStatus = 'Verified' | 'Pending' | 'Rejected';
export type DepositStatus = 'Paid' | 'Pending' | 'Refund due';

export interface KycDocument {
  type: string;
  number: string;
  fileName: string;
  status: 'Pending' | 'Verified' | 'Rejected';
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  propertyName: string;
  roomNumber: string;
  bedLabel: string;
  moveInDate: string;
  monthlyRent: number;
  deposit: number;
  depositStatus: DepositStatus;
  kycStatus: KycStatus;
  agreementAccepted: boolean;
  emergencyContact: string;
  permanentAddress: string;
  status: TenantStatus;
  photoName?: string;
  kycDocument?: KycDocument;
}

export interface RentBill {
  id: string;
  tenantId: string;
  tenantName: string;
  propertyName: string;
  month: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  transactionRef?: string;
  baseRent?: number;
  electricity?: number;
  ebIncluded?: boolean;
  gstIncluded?: boolean;
  gstRate?: number;
  gstAmount?: number;
  totalAmount?: number;
  propertyId?: string;
  roomNumber?: string;
}

export interface RoomElectricityEntry {
  id: string;
  propertyId: string;
  propertyName: string;
  roomNumber: string;
  month: string;
  totalAmount: number;
  occupantCount: number;
}

export interface Expense {
  id: string;
  propertyName: string;
  category: 'Electricity' | 'Water' | 'Wi-Fi' | 'Salary' | 'Supplies';
  description: string;
  amount: number;
  date: string;
  status: 'Recorded' | 'Pending approval';
}

export type MaintenanceCategory = 'Plumbing' | 'Electrical' | 'Wi-Fi' | 'Food/Mess' | 'Carpentry';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type Priority = 'High' | 'Medium' | 'Low';

export interface MaintenanceTicket {
  id: string;
  title: string;
  category: MaintenanceCategory;
  propertyName: string;
  roomNumber: string;
  raisedBy: string;
  assignedTo: string;
  priority: Priority;
  status: TicketStatus;
  createdAt: string;
  description?: string;
  tenantId?: string;
}

export interface MenuDay {
  day: string;
  date: string;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
  rating: number;
  feedbackCount: number;
}

export type VisitorStatus = 'Checked in' | 'Checked out' | 'Expected';

export interface Visitor {
  id: string;
  visitorName: string;
  tenantName: string;
  propertyName: string;
  purpose: string;
  entryTime: string;
  exitTime?: string;
  status: VisitorStatus;
  phone?: string;
  verified?: boolean;
  expectedAt?: string;
}

export interface GatePass {
  id: string;
  tenantName: string;
  propertyName: string;
  type: 'Vacating' | 'Overnight' | 'Day pass';
  requestedDate: string;
  requestedTime?: string;
  returnDate?: string;
  returnTime?: string;
  createdAt?: string;
  status: 'Pending' | 'Approved' | 'Audited' | 'Declined';
  escalated?: boolean;
  verified?: boolean;
  reason?: string;
}

export type ManagerSpaceChangePayload =
  | { kind: 'add-floor'; floor: number }
  | { kind: 'add-room'; room: Room; beds: Bed[] }
  | { kind: 'add-bed'; bed: Bed }
  | { kind: 'edit-room'; roomId: string; rent: number; totalBeds: number; packageName: string; ebIncluded: boolean; floor?: number; type?: RoomType }
  | { kind: 'edit-bed'; bedId: string; status: BedStatus; tenantId?: string | null; tenantName?: string; managerEmail?: string; label?: string; monthlyRent?: number; ebIncluded?: boolean };

export interface ManagerSpaceProposal {
  id: string;
  managerEmail: string;
  managerName: string;
  propertyId: string;
  propertyName: string;
  summary: string;
  createdAt: string;
  status: 'Waiting for Approval' | 'Approved' | 'Rejected';
  payload: ManagerSpaceChangePayload;
}

export interface ManagerResidentProfile {
  email: string;
  name: string;
  propertyId: string;
  roomNumber?: string;
  bedLabel?: string;
  kycStatus: KycStatus;
  kycDocument?: KycDocument;
}

export type AssetCategory = 'AC' | 'Geyser' | 'Smart TV' | 'Mattress' | 'Study table';
export type AssetStatus = 'In use' | 'Repair' | 'Replacement due';

export interface InventoryAsset {
  id: string;
  category: AssetCategory;
  assetName: string;
  propertyName: string;
  roomNumber: string;
  serialNumber: string;
  purchaseDate: string;
  status: AssetStatus;
  lastService: string;
  nextService: string;
  purpose?: string;
  issue?: string;
}

export type StaffRole = 'Admin' | 'Branch manager' | 'Warden' | 'Maintenance' | 'Cleaning' | 'Security';

export type FoodPackageSource = 'Own' | 'External';

export interface FoodPackageDay {
  day: string;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
}

export interface FoodPackage {
  id: string;
  name: string;
  source: FoodPackageSource;
  priceMonthly: number;
  daysPerWeek: 5 | 7;
  days: FoodPackageDay[];
  vendorId?: string;
  vendorName?: string;
}

export interface FoodVendor {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  gstNumber: string;
  documentName: string;
  status: 'Pending KYC' | 'Verified' | 'Rejected';
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  assignedProperties: string[];
  status: 'Active' | 'Invited' | 'Suspended';
  lastActive: string;
}

export interface ActivityEvent {
  id: string;
  type: 'Check-in' | 'Payment' | 'Notice' | 'Complaint';
  title: string;
  description: string;
  time: string;
}
