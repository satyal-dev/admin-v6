
export interface Customer {
  id: string;
  name: string;
  address: string;
  dob: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseExpiry: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  licenseFront?: string; 
  licenseBack?: string;  
  status: 'Active' | 'Inactive';
  createdAt: string;
  tollDetails?: {
    provider: string;
    accountNo: string;
    tagNo: string;
  };
  paymentPreference?: 'Card' | 'Bank';
  cardDetails?: {
    type: string;
    holderName: string;
    number: string;
    expiry: string;
    cvc: string;
  };
  bankDetails?: {
    holderName: string;
    bankName: string;
    branch: string;
    bsb: string;
    accountNo: string;
  };
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export interface Conversation {
  id: string;
  participantName: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  avatar?: string;
}

export interface Vehicle {
  id: string;
  year: string;
  make: string;
  model: string;
  colour: string;
  bodyType: string;
  registration: string;
  vin: string;
  odometer: number;
  status: 'Available' | 'Rented' | 'Maintenance';
  images?: string[];
  // New Registration & Insurance Fields
  regoExpiryDate?: string;
  regoDocumentUrl?: string;
  pinkSlipUrl?: string;
  insurer?: string;
  insuranceExpiryDate?: string;
  policyNumber?: string;
  insuranceDocumentUrl?: string;
}

export interface Checklist {
  frontPassengerMat: boolean;
  frontDriverMat: boolean;
  rearPassengerMat: boolean;
  trunkMat: boolean;
  trunkLiner: boolean;
  automaticSunshade: boolean;
  carKey: boolean;
  dashcam: boolean;
  frontLeftDamaged: boolean;
  frontRightDamaged: boolean;
  rearLeftDamaged: boolean;
  rearRightDamaged: boolean;
  notes?: string;
}

export interface VehicleCondition {
  partName: string;
  condition: string;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerMobile?: string;
  customerEmail?: string;
  customerDOB?: string;
  customerAddress?: string;
  customerLicenseNo?: string;
  customerLicenseExpiry?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  vehicleId: string;
  carModel: string;
  carYear?: string;
  carMake?: string;
  carColour?: string;
  carBodyType?: string;
  carRegistration?: string;
  carVIN?: string;
  carOdometer?: number;
  startDate: string;
  endDate: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  agreementType: string;
  weeklyFee: number;
  bond: number;
  insuranceExcess: number;
  ageExcess: number;
  totalAmount: number;
  tollProvider?: string;
  tollAccountName?: string;
  tollAccountNo?: string;
  tollTagNo?: string;
  paymentMethod: 'Card' | 'Bank';
  cardDetails?: {
    type: string;
    holderName: string;
    number: string;
    expiry: string;
    cvc: string;
  };
  bankDetails?: {
    holderName: string;
    bankName: string;
    branch: string;
    bsb: string;
    accountNo: string;
  };
  checklist?: Checklist;
  conditions?: VehicleCondition[];
  notes?: string;
  createdAt: string;
}

export interface InvoiceLineItem {
  description: string;
  qty: number;
  rate: number;
}

export interface Invoice {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerAddress?: string;
  customerPhone?: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  lineItems?: InvoiceLineItem[];
  taxRate?: number;
  discount?: number;
  notes?: string;
  paymentInstructions?: string;
}

export interface Transaction {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  amount: number;
  currency: string;
  status: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  method: string; 
  referenceType: 'Invoice' | 'Agreement' | 'Bond';
  referenceId: string;
  providerRef?: string;
  notes?: string;
  attachmentUrl?: string;
  receivedBy?: string;
}

export type IncidentReportSource = 'portal' | 'admin';
export type IncidentReportType = 'Accident' | 'Damage' | 'Theft' | 'Toll' | 'Maintenance' | 'Other';
export type IncidentReportStatus = 'Open' | 'In Review' | 'Resolved' | 'Closed';
export type IncidentSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface IncidentAttachment {
  url: string;
  type: 'image' | 'video';
  filename: string;
  size?: number;
  createdAt: string;
}

export interface IncidentReport {
  id: string;
  source: IncidentReportSource;
  title: string;
  type: IncidentReportType;
  status: IncidentReportStatus;
  severity: IncidentSeverity;
  date: string; // incidentDate
  reportedAt: string;
  description: string;
  vehicleId?: string;
  vehicleRego?: string;
  agreementId?: string;
  hirerId?: string;
  hirerName?: string;
  location?: string;
  costEstimate?: number;
  attachments?: IncidentAttachment[];
  adminNotes?: string;
  resolutionSummary?: string;
  resolvedAt?: string;
  isDrivable?: boolean;
  damageAreas?: string[];
  policeReportNumber?: string;
  tollProvider?: string;
  tripDateTime?: string;
  createdAt: string;
  updatedAt: string;
  // New Third Party Fault Fields
  isOtherDriverFaulty?: boolean;
  otherDriverName?: string;
  otherDriverLicenseFront?: string;
  otherDriverLicenseBack?: string;
  otherDriverDamageAttachments?: IncidentAttachment[];
}

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export interface Metric {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  link?: string;
  type: 'info' | 'warning' | 'error' | 'success';
}
