export type PropertyStatus = 'Active' | 'Setup' | 'Paused';
export type RoomType = 'Single' | 'Double' | 'Triple' | 'Dormitory';
export type BedStatus = 'Available' | 'Occupied' | 'Maintenance' | 'Reserved';
export type LedgerType = 'Rent' | 'Utility' | 'Maintenance';
export type LedgerStatus = 'Paid' | 'Pending' | 'Due';

export interface Property {
  id: string;
  name: string;
  city: string;
  address: string;
  manager: string;
  floors: number;
  rooms: number;
  occupancy: number;
  monthlyRevenue: number;
  status: PropertyStatus;
  createdAt: string;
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
}

export interface Bed {
  id: string;
  propertyId: string;
  propertyName: string;
  roomNumber: string;
  label: string;
  status: BedStatus;
  tenantName?: string;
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
  name: string;
  city: string;
  address: string;
  manager: string;
  floors: number;
  monthlyRent: number;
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
}

export interface GatePass {
  id: string;
  tenantName: string;
  propertyName: string;
  type: 'Vacating' | 'Overnight' | 'Day pass';
  requestedDate: string;
  status: 'Pending' | 'Approved' | 'Audited';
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
}

export type StaffRole = 'Admin' | 'Branch manager' | 'Warden' | 'Maintenance';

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
