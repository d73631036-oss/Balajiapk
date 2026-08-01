-- ============================================================
-- Balaji Diagnostic Centre HRMS — Supabase schema
-- Run this once in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. STAFF (login + profile + today's attendance snapshot)
create table if not exists staff (
  id            bigint generated always as identity primary key,
  name          text not null,
  username      text not null unique,
  password      text not null,               -- see security note in README
  role          text not null check (role in ('system_owner','admin','reception','lab_tech','marketing')),
  salary        numeric,
  unapproved_leaves integer not null default 0,
  present_today boolean not null default false,
  check_in_time text,
  check_out_time text,
  created_at    timestamptz not null default now()
);

-- 2. PATIENT / DIAGNOSTIC REPORTS
create table if not exists reports (
  id            bigint generated always as identity primary key,
  patient_name  text not null,
  phone         text,
  test_type     text not null,
  doctor        text,
  uploaded_by   text,
  report_date   date not null default current_date,
  created_at    timestamptz not null default now()
);

-- 3. GPS ROUTE PINGS (marketing field tracking)
create table if not exists route_pings (
  id            bigint generated always as identity primary key,
  staff_id      bigint not null references staff(id) on delete cascade,
  log_date      date not null default current_date,
  lat           double precision not null,
  lng           double precision not null,
  accuracy      integer,
  ping_type     text not null check (ping_type in ('check-in','check-out','ping')),
  ping_time     timestamptz not null default now()
);

create index if not exists idx_route_pings_staff_date on route_pings (staff_id, log_date);
create index if not exists idx_reports_date on reports (report_date);

-- ============================================================
-- Row Level Security
-- This app talks to Supabase directly from the browser using the
-- public "anon" key, so RLS policies are what actually protect data.
-- Since login is custom (not Supabase Auth), we keep policies open
-- for this internal tool — see the README security note before
-- exposing this outside a trusted network.
-- ============================================================
alter table staff enable row level security;
alter table reports enable row level security;
alter table route_pings enable row level security;

create policy "staff_all" on staff for all using (true) with check (true);
create policy "reports_all" on reports for all using (true) with check (true);
create policy "route_pings_all" on route_pings for all using (true) with check (true);

-- ============================================================
-- Seed data (matches the app's original demo accounts)
-- ============================================================
insert into staff (name, username, password, role, salary, unapproved_leaves, present_today, check_in_time, check_out_time)
values
  ('Balaji Owner', 'owner', '123', 'system_owner', null, 0, false, null, null),
  ('Anjali Gupta', 'anjali', '123', 'admin', 35000, 2, true, '09:00 AM', null),
  ('Priya Sharma', 'priya', '123', 'reception', 20000, 0, true, '09:15 AM', '05:30 PM')
on conflict (username) do nothing;
