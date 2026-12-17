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

const glassButton =
  "grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const totalCount = useCart((s) => s.totalCount());
  const openCart = useCart((s) => s.openCart);
  const pathname = usePathname();
  const isHome = pathname === "/";
  // On the home page the header floats on the hero photo until the visitor scrolls.
  const overHero = isHome && atTop;

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          overHero ? "bg-transparent" : "border-b border-white/10 bg-obsidian/75 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto grid h-16 max-w-container-max grid-cols-[1fr_auto_1fr] items-center px-4 md:h-20 md:px-gutter">
          <div className="flex items-center">
            <button
              type="button"
              className={`${glassButton} lg:hidden`}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <nav className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-1.5 backdrop-blur-md lg:flex">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  prefetch={true}
                  className="rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link
            href="/"
            className={`justify-self-center font-brand text-2xl font-semibold text-champagne-light transition-opacity duration-300 md:text-3xl ${
              overHero ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
            tabIndex={overHero ? -1 : 0}
          >
            Amahs Kitchen
          </Link>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/menu"
              prefetch={true}
              className="hidden items-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark md:inline-flex"
            >
              Order Now
            </Link>
            <button type="button" aria-label="Open cart" onClick={openCart} className={`${glassButton} relative`}>
              <ShoppingBag size={20} />
              {totalCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white">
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
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <nav
        aria-label="Mobile menu"
        inert={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-[61] flex w-72 max-w-[80vw] flex-col border-r border-white/10 bg-obsidian/85 text-white shadow-modal backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <span className="font-brand text-2xl font-semibold text-champagne-light">
            Amahs Kitchen
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-2 hover:bg-white/10 transition-colors"
          >
            <X size={22} />
          </button>
        </div>
        <div className="flex flex-col gap-1 border-t border-white/10 px-4 py-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={true}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-3 text-base font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
