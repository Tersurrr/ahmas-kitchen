"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag } from "lucide-react";
import { useCart } from "@/store/cart";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/videos", label: "Videos" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const totalCount = useCart((s) => s.totalCount());
  const openCart = useCart((s) => s.openCart);
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  // The menu page is a plain menu list (the link given to DoorDash): no navigation there.
  if (pathname === "/menu") return null;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 pointer-events-auto shadow-sm bg-surface/95 backdrop-blur">
        <div className="flex justify-between items-center h-16 px-4 md:px-gutter max-w-container-max mx-auto">
          <div className="flex items-center md:w-24">
            <button
              type="button"
              className="md:hidden p-2 hover:bg-surface-container transition-colors rounded-full"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          <nav className="hidden md:flex gap-8 items-center">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                prefetch={true}
                className="text-sm font-semibold tracking-wide text-on-surface-variant hover:text-primary transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              prefetch={true}
              className="hidden md:inline-flex items-center px-5 py-2.5 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              Order Now
            </Link>
            <button
              type="button"
              aria-label="Open cart"
              onClick={openCart}
              className="relative p-2 rounded-full hover:bg-surface-container transition-colors"
            >
              <ShoppingBag size={22} className="text-primary" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-secondary text-on-secondary text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu: slides in from the left. Kept outside the header, whose backdrop blur
        would otherwise trap these fixed layers inside the header bar. */}
      <div
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <nav
        aria-label="Mobile menu"
        inert={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-[61] flex w-72 max-w-[80vw] flex-col bg-surface shadow-soft transition-transform duration-300 md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <span className="font-brand text-2xl font-semibold text-primary">
            Amahs Kitchen
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-2 hover:bg-surface-container transition-colors"
          >
            <X size={22} />
          </button>
        </div>
        <div className="flex flex-col gap-1 border-t border-outline-variant/20 px-4 py-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={true}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-3 text-base font-semibold text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
