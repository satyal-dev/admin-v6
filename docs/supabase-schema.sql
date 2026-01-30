-- Supabase (Postgres) schema generated from app types and forms.
-- Safe to run multiple times.

-- Enums
do $$ begin
  create type customer_status as enum ('Active', 'Inactive');
exception when duplicate_object then null; end $$;

do $$ begin
  create type vehicle_status as enum ('Available', 'Rented', 'Maintenance');
exception when duplicate_object then null; end $$;

do $$ begin
  create type booking_status as enum ('Confirmed', 'Pending', 'Completed', 'Cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('Card', 'Bank');
exception when duplicate_object then null; end $$;

do $$ begin
  create type invoice_status as enum ('Paid', 'Unpaid', 'Overdue');
exception when duplicate_object then null; end $$;

do $$ begin
  create type transaction_status as enum ('Paid', 'Pending', 'Failed', 'Refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type transaction_reference_type as enum ('Invoice', 'Agreement', 'Bond');
exception when duplicate_object then null; end $$;

do $$ begin
  create type incident_source as enum ('portal', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type incident_type as enum ('Accident', 'Damage', 'Theft', 'Toll', 'Maintenance', 'Other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type incident_status as enum ('Open', 'In Review', 'Resolved', 'Closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type incident_severity as enum ('Low', 'Medium', 'High', 'Critical');
exception when duplicate_object then null; end $$;

do $$ begin
  create type notification_type as enum ('info', 'warning', 'error', 'success');
exception when duplicate_object then null; end $$;

-- Core tables
create table if not exists customers (
  id text primary key,
  name text not null,
  avatar_url text,
  address text,
  dob date,
  email text,
  phone text,
  license_number text,
  license_expiry date,
  emergency_contact_name text,
  emergency_contact_number text,
  license_front text,
  license_back text,
  status customer_status not null default 'Active',
  created_at timestamptz not null default now(),
  toll_details jsonb,
  payment_preference payment_method,
  card_details jsonb,
  bank_details jsonb
);

create table if not exists vehicles (
  id text primary key,
  year integer,
  make text,
  model text,
  colour text,
  body_type text,
  registration text,
  vin text,
  odometer integer,
  status vehicle_status not null default 'Available',
  images text[],
  rego_expiry_date date,
  rego_document_url text,
  pink_slip_url text,
  insurer text,
  insurance_expiry_date date,
  policy_number text,
  insurance_document_url text,
  transmission text,
  fuel_type text,
  seats integer,
  description text,
  daily_rate numeric(12, 2),
  security_deposit numeric(12, 2),
  conditions jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists bookings (
  id text primary key,
  customer_id text references customers(id) on delete set null,
  customer_name text,
  customer_mobile text,
  customer_email text,
  customer_dob date,
  customer_address text,
  customer_license_no text,
  customer_license_expiry date,
  emergency_contact_name text,
  emergency_contact_number text,
  vehicle_id text references vehicles(id) on delete set null,
  car_model text,
  car_year integer,
  car_make text,
  car_colour text,
  car_body_type text,
  car_registration text,
  car_vin text,
  car_odometer integer,
  start_date date,
  end_date date,
  status booking_status not null default 'Pending',
  agreement_type text,
  weekly_fee numeric(12, 2),
  bond numeric(12, 2),
  insurance_excess numeric(12, 2),
  age_excess numeric(12, 2),
  total_amount numeric(12, 2),
  toll_provider text,
  toll_account_name text,
  toll_account_no text,
  toll_tag_no text,
  payment_method payment_method,
  card_details jsonb,
  bank_details jsonb,
  checklist jsonb,
  conditions jsonb,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id text primary key,
  booking_id text references bookings(id) on delete set null,
  customer_id text references customers(id) on delete set null,
  customer_name text,
  customer_email text,
  customer_address text,
  customer_phone text,
  issue_date date,
  due_date date,
  amount numeric(12, 2),
  status invoice_status not null default 'Unpaid',
  line_items jsonb,
  tax_rate numeric(5, 2),
  discount numeric(12, 2),
  notes text,
  payment_instructions text,
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id text primary key,
  date timestamptz,
  customer_id text references customers(id) on delete set null,
  customer_name text,
  customer_email text,
  customer_phone text,
  amount numeric(12, 2),
  currency text,
  status transaction_status not null default 'Pending',
  method text,
  reference_type transaction_reference_type,
  reference_id text,
  provider_ref text,
  notes text,
  attachment_url text,
  received_by text,
  created_at timestamptz not null default now()
);

create table if not exists incident_reports (
  id text primary key,
  source incident_source not null,
  title text,
  type incident_type not null,
  status incident_status not null default 'Open',
  severity incident_severity not null,
  incident_date date,
  reported_at timestamptz,
  description text,
  vehicle_id text references vehicles(id) on delete set null,
  vehicle_rego text,
  agreement_id text references bookings(id) on delete set null,
  hirer_id text references customers(id) on delete set null,
  hirer_name text,
  location text,
  cost_estimate numeric(12, 2),
  attachments jsonb,
  admin_notes text,
  resolution_summary text,
  resolved_at timestamptz,
  is_drivable boolean,
  damage_areas text[],
  police_report_number text,
  toll_provider text,
  trip_date_time timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_other_driver_faulty boolean,
  other_driver_name text,
  other_driver_license_front text,
  other_driver_license_back text,
  other_driver_damage_attachments jsonb
);

create table if not exists conversations (
  id text primary key,
  participant_name text,
  last_message text,
  time timestamptz,
  unread_count integer not null default 0,
  avatar text,
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id text primary key,
  conversation_id text references conversations(id) on delete set null,
  sender_id text,
  sender_name text,
  text text,
  timestamp timestamptz,
  is_me boolean,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id text primary key,
  title text,
  description text,
  timestamp timestamptz,
  is_read boolean not null default false,
  link text,
  type notification_type not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists customers_email_idx on customers (email);
create index if not exists customers_license_idx on customers (license_number);

create index if not exists vehicles_registration_idx on vehicles (registration);
create index if not exists vehicles_vin_idx on vehicles (vin);

create index if not exists bookings_customer_idx on bookings (customer_id);
create index if not exists bookings_vehicle_idx on bookings (vehicle_id);
create index if not exists bookings_status_idx on bookings (status);

create index if not exists invoices_booking_idx on invoices (booking_id);
create index if not exists invoices_customer_idx on invoices (customer_id);
create index if not exists invoices_status_idx on invoices (status);

create index if not exists transactions_customer_idx on transactions (customer_id);
create index if not exists transactions_reference_idx on transactions (reference_id);

create index if not exists incident_vehicle_idx on incident_reports (vehicle_id);
create index if not exists incident_hirer_idx on incident_reports (hirer_id);
create index if not exists incident_status_idx on incident_reports (status);

create index if not exists messages_conversation_idx on messages (conversation_id);
create index if not exists notifications_read_idx on notifications (is_read);

-- Column updates (safe to run repeatedly)
alter table customers add column if not exists avatar_url text;
