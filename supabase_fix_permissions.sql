-- =============================================
-- Fix: "permission denied for table tickets"
-- Root cause: anon/authenticated roles lack table-level GRANTs.
-- RLS policies are irrelevant until base privileges are granted.
-- Run this in Supabase Dashboard -> SQL Editor.
-- =============================================

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on public.tickets  to anon, authenticated, service_role;
grant select, insert, update, delete on public.messages to anon, authenticated, service_role;

grant usage, select on all sequences in schema public to anon, authenticated, service_role;

alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated, service_role;

-- Ensure permissive dev policies exist (idempotent).
alter table public.tickets  enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Allow all access to tickets"  on public.tickets;
drop policy if exists "Allow all access to messages" on public.messages;

create policy "Allow all access to tickets" on public.tickets
  for all using (true) with check (true);

create policy "Allow all access to messages" on public.messages
  for all using (true) with check (true);
