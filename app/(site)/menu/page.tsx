import type { Metadata } from "next";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import { getCategories, getMenuItems } from "@/lib/data";
import { formatAvailability } from "@/lib/availability";
import { sortedOptions } from "@/lib/menu-options";
import { formatCurrency } from "@/lib/whatsapp";
import {
  createPageMetadata,
  menuStructuredData,
  webPageStructuredData,
} from "@/lib/seo";

// Always render the current menu: DoorDash and reviewers read this page, so it
// must never serve an older saved copy after a change in the admin panel.
export const dynamic = "force-dynamic";

const title = "African Food Menu: Pickup & Delivery";
const description =
  "Browse Amahs Kitchen's authentic African food menu, with freshly prepared meals available for pickup, delivery, and catering in Massachusetts.";

export const metadata: Metadata = createPageMetadata({
  title,
  description,
  path: "/menu",
});

export default async function MenuPage() {
  const [categories, items] = await Promise.all([getCategories(), getMenuItems()]);
  const primaryMenuImage = items.find((item) => item.menu_images?.[0]?.url)
    ?.menu_images?.[0]?.url;
  const itemsByCategory = new Map<string, typeof items>();
  for (const item of items) {
    if (!item.category_id) continue;
    const categoryItems = itemsByCategory.get(item.category_id) ?? [];
    categoryItems.push(item);
    itemsByCategory.set(item.category_id, categoryItems);
  }
  const knownCategoryIds = new Set(categories.map((category) => category.id));
  const sections = categories
    .map((category) => ({ category, items: itemsByCategory.get(category.id) ?? [] }))
    .filter((section) => section.items.length > 0);
  const otherItems = items.filter((item) => !item.category_id || !knownCategoryIds.has(item.category_id));
  if (otherItems.length > 0) {
    sections.push({
      category: { id: "other-menu-items", name: "More from the Menu", slug: "more", sort_order: Number.MAX_SAFE_INTEGER },
      items: otherItems,
    });
  }
  
  return (
    <>
      <JsonLd
        data={webPageStructuredData({
          name: `${title} | Amahs Kitchen`,
          description,
          path: "/menu",
          pageType: "CollectionPage",
          primaryImageUrl: primaryMenuImage,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Menu", path: "/menu" },
          ],
        })}
      />
      <JsonLd data={menuStructuredData(categories, items)} />
      <div className="-mt-16">
      <div className="cabinet-content">
        <div className="max-w-3xl mx-auto px-4 py-10">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mb-8 text-center">Full Menu</h1>

          {sections.length === 0 ? (
            <p className="text-on-surface-variant text-center py-16">
              Our menu is being freshly prepared. Check back soon.
            </p>
          ) : (
            sections.map(({ category, items: sectionItems }) => (
              <section key={category.id} id={`category-${category.slug}`} className="mb-10 scroll-mt-24">
                {category.id !== "other-menu-items" && (
                  <h2 className="font-display text-2xl font-bold text-primary border-b border-outline-variant pb-2 mb-2">
                    {category.name.trim()}
                  </h2>
                )}
                <ul className="divide-y divide-outline-variant">
                  {sectionItems.map((item) => {
                    const image = item.menu_images?.[0]?.url;
                    const options = sortedOptions(item);
                    const availability = formatAvailability(item);
                    return (
                      <li key={item.id} className="py-4 flex gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-4">
                            <h3 className="font-semibold text-primary">
                              {item.name.trim()}
                              {!item.is_available && (
                                <span className="ml-2 text-xs font-semibold text-red-600">Sold out</span>
                              )}
                            </h3>
                            {options.length <= 1 && (
                              <span className="font-semibold text-primary shrink-0">
                                {formatCurrency(options.length === 1 ? Number(options[0].price) : Number(item.price))}
                              </span>
                            )}
                          </div>
                          {options.length === 1 && (
                            <p className="text-xs text-on-surface-variant">{options[0].name.trim()}</p>
                          )}
                          {availability && (
                            <p className="text-xs font-medium text-on-secondary-container mt-0.5">{availability}</p>
                          )}
                          {item.description && (
                            <p className="text-sm text-on-surface-variant mt-1">{item.description.trim()}</p>
                          )}
                          {options.length > 1 && (
                            <ul className="mt-2 text-sm space-y-0.5">
                              {options.map((option) => (
                                <li key={option.id} className="flex justify-between gap-4">
                                  <span>{option.name.trim()}</span>
                                  <span className="font-medium">{formatCurrency(Number(option.price))}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        {image && (
                          <div className="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-surface-container-high">
                            <Image src={image} alt={item.name.trim()} fill sizes="96px" quality={65} className="object-cover" />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>
      </div>
      </div>
    </>
  );
}
