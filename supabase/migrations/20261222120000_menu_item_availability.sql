-- Days and time each dish is cooked, shown on the menu and set in the admin
-- "Edit Item" form. Days use JavaScript's numbering: 0 = Sunday … 6 = Saturday.
-- An empty list means no schedule is set, and the site shows nothing for it.
alter table public.menu_items
  add column if not exists available_days smallint[] not null default '{}',
  add column if not exists available_time text;

alter table public.menu_items
  drop constraint if exists menu_items_available_days_check,
  add constraint menu_items_available_days_check
    check (available_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  drop constraint if exists menu_items_available_time_check,
  add constraint menu_items_available_time_check
    check (available_time is null or char_length(available_time) <= 60);
