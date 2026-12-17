-- Yoldas community photo/video support.
-- Run once in Supabase SQL Editor after the community and member moderation migrations.

alter table public.posts
  add column if not exists media_path text,
  add column if not exists media_type text;

alter table public.posts
  drop constraint if exists posts_media_type_check;

alter table public.posts
  add constraint posts_media_type_check
  check (media_type is null or media_type in ('image', 'video'));

-- Public read bucket for media attached to published community posts.
-- Uploads are restricted to active authenticated members and their own folder.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'community-media',
  'community-media',
  true,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Community media is publicly readable" on storage.objects;
create policy "Community media is publicly readable"
on storage.objects for select
using (bucket_id = 'community-media');

drop policy if exists "Active members can upload community media" on storage.objects;
create policy "Active members can upload community media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'community-media'
  and public.is_yoldas_member_active()
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Members can delete their own community media" on storage.objects;
create policy "Members can delete their own community media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'community-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
