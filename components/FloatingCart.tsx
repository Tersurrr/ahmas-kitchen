"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/store/cart";

// A cart tab on the left edge of the screen, where it covers only dish photos and
// not the add buttons on the right. It appears once something is in
// the cart and its counter pops each time another item is added.
export default function FloatingCart() {
  const totalCount = useCart((s) => s.totalCount());
  const openCart = useCart((s) => s.openCart);
  const pathname = usePathname();

  // The /menu page is the plain list given to DoorDash.
  if (pathname === "/menu") return null;

  return (
    <AnimatePresence>
      {totalCount > 0 && (
        <motion.button
          type="button"
          onClick={openCart}
          aria-label={`Open cart, ${totalCount} ${totalCount === 1 ? "item" : "items"}`}
          initial={{ opacity: 0, x: -64 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -64 }}
          transition={{ type: "spring", damping: 18, stiffness: 260 }}
          className="fixed left-0 top-[calc(50%-1.75rem)] z-[45] grid h-14 w-16 place-items-center rounded-r-full border border-l-0 border-white/20 bg-accent pr-1 text-white shadow-[0_12px_32px_rgba(107,34,38,0.55)]"
        >
          <ShoppingBag size={24} aria-hidden="true" />
          <motion.span
            key={totalCount}
            initial={{ scale: 1.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 10, stiffness: 300 }}
            className="absolute -right-2 -top-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-obsidian bg-champagne-light px-1.5 text-xs font-bold text-obsidian"
            aria-hidden="true"
          >
            {totalCount}
          </motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
