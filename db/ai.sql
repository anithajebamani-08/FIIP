-- AI provider settings
-- Run this in the Supabase SQL editor (after supabase/schema.sql).

create table public.ai_providers (
  name text primary key,
  address text not null,
  model text not null,
  secret text not null,
  hint text not null,
  active boolean not null default false
);

-- Row level security with no policies: only the service role can reach the
-- table, so anon and authenticated get nothing.

alter table public.ai_providers enable row level security;

revoke all on table public.ai_providers from public, anon, authenticated;

grant select, insert, update, delete on table public.ai_providers to service_role;
