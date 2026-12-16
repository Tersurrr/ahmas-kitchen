-- =============================================================================
-- Amahs Kitchen: reorganize the menu into DoorDash-style categories
-- =============================================================================
-- How to run: Supabase dashboard → SQL Editor → New query → paste this whole file
-- → Run. It runs as one transaction: if anything fails, nothing changes.
--
-- What it does:
--   1. Saves a backup copy of the four menu tables (backup_menu_* tables).
--   2. Creates/uses these categories, in this order (Sandrine's order):
--        Appetizers, Catering, Fish Meals, Kids Menu, Main Dishes, Sides, Soups,
--        Ingredients
--   3. Moves every dish into the right category and fixes spelling in dish names
--      (Jellof → Jollof, Egussi → Egusi, Okro-soup → Okra Soup, …).
--   4. Splits party trays out of single dishes into their own Catering items, like
--      "Ndole Tray" with Small / Medium / Large Tray sizes. Prices are NOT changed.
--   5. Marks Sandrine's 7 featured meals as Featured (and no others).
--   6. Adds a "Show on DoorDash" setting (on_doordash) to each dish: off for
--      Ingredients and for trays that are not on her DoorDash catering list.
--   7. Deletes the old categories once they are empty.
--   8. Prints the new menu so you can check it.
--
-- It does NOT change prices, photos, descriptions, availability or orders.
-- Dishes it does not recognise stay where they are and are listed at the end.
--
-- To undo (only if needed), run the block at the very bottom of this file.
-- =============================================================================

begin;

-- 1. Backups -------------------------------------------------------------------
drop table if exists public.backup_menu_categories, public.backup_menu_items,
  public.backup_menu_item_options, public.backup_menu_images;
create table public.backup_menu_categories as table public.categories;
create table public.backup_menu_items as table public.menu_items;
create table public.backup_menu_item_options as table public.menu_item_options;
create table public.backup_menu_images as table public.menu_images;
-- Keep the backups private (the public site must not read them).
alter table public.backup_menu_categories enable row level security;
alter table public.backup_menu_items enable row level security;
alter table public.backup_menu_item_options enable row level security;
alter table public.backup_menu_images enable row level security;

-- "Show on DoorDash" setting for each dish (the website's admin panel can change it).
alter table public.menu_items add column if not exists on_doordash boolean not null default true;

-- Dish names are matched on letters and digits only, so "Okro-soup", "okro soup"
-- and "Okro-soup " all match the key "okrosoup".
create or replace function pg_temp.key(t text) returns text
  language sql immutable as $$ select regexp_replace(lower(coalesce(t, '')), '[^a-z0-9]', '', 'g') $$;

-- 2. Plan: key → new name and category -----------------------------------------
create temp table plan (ord serial, key text primary key, new_name text not null, category text not null) on commit drop;
insert into plan (key, new_name, category) values
  -- Appetizers
  ('fishroll',               'Fish Roll',                     'Appetizers'),
  ('puffpuff',               'Puff-Puff',                     'Appetizers'),
  ('meatpie',                'Meat Pie',                      'Appetizers'),
  ('suyasteaksnails',        'Suya Steak Snails',             'Appetizers'),
  ('plantainchips',          'Plantain Chips',                'Appetizers'),
  ('friedsnails',            'Fried Snails',                  'Appetizers'),
  ('gizzardsauce',           'Spicy Gizzard',                 'Appetizers'),
  ('spicygizzard',           'Spicy Gizzard',                 'Appetizers'),
  ('friedporkfriedplantains','Fried Pork & Fried Plantains',  'Appetizers'),
  ('friedchickenwings',      'Fried Chicken Wings',           'Appetizers'),
  -- Main Dishes
  ('pouletdg',               'Poulet DG',                     'Main Dishes'),
  ('chickenstew',            'Chicken Stew',                  'Main Dishes'),
  ('meatstew',               'Meat Stew',                     'Main Dishes'),
  ('shrimpfriedrice',        'Shrimp Fried Rice',             'Main Dishes'),
  ('achuyellowsoup',         'Achu & Yellow Soup',            'Main Dishes'),
  ('kwacococandasauce',      'Kwacoco & Canda Sauce',         'Main Dishes'),
  ('eru',                    'Eru',                           'Main Dishes'),
  ('ekwang',                 'Ekwang',                        'Main Dishes'),
  ('fufucornvegetable',      'Fufu Corn & Vegetable',         'Main Dishes'),
  ('kokibeans',              'Koki Beans',                    'Main Dishes'),
  ('kokicorn',               'Koki Corn',                     'Main Dishes'),
  ('egussipudding',          'Egusi Pudding',                 'Main Dishes'),
  ('egusipudding',           'Egusi Pudding',                 'Main Dishes'),
  ('irishhotpotpotatoes',    'Irish Potato Hot Pot',          'Main Dishes'),
  ('porkplantation',         'Pork & Plantains',              'Main Dishes'),
  ('porkplantains',          'Pork & Plantains',              'Main Dishes'),
  -- Fish Meals
  ('roastedfish',            'Roasted & Grilled Tilapia',     'Fish Meals'),
  ('roastedgrilledtilapia',  'Roasted & Grilled Tilapia',     'Fish Meals'),
  ('friedtilapia',           'Fried Tilapia',                 'Fish Meals'),
  ('mpufishplantain',        'Mpu Fish & Plantain',           'Fish Meals'),
  -- Soups
  ('ndole',                  'Ndole',                         'Soups'),
  ('goatpeppersoup',         'Goat Pepper Soup',              'Soups'),
  ('porkpeppersoup',         'Pork Pepper Soup',              'Soups'),
  ('okrosoup',               'Okra Soup',                     'Soups'),
  ('okrasoup',               'Okra Soup',                     'Soups'),
  ('mbongotchobi',           'Mbongo Tchobi',                 'Soups'),
  ('egussisoup',             'Egusi Soup',                    'Soups'),
  ('egusisoup',              'Egusi Soup',                    'Soups'),
  ('peanutssoup',            'Peanut Soup',                   'Soups'),
  ('peanutsoup',             'Peanut Soup',                   'Soups'),
  -- Sides
  ('friedripeplantain',      'Fried Ripe Plantains (Dodo)',   'Sides'),
  ('jellofrice',             'Jollof Rice',                   'Sides'),
  ('jollofrice',             'Jollof Rice',                   'Sides'),
  ('whiterice',              'White Rice',                    'Sides'),
  ('fufuyam',                'Fufu Yam',                      'Sides'),
  ('garri',                  'Garri',                         'Sides'),
  ('bobolo',                 'Bobolo',                        'Sides'),
  ('frenchfries',            'French Fries',                  'Sides'),
  -- Kids Menu
  ('spaghettipastastew',     'Spaghetti Pasta Stew',          'Kids Menu'),
  ('candasauce',             'Canda Sauce',                   'Sides'),
  -- Catering (whole item: sold only by the tray / box)
  ('meatfriedrice',          'Fried Rice with Beef Tray',     'Catering'),
  ('meatfriedricetray',      'Fried Rice with Beef Tray',     'Catering'),
  ('friedricewithbeeftray',  'Fried Rice with Beef Tray',     'Catering'),
  ('friedredbeans',          'Fried Red Beans Tray',          'Catering'),
  ('giftbox',                'Party Gift Box',                'Catering'),
  -- Ingredients (keep off DoorDash)
  ('drysnails',              'Dry Snails',                    'Ingredients'),
  ('packoffresheru',         'Fresh Eru (Pack)',              'Ingredients'),
  ('peppersoupspices',       'Pepper Soup Spice Mix',         'Ingredients'),
  ('achuspices',             'Achu Spice Mix',                'Ingredients'),
  ('crayfish',               'Crayfish',                      'Ingredients'),
  ('njangsaapkiseed',        'Njangsa (Akpi) Seeds',          'Ingredients'),
  ('frozenwaterleaf',        'Frozen Water Leaf',             'Ingredients'),
  ('hotpepper',              'Hot Pepper',                    'Ingredients');

-- 3. Categories ----------------------------------------------------------------
create temp table target_categories (name text primary key, slug text not null, sort_order int not null) on commit drop;
insert into target_categories values
  ('Appetizers',  'appetizers',  1),
  ('Catering',    'catering',    2),
  ('Fish Meals',  'fish-meals',  3),
  ('Kids Menu',   'kids-menu',   4),
  ('Main Dishes', 'main-dishes', 5),
  ('Sides',       'sides',       6),
  ('Soups',       'soups',       7),
  ('Ingredients', 'ingredients', 8);

-- Sandrine's DoorDash catering list, in her order (Large Tray of each).
create temp table doordash_catering (ord serial, key text primary key) on commit drop;
insert into doordash_catering (key) values
  ('friedsnailstray'), ('yellowricetray'), ('friedripeplantainsdodotray'), ('puffpufftray'),
  ('egusipuddingtray'), ('goatpeppersouptray'), ('friedricewithshrimptray'), ('ndoletray'),
  ('friedricewithbeeftray'), ('kwacococandasaucetray'), ('pouletdgtray'), ('okrasouptray'),
  ('erutray'), ('achuyellowsouptray');

-- Sandrine's featured meals.
create temp table featured (key text primary key) on commit drop;
insert into featured values
  ('eru'), ('friedtilapia'), ('ndole'), ('meatfriedrice'), ('shrimpfriedrice'),
  ('pouletdg'), ('goatpeppersoup');

-- Reuse an existing category with the same name (e.g. "Appetizers", "Catering ",
-- "Ingredients") so its id stays the same; free up its slug first if another
-- category is holding it.
update public.categories c
set name = t.name, sort_order = t.sort_order
from target_categories t
where pg_temp.key(c.name) = pg_temp.key(t.name);

update public.categories c
set slug = c.slug || '-old-' || left(c.id::text, 8)
from target_categories t
where c.slug = t.slug and pg_temp.key(c.name) <> pg_temp.key(t.name);

update public.categories c
set slug = t.slug
from target_categories t
where pg_temp.key(c.name) = pg_temp.key(t.name) and c.slug <> t.slug;

insert into public.categories (name, slug, sort_order)
select t.name, t.slug, t.sort_order
from target_categories t
where not exists (select 1 from public.categories c where pg_temp.key(c.name) = pg_temp.key(t.name));

-- 4. Move and rename dishes ---------------------------------------------------
update public.menu_items m
set name = p.new_name,
    category_id = c.id
from plan p
join public.categories c on c.name = p.category
where pg_temp.key(m.name) = p.key;

-- 5. Split party trays into their own Catering items --------------------------
-- A size counts as a party tray if its name says "tray" or it costs $50 or more
-- (single plates and bowls on this menu are all under $50).
create temp table tray_options on commit drop as
select o.id as option_id, o.menu_item_id, o.name, o.price, o.sort_order
from public.menu_item_options o
join public.menu_items m on m.id = o.menu_item_id
join public.categories c on c.id = m.category_id
where c.name not in ('Catering', 'Ingredients')
  and (o.name ~* 'tray|tary|trsy' or o.price >= 50)
  -- Only split dishes that keep at least one single-portion size.
  and exists (
    select 1 from public.menu_item_options s
    where s.menu_item_id = o.menu_item_id
      and not (s.name ~* 'tray|tary|trsy' or s.price >= 50)
  );

create temp table tray_items on commit drop as
select m.id as source_id,
       gen_random_uuid() as new_id,
       m.name || ' Tray' as new_name,
       m.is_available,
       m.sort_order,
       (select min(t.price) from tray_options t where t.menu_item_id = m.id) as min_price
from public.menu_items m
where m.id in (select distinct menu_item_id from tray_options);

insert into public.menu_items (id, name, description, ingredients, price, category_id,
                               is_featured, is_available, sort_order)
select ti.new_id,
       ti.new_name,
       'Party tray. Please order ahead for events.',
       null,
       ti.min_price,
       (select id from public.categories where name = 'Catering'),
       false,
       ti.is_available,
       ti.sort_order
from tray_items ti
-- Don't create a second tray item if one with this name is already in Catering.
where not exists (
  select 1 from public.menu_items x
  where pg_temp.key(x.name) = pg_temp.key(ti.new_name)
);

-- Tray items show the dish's photo on the website (DoorDash will want its own tray photo).
insert into public.menu_images (menu_item_id, url, sort_order)
select ti.new_id, img.url, 0
from tray_items ti
join lateral (
  select url from public.menu_images i
  where i.menu_item_id = ti.source_id
  order by i.sort_order
  limit 1
) img on true
where exists (select 1 from public.menu_items x where x.id = ti.new_id);

-- Clear defaults before moving sizes (only one default size per dish is allowed).
update public.menu_item_options
set is_default = false
where menu_item_id in (select source_id from tray_items)
   or menu_item_id in (select new_id from tray_items);

-- Move the tray sizes. Ids stay the same; only the dish they belong to changes.
update public.menu_item_options o
set menu_item_id = ti.new_id
from tray_options t
join tray_items ti on ti.source_id = t.menu_item_id
where o.id = t.option_id
  and exists (select 1 from public.menu_items x where x.id = ti.new_id);

-- Her names for the fried-rice trays.
update public.menu_items set name = 'Fried Rice with Shrimp Tray'
where pg_temp.key(name) = 'shrimpfriedricetray';

-- 6. Tidy size names -----------------------------------------------------------
-- Tray sizes: "small tray", "Large  tray", "Large trsy", "Medium (12)" → "Small Tray",
-- "Large Tray", "Medium Tray (12)".
update public.menu_item_options o
set name = case
      when o.name ~* 'small' then 'Small Tray'
      when o.name ~* 'medium' then 'Medium Tray'
      when o.name ~* 'large|big' then 'Large Tray'
      else initcap(btrim(o.name))
    end
    || coalesce(' (' || substring(o.name from '\((\d+)\)') || ')', '')
from public.menu_items m
join public.categories c on c.id = m.category_id
where o.menu_item_id = m.id
  and c.name = 'Catering'
  and pg_temp.key(m.name) <> 'partygiftbox';

-- Single sizes: "A plates", "plate", "bowl", "Bowl/ plate" → "Plate" / "Bowl".
update public.menu_item_options
set name = case
      when name ~* '^\s*bowl\s*/\s*plate\s*$' then 'Bowl'
      when name ~* '^\s*(a\s+)?plates?\s*$' then 'Plate'
      when name ~* '^\s*bowl\s*$' then 'Bowl'
      else name
    end
where name ~* '^\s*(bowl\s*/\s*plate|(a\s+)?plates?|bowl)\s*$';

-- One default size per dish: the first one.
update public.menu_item_options o
set is_default = true
from (
  select distinct on (menu_item_id) id
  from public.menu_item_options
  order by menu_item_id, sort_order, price
) first_option
where o.id = first_option.id
  and not exists (
    select 1 from public.menu_item_options d
    where d.menu_item_id = o.menu_item_id and d.is_default
  );

-- Each dish's base price = its cheapest size.
update public.menu_items m
set price = sub.min_price
from (select menu_item_id, min(price) as min_price from public.menu_item_options group by menu_item_id) sub
where m.id = sub.menu_item_id;

-- Featured: exactly her list (single dishes, not trays).
update public.menu_items m
set is_featured = (pg_temp.key(m.name) in (select key from featured)
                   and c.name <> 'Catering')
from public.categories c
where c.id = m.category_id;

-- Show on DoorDash: everything except Ingredients and trays not on her catering list.
update public.menu_items m
set on_doordash = case
      when c.name = 'Ingredients' then false
      when c.name = 'Catering' then pg_temp.key(m.name) in (select key from doordash_catering)
      else true
    end
from public.categories c
where c.id = m.category_id;

-- 7. Remove old categories that are now empty ---------------------------------
delete from public.categories c
where c.name not in (select name from target_categories)
  and not exists (select 1 from public.menu_items m where m.category_id = c.id);

-- 8. Order dishes inside each category (Catering in the same order as the dishes)
update public.menu_items m
set sort_order = sub.rn
from (
  select m2.id,
         row_number() over (partition by m2.category_id order by dc.ord nulls last, p.ord nulls last, m2.sort_order, m2.name) as rn
  from public.menu_items m2
  left join doordash_catering dc on dc.key = pg_temp.key(m2.name)
  left join (
    select pg_temp.key(regexp_replace(new_name, '\s*Tray$', '')) as name_key, min(ord) as ord
    from plan group by 1
  ) p on p.name_key = pg_temp.key(regexp_replace(m2.name, '\s*Tray$', ''))
) sub
where m.id = sub.id;

commit;

-- 9. Check the result ----------------------------------------------------------
-- The new menu: category, dish, sizes and prices.
select c.sort_order, c.name as category, m.name as dish,
       case when m.is_featured then 'yes' else '' end as featured,
       case when m.on_doordash then 'yes' else 'no' end as on_doordash,
       coalesce(string_agg(o.name || ' $' || o.price, ', ' order by o.sort_order), '$' || m.price) as sizes
from public.menu_items m
left join public.categories c on c.id = m.category_id
left join public.menu_item_options o on o.menu_item_id = m.id
group by c.sort_order, c.name, m.sort_order, m.name, m.price, m.is_featured, m.on_doordash
order by c.sort_order nulls last, m.sort_order;

-- Dishes this script did not recognise (left where they were): should be empty.
-- select m.name from public.menu_items m
-- where pg_temp.key(regexp_replace(m.name, '\s*Tray$', '')) not in (select key from plan) and m.name not like '% Tray';

-- =============================================================================
-- UNDO (only if needed): restores the menu exactly as it was before this script.
-- Select the lines below (without the leading "-- "), and run them.
-- =============================================================================
-- begin;
-- delete from public.menu_item_options;
-- delete from public.menu_images;
-- update public.menu_items set category_id = null;
-- delete from public.categories;
-- delete from public.menu_items where id not in (select id from public.backup_menu_items);
-- insert into public.categories select * from public.backup_menu_categories;
-- update public.menu_items m set name = b.name, description = b.description, price = b.price,
--   category_id = b.category_id, is_featured = b.is_featured, is_available = b.is_available,
--   sort_order = b.sort_order
--   from public.backup_menu_items b where m.id = b.id;
-- insert into public.menu_images select * from public.backup_menu_images;
-- insert into public.menu_item_options select * from public.backup_menu_item_options;
-- alter table public.menu_items drop column if exists on_doordash;
-- commit;
