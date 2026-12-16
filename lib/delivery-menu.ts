import type { Category, MenuItem, MenuItemOption } from "@/lib/types";
import { sortedOptions } from "@/lib/menu-options";

/**
 * Builds the delivery menu submitted to DoorDash (and other delivery apps) from the
 * same Supabase menu the website uses, so the admin stays the single source of truth.
 *
 * DoorDash only accepts menus made mostly of hot, prepared, single-order food. The full
 * website menu also sells raw ingredients, spice packs and party trays, so this page:
 *  - leaves out the grocery / ingredient and gift-box categories,
 *  - leaves out raw items sold in other categories (e.g. dry snails),
 *  - keeps only single-portion sizes (bowl, plate, pack), dropping tray sizes,
 *  - drops an item entirely when it is only sold by the tray,
 *  - regroups the dishes into clear delivery sections.
 */

export type DeliverySectionId = "mains" | "soups" | "traditional" | "sides" | "snacks";

export const deliverySections: { id: DeliverySectionId; name: string; blurb: string }[] = [
  { id: "traditional", name: "Traditional Cameroonian Dishes", blurb: "Cooked fresh to order and served hot." },
  { id: "soups", name: "Soups & Stews", blurb: "Served hot by the bowl." },
  { id: "mains", name: "Main Plates", blurb: "Hot plates, rice dishes and grilled fish." },
  { id: "sides", name: "Sides & Appetizers", blurb: "Hot sides, swallows and starters." },
  { id: "snacks", name: "Small Chops & Snacks", blurb: "Freshly fried and baked." },
];

/** Categories that are not hot prepared food: sold on the website only. */
const excludedCategory = /ingredient|gift|grocer|spice|fragrance|perfume/i;

/** Raw or grocery items listed inside food categories: sold on the website only. */
const excludedItem = /^(dry|dried)\s+snails?$|^hot\s+pepper$|frozen|spices?$|crayfish|njangsa|apki/i;

/** Option names that describe party/catering sizes rather than one order. */
const bulkOption = /tray|\(\d+\)|half|full pan|pan$/i;

/** A price above this is a catering/bulk size, not one order. */
const maxSinglePortionPrice = 60;

function sectionFor(category: Category | undefined): DeliverySectionId {
  const name = `${category?.name ?? ""}`.toLowerCase();
  if (/traditional/.test(name)) return "traditional";
  if (/soup/.test(name)) return "soups";
  if (/dessert|snack|small chop|pastr/.test(name)) return "snacks";
  if (/side|app/.test(name)) return "sides";
  return "mains";
}

export type DeliveryMenuItem = {
  item: MenuItem;
  options: MenuItemOption[];
  /** Price of the cheapest single-order size. */
  fromPrice: number;
};

export type DeliveryMenuSection = {
  id: DeliverySectionId;
  name: string;
  blurb: string;
  items: DeliveryMenuItem[];
};

export function buildDeliveryMenu(categories: Category[], items: MenuItem[]): DeliveryMenuSection[] {
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const categoryOrder = new Map(categories.map((c, i) => [c.id, i]));
  const grouped = new Map<DeliverySectionId, DeliveryMenuItem[]>();

  const ordered = [...items].sort(
    (a, b) =>
      (categoryOrder.get(a.category_id ?? "") ?? 1e9) - (categoryOrder.get(b.category_id ?? "") ?? 1e9) ||
      a.sort_order - b.sort_order,
  );

  for (const item of ordered) {
    const category = item.category_id ? categoryById.get(item.category_id) : undefined;
    if (category && excludedCategory.test(category.name)) continue;
    if (excludedItem.test(item.name.trim())) continue;

    const all = sortedOptions(item);
    let options: MenuItemOption[] = [];
    let fromPrice: number;

    if (all.length > 0) {
      options = all.filter(
        (o) => !bulkOption.test(o.name) && Number(o.price) <= maxSinglePortionPrice,
      );
      if (options.length === 0) continue; // tray-only (catering) item
      fromPrice = Math.min(...options.map((o) => Number(o.price)));
    } else {
      fromPrice = Number(item.price);
      if (!(fromPrice > 0) || fromPrice > maxSinglePortionPrice) continue;
    }

    const section = sectionFor(category);
    const list = grouped.get(section) ?? [];
    list.push({ item, options, fromPrice });
    grouped.set(section, list);
  }

  return deliverySections
    .map((s) => ({ ...s, items: grouped.get(s.id) ?? [] }))
    .filter((s) => s.items.length > 0);
}
