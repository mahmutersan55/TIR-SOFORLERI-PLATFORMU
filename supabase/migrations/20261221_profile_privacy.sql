-- Protect private profile fields while keeping public display names available to the community.
-- Apply after the existing profile, admin-permission and moderation migrations.
-- Safe to re-run.

-- Authenticated members may read only their own full profile.
-- Administrators retain access to member-management fields in the admin panel.
drop policy if exists "Members can read profiles" on public.profiles;
drop policy if exists "Users can read their own profiles" on public.profiles;
drop policy if exists "Admins can read member profiles" on public.profiles;

create policy "Users can read their own profiles"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy "Admins can read member profiles"
on public.profiles for select to authenticated
using (public.is_yoldas_admin());

-- Community pages need display names, not private profile fields.
-- This view deliberately exposes only the public identifier and display name.
create or replace view public.public_profiles
with (security_barrier = true)
as
select id, display_name
from public.profiles;

grant select on public.public_profiles to authenticated;
