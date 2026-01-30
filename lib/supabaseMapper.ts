import {
  AppNotification,
  Booking,
  Conversation,
  Customer,
  IncidentReport,
  Invoice,
  Message,
  Transaction,
  Vehicle,
  Checklist,
  VehicleCondition,
  IncidentAttachment,
} from '../types';

export type CustomerRow = {
  id: string;
  name: string | null;
  avatar_url?: string | null;
  address: string | null;
  dob: string | null;
  email: string | null;
  phone: string | null;
  license_number: string | null;
  license_expiry: string | null;
  emergency_contact_name: string | null;
  emergency_contact_number: string | null;
  license_front: string | null;
  license_back: string | null;
  status: 'Active' | 'Inactive' | null;
  created_at: string | null;
  toll_details: Customer['tollDetails'] | null;
  payment_preference: Customer['paymentPreference'] | null;
  card_details: Customer['cardDetails'] | null;
  bank_details: Customer['bankDetails'] | null;
};

export type VehicleRow = {
  id: string;
  year: number | null;
  make: string | null;
  model: string | null;
  colour: string | null;
  body_type: string | null;
  registration: string | null;
  vin: string | null;
  odometer: number | null;
  status: 'Available' | 'Rented' | 'Maintenance' | null;
  images: string[] | null;
  rego_expiry_date: string | null;
  rego_document_url: string | null;
  pink_slip_url: string | null;
  insurer: string | null;
  insurance_expiry_date: string | null;
  policy_number: string | null;
  insurance_document_url: string | null;
  transmission: string | null;
  fuel_type: string | null;
  seats: number | null;
  description: string | null;
  daily_rate: number | null;
  security_deposit: number | null;
  conditions: VehicleCondition[] | null;
  created_at: string | null;
  updated_at: string | null;
};

export type BookingRow = {
  id: string;
  customer_id: string | null;
  customer_name: string | null;
  customer_mobile: string | null;
  customer_email: string | null;
  customer_dob: string | null;
  customer_address: string | null;
  customer_license_no: string | null;
  customer_license_expiry: string | null;
  emergency_contact_name: string | null;
  emergency_contact_number: string | null;
  vehicle_id: string | null;
  car_model: string | null;
  car_year: number | null;
  car_make: string | null;
  car_colour: string | null;
  car_body_type: string | null;
  car_registration: string | null;
  car_vin: string | null;
  car_odometer: number | null;
  start_date: string | null;
  end_date: string | null;
  status: Booking['status'] | null;
  agreement_type: string | null;
  weekly_fee: number | null;
  bond: number | null;
  insurance_excess: number | null;
  age_excess: number | null;
  total_amount: number | null;
  toll_provider: string | null;
  toll_account_name: string | null;
  toll_account_no: string | null;
  toll_tag_no: string | null;
  payment_method: Booking['paymentMethod'] | null;
  card_details: Booking['cardDetails'] | null;
  bank_details: Booking['bankDetails'] | null;
  checklist: Checklist | null;
  conditions: VehicleCondition[] | null;
  notes: string | null;
  created_at: string | null;
};

export type InvoiceRow = {
  id: string;
  booking_id: string | null;
  customer_id: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_address: string | null;
  customer_phone: string | null;
  issue_date: string | null;
  due_date: string | null;
  amount: number | null;
  status: Invoice['status'] | null;
  line_items: Invoice['lineItems'] | null;
  tax_rate: number | null;
  discount: number | null;
  notes: string | null;
  payment_instructions: string | null;
  created_at: string | null;
};

export type TransactionRow = {
  id: string;
  date: string | null;
  customer_id: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  amount: number | null;
  currency: string | null;
  status: Transaction['status'] | null;
  method: string | null;
  reference_type: Transaction['referenceType'] | null;
  reference_id: string | null;
  provider_ref: string | null;
  notes: string | null;
  attachment_url: string | null;
  received_by: string | null;
  created_at: string | null;
};

export type IncidentReportRow = {
  id: string;
  source: IncidentReport['source'];
  title: string | null;
  type: IncidentReport['type'];
  status: IncidentReport['status'] | null;
  severity: IncidentReport['severity'] | null;
  incident_date: string | null;
  reported_at: string | null;
  description: string | null;
  vehicle_id: string | null;
  vehicle_rego: string | null;
  agreement_id: string | null;
  hirer_id: string | null;
  hirer_name: string | null;
  location: string | null;
  cost_estimate: number | null;
  attachments: IncidentAttachment[] | null;
  admin_notes: string | null;
  resolution_summary: string | null;
  resolved_at: string | null;
  is_drivable: boolean | null;
  damage_areas: string[] | null;
  police_report_number: string | null;
  toll_provider: string | null;
  trip_date_time: string | null;
  created_at: string | null;
  updated_at: string | null;
  is_other_driver_faulty: boolean | null;
  other_driver_name: string | null;
  other_driver_license_front: string | null;
  other_driver_license_back: string | null;
  other_driver_damage_attachments: IncidentAttachment[] | null;
};

export type ConversationRow = {
  id: string;
  participant_name: string | null;
  last_message: string | null;
  time: string | null;
  unread_count: number | null;
  avatar: string | null;
  created_at: string | null;
};

export type MessageRow = {
  id: string;
  conversation_id: string | null;
  sender_id: string | null;
  sender_name: string | null;
  text: string | null;
  timestamp: string | null;
  is_me: boolean | null;
  created_at: string | null;
};

export type NotificationRow = {
  id: string;
  title: string | null;
  description: string | null;
  timestamp: string | null;
  is_read: boolean | null;
  link: string | null;
  type: AppNotification['type'] | null;
  created_at: string | null;
};

export const mapCustomerRow = (row: CustomerRow): Customer => ({
  id: row.id,
  name: row.name ?? 'Unknown',
  avatarUrl: row.avatar_url ?? undefined,
  address: row.address ?? '',
  dob: row.dob ?? '',
  email: row.email ?? '',
  phone: row.phone ?? '',
  licenseNumber: row.license_number ?? '',
  licenseExpiry: row.license_expiry ?? '',
  emergencyContactName: row.emergency_contact_name ?? '',
  emergencyContactNumber: row.emergency_contact_number ?? '',
  licenseFront: row.license_front ?? undefined,
  licenseBack: row.license_back ?? undefined,
  status: row.status ?? 'Active',
  createdAt: row.created_at ?? '',
  tollDetails: row.toll_details ?? undefined,
  paymentPreference: row.payment_preference ?? undefined,
  cardDetails: row.card_details ?? undefined,
  bankDetails: row.bank_details ?? undefined,
});

export const mapVehicleRow = (row: VehicleRow): Vehicle => ({
  id: row.id,
  year: row.year ? String(row.year) : '',
  make: row.make ?? '',
  model: row.model ?? '',
  colour: row.colour ?? '',
  bodyType: row.body_type ?? '',
  registration: row.registration ?? '',
  vin: row.vin ?? '',
  odometer: row.odometer ?? 0,
  status: row.status ?? 'Available',
  images: row.images ?? undefined,
  regoExpiryDate: row.rego_expiry_date ?? undefined,
  regoDocumentUrl: row.rego_document_url ?? undefined,
  pinkSlipUrl: row.pink_slip_url ?? undefined,
  insurer: row.insurer ?? undefined,
  insuranceExpiryDate: row.insurance_expiry_date ?? undefined,
  policyNumber: row.policy_number ?? undefined,
  insuranceDocumentUrl: row.insurance_document_url ?? undefined,
  transmission: row.transmission ?? undefined,
  fuelType: row.fuel_type ?? undefined,
  seats: row.seats ?? undefined,
  description: row.description ?? undefined,
  dailyRate: row.daily_rate ?? undefined,
  securityDeposit: row.security_deposit ?? undefined,
  conditions: row.conditions ?? undefined,
  createdAt: row.created_at ?? undefined,
  updatedAt: row.updated_at ?? undefined,
});

export const mapBookingRow = (row: BookingRow): Booking => ({
  id: row.id,
  customerId: row.customer_id ?? '',
  customerName: row.customer_name ?? '',
  customerMobile: row.customer_mobile ?? undefined,
  customerEmail: row.customer_email ?? undefined,
  customerDOB: row.customer_dob ?? undefined,
  customerAddress: row.customer_address ?? undefined,
  customerLicenseNo: row.customer_license_no ?? undefined,
  customerLicenseExpiry: row.customer_license_expiry ?? undefined,
  emergencyContactName: row.emergency_contact_name ?? undefined,
  emergencyContactNumber: row.emergency_contact_number ?? undefined,
  vehicleId: row.vehicle_id ?? '',
  carModel: row.car_model ?? '',
  carYear: row.car_year ? String(row.car_year) : undefined,
  carMake: row.car_make ?? undefined,
  carColour: row.car_colour ?? undefined,
  carBodyType: row.car_body_type ?? undefined,
  carRegistration: row.car_registration ?? undefined,
  carVIN: row.car_vin ?? undefined,
  carOdometer: row.car_odometer ?? undefined,
  startDate: row.start_date ?? '',
  endDate: row.end_date ?? '',
  status: row.status ?? 'Pending',
  agreementType: row.agreement_type ?? '',
  weeklyFee: row.weekly_fee ?? 0,
  bond: row.bond ?? 0,
  insuranceExcess: row.insurance_excess ?? 0,
  ageExcess: row.age_excess ?? 0,
  totalAmount: row.total_amount ?? 0,
  tollProvider: row.toll_provider ?? undefined,
  tollAccountName: row.toll_account_name ?? undefined,
  tollAccountNo: row.toll_account_no ?? undefined,
  tollTagNo: row.toll_tag_no ?? undefined,
  paymentMethod: row.payment_method ?? 'Card',
  cardDetails: row.card_details ?? undefined,
  bankDetails: row.bank_details ?? undefined,
  checklist: row.checklist ?? undefined,
  conditions: row.conditions ?? undefined,
  notes: row.notes ?? undefined,
  createdAt: row.created_at ?? '',
});

export const mapInvoiceRow = (row: InvoiceRow): Invoice => ({
  id: row.id,
  bookingId: row.booking_id ?? '',
  customerId: row.customer_id ?? '',
  customerName: row.customer_name ?? '',
  customerEmail: row.customer_email ?? undefined,
  customerAddress: row.customer_address ?? undefined,
  customerPhone: row.customer_phone ?? undefined,
  issueDate: row.issue_date ?? '',
  dueDate: row.due_date ?? '',
  amount: row.amount ?? 0,
  status: row.status ?? 'Unpaid',
  lineItems: row.line_items ?? undefined,
  taxRate: row.tax_rate ?? undefined,
  discount: row.discount ?? undefined,
  notes: row.notes ?? undefined,
  paymentInstructions: row.payment_instructions ?? undefined,
});

export const mapTransactionRow = (row: TransactionRow): Transaction => ({
  id: row.id,
  date: row.date ?? '',
  customerId: row.customer_id ?? '',
  customerName: row.customer_name ?? '',
  customerEmail: row.customer_email ?? undefined,
  customerPhone: row.customer_phone ?? undefined,
  amount: row.amount ?? 0,
  currency: row.currency ?? 'AUD',
  status: row.status ?? 'Pending',
  method: row.method ?? '',
  referenceType: row.reference_type ?? 'Invoice',
  referenceId: row.reference_id ?? '',
  providerRef: row.provider_ref ?? undefined,
  notes: row.notes ?? undefined,
  attachmentUrl: row.attachment_url ?? undefined,
  receivedBy: row.received_by ?? undefined,
});

export const mapIncidentRow = (row: IncidentReportRow): IncidentReport => ({
  id: row.id,
  source: row.source,
  title: row.title ?? '',
  type: row.type,
  status: row.status ?? 'Open',
  severity: row.severity ?? 'Low',
  date: row.incident_date ?? '',
  reportedAt: row.reported_at ?? '',
  description: row.description ?? '',
  vehicleId: row.vehicle_id ?? undefined,
  vehicleRego: row.vehicle_rego ?? undefined,
  agreementId: row.agreement_id ?? undefined,
  hirerId: row.hirer_id ?? undefined,
  hirerName: row.hirer_name ?? undefined,
  location: row.location ?? undefined,
  costEstimate: row.cost_estimate ?? undefined,
  attachments: row.attachments ?? undefined,
  adminNotes: row.admin_notes ?? undefined,
  resolutionSummary: row.resolution_summary ?? undefined,
  resolvedAt: row.resolved_at ?? undefined,
  isDrivable: row.is_drivable ?? undefined,
  damageAreas: row.damage_areas ?? undefined,
  policeReportNumber: row.police_report_number ?? undefined,
  tollProvider: row.toll_provider ?? undefined,
  tripDateTime: row.trip_date_time ?? undefined,
  createdAt: row.created_at ?? '',
  updatedAt: row.updated_at ?? '',
  isOtherDriverFaulty: row.is_other_driver_faulty ?? undefined,
  otherDriverName: row.other_driver_name ?? undefined,
  otherDriverLicenseFront: row.other_driver_license_front ?? undefined,
  otherDriverLicenseBack: row.other_driver_license_back ?? undefined,
  otherDriverDamageAttachments: row.other_driver_damage_attachments ?? undefined,
});

export const mapConversationRow = (row: ConversationRow): Conversation => ({
  id: row.id,
  participantName: row.participant_name ?? 'Unknown',
  lastMessage: row.last_message ?? '',
  time: row.time ?? '',
  unreadCount: row.unread_count ?? 0,
  avatar: row.avatar ?? undefined,
});

export const mapMessageRow = (row: MessageRow): Message => ({
  id: row.id,
  senderId: row.sender_id ?? '',
  senderName: row.sender_name ?? '',
  text: row.text ?? '',
  timestamp: row.timestamp ?? '',
  isMe: row.is_me ?? false,
});

export const mapNotificationRow = (row: NotificationRow): AppNotification => ({
  id: row.id,
  title: row.title ?? '',
  description: row.description ?? '',
  timestamp: row.timestamp ?? '',
  isRead: row.is_read ?? false,
  link: row.link ?? undefined,
  type: row.type ?? 'info',
});
