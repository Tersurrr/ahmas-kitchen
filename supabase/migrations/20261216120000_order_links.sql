-- Links to the kitchen's DoorDash and Uber Eats stores, edited in Admin → Settings.
-- Empty means "not live yet": the site then shows the button as "Coming soon".
alter table public.settings add column if not exists doordash_url text;
alter table public.settings add column if not exists uber_eats_url text;

alter table public.settings drop constraint if exists settings_doordash_url_https;
alter table public.settings add constraint settings_doordash_url_https
  check (doordash_url is null or doordash_url = '' or doordash_url ~* '^https://');
alter table public.settings drop constraint if exists settings_uber_eats_url_https;
alter table public.settings add constraint settings_uber_eats_url_https
  check (uber_eats_url is null or uber_eats_url = '' or uber_eats_url ~* '^https://');
