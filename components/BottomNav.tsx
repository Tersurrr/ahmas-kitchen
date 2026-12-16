"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, PartyPopper, Phone } from "lucide-react";
import clsx from "clsx";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/menu", label: "Menu", icon: BookOpen },
  { href: "/menu#category-catering", label: "Catering", icon: PartyPopper },
  { href: "#contact", label: "Contact", icon: Phone },
];

export default function BottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <nav className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant/10 bg-surface shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
      <div className="flex justify-around items-center h-16 px-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : href === "/menu" && pathname.startsWith("/menu");
          return (
            <Link
              key={href}
              href={href}
              prefetch={true}
              className={clsx(
                "flex flex-col items-center justify-center gap-0.5 px-4 py-1 rounded-xl transition-colors",
                active ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant"
              )}
            >
              <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
              <span className="text-[12px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
