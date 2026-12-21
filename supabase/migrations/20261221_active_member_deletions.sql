-- Enforce active-member status for deleting community content.
-- Run after 20261221_active_member_interactions.sql.
-- Safe to re-run. Staff retain moderation permissions.

drop policy if exists "Authors and staff can delete posts" on public.posts;
create policy "Active authors and staff can delete posts"
on public.posts for delete to authenticated
using (
  (author_id = (select auth.uid()) and public.is_yoldas_member_active())
  or public.is_yoldas_staff()
);

drop policy if exists "Authors and staff can delete comments" on public.comments;
drop policy if exists "Staff can delete any comment" on public.comments;
create policy "Active authors and staff can delete comments"
on public.comments for delete to authenticated
using (
  (author_id = (select auth.uid()) and public.is_yoldas_member_active())
  or public.is_yoldas_staff()
);
