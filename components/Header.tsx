"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/videos", label: "Videos" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  const [atTop, setAtTop] = useState(true);
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Phones get no header (no hamburger): just the page and the floating cart.
  // On the home page the header floats on the hero photo until the visitor scrolls.
  const overHero = isHome && atTop;

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The menu page is a plain menu list (the link given to DoorDash): no navigation there.
  if (pathname === "/menu") return null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 hidden transition-colors lg:block duration-300 ${
          overHero ? "bg-transparent" : "border-b border-white/10 bg-obsidian/75 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto grid h-16 max-w-container-max grid-cols-[1fr_auto_1fr] items-center px-4 md:h-20 md:px-gutter">
          <div className="flex items-center">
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

          <span aria-hidden="true" />

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/menu"
              prefetch={true}
              className="hidden items-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark md:inline-flex"
            >
              Order Now
            </Link>
          </div>
        </div>
      </header>

    </>
  );
}
