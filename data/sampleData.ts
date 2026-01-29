
import { Customer, Booking, Invoice, Vehicle, Transaction, IncidentReport } from '../types';

export const CUSTOMERS: Customer[] = [
  { 
    id: 'CUST-001', 
    name: 'John Doe', 
    address: '123 Sydney St, NSW 2000',
    dob: '1990-05-15',
    email: 'john@example.com', 
    phone: '0450 111 222', 
    licenseNumber: 'DL-12345678', 
    licenseExpiry: '2028-10-01',
    emergencyContactName: 'Jane Doe',
    emergencyContactNumber: '0450 999 888',
    status: 'Active', 
    createdAt: '2023-10-01' 
  },
  { 
    id: 'CUST-002', 
    name: 'Jane Smith', 
    address: '45 Macquarie Rd, NSW 2150',
    dob: '1985-12-20',
    email: 'jane@example.com', 
    phone: '0450 333 444', 
    licenseNumber: 'DL-87654321', 
    licenseExpiry: '2026-05-12',
    emergencyContactName: 'Robert Smith',
    emergencyContactNumber: '0450 777 666',
    status: 'Active', 
    createdAt: '2023-10-15' 
  },
];

export const VEHICLES: Vehicle[] = [
  {
    id: 'VEH-001',
    year: '2023',
    make: 'Tesla',
    model: 'Model 3',
    colour: 'Pearl White',
    bodyType: 'Sedan',
    registration: 'TNB-001',
    vin: '5YJ3E1EB7PF000000',
    odometer: 15420,
    status: 'Rented'
  },
  {
    id: 'VEH-002',
    year: '2022',
    make: 'Mercedes-Benz',
    model: 'C-Class',
    colour: 'Obsidian Black',
    bodyType: 'Sedan',
    registration: 'TNB-002',
    vin: 'WDD2050421R000000',
    odometer: 28100,
    status: 'Available'
  }
];

export const BOOKINGS: Booking[] = [
  { 
    id: 'BK-1001', 
    customerId: 'CUST-001', 
    customerName: 'John Doe', 
    vehicleId: 'VEH-001',
    carModel: 'Tesla Model 3', 
    startDate: '2024-03-20', 
    endDate: '2024-03-25', 
    status: 'Completed', 
    agreementType: 'Long-term Lease',
    weeklyFee: 750,
    bond: 1500,
    insuranceExcess: 1500,
    ageExcess: 500,
    totalAmount: 750,
    paymentMethod: 'Card',
    createdAt: '2024-03-20T10:00:00Z'
  },
];

export const INCIDENTS: IncidentReport[] = [
  {
    id: 'INC-7001',
    source: 'admin',
    title: 'Front Bumper Scuff',
    type: 'Damage',
    status: 'Open',
    severity: 'Low',
    date: '2024-03-22',
    reportedAt: '2024-03-22T14:30:00Z',
    description: 'Minor scuff identified on the front passenger side bumper during weekly check. Likely curb rash.',
    vehicleId: 'VEH-001',
    vehicleRego: 'TNB-001',
    agreementId: 'BK-1001',
    hirerId: 'CUST-001',
    hirerName: 'John Doe',
    location: 'Driveway, 123 Sydney St',
    costEstimate: 250,
    createdAt: '2024-03-22T14:30:00Z',
    updatedAt: '2024-03-22T14:30:00Z'
  },
  {
    id: 'INC-7002',
    source: 'portal',
    title: 'M5 Toll Dispute',
    type: 'Toll',
    status: 'In Review',
    severity: 'Medium',
    date: '2024-03-24',
    reportedAt: '2024-03-24T09:15:00Z',
    description: 'Hirer claims the toll was charged twice for the same exit. Requires investigation with Linkt.',
    vehicleId: 'VEH-001',
    vehicleRego: 'TNB-001',
    agreementId: 'BK-1001',
    hirerId: 'CUST-001',
    hirerName: 'John Doe',
    createdAt: '2024-03-24T09:15:00Z',
    updatedAt: '2024-03-24T10:00:00Z'
  }
];

export const INVOICES: Invoice[] = [
  { id: 'INV-2001', bookingId: 'BK-1001', customerId: 'CUST-001', customerName: 'John Doe', issueDate: '2024-03-25', dueDate: '2024-04-01', amount: 750, status: 'Paid' },
];

export const TRANSACTIONS: Transaction[] = [
  {
    id: 'TXN-9001',
    date: '2024-03-25T10:15:00Z',
    customerId: 'CUST-001',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    amount: 750.00,
    currency: 'AUD',
    status: 'Paid',
    method: 'Card',
    referenceType: 'Invoice',
    referenceId: 'INV-2001',
    providerRef: 'pi_3Kj4L9mN2OpQ1RsT',
    notes: 'Weekly rental payment for Tesla Model 3'
  },
  {
    id: 'TXN-9002',
    date: '2024-03-20T09:00:00Z',
    customerId: 'CUST-001',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    amount: 1500.00,
    currency: 'AUD',
    status: 'Paid',
    method: 'Card',
    referenceType: 'Bond',
    referenceId: 'BK-1001',
    providerRef: 'pi_9LmN8OpQ7RsT6UvW',
    notes: 'Security bond deposit'
  },
];