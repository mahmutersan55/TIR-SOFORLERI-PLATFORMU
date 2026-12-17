-- Yoldas community interactions: likes and safe comment permissions.
-- Run after 20261217_community_foundation.sql. Safe to re-run.

create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists post_likes_user_idx on public.post_likes(user_id);

alter table public.post_likes enable row level security;

drop policy if exists "Likes are visible to members" on public.post_likes;
drop policy if exists "Members can like published posts as themselves" on public.post_likes;
drop policy if exists "Members can remove their own likes" on public.post_likes;

create policy "Likes are visible to members"
on public.post_likes for select to authenticated
using (true);

create policy "Members can like published posts as themselves"
on public.post_likes for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.posts p
    where p.id = post_id and p.status = 'published'
  )
);

create policy "Members can remove their own likes"
on public.post_likes for delete to authenticated
using (user_id = (select auth.uid()));

grant select on public.post_likes to authenticated;
grant insert, delete on public.post_likes to authenticated;

-- Comments are readable only when published (or by their author/staff).
grant select, insert, delete on public.comments to authenticated;

-- Authors may edit their own comments; staff may moderate them.
drop policy if exists "Authors and staff can update comments" on public.comments;
create policy "Authors and staff can update comments"
on public.comments for update to authenticated
using (author_id = (select auth.uid()) or public.is_yoldas_staff())
with check (
  (author_id = (select auth.uid()) and status in ('published','hidden'))
  or public.is_yoldas_staff()
);
grant update on public.comments to authenticated;
