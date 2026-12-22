import { createClient } from "@supabase/supabase-js";
import type { Category, MenuItem, Video } from "@/lib/types";

const supabaseConfigured =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Public menu and video reads do not need a user session. Keeping this client
// cookie-free prevents a stale admin session from triggering an auth refresh
// and hiding otherwise public Supabase content.
const publicSupabase = supabaseConfigured
  ? createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    )
  : null;

/**
 * Sections kept in the admin panel but not shown on the public site (menu, home page,
 * menu data for DoorDash and search engines): groceries and gift boxes are not meals.
 */
const HIDDEN_CATEGORY_PATTERN = /^\s*(ingredients?|gift\s*box(es)?)\s*$/i;

export function isHiddenCategory(name: string) {
  return HIDDEN_CATEGORY_PATTERN.test(name);
}

async function getAllCategories(): Promise<Category[]> {
  if (!publicSupabase) return [];
  try {
    const { data, error } = await publicSupabase
      .from("categories")
      .select("id, name, slug, sort_order")
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as Category[];
  } catch {
    return [];
  }
}

export async function getCategories(): Promise<Category[]> {
  return (await getAllCategories()).filter((category) => !isHiddenCategory(category.name));
}

const MENU_ITEM_COLUMNS =
  "id, name, description, ingredients, price, category_id, is_featured, is_available, sort_order, menu_images(id, menu_item_id, url, sort_order), menu_item_options(id, menu_item_id, name, price, sort_order, is_default)";
const AVAILABILITY_COLUMNS = ", available_days, available_time";

async function selectMenuItems(columns: string) {
  return publicSupabase!
    .from("menu_items")
    .select(columns)
    .order("sort_order", { ascending: true })
    .order("sort_order", { ascending: true, referencedTable: "menu_item_options" });
}

export async function getMenuItems(): Promise<MenuItem[]> {
  if (!publicSupabase) return [];
  try {
    let { data, error } = await selectMenuItems(MENU_ITEM_COLUMNS + AVAILABILITY_COLUMNS);
    if (error) {
      // The day/time columns come from migration 20261222120000_menu_item_availability.
      // Until it has run, load the menu without them rather than showing an empty menu.
      ({ data, error } = await selectMenuItems(MENU_ITEM_COLUMNS));
    }
    if (error || !data) return [];
    const hiddenCategoryIds = new Set(
      (await getAllCategories()).filter((category) => isHiddenCategory(category.name)).map((category) => category.id)
    );
    return (data as unknown as MenuItem[]).filter(
      (item) => !item.category_id || !hiddenCategoryIds.has(item.category_id)
    );
  } catch {
    return [];
  }
}

export async function getFeaturedMenuItems(): Promise<MenuItem[]> {
  const items = await getMenuItems();
  const featured = items.filter((i) => i.is_featured);
  return featured.length > 0 ? featured : items.slice(0, 8);
}

export async function getVideos(): Promise<Video[]> {
  if (!publicSupabase) return [];
  try {
    const { data, error } = await publicSupabase
      .from("videos")
      .select("id, title, description, video_url, thumbnail_url, sort_order, created_at")
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as Video[];
  } catch {
    return [];
  }
}
