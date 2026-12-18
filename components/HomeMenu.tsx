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

// Unsplash photo behind the "Menu" title band.
const MENU_BAND_PHOTO =
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2000&auto=format&fit=crop";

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
      className="flex gap-4 border border-white/10 bg-white/[0.03] p-3"
    >
      <div className="relative h-28 w-28 shrink-0 overflow-hidden bg-white/[0.06] sm:h-32 sm:w-32">
        {photo ? (
          <Image src={photo} alt={item.name} fill sizes="128px" className="object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-white/50">
            <UtensilsCrossed size={30} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <h3 className="font-mont text-[0.8rem] font-semibold uppercase leading-snug tracking-[0.15em] text-white sm:text-sm">{item.name}</h3>
        {item.description && (
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/60 sm:text-sm">{item.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="font-mont text-base font-semibold tracking-[0.08em] text-white">{formatCurrency(getDisplayPrice(item))}</span>
          <button
            type="button"
            disabled={!item.is_available}
            aria-label={item.is_available ? `Add ${item.name} to cart` : `${item.name} is unavailable`}
            onClick={() => item.is_available && onAdd(item)}
            className="grid h-11 w-11 shrink-0 place-items-center bg-white text-ink transition-colors hover:bg-copper hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            <ShoppingBasket size={20} strokeWidth={1.8} aria-hidden="true" />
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
    <section id="menu" className="scroll-mt-20 bg-ink pb-section-gap lg:scroll-mt-20">
      {/* Full-width photo band with the section title, like a printed menu cover. */}
      <div className="relative grid h-72 place-items-center overflow-hidden md:h-96">
        <Image src={MENU_BAND_PHOTO} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/60" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative px-6 text-center"
        >
          <h2 className="font-mont text-3xl font-semibold uppercase tracking-[0.5em] text-white md:text-5xl">
            <span className="pl-[0.5em]">Menu</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[16rem] font-mont text-[0.72rem] uppercase leading-relaxed tracking-[0.25em] text-white/85 [text-wrap:balance] md:max-w-md">
            Tap a category to see every dish in it
          </p>
        </motion.div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-12 md:px-gutter md:pt-16">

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
                              ? "-translate-y-1 border-copper shadow-[0_0_0_3px_rgba(186,147,112,0.3)]"
                              : "border-white/15 group-hover:-translate-y-0.5 group-hover:border-copper/60"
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
                            <UtensilsCrossed size={24} className="text-white/50" aria-hidden="true" />
                          )}
                        </span>
                        <span
                          className={`text-center font-mont text-[0.62rem] font-semibold uppercase leading-tight tracking-[0.18em] transition-colors sm:text-[0.68rem] ${
                            isActive ? "text-copper" : "text-white/60"
                          }`}
                        >
                          {category.name}
                        </span>
                        <span
                          className={`h-0.5 rounded-full bg-copper transition-all duration-300 ${isActive ? "w-6" : "w-0"}`}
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
                className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4"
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
            className="group inline-flex items-center gap-3 bg-white px-7 py-3.5 font-mont text-xs font-semibold uppercase tracking-[0.3em] text-ink transition-colors hover:bg-copper hover:text-white"
          >
            See full menu
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {optionItem && <FoodModal item={optionItem} open={!!optionItem} onClose={() => setOptionItem(null)} />}
    </section>
  );
}
