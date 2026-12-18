-- Add business service types and opening hours.
alter table public.businesses
  add column if not exists service_types text[] not null default '{}',
  add column if not exists working_hours text;

comment on column public.businesses.service_types is 'Services offered by the business, maintained by administrators.';
comment on column public.businesses.working_hours is 'Human-readable opening hours, maintained by administrators.';
