-- Support Desk database schema
-- Run this in the Supabase SQL editor.
-- Ids are always given by the database (identity columns).

drop table if exists public.replies cascade;
drop table if exists public.tickets cascade;
drop table if exists public.users cascade;

-- Support team ---------------------------------------------------------

create table public.users (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null unique
);

-- Tickets --------------------------------------------------------------
-- Identity starts at 101, so ticket ids begin at 101.

create table public.tickets (
  id bigint generated always as identity (start with 101) primary key,
  title text not null,
  description text not null,
  status text not null default 'Open'
    check (status in ('Open', 'In progress', 'Closed')),
  priority text not null
    check (priority in ('Low', 'Medium', 'High')),
  assigned_to bigint references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Replies ---------------------------------------------------------------

create table public.replies (
  id bigint generated always as identity primary key,
  ticket_id bigint not null references public.tickets (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- Row level security on every table ------------------------------------

alter table public.users enable row level security;
alter table public.tickets enable row level security;
alter table public.replies enable row level security;

-- Only the service role may read or write (service_role bypasses RLS).
-- No policies are defined, so anon and authenticated get nothing.

revoke all on table public.users, public.tickets, public.replies
  from public, anon, authenticated;

grant select, insert, update on table public.users
  to service_role;
grant select, insert, update on table public.tickets
  to service_role;
grant select, insert, update on table public.replies
  to service_role;

-- Sample users ----------------------------------------------------------

insert into public.users (name, email) values
  ('Arun Kumar', 'arun.kumar@example.com'),
  ('Meena Patel', 'meena.patel@example.com'),
  ('David Chen', 'david.chen@example.com');

-- The 5 sample tickets from lib/tickets.ts -----------------------------
-- Inserted in id order, so the sequence hands out 101, 102, 103, 104, 105.

insert into public.tickets (title, description, status, priority, assigned_to) values
  ('WiFi not working in the dormitory',
   'Students in Building C cannot connect to the campus WiFi.',
   'Open', 'High', null),
  ('Lab computer will not boot',
   'One workstation in the computer lab shows a blue screen on startup.',
   'In progress', 'High', null),
  ('Projector missing in lecture hall',
   'The projector in Lecture Hall 2 is not found by the lectern laptop.',
   'Closed', 'Medium', null),
  ('Lab printer jams on every print job',
   'The shared printer in the science lab jams after the first page.',
   'Open', 'Medium', null),
  ('Password reset for the student portal',
   'A staff member is locked out of the student portal after a password change.',
   'In progress', 'Low', null);
