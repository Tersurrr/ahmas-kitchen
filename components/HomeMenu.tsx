"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBasket, UtensilsCrossed } from "lucide-react";
import type { Category, MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/whatsapp";
import { getDefaultOption, getDisplayPrice, requiresOptionSelection } from "@/lib/menu-options";
import { useCart } from "@/store/cart";
import FoodModal from "./FoodModal";

type HomeMenuSection = { category: Category; items: MenuItem[] };

const listMotion = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const itemMotion = {
  hidden: { opacity: 0, y: 22, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

function DishCard({ item, onAdd }: { item: MenuItem; onAdd: (item: MenuItem) => void }) {
  const photo = item.menu_images?.[0]?.url;
  return (
    <motion.li
      variants={itemMotion}
      className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-2.5 backdrop-blur-md sm:gap-4 sm:p-3"
    >
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-white/[0.06] sm:h-32 sm:w-32">
        {photo ? (
          <Image src={photo} alt={item.name} fill sizes="128px" className="object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-champagne/70">
            <UtensilsCrossed size={30} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <h3 className="text-base font-semibold leading-snug text-white sm:text-lg">{item.name}</h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-white/65 sm:text-sm">{item.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-lg font-bold text-champagne-light">{formatCurrency(getDisplayPrice(item))}</span>
          <button
            type="button"
            disabled={!item.is_available}
            aria-label={item.is_available ? `Add ${item.name} to cart` : `${item.name} is unavailable`}
            onClick={() => item.is_available && onAdd(item)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white shadow-[0_6px_20px_rgba(107,34,38,0.45)] transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40 disabled:shadow-none"
          >
            <ShoppingBasket size={21} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.li>
  );
}

export default function HomeMenu({ sections }: { sections: HomeMenuSection[] }) {
  const addItem = useCart((state) => state.addItem);
  const [optionItem, setOptionItem] = useState<MenuItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(sections[0]?.category.id ?? null);
  const activeSection = sections.find((section) => section.category.id === activeCategory) ?? sections[0];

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
    <section id="menu" className="scroll-mt-20 bg-obsidian px-4 pt-12 pb-section-gap md:px-gutter md:pt-16">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-champagne">Our menu</p>
          <h2 className="mt-3 font-brand text-4xl font-semibold text-white md:text-6xl">Our Food Categories</h2>
          <p className="mt-3 text-sm text-white/60">Tap a category to see every dish in it.</p>
        </motion.div>

        {activeSection && (
          <>
            <div className="-mx-4 mt-8 overflow-x-auto px-4 pt-2 pb-3 [scrollbar-width:none] md:mx-0 md:px-0">
              <motion.ul
                variants={listMotion}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                className="flex w-max gap-4 md:mx-auto md:w-auto md:flex-wrap md:justify-center"
              >
                {sections.map(({ category, items }) => {
                  const isActive = category.id === activeSection.category.id;
                  const photo = items.find((item) => item.menu_images?.[0]?.url)?.menu_images?.[0]?.url;
                  return (
                    <motion.li key={category.id} variants={itemMotion}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveCategory(category.id)}
                        className="group flex w-20 flex-col items-center gap-2 sm:w-24"
                      >
                        <span
                          className={`relative grid h-16 w-16 place-items-center overflow-hidden rounded-full border bg-white/[0.06] backdrop-blur-md transition-all duration-300 sm:h-20 sm:w-20 ${
                            isActive
                              ? "-translate-y-1 border-accent shadow-[0_0_0_3px_rgba(107,34,38,0.55),0_10px_30px_rgba(107,34,38,0.5)]"
                              : "border-white/15 group-hover:-translate-y-0.5 group-hover:border-champagne/60"
                          }`}
                        >
                          {photo ? (
                            <Image
                              src={photo}
                              alt=""
                              fill
                              sizes="80px"
                              className={`object-cover transition-transform duration-500 ${isActive ? "scale-110" : "group-hover:scale-105"}`}
                            />
                          ) : (
                            <UtensilsCrossed size={24} className="text-champagne/70" aria-hidden="true" />
                          )}
                        </span>
                        <span
                          className={`text-center text-xs font-semibold leading-tight transition-colors sm:text-sm ${
                            isActive ? "text-white" : "text-white/55"
                          }`}
                        >
                          {category.name}
                        </span>
                        <span
                          className={`h-0.5 rounded-full bg-accent transition-all duration-300 ${isActive ? "w-6" : "w-0"}`}
                          aria-hidden="true"
                        />
                      </button>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.ul
                key={activeSection.category.id}
                variants={listMotion}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                aria-label={`${activeSection.category.name} dishes`}
                className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5"
              >
                {activeSection.items.map((item) => (
                  <DishCard key={item.id} item={item} onAdd={quickAdd} />
                ))}
              </motion.ul>
            </AnimatePresence>
          </>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            href="/menu"
            className="group inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3.5 text-base font-semibold text-white shadow-[0_10px_30px_rgba(107,34,38,0.45)] transition-colors hover:bg-accent-dark"
          >
            See Full Menu
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {optionItem && <FoodModal item={optionItem} open={!!optionItem} onClose={() => setOptionItem(null)} />}
    </section>
  );
}
