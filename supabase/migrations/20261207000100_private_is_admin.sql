-- Move is_admin() out of the exposed API schema (Supabase security advisor 0028/0029)
create schema if not exists private;
grant usage on schema private to authenticated;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "questions admin insert" on public.questions;
drop policy if exists "questions admin update" on public.questions;
drop policy if exists "questions admin delete" on public.questions;
create policy "questions admin insert" on public.questions for insert to authenticated with check (private.is_admin());
create policy "questions admin update" on public.questions for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "questions admin delete" on public.questions for delete to authenticated using (private.is_admin());
drop policy if exists "profiles own read" on public.profiles;
create policy "profiles own read" on public.profiles for select to authenticated using (id = auth.uid() or private.is_admin());
drop function if exists public.is_admin();
