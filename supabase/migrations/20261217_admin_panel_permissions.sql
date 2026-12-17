-- Yoldas admin panel permissions.
-- Run this file in Supabase SQL Editor after the community foundation schema.

create or replace function public.is_yoldas_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Only admins can change member roles/profile moderation fields.
drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
on public.profiles for update to authenticated
using (public.is_yoldas_admin())
with check (public.is_yoldas_admin());

-- Only admins can change business verification status and details.
drop policy if exists "Admins can update businesses" on public.businesses;
create policy "Admins can update businesses"
on public.businesses for update to authenticated
using (public.is_yoldas_admin())
with check (public.is_yoldas_admin());

-- Only admins can process reports.
drop policy if exists "Admins can update reports" on public.reports;
create policy "Admins can update reports"
on public.reports for update to authenticated
using (public.is_yoldas_admin())
with check (public.is_yoldas_admin());

grant update on public.profiles, public.businesses, public.reports to authenticated;

-- Staff can remove inappropriate comments; the existing policy limits rows to
-- the comment author or staff, and this extra policy makes staff moderation explicit.
drop policy if exists "Staff can delete any comment" on public.comments;
create policy "Staff can delete any comment"
on public.comments for delete to authenticated
using (public.is_yoldas_admin() or public.is_yoldas_staff());
