"use client";

import Link from "next/link";
import { useState } from "react";
import type { Category, MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/whatsapp";
import { getDefaultOption, getDisplayPrice, requiresOptionSelection } from "@/lib/menu-options";
import { formatAvailability } from "@/lib/availability";
import { useCart } from "@/store/cart";
import FoodModal from "./FoodModal";

type HomeMenuSection = { category: Category; items: MenuItem[] };

export default function HomeMenu({ sections }: { sections: HomeMenuSection[] }) {
  const addItem = useCart((state) => state.addItem);
  const [optionItem, setOptionItem] = useState<MenuItem | null>(null);
  const hasItems = sections.length > 0;

  function quickAdd(item: MenuItem) {
    if (requiresOptionSelection(item)) {
      setOptionItem(item);
      return;
    }
    const defaultOption = getDefaultOption(item);
    addItem({
      menuItemId: item.id,
      optionId: defaultOption?.id ?? null,
      optionName: defaultOption?.name,
      name: item.name,
      price: defaultOption ? defaultOption.price : item.price,
      image: item.menu_images?.[0]?.url,
      quantity: 1,
    });
  }

  return (
    <section
      id="menu"
      className={`max-w-container-max mx-auto px-4 md:px-gutter ${hasItems ? "pt-16 pb-section-gap md:pt-12" : "pt-8 pb-12 md:pt-10 md:pb-16"}`}
    >
      <div className={`flex items-end justify-between gap-4 ${hasItems ? "mb-10" : ""}`}>
        <div>
          <h2 className="font-display text-3xl font-bold text-primary md:text-4xl">From our kitchen</h2>
        </div>
        <Link
          href="/menu"
          className="shrink-0 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
        >
          Full menu
        </Link>
      </div>

      {hasItems && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8 xl:grid-cols-3">
            {sections.map(({ category, items: categoryItems }) => (
              <section key={category.id} aria-labelledby={`home-category-${category.id}`} className="rounded-2xl bg-white p-4 shadow-soft md:p-5">
                <div className="mb-3 flex items-center gap-3">
                  <h3 id={`home-category-${category.id}`} className="font-display text-[22px] font-bold text-primary md:text-2xl">{category.name}</h3>
                  <span className="h-px flex-1 bg-secondary/40" />
                </div>
                <ul className="divide-y divide-outline-variant/25">
                  {categoryItems.map((item) => (
                    <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 py-3 first:pt-1 last:pb-1 md:gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold text-primary">{item.name}</p>
                        <AvailabilityLine item={item} className="mt-0.5" />
                        {item.description && <p className="mt-0.5 truncate text-[13px] text-on-surface-variant md:text-xs">{item.description}</p>}
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-base font-semibold text-primary">{formatCurrency(getDisplayPrice(item))}</span>
                      <button
                        type="button"
                        disabled={!item.is_available}
                        aria-label={`Add ${item.name} to cart`}
                        onClick={() => item.is_available && quickAdd(item)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-secondary text-lg font-bold leading-none text-on-secondary transition-colors hover:bg-secondary-dark disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-on-surface-variant"
                      >
                        {item.is_available ? "+" : "—"}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {optionItem && (
            <FoodModal item={optionItem} open={!!optionItem} onClose={() => setOptionItem(null)} />
          )}
        </>
      )}
    </section>
  );
}

function AvailabilityLine({ item, className = "" }: { item: MenuItem; className?: string }) {
  const text = formatAvailability(item);
  if (!text) return null;
  return <p className={`text-[13px] font-medium text-on-secondary-container md:text-xs ${className}`}>{text}</p>;
}
