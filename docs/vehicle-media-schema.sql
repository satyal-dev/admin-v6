-- Schema for the vehicle media gallery (Postgres)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL
);

CREATE TYPE vehicle_media_kind AS ENUM ('image', 'video');

CREATE TABLE IF NOT EXISTS vehicle_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  kind vehicle_media_kind NOT NULL,
  original_url text NOT NULL,
  processed_url text,
  thumb_url text,
  width integer,
  height integer,
  duration_sec integer,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vehicle_media_vehicle_sort ON vehicle_media (vehicle_id, sort_order);
