import { createClient } from "@supabase/supabase-js";
import type { Category, MenuItem, PublicSiteInfo } from "@/lib/types";

const supabaseConfigured =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Public menu and settings reads do not need a user session. Keeping this client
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

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

/** Only real https links to the named store's own site are shown on the public site. */
export function safeStoreUrl(value: unknown, allowedHosts: string[]) {
  const text = cleanText(value);
  if (!text) return null;
  try {
    const url = new URL(text);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:") return null;
    return allowedHosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** Hours and ordering links the owner edits in Admin → Settings. */
export async function getSiteInfo(): Promise<PublicSiteInfo> {
  const empty: PublicSiteInfo = {
    pickupHours: null,
    deliveryHours: null,
    doordashUrl: null,
    uberEatsUrl: null,
  };
  if (!publicSupabase) return empty;
  try {
    const { data, error } = await publicSupabase.from("settings").select("*").eq("id", 1).maybeSingle();
    if (error || !data) return empty;
    return {
      pickupHours: cleanText(data.pickup_hours) || null,
      deliveryHours: cleanText(data.delivery_hours) || null,
      doordashUrl: safeStoreUrl(data.doordash_url, ["doordash.com"]),
      uberEatsUrl: safeStoreUrl(data.uber_eats_url, ["ubereats.com", "uber.com"]),
    };
  } catch {
    return empty;
  }
}
