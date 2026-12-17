-- Canonical initial schema: kept in sync with the first migration.
-- For an existing Supabase project, run supabase/migrations/20261217_community_foundation.sql in SQL Editor.

-- Yoldas community foundation: profiles, post categories, posts, comments and RLS.
-- Run once in Supabase SQL Editor. Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  city text,
  vehicle_info text,
  role text not null default 'member' check (role in ('member','moderator','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.post_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.post_categories(id),
  title text not null check (char_length(title) between 5 and 140),
  body text not null check (char_length(body) between 10 and 5000),
  city text,
  route_label text,
  status text not null default 'published' check (status in ('draft','published','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'published' check (status in ('published','hidden')),
  created_at timestamptz not null default now()
);

create table if not exists public.business_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id uuid not null references public.business_categories(id),
  description text,
  city text not null,
  district text,
  address text,
  latitude double precision,
  longitude double precision,
  phone text,
  website text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.business_reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (body is null or char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  unique (business_id, author_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','business','review')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 1000),
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists posts_city_idx on public.posts(city);
create index if not exists posts_category_idx on public.posts(category_id);
create index if not exists comments_post_created_idx on public.comments(post_id, created_at);
create index if not exists businesses_city_idx on public.businesses(city);
create index if not exists businesses_category_idx on public.businesses(category_id);
create index if not exists business_reviews_business_idx on public.business_reviews(business_id);

-- Create a member profile automatically when a Supabase Auth account is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), 'Yol arkadaşımız')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Backfill accounts that were created before this migration.
insert into public.profiles (id, display_name)
select id, coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''), split_part(email, '@', 1), 'Yol arkadaşımız')
from auth.users
on conflict (id) do nothing;

insert into public.post_categories (name, slug) values
  ('Yol bilgisi', 'yol-bilgisi'),
  ('Soru - cevap', 'soru-cevap'),
  ('Tavsiye', 'tavsiye'),
  ('Dayanışma', 'dayanisma'),
  ('Diğer', 'diger')
on conflict (slug) do nothing;

insert into public.business_categories (name, slug) values
  ('Tır parkı ve dinlenme tesisi', 'tir-parki-dinlenme'),
  ('Lastikçi', 'lastikci'),
  ('Tamir ve servis', 'tamir-servis'),
  ('Oto elektrik', 'oto-elektrik'),
  ('Çekici ve yol yardımı', 'cekici-yol-yardimi'),
  ('Yemek ve duş', 'yemek-dus'),
  ('Yedek parça', 'yedek-parca')
on conflict (slug) do nothing;

-- Enable row-level security on every user-facing table.
alter table public.profiles enable row level security;
alter table public.post_categories enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.business_categories enable row level security;
alter table public.businesses enable row level security;
alter table public.business_reviews enable row level security;
alter table public.reports enable row level security;

create or replace function public.is_yoldas_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('moderator', 'admin')
  );
$$;

-- Remove earlier versions of these policies if the migration is re-run.
drop policy if exists "Profiles are visible to everyone" on public.profiles;
drop policy if exists "Members can read profiles" on public.profiles;
drop policy if exists "Post categories are public" on public.post_categories;
drop policy if exists "Published posts are public" on public.posts;
drop policy if exists "Members can publish posts as themselves" on public.posts;
drop policy if exists "Authors and staff can update posts" on public.posts;
drop policy if exists "Authors and staff can delete posts" on public.posts;
drop policy if exists "Published comments are public" on public.comments;
drop policy if exists "Members can comment as themselves" on public.comments;
drop policy if exists "Authors and staff can delete comments" on public.comments;
drop policy if exists "Business categories are public" on public.business_categories;
drop policy if exists "Verified businesses are public" on public.businesses;
drop policy if exists "Reviews are public" on public.business_reviews;
drop policy if exists "Members can write their own reviews" on public.business_reviews;
drop policy if exists "Members can report content" on public.reports;
drop policy if exists "Reporters and staff can read reports" on public.reports;

create policy "Members can read profiles"
on public.profiles for select to authenticated
using (true);

create policy "Post categories are public"
on public.post_categories for select
using (true);

create policy "Published posts are public"
on public.posts for select
using (status = 'published' or author_id = (select auth.uid()) or public.is_yoldas_staff());

create policy "Members can publish posts as themselves"
on public.posts for insert to authenticated
with check (
  author_id = (select auth.uid())
  and status = 'published'
  and char_length(trim(title)) between 5 and 140
  and char_length(trim(body)) between 10 and 5000
);

create policy "Authors and staff can update posts"
on public.posts for update to authenticated
using (author_id = (select auth.uid()) or public.is_yoldas_staff())
with check (
  (author_id = (select auth.uid()) and status in ('published','hidden'))
  or public.is_yoldas_staff()
);

create policy "Authors and staff can delete posts"
on public.posts for delete to authenticated
using (author_id = (select auth.uid()) or public.is_yoldas_staff());

create policy "Published comments are public"
on public.comments for select
using (status = 'published' or author_id = (select auth.uid()) or public.is_yoldas_staff());

create policy "Members can comment as themselves"
on public.comments for insert to authenticated
with check (
  author_id = (select auth.uid())
  and status = 'published'
  and char_length(trim(body)) between 1 and 2000
  and exists (select 1 from public.posts p where p.id = post_id and p.status = 'published')
);

create policy "Authors and staff can delete comments"
on public.comments for delete to authenticated
using (author_id = (select auth.uid()) or public.is_yoldas_staff());

create policy "Business categories are public"
on public.business_categories for select
using (true);

create policy "Verified businesses are public"
on public.businesses for select
using (verification_status = 'verified' or public.is_yoldas_staff());

create policy "Reviews are public"
on public.business_reviews for select
using (exists (
  select 1 from public.businesses b
  where b.id = business_id and b.verification_status = 'verified'
) or author_id = (select auth.uid()) or public.is_yoldas_staff());

create policy "Members can write their own reviews"
on public.business_reviews for insert to authenticated
with check (
  author_id = (select auth.uid())
  and exists (
    select 1 from public.businesses b
    where b.id = business_id and b.verification_status = 'verified'
  )
);

create policy "Members can report content"
on public.reports for insert to authenticated
with check (reporter_id = (select auth.uid()));

create policy "Reporters and staff can read reports"
on public.reports for select to authenticated
using (reporter_id = (select auth.uid()) or public.is_yoldas_staff());

-- No client-side insert/update/delete policy is intentionally provided for
-- profiles, business records, categories, or moderation status.

-- API role grants: allow the website to use the tables, while RLS policies
-- continue to decide which rows each visitor/member may access.
grant usage on schema public to anon, authenticated;

grant select on public.post_categories, public.posts, public.comments,
  public.business_categories, public.businesses, public.business_reviews
to anon, authenticated;

grant select on public.profiles to authenticated;

grant insert, update, delete on public.posts to authenticated;
grant insert, delete on public.comments to authenticated;
grant insert on public.business_reviews to authenticated;
grant insert, select on public.reports to authenticated;
