-- Yoldas member suspension and account moderation.
-- Run in Supabase SQL Editor after the existing admin permissions migration.

alter table public.profiles
  add column if not exists account_status text not null default 'active'
    check (account_status in ('active','suspended')),
  add column if not exists suspended_until timestamptz,
  add column if not exists suspension_reason text;

create or replace function public.is_yoldas_member_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and (
        account_status = 'active'
        or (account_status = 'suspended' and suspended_until is not null and suspended_until <= now())
      )
  );
$$;

drop policy if exists "Members can publish posts as themselves" on public.posts;
create policy "Active members can publish posts as themselves"
on public.posts for insert to authenticated
with check (public.is_yoldas_member_active() and author_id = (select auth.uid())
  and status = 'published'
  and char_length(trim(title)) between 5 and 140
  and char_length(trim(body)) between 10 and 5000);

drop policy if exists "Members can comment as themselves" on public.comments;
create policy "Active members can comment as themselves"
on public.comments for insert to authenticated
with check (public.is_yoldas_member_active() and author_id = (select auth.uid())
  and status = 'published'
  and char_length(trim(body)) between 1 and 2000
  and exists (select 1 from public.posts p where p.id = post_id and p.status = 'published'));

drop policy if exists "Members can write their own reviews" on public.business_reviews;
create policy "Active members can write their own reviews"
on public.business_reviews for insert to authenticated
with check (public.is_yoldas_member_active() and author_id = (select auth.uid())
  and exists (select 1 from public.businesses b where b.id = business_id and b.verification_status = 'verified'));

drop policy if exists "Members can report content" on public.reports;
create policy "Active members can report content"
on public.reports for insert to authenticated
with check (public.is_yoldas_member_active() and reporter_id = (select auth.uid()));

-- Existing admin-only profile update policy protects role and moderation fields.
