import type { Category, MenuItem, MenuItemOption } from "@/lib/types";
import { sortedOptions } from "@/lib/menu-options";

/**
 * Builds the delivery menu submitted to DoorDash (and other delivery apps) from the
 * same Supabase menu the website uses, so the admin stays the single source of truth.
 *
 * Sections follow the admin's categories in their order (Appetizers, Catering,
 * Fish Meals, Main Dishes, Sides, Soups, …). DoorDash only accepts menus made mostly
 * of hot, prepared food, so this page:
 *  - leaves out the Ingredients category and any raw/grocery items,
 *  - leaves out any dish whose "Show on DoorDash" setting is off,
 *  - in the Catering category, lists each item's Large Tray, named like
 *    "Ndole (Large Tray)" (the way DoorDash restaurants such as Sahel list trays),
 *  - everywhere else, lists only single-order sizes (a tray size that is still attached
 *    to a plate or bowl is left for the Catering section).
 */

/** Categories that are not hot prepared food: sold on the website only. */
const excludedCategory = /ingredient|grocer|pantry|spice|fragrance|perfume/i;

/** Raw or grocery items listed inside food categories: sold on the website only. */
const excludedItem = /^(dry|dried)\s+snails?$|^hot\s+pepper$|frozen|spice mix|spices?$|crayfish|njangsa|apki|akpi|fresh eru/i;

const cateringCategory = /catering|party|tray/i;

/** Option names that describe party/catering sizes rather than one order. */
const bulkOption = /tray|\(\d+\)|half|full pan|pan$/i;

/** Outside Catering, a price at or above this is a party size, not one order. */
const maxSinglePortionPrice = 50;

const blurbs: [RegExp, string][] = [
  [/appetizer|small chop|snack/i, "Freshly fried and baked starters."],
  [/catering/i, "Party trays. Please order ahead."],
  [/fish/i, "Whole fish, grilled, fried or slow cooked."],
  [/main/i, "Hot plates and traditional Cameroonian dishes."],
  [/side/i, "Hot sides and swallows to go with any dish."],
  [/soup/i, "Served hot by the bowl."],
  [/kid/i, "Smaller portions for kids."],
];

export type DeliveryMenuItem = {
  item: MenuItem;
  /** Name to show (Catering trays become "Ndole (Large Tray)"). */
  displayName: string;
  options: MenuItemOption[];
  /** Price of the cheapest listed size. */
  fromPrice: number;
};

export type DeliveryMenuSection = {
  id: string;
  name: string;
  blurb: string;
  items: DeliveryMenuItem[];
};

export function buildDeliveryMenu(categories: Category[], items: MenuItem[]): DeliveryMenuSection[] {
  const other: Category = {
    id: "other-menu-items",
    name: "More from the Menu",
    slug: "more",
    sort_order: Number.MAX_SAFE_INTEGER,
  };
  const known = new Set(categories.map((c) => c.id));
  const ordered = [...categories].sort((a, b) => a.sort_order - b.sort_order).concat(other);

  return ordered
    .filter((category) => !excludedCategory.test(category.name))
    .map((category) => {
      const isCatering = cateringCategory.test(category.name);
      const sectionItems: DeliveryMenuItem[] = [];
      const inCategory = items
        .filter((item) =>
          category === other
            ? !item.category_id || !known.has(item.category_id)
            : item.category_id === category.id
        )
        .sort((a, b) => a.sort_order - b.sort_order);

      for (const item of inCategory) {
        if (item.on_doordash === false) continue;
        if (excludedItem.test(item.name.trim())) continue;
        const all = sortedOptions(item);
        let options: MenuItemOption[] = all;
        let fromPrice: number;
        let displayName = item.name.trim();

        if (all.length > 0) {
          if (isCatering) {
            const large = all.filter((o) => /large|big/i.test(o.name));
            if (large.length > 0) {
              options = large.slice(0, 1);
              const count = options[0].name.match(/\((\d+)\)/)?.[1];
              displayName = `${displayName.replace(/\s*tray$/i, "")} (Large Tray${count ? `, ${count}` : ""})`;
            }
          } else {
            options = all.filter(
              (o) => !bulkOption.test(o.name) && Number(o.price) < maxSinglePortionPrice
            );
            if (options.length === 0) continue; // tray-only item outside Catering
          }
          fromPrice = Math.min(...options.map((o) => Number(o.price)));
        } else {
          fromPrice = Number(item.price);
          if (!(fromPrice > 0)) continue;
          if (!isCatering && fromPrice >= maxSinglePortionPrice) continue;
        }
        sectionItems.push({ item, displayName, options, fromPrice });
      }

      return {
        id: category.slug || category.id,
        name: category.name.trim(),
        blurb: blurbs.find(([pattern]) => pattern.test(category.name))?.[1] ?? "",
        items: sectionItems,
      };
    })
    .filter((section) => section.items.length > 0);
}
