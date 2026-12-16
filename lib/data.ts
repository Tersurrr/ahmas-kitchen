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

export async function getCategories(): Promise<Category[]> {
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

export async function getMenuItems(): Promise<MenuItem[]> {
  if (!publicSupabase) return [];
  try {
    const { data, error } = await publicSupabase
      .from("menu_items")
      // "*" also picks up newer columns such as on_doordash without failing when an
      // older database does not have them yet.
      .select(
        "*, menu_images(id, menu_item_id, url, sort_order), menu_item_options(id, menu_item_id, name, price, sort_order, is_default)"
      )
      .order("sort_order", { ascending: true })
      .order("sort_order", { ascending: true, referencedTable: "menu_item_options" });
    if (error || !data) return [];
    const items = data as unknown as MenuItem[];
    const categories = await getCategories();
    return withSideChoices(items, categories);
  } catch {
    return [];
  }
}

/** Categories whose dishes offer "Recommended sides" as optional add-ons. */
const dishCategory = /main|soup|fish|catering|kid|tradition|special/i;
const sideCategory = /^\s*(recommended\s+)?sides?(\s*items)?\s*$/i;

/**
 * Gives every dish in a main/soup/fish/catering category the items of the "Sides"
 * category as optional add-ons, like the "Recommended Sides" on DoorDash.
 */
export function withSideChoices(items: MenuItem[], categories: Category[]): MenuItem[] {
  const sideCategoryIds = new Set(categories.filter((c) => sideCategory.test(c.name)).map((c) => c.id));
  const dishCategoryIds = new Set(
    categories.filter((c) => dishCategory.test(c.name) && !sideCategoryIds.has(c.id)).map((c) => c.id)
  );
  const sides = items
    .filter((i) => i.is_available && i.category_id && sideCategoryIds.has(i.category_id))
    .map((i) => {
      const first = [...(i.menu_item_options ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
      return {
        menuItemId: i.id,
        optionId: first?.id ?? null,
        optionName: first?.name,
        name: i.name.trim(),
        price: Number(first?.price ?? i.price),
      };
    });
  if (sides.length === 0) return items;
  return items.map((item) =>
    item.category_id && dishCategoryIds.has(item.category_id) ? { ...item, side_choices: sides } : item
  );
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
