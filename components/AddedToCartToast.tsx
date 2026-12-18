"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "@/store/cart";

export default function AddedToCartToast() {
  const lastAdded = useCart((s) => s.lastAdded);
  const openCart = useCart((s) => s.openCart);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!lastAdded) return;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 2800);
    return () => clearTimeout(timer);
  }, [lastAdded]);

  return (
    <AnimatePresence>
      {visible && lastAdded && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.25 }}
          role={lastAdded.error ? "alert" : "status"}
          aria-live="polite"
          className="pointer-events-none fixed inset-x-3 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-[65] lg:bottom-6 flex justify-center"
        >
          <div className={`pointer-events-auto flex max-w-full items-center gap-2 rounded-full py-2 pl-3 pr-2 text-on-primary shadow-modal sm:gap-3 sm:pl-4 ${lastAdded.error ? "bg-red-800" : "bg-primary"}`}>
            {!lastAdded.error && <CheckCircle2 size={18} className="shrink-0 text-secondary" />}
            <span className="min-w-0 truncate text-sm font-medium">
              {lastAdded.message}
            </span>
            {!lastAdded.error && <button
              onClick={() => {
                openCart();
                setVisible(false);
              }}
              className="shrink-0 whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-white/25"
            >
              View Cart
            </button>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
