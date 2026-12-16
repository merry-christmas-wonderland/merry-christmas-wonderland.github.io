-- Run in the EXISTING project, after setup.sql was already applied.
-- Existing wishes remain private. Visitors may opt in but cannot approve themselves.
begin;
alter table public.christmas_wishes
  add column if not exists share_publicly boolean not null default false,
  add column if not exists approved boolean not null default false;
alter table public.christmas_wishes enable row level security;
revoke all on table public.christmas_wishes from public, anon, authenticated;
-- Table-level REVOKE does not remove old column grants; explicitly remove them.
revoke all (id, nickname, wish, language, created_at, share_publicly, approved)
  on table public.christmas_wishes from public, anon, authenticated;
grant usage on schema public to anon;
grant insert (nickname, wish, language, share_publicly) on public.christmas_wishes to anon;
grant select (id, nickname, wish, created_at) on public.christmas_wishes to anon;
drop policy if exists "Visitors can send wishes" on public.christmas_wishes;
create policy "Visitors can send wishes" on public.christmas_wishes
  for insert to anon with check (approved = false);
drop policy if exists "Visitors can read approved public wishes" on public.christmas_wishes;
create policy "Visitors can read approved public wishes" on public.christmas_wishes
  for select to anon using (share_publicly and approved);
-- Restrictive guard also protects against any additional permissive SELECT policy.
drop policy if exists "Public wish visibility guard" on public.christmas_wishes;
create policy "Public wish visibility guard" on public.christmas_wishes
  as restrictive for select to anon using (share_publicly and approved);
create index if not exists christmas_public_wishes_order_idx
  on public.christmas_wishes (created_at desc, id desc) where share_publicly and approved;
commit;
