"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import RegistrationSeal from "./RegistrationSeal";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/videos", label: "Videos" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

// Computers only: a solid dark bar with the name and seal on the left and spaced capital links on the right.
// Phones get no header; they use the floating bottom nav.
export default function Header() {
  const pathname = usePathname();

  // The menu page is a plain menu list (the link given to DoorDash): no navigation there.
  if (pathname === "/menu") return null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 hidden border-b border-white/5 bg-ink lg:block">
      <div className="mx-auto flex h-20 max-w-container-max items-center justify-between px-gutter">
        <Link href="/" className="flex items-center gap-4" aria-label="Amahs Kitchen home">
          <span className="font-mont text-lg font-semibold uppercase tracking-[0.4em] text-white">Amahs Kitchen</span>
          <RegistrationSeal id="seal-ring-header" className="h-14 w-14 text-[0.7rem]" />
        </Link>

        <nav aria-label="Site" className="flex items-center gap-10">
          {links.map((l) => {
            const active = l.href === pathname;
            return (
              <Link
                key={l.href}
                href={l.href}
                prefetch={true}
                aria-current={active ? "page" : undefined}
                className={`font-mont text-[0.72rem] font-semibold uppercase tracking-[0.35em] transition-colors ${
                  active ? "text-copper" : "text-white hover:text-copper"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
