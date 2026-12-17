-- Add truck-driver focused facilities to business listings.
alter table public.businesses
  add column if not exists truck_access boolean not null default false,
  add column if not exists truck_parking boolean not null default false,
  add column if not exists shower_available boolean not null default false,
  add column if not exists toilet_available boolean not null default false,
  add column if not exists food_available boolean not null default false,
  add column if not exists open_24_hours boolean not null default false;

comment on column public.businesses.truck_access is 'Whether heavy trucks can enter the business location.';
comment on column public.businesses.truck_parking is 'Whether parking suitable for trucks is available.';
comment on column public.businesses.shower_available is 'Whether shower facilities are available.';
comment on column public.businesses.toilet_available is 'Whether toilet facilities are available.';
comment on column public.businesses.food_available is 'Whether food service is available.';
comment on column public.businesses.open_24_hours is 'Whether the business operates 24 hours a day.';
