-- Aquasense database schema
-- Run this script in Supabase SQL Editor.
-- This starter schema is for the admin monitoring prototype.
-- Do not store raw face images or biometric templates in these tables.

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  student_id text unique not null,
  full_name text not null,
  daily_quota_ml integer not null default 700,
  daily_usage_ml integer not null default 0,
  face_registration_status text not null default 'pending'
    check (face_registration_status in ('registered', 'pending', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.dispensers (
  id uuid primary key default gen_random_uuid(),
  dispenser_name text not null,
  location text,
  status text not null default 'offline'
    check (status in ('online', 'offline', 'maintenance')),
  water_level_percent numeric(5,2) not null default 0
    check (water_level_percent between 0 and 100),
  current_volume_l numeric(10,2) not null default 0,
  capacity_l numeric(10,2) not null default 1000,
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id),
  dispenser_id uuid references public.dispensers(id),
  water_amount_ml integer not null check (water_amount_ml > 0),
  transaction_type text not null default 'free'
    check (transaction_type in ('free', 'paid')),
  additional_fee numeric(12,2) not null default 0,
  status text not null default 'completed'
    check (status in ('completed', 'pending', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.dispenser_logs (
  id uuid primary key default gen_random_uuid(),
  dispenser_id uuid not null references public.dispensers(id),
  water_level_percent numeric(5,2) not null,
  current_volume_l numeric(10,2) not null,
  status text not null,
  recorded_at timestamptz not null default now()
);

-- Enable Row Level Security.
alter table public.users enable row level security;
alter table public.dispensers enable row level security;
alter table public.transactions enable row level security;
alter table public.dispenser_logs enable row level security;

-- Starter policy for a classroom prototype:
-- Allows read access using the anon key. Replace with admin-authenticated
-- policies before using real student data or deploying publicly.
create policy "Prototype read users" on public.users
for select to anon, authenticated using (true);

create policy "Prototype read dispensers" on public.dispensers
for select to anon, authenticated using (true);

create policy "Prototype read transactions" on public.transactions
for select to anon, authenticated using (true);

create policy "Prototype read dispenser logs" on public.dispenser_logs
for select to anon, authenticated using (true);

-- Seed one dispenser record so the monitoring page has a device to display.
insert into public.dispensers
  (dispenser_name, location, status, water_level_percent, current_volume_l, capacity_l)
select 'AquaTrack Dispenser 01', 'Campus Area', 'offline', 0, 0, 1000
where not exists (select 1 from public.dispensers);

-- Enable Realtime for tables that the dashboard listens to.
alter publication supabase_realtime add table public.transactions;
alter publication supabase_realtime add table public.dispensers;
alter publication supabase_realtime add table public.users;
