import type { Metadata } from "next";
import Image from "next/image";
import { getMenu } from "@/lib/data";
import { sortedOptions } from "@/lib/menu-options";
import { siteConfig } from "@/lib/site-config";
import { formatCurrency } from "@/lib/whatsapp";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Delivery Menu",
  description: `${siteConfig.name}: hot, freshly prepared Cameroonian and West African dishes for delivery.`,
  alternates: { canonical: `${siteConfig.url}/delivery-menu` },
  // The delivery-app copy of /menu: kept out of search results so it does not compete with /menu.
  robots: { index: false, follow: true },
};

/**
 * The menu link given to DoorDash. It lists every item whose "DoorDash" column in the
 * menu sheet is yes (all hot, prepared food), in the sheet's category order, with every
 * size and the optional sides spelled out so DoorDash's menu team can copy it as-is.
 */
export default async function DeliveryMenuPage() {
  const { categories, items } = await getMenu();
  const listed = items.filter((item) => item.on_doordash !== false);
  const sections = categories
    .map((category) => ({
      category,
      items: listed.filter((item) => item.category_id === category.id),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-bold tracking-widest uppercase text-secondary">Delivery Menu</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mt-2">{siteConfig.name}</h1>
        <p className="text-on-surface-variant mt-3">
          Authentic Cameroonian and West African cooking. Every dish is prepared fresh in our
          kitchen and served hot.
        </p>
        <p className="text-sm text-on-surface-variant mt-2">
          {siteConfig.phone} · Open Tuesday–Sunday, 11:00 AM–7:00 PM
        </p>
        {sections.length > 0 && (
          <nav aria-label="Menu sections" className="flex flex-wrap gap-2 mt-5">
            {sections.map(({ category }) => (
              <a
                key={category.id}
                href={`#${category.slug}`}
                className="text-sm px-3 py-1.5 rounded-full border border-outline-variant hover:bg-surface-container-low"
              >
                {category.name}
              </a>
            ))}
          </nav>
        )}
      </header>

      {sections.length === 0 ? (
        <p className="text-on-surface-variant text-center py-16">
          Our menu is being freshly prepared. Check back soon.
        </p>
      ) : (
        sections.map(({ category, items: sectionItems }) => (
          <section key={category.id} id={category.slug} className="mb-10 scroll-mt-24">
            <h2 className="font-display text-2xl font-bold text-primary border-b border-outline-variant pb-2 mb-2">
              {category.name}
            </h2>
            <ul className="divide-y divide-outline-variant">
              {sectionItems.map((item) => {
                const image = item.menu_images?.[0]?.url;
                const options = sortedOptions(item);
                const sides = (item.side_choices ?? []).filter((side) => side.on_doordash);
                return (
                  <li key={item.id} className="py-4 flex gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-4">
                        <h3 className="font-semibold text-primary">
                          {item.name}
                          {!item.is_available && (
                            <span className="ml-2 text-xs font-semibold text-red-600">Sold out</span>
                          )}
                        </h3>
                        {options.length <= 1 && (
                          <span className="font-semibold text-primary shrink-0">
                            {formatCurrency(options[0]?.price ?? item.price)}
                          </span>
                        )}
                      </div>
                      {options.length === 1 && (
                        <p className="text-xs text-on-surface-variant">{options[0].name}</p>
                      )}
                      {item.description && (
                        <p className="text-sm text-on-surface-variant mt-1">{item.description}</p>
                      )}
                      {options.length > 1 && (
                        <ul className="mt-2 text-sm space-y-0.5">
                          {options.map((option) => (
                            <li key={option.id} className="flex justify-between gap-4">
                              <span>{option.name}</span>
                              <span className="font-medium">{formatCurrency(option.price)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sides.length > 0 && (
                        <p className="mt-2 text-xs text-on-surface-variant">
                          <span className="font-semibold">Add a side (optional):</span>{" "}
                          {sides.map((side) => `${side.name} +${formatCurrency(side.price)}`).join(" · ")}
                        </p>
                      )}
                    </div>
                    {image && (
                      <div className="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-surface-container-high">
                        <Image src={image} alt={item.name} fill sizes="96px" quality={65} className="object-cover" />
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
  );
}
