import type { Metadata } from "next";
import Image from "next/image";
import { getCategories, getMenuItems } from "@/lib/data";
import { buildDeliveryMenu } from "@/lib/delivery-menu";
import { siteConfig } from "@/lib/site-config";
import { formatCurrency } from "@/lib/whatsapp";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Delivery Menu",
  description: `${siteConfig.name} hot, freshly prepared African dishes for delivery.`,
  alternates: { canonical: `${siteConfig.url}/delivery-menu` },
  // A delivery-app version of /menu: keep it out of search results so it does not compete with /menu.
  robots: { index: false, follow: true },
};

export default async function DeliveryMenuPage() {
  const [categories, items] = await Promise.all([getCategories(), getMenuItems()]);
  const sections = buildDeliveryMenu(categories, items);
  const itemCount = sections.reduce((n, s) => n + s.items.length, 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-bold tracking-widest uppercase text-secondary">Delivery Menu</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mt-2">{siteConfig.name}</h1>
        <p className="text-on-surface-variant mt-3">
          Authentic Cameroonian and West African home-style cooking. Every dish is cooked fresh
          and served hot. Prices are per single order.
        </p>
        <p className="text-sm text-on-surface-variant mt-2">
          {siteConfig.phone} · Open Tuesday–Sunday, 11:00 AM–7:00 PM · {itemCount} dishes
        </p>
      </header>

      {sections.length === 0 ? (
        <p className="text-on-surface-variant text-center py-16">
          Our menu is being freshly prepared. Check back soon.
        </p>
      ) : (
        sections.map((section) => (
          <section key={section.id} id={section.id} className="mb-10">
            <h2 className="font-display text-2xl font-bold text-primary border-b border-outline-variant pb-2">
              {section.name}
            </h2>
            <p className="text-sm text-on-surface-variant mt-1 mb-4">{section.blurb}</p>
            <ul className="divide-y divide-outline-variant">
              {section.items.map(({ item, displayName, options, fromPrice }) => {
                const image = item.menu_images?.[0]?.url;
                return (
                  <li key={item.id} className="py-4 flex gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-4">
                        <h3 className="font-semibold text-primary">
                          {displayName}
                          {!item.is_available && (
                            <span className="ml-2 text-xs font-semibold text-red-600">Sold out</span>
                          )}
                        </h3>
                        {options.length <= 1 && (
                          <span className="font-semibold text-primary shrink-0">{formatCurrency(fromPrice)}</span>
                        )}
                      </div>
                      {options.length === 1 && !displayName.includes(options[0].name.trim()) && (
                        <p className="text-xs text-on-surface-variant">{options[0].name.trim()}</p>
                      )}
                      {item.description && (
                        <p className="text-sm text-on-surface-variant mt-1">{item.description.trim()}</p>
                      )}
                      {options.length > 1 && (
                        <ul className="mt-2 text-sm space-y-0.5">
                          {options.map((o) => (
                            <li key={o.id} className="flex justify-between gap-4">
                              <span>{o.name.trim()}</span>
                              <span className="font-medium">{formatCurrency(Number(o.price))}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {(item.side_choices?.length ?? 0) > 0 && (
                        <p className="mt-2 text-xs text-on-surface-variant">
                          <span className="font-semibold">Recommended sides (optional):</span>{" "}
                          {item.side_choices!.map((side) => `${side.name} +${formatCurrency(side.price)}`).join(" · ")}
                        </p>
                      )}
                    </div>
                    {image && (
                      <div className="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-surface-container-high">
                        <Image src={image} alt={item.name.trim()} fill sizes="96px" quality={60} className="object-cover" />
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
