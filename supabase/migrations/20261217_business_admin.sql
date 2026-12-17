-- Yoldas business directory administration permissions.
-- Safe to run more than once. Only moderator/admin profiles can manage businesses.

grant insert, update, delete on public.businesses to authenticated;

drop policy if exists "Staff can add businesses" on public.businesses;
drop policy if exists "Staff can update businesses" on public.businesses;
drop policy if exists "Staff can delete businesses" on public.businesses;

create policy "Staff can add businesses"
on public.businesses for insert to authenticated
with check (public.is_yoldas_staff());

create policy "Staff can update businesses"
on public.businesses for update to authenticated
using (public.is_yoldas_staff())
with check (public.is_yoldas_staff());

create policy "Staff can delete businesses"
on public.businesses for delete to authenticated
using (public.is_yoldas_staff());
