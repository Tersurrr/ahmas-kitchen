"use client";

import { useState } from "react";
import type { MenuItem } from "@/lib/types";
import { getDefaultOption, requiresOptionSelection } from "@/lib/menu-options";
import { useCart } from "@/store/cart";
import FoodModal from "./FoodModal";

/** The round "+" button used in the menu list: adds the dish, or opens it to pick a size. */
export default function MenuAddButton({ item }: { item: MenuItem }) {
  const addItem = useCart((state) => state.addItem);
  const [open, setOpen] = useState(false);

  function handleClick() {
    if (!item.is_available) return;
    if (requiresOptionSelection(item)) {
      setOpen(true);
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
    <>
      <button
        type="button"
        disabled={!item.is_available}
        aria-label={`Add ${item.name.trim()} to cart`}
        onClick={handleClick}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-secondary text-lg font-bold leading-none text-on-secondary transition-colors hover:bg-secondary-dark disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-on-surface-variant"
      >
        {item.is_available ? "+" : "—"}
      </button>
      {open && <FoodModal item={item} open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
