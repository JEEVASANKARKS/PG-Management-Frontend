import { ActivityEvent, AdminSnapshot, Bed, Expense, GatePass, InventoryAsset, LedgerEntry, MaintenanceTicket, MenuDay, Property, RentBill, Room, StaffMember, Tenant, Visitor } from '../models/pg.models';

export const MOCK_PROPERTIES: Property[] = [
  {
    id: 'property-1',
    name: 'Nestoria Koramangala',
    city: 'Bengaluru',
    address: '18th Main Road, Koramangala 5th Block',
    manager: 'Aarav Mehta',
    floors: 4,
    rooms: 38,
    occupancy: 91,
    monthlyRevenue: 584000,
    status: 'Active',
    createdAt: '2024-06-18'
  },
  {
    id: 'property-2',
    name: 'Olive House Indiranagar',
    city: 'Bengaluru',
    address: '100 Feet Road, Indiranagar',
    manager: 'Diya Shah',
    floors: 3,
    rooms: 26,
    occupancy: 84,
    monthlyRevenue: 392500,
    status: 'Active',
    createdAt: '2024-09-03'
  },
  {
    id: 'property-3',
    name: 'The Brick House HSR',
    city: 'Bengaluru',
    address: '27th Main, Sector 2, HSR Layout',
    manager: 'Kabir Rao',
    floors: 2,
    rooms: 18,
    occupancy: 68,
    monthlyRevenue: 218000,
    status: 'Setup',
    createdAt: '2025-01-21'
  }
];

export const MOCK_ROOMS: Room[] = [
  { id: 'room-101', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 1, number: '101', type: 'Single', rent: 18000, totalBeds: 1, occupiedBeds: 1, maintenanceBeds: 0 },
  { id: 'room-102', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 1, number: '102', type: 'Double', rent: 13500, totalBeds: 2, occupiedBeds: 1, maintenanceBeds: 0 },
  { id: 'room-103', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 1, number: '103', type: 'Triple', rent: 10500, totalBeds: 3, occupiedBeds: 3, maintenanceBeds: 0 },
  { id: 'room-201', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 2, number: '201', type: 'Double', rent: 13500, totalBeds: 2, occupiedBeds: 2, maintenanceBeds: 0 },
  { id: 'room-202', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 2, number: '202', type: 'Triple', rent: 10500, totalBeds: 3, occupiedBeds: 2, maintenanceBeds: 1 },
  { id: 'room-301', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 3, number: '301', type: 'Single', rent: 18000, totalBeds: 1, occupiedBeds: 0, maintenanceBeds: 0 },
  { id: 'room-302', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 3, number: '302', type: 'Double', rent: 13500, totalBeds: 2, occupiedBeds: 2, maintenanceBeds: 0 },
  { id: 'room-401', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', floor: 4, number: '401', type: 'Triple', rent: 10500, totalBeds: 3, occupiedBeds: 2, maintenanceBeds: 0 },
  { id: 'room-501', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', floor: 1, number: '101', type: 'Double', rent: 14500, totalBeds: 2, occupiedBeds: 2, maintenanceBeds: 0 },
  { id: 'room-502', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', floor: 2, number: '201', type: 'Single', rent: 19000, totalBeds: 1, occupiedBeds: 1, maintenanceBeds: 0 },
  { id: 'room-503', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', floor: 3, number: '301', type: 'Triple', rent: 11000, totalBeds: 3, occupiedBeds: 2, maintenanceBeds: 0 },
  { id: 'room-601', propertyId: 'property-3', propertyName: 'The Brick House HSR', floor: 1, number: '101', type: 'Double', rent: 12000, totalBeds: 2, occupiedBeds: 1, maintenanceBeds: 0 },
  { id: 'room-602', propertyId: 'property-3', propertyName: 'The Brick House HSR', floor: 2, number: '201', type: 'Dormitory', rent: 8500, totalBeds: 4, occupiedBeds: 2, maintenanceBeds: 0 }
];

export const MOCK_BEDS: Bed[] = [
  { id: 'bed-101-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '101', label: 'A', status: 'Occupied', tenantName: 'Rohan Kapoor' },
  { id: 'bed-102-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '102', label: 'A', status: 'Occupied', tenantName: 'Nikhil Jain' },
  { id: 'bed-102-b', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '102', label: 'B', status: 'Available' },
  { id: 'bed-103-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '103', label: 'A', status: 'Occupied', tenantName: 'Arjun Sinha' },
  { id: 'bed-103-b', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '103', label: 'B', status: 'Occupied', tenantName: 'Ishita Sen' },
  { id: 'bed-103-c', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '103', label: 'C', status: 'Occupied', tenantName: 'Maya Menon' },
  { id: 'bed-201-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '201', label: 'A', status: 'Occupied', tenantName: 'Vikram Sood' },
  { id: 'bed-201-b', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '201', label: 'B', status: 'Occupied', tenantName: 'Naina Kapoor' },
  { id: 'bed-202-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '202', label: 'A', status: 'Occupied', tenantName: 'Aditya Bose' },
  { id: 'bed-202-b', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '202', label: 'B', status: 'Maintenance' },
  { id: 'bed-202-c', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '202', label: 'C', status: 'Occupied', tenantName: 'Zoya Khan' },
  { id: 'bed-301-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '301', label: 'A', status: 'Available' },
  { id: 'bed-302-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '302', label: 'A', status: 'Occupied', tenantName: 'Vivek Nair' },
  { id: 'bed-302-b', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '302', label: 'B', status: 'Occupied', tenantName: 'Meera Iyer' },
  { id: 'bed-401-a', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '401', label: 'A', status: 'Occupied', tenantName: 'Sahil Agarwal' },
  { id: 'bed-401-b', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '401', label: 'B', status: 'Occupied', tenantName: 'Neha Thomas' },
  { id: 'bed-401-c', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '401', label: 'C', status: 'Available' },
  { id: 'bed-o101-a', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '101', label: 'A', status: 'Occupied', tenantName: 'Ananya Das' },
  { id: 'bed-o101-b', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '101', label: 'B', status: 'Occupied', tenantName: 'Rahul Verma' },
  { id: 'bed-o201-a', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '201', label: 'A', status: 'Occupied', tenantName: 'Sana Yusuf' },
  { id: 'bed-o301-a', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '301', label: 'A', status: 'Occupied', tenantName: 'Aman Gupta' },
  { id: 'bed-o301-b', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '301', label: 'B', status: 'Occupied', tenantName: 'Pooja Rao' },
  { id: 'bed-o301-c', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '301', label: 'C', status: 'Available' },
  { id: 'bed-h101-a', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '101', label: 'A', status: 'Occupied', tenantName: 'Karan Malhotra' },
  { id: 'bed-h101-b', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '101', label: 'B', status: 'Available' },
  { id: 'bed-h201-a', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '201', label: 'A', status: 'Reserved', tenantName: 'Incoming tenant' },
  { id: 'bed-h201-b', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '201', label: 'B', status: 'Occupied', tenantName: 'Dev Patel' },
  { id: 'bed-h201-c', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '201', label: 'C', status: 'Available' },
  { id: 'bed-h201-d', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '201', label: 'D', status: 'Available' }
];

export const MOCK_LEDGER: LedgerEntry[] = [
  { id: 'ledger-1', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', type: 'Rent', description: 'October rent collection', amount: 584000, date: '2025-10-01', status: 'Paid' },
  { id: 'ledger-2', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', type: 'Rent', description: 'October rent collection', amount: 392500, date: '2025-10-01', status: 'Paid' },
  { id: 'ledger-3', propertyId: 'property-3', propertyName: 'The Brick House HSR', type: 'Rent', description: 'October rent collection', amount: 218000, date: '2025-10-02', status: 'Pending' },
  { id: 'ledger-4', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', type: 'Utility', description: 'Electricity and water - September', amount: 68400, date: '2025-09-28', status: 'Paid' },
  { id: 'ledger-5', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', type: 'Utility', description: 'Electricity and water - September', amount: 42600, date: '2025-09-28', status: 'Due' },
  { id: 'ledger-6', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', type: 'Maintenance', description: 'Lift annual service', amount: 18500, date: '2025-09-24', status: 'Paid' }
];

const primaryMockTenants: Tenant[] = [
  { id: 'tenant-1', name: 'Rohan Kapoor', email: 'rohan@example.com', phone: '+91 98765 43210', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '101', bedLabel: 'A', moveInDate: '2025-04-12', monthlyRent: 18000, deposit: 36000, depositStatus: 'Paid', kycStatus: 'Verified', agreementAccepted: true, emergencyContact: 'Anita Kapoor · +91 98765 00001', permanentAddress: 'Jaipur, Rajasthan', status: 'Active', photoName: 'rohan-kapoor.jpg', kycDocument: { type: 'Aadhaar', number: 'XXXX-XXXX-2814', fileName: 'rohan-aadhaar.pdf', status: 'Verified' } },
  { id: 'tenant-2', name: 'Nikhil Jain', email: 'nikhil@example.com', phone: '+91 99887 11223', propertyId: 'property-1', propertyName: 'Nestoria Koramangala', roomNumber: '102', bedLabel: 'A', moveInDate: '2025-07-01', monthlyRent: 13500, deposit: 27000, depositStatus: 'Paid', kycStatus: 'Pending', agreementAccepted: false, emergencyContact: 'Suresh Jain · +91 99887 00002', permanentAddress: 'Indore, Madhya Pradesh', status: 'Active', photoName: 'nikhil-jain.jpg', kycDocument: { type: 'PAN', number: 'XXXXX1234X', fileName: 'nikhil-pan.jpg', status: 'Pending' } },
  { id: 'tenant-3', name: 'Ananya Das', email: 'ananya@example.com', phone: '+91 91234 56789', propertyId: 'property-2', propertyName: 'Olive House Indiranagar', roomNumber: '101', bedLabel: 'A', moveInDate: '2024-12-15', monthlyRent: 14500, deposit: 29000, depositStatus: 'Refund due', kycStatus: 'Verified', agreementAccepted: true, emergencyContact: 'Mita Das · +91 91234 00003', permanentAddress: 'Kolkata, West Bengal', status: 'Notice', kycDocument: { type: 'Passport', number: 'PXXXX4102', fileName: 'ananya-passport.pdf', status: 'Verified' } },
  { id: 'tenant-4', name: 'Karan Malhotra', email: 'karan@example.com', phone: '+91 90000 12345', propertyId: 'property-3', propertyName: 'The Brick House HSR', roomNumber: '101', bedLabel: 'A', moveInDate: '2025-09-08', monthlyRent: 12000, deposit: 24000, depositStatus: 'Pending', kycStatus: 'Verified', agreementAccepted: true, emergencyContact: 'Pooja Malhotra · +91 90000 00004', permanentAddress: 'Chandigarh', status: 'Active', kycDocument: { type: 'Aadhaar', number: 'XXXX-XXXX-7721', fileName: 'karan-aadhaar.pdf', status: 'Verified' } }
];

const occupiedBedTenants: Tenant[] = MOCK_BEDS
  .filter((bed): bed is Bed & { tenantName: string } =>
    bed.status === 'Occupied' &&
    typeof bed.tenantName === 'string' &&
    !primaryMockTenants.some((tenant) => tenant.name === bed.tenantName))
  .map((bed, index) => {
    const name = bed.tenantName;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const property = MOCK_PROPERTIES.find((item) => item.id === bed.propertyId);
    const room = MOCK_ROOMS.find((item) => item.propertyId === bed.propertyId && item.number === bed.roomNumber);
    const monthlyRent = bed.monthlyRent ?? room?.rent ?? 12000;
    const documentSuffix = String(3000 + index).slice(-4);
    const phoneSuffix = String(10000 + index);
    return {
      id: `tenant-${bed.id}`,
      name,
      email: `${slug}@example.com`,
      phone: `+91 90000 ${phoneSuffix}`,
      propertyId: bed.propertyId,
      propertyName: bed.propertyName,
      roomNumber: bed.roomNumber,
      bedLabel: bed.label,
      moveInDate: '2025-01-15',
      monthlyRent,
      deposit: monthlyRent * 2,
      depositStatus: 'Paid',
      kycStatus: 'Verified',
      agreementAccepted: true,
      emergencyContact: `${name.split(' ')[0]}'s emergency contact · +91 90000 ${String(20000 + index)}`,
      permanentAddress: property?.city ?? 'Bengaluru',
      status: 'Active',
      photoName: `${slug}.jpg`,
      kycDocument: {
        type: 'Aadhaar',
        number: `XXXX-XXXX-${documentSuffix}`,
        fileName: `${slug}-aadhaar.pdf`,
        status: 'Verified'
      }
    };
  });

export const MOCK_TENANTS: Tenant[] = [...primaryMockTenants, ...occupiedBedTenants];

export const MOCK_BILLS: RentBill[] = [
  { id: 'bill-1', tenantId: 'tenant-1', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', month: 'October 2025', amount: 18000, dueDate: '2025-10-05', status: 'Paid', transactionRef: 'UPI-928183', baseRent: 17143, electricity: 0, ebIncluded: true, gstIncluded: true, gstRate: 5, gstAmount: 857, totalAmount: 18000 },
  { id: 'bill-2', tenantId: 'tenant-2', tenantName: 'Nikhil Jain', propertyName: 'Nestoria Koramangala', month: 'October 2025', amount: 13500, dueDate: '2025-10-05', status: 'Pending' },
  { id: 'bill-3', tenantId: 'tenant-3', tenantName: 'Ananya Das', propertyName: 'Olive House Indiranagar', month: 'October 2025', amount: 14500, dueDate: '2025-10-05', status: 'Overdue' },
  { id: 'bill-4', tenantId: 'tenant-4', tenantName: 'Karan Malhotra', propertyName: 'The Brick House HSR', month: 'October 2025', amount: 12000, dueDate: '2025-10-05', status: 'Paid', transactionRef: 'UPI-928190' },
  { id: 'bill-5', tenantId: 'tenant-1', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', month: 'August 2026', amount: 20029, dueDate: '2026-08-05', status: 'Paid', transactionRef: 'UPI-760812', baseRent: 18000, electricity: 1075, ebIncluded: false, gstIncluded: false, gstRate: 5, gstAmount: 954, totalAmount: 20029 },
  { id: 'bill-6', tenantId: 'tenant-1', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', month: 'September 2026', amount: 19929, dueDate: '2026-09-05', status: 'Paid', transactionRef: 'UPI-809921', baseRent: 18000, electricity: 980, ebIncluded: false, gstIncluded: false, gstRate: 5, gstAmount: 949, totalAmount: 19929 },
  { id: 'bill-7', tenantId: 'tenant-1', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', month: 'October 2026', amount: 20066, dueDate: '2026-10-05', status: 'Paid', transactionRef: 'UPI-102826', baseRent: 18000, electricity: 1110, ebIncluded: false, gstIncluded: false, gstRate: 5, gstAmount: 956, totalAmount: 20066 },
  { id: 'bill-8', tenantId: 'tenant-1', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', month: 'November 2026', amount: 20202, dueDate: '2026-11-05', status: 'Pending', baseRent: 18000, electricity: 1240, ebIncluded: false, gstIncluded: false, gstRate: 5, gstAmount: 962, totalAmount: 20202 }
];

export const MOCK_EXPENSES: Expense[] = [
  { id: 'expense-1', propertyName: 'Nestoria Koramangala', category: 'Electricity', description: 'Common meter · September', amount: 68400, date: '2025-09-28', status: 'Recorded' },
  { id: 'expense-2', propertyName: 'Olive House Indiranagar', category: 'Wi-Fi', description: 'ACT broadband · October', amount: 12600, date: '2025-10-01', status: 'Recorded' },
  { id: 'expense-3', propertyName: 'All branches', category: 'Salary', description: 'Wardens and maintenance crew', amount: 148000, date: '2025-10-01', status: 'Pending approval' }
];

export const MOCK_TICKETS: MaintenanceTicket[] = [
  { id: 'ticket-1', title: 'Bathroom tap leaking', category: 'Plumbing', propertyName: 'Nestoria Koramangala', roomNumber: '202', raisedBy: 'Zoya Khan', assignedTo: 'Rajesh Kumar', priority: 'High', status: 'In Progress', createdAt: 'Today, 09:24' },
  { id: 'ticket-2', title: 'Wi-Fi drops on third floor', category: 'Wi-Fi', propertyName: 'Olive House Indiranagar', roomNumber: '301', raisedBy: 'Pooja Rao', assignedTo: 'Unassigned', priority: 'Medium', status: 'Open', createdAt: 'Yesterday, 18:40' },
  { id: 'ticket-3', title: 'Dining table repair', category: 'Carpentry', propertyName: 'The Brick House HSR', roomNumber: 'Common area', raisedBy: 'Karan Malhotra', assignedTo: 'Sanjay Singh', priority: 'Low', status: 'Resolved', createdAt: '12 Oct, 11:10' },
  { id: 'ticket-4', title: 'Geyser not heating', category: 'Electrical', propertyName: 'Nestoria Koramangala', roomNumber: '401', raisedBy: 'Neha Thomas', assignedTo: 'Unassigned', priority: 'High', status: 'Open', createdAt: '11 Oct, 15:22' }
];

export const MOCK_MENU: MenuDay[] = [
  { day: 'Mon', date: '13 Oct', breakfast: 'Idli, sambar', lunch: 'Rajma rice, salad', snacks: 'Tea, biscuits', dinner: 'Roti, paneer curry', rating: 4.4, feedbackCount: 18 },
  { day: 'Tue', date: '14 Oct', breakfast: 'Poha, fruit', lunch: 'Veg biryani, raita', snacks: 'Samosa, tea', dinner: 'Dal, jeera rice', rating: 4.1, feedbackCount: 15 },
  { day: 'Wed', date: '15 Oct', breakfast: 'Paratha, curd', lunch: 'Chole, rice, roti', snacks: 'Sprouts chaat', dinner: 'Veg noodles, soup', rating: 4.6, feedbackCount: 22 },
  { day: 'Thu', date: '16 Oct', breakfast: 'Dosa, chutney', lunch: 'Kadhi rice, papad', snacks: 'Sandwich', dinner: 'Mix veg, roti', rating: 4.0, feedbackCount: 12 },
  { day: 'Fri', date: '17 Oct', breakfast: 'Upma, banana', lunch: 'Sambar rice, fryums', snacks: 'Pakoda, tea', dinner: 'Chicken curry / soy curry', rating: 4.8, feedbackCount: 26 },
  { day: 'Sat', date: '18 Oct', breakfast: 'Aloo paratha, curd', lunch: 'Paneer rice, salad', snacks: 'Fruit bowl', dinner: 'Roti, dal fry', rating: 0, feedbackCount: 0 },
  { day: 'Sun', date: '19 Oct', breakfast: 'Puri, bhaji', lunch: 'Special thali', snacks: 'Pakora, tea', dinner: 'Light khichdi', rating: 0, feedbackCount: 0 }
];

export const MOCK_VISITORS: Visitor[] = [
  { id: 'visitor-1', visitorName: 'Amit Kapoor', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', purpose: 'Family visit', entryTime: 'Today, 10:15', status: 'Checked in' },
  { id: 'visitor-2', visitorName: 'Megha Shah', tenantName: 'Ananya Das', propertyName: 'Olive House Indiranagar', purpose: 'Friend', entryTime: 'Today, 08:30', exitTime: 'Today, 11:05', status: 'Checked out' },
  { id: 'visitor-3', visitorName: 'Vikram Rao', tenantName: 'Karan Malhotra', propertyName: 'The Brick House HSR', purpose: 'Family visit', entryTime: 'Expected 18:30', status: 'Expected' }
];

export const MOCK_GATE_PASSES: GatePass[] = [
  { id: 'pass-1', tenantName: 'Ananya Das', propertyName: 'Olive House Indiranagar', type: 'Vacating', requestedDate: '20 Oct 2025', status: 'Pending' },
  { id: 'pass-2', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', type: 'Day pass', requestedDate: '15 Oct 2025', status: 'Approved' },
  { id: 'pass-3', tenantName: 'Karan Malhotra', propertyName: 'The Brick House HSR', type: 'Overnight', requestedDate: '12 Oct 2025', status: 'Audited' }
];

export const MOCK_ASSETS: InventoryAsset[] = [
  { id: 'asset-1', category: 'AC', assetName: 'Split AC · Voltas', propertyName: 'Nestoria Koramangala', roomNumber: '101', serialNumber: 'VT-AC-0192', purchaseDate: '2023-04-12', status: 'In use', lastService: '2025-08-10', nextService: '2025-11-10' },
  { id: 'asset-2', category: 'Geyser', assetName: 'Geyser · AO Smith', propertyName: 'Nestoria Koramangala', roomNumber: '401', serialNumber: 'AO-G-4401', purchaseDate: '2022-09-21', status: 'Repair', lastService: '2025-09-06', nextService: 'On repair' },
  { id: 'asset-3', category: 'Mattress', assetName: 'Orthopedic mattress', propertyName: 'Olive House Indiranagar', roomNumber: '101', serialNumber: 'MAT-0101-A', purchaseDate: '2021-01-15', status: 'Replacement due', lastService: 'N/A', nextService: 'Dec 2025' },
  { id: 'asset-4', category: 'Study table', assetName: 'Study table · Oak', propertyName: 'The Brick House HSR', roomNumber: '101', serialNumber: 'TAB-0101-A', purchaseDate: '2024-02-18', status: 'In use', lastService: '2025-05-12', nextService: '2026-05-12' }
];

export const MOCK_STAFF: StaffMember[] = [
  { id: 'staff-1', name: 'Aarav Mehta', email: 'aarav@pgmanage.app', role: 'Branch manager', assignedProperties: ['Nestoria Koramangala'], status: 'Active', lastActive: 'Now' },
  { id: 'staff-2', name: 'Diya Shah', email: 'diya@pgmanage.app', role: 'Branch manager', assignedProperties: ['Olive House Indiranagar'], status: 'Active', lastActive: '12 min ago' },
  { id: 'staff-3', name: 'Rajesh Kumar', email: 'rajesh@pgmanage.app', role: 'Maintenance', assignedProperties: ['Nestoria Koramangala', 'Olive House Indiranagar'], status: 'Active', lastActive: '34 min ago' },
  { id: 'staff-4', name: 'Sanjay Singh', email: 'sanjay@pgmanage.app', role: 'Warden', assignedProperties: ['The Brick House HSR'], status: 'Invited', lastActive: 'Pending invite' }
];

export const MOCK_ACTIVITIES: ActivityEvent[] = [
  { id: 'activity-1', type: 'Check-in', title: 'New tenant checked in', description: 'Karan Malhotra · The Brick House HSR · Room 101A', time: '18 min ago' },
  { id: 'activity-2', type: 'Payment', title: 'Rent payment received', description: 'Rohan Kapoor paid ₹18,000 for October', time: '42 min ago' },
  { id: 'activity-3', type: 'Complaint', title: 'Maintenance ticket assigned', description: 'Bathroom tap leaking assigned to Rajesh Kumar', time: '1 hr ago' },
  { id: 'activity-4', type: 'Notice', title: 'Vacating notice submitted', description: 'Ananya Das requested move-out on 20 Oct', time: '3 hrs ago' }
];

export const MOCK_ADMIN_SNAPSHOT: AdminSnapshot = {
  properties: MOCK_PROPERTIES,
  rooms: MOCK_ROOMS,
  beds: MOCK_BEDS,
  ledger: MOCK_LEDGER,
  tenants: MOCK_TENANTS,
  bills: MOCK_BILLS,
  expenses: MOCK_EXPENSES,
  tickets: MOCK_TICKETS,
  menu: MOCK_MENU,
  visitors: MOCK_VISITORS,
  gatePasses: MOCK_GATE_PASSES,
  assets: MOCK_ASSETS,
  staff: MOCK_STAFF,
  activities: MOCK_ACTIVITIES
};
