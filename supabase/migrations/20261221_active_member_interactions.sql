-- Enforce suspension consistently across community interactions.
-- Run after 20261217_member_moderation.sql and 20261218_community_media.sql.
-- Safe to re-run.

-- Suspended members cannot add likes.
drop policy if exists "Members can like published posts as themselves" on public.post_likes;
create policy "Active members can like published posts as themselves"
on public.post_likes for insert to authenticated
with check (
  public.is_yoldas_member_active()
  and user_id = (select auth.uid())
  and exists (
    select 1 from public.posts p
    where p.id = post_id and p.status = 'published'
  )
);

-- Suspended authors cannot edit their own posts. Staff can still moderate.
drop policy if exists "Authors and staff can update posts" on public.posts;
create policy "Active authors and staff can update posts"
on public.posts for update to authenticated
using (
  (author_id = (select auth.uid()) and public.is_yoldas_member_active())
  or public.is_yoldas_staff()
)
with check (
  (
    author_id = (select auth.uid())
    and public.is_yoldas_member_active()
    and status in ('published', 'hidden')
  )
  or public.is_yoldas_staff()
);

-- Suspended authors cannot edit their own comments. Staff can still moderate.
drop policy if exists "Authors and staff can update comments" on public.comments;
create policy "Active authors and staff can update comments"
on public.comments for update to authenticated
using (
  (author_id = (select auth.uid()) and public.is_yoldas_member_active())
  or public.is_yoldas_staff()
)
with check (
  (
    author_id = (select auth.uid())
    and public.is_yoldas_member_active()
    and status in ('published', 'hidden')
  )
  or public.is_yoldas_staff()
);

-- Suspended members cannot remove media from their account folder.
drop policy if exists "Members can delete their own community media" on storage.objects;
create policy "Active members can delete their own community media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'community-media'
  and public.is_yoldas_member_active()
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
