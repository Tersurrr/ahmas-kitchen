"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Clapperboard, UtensilsCrossed, type LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon; isActive: (path: string) => boolean };

const items: NavItem[] = [
  { href: "/#menu", label: "Menu", icon: UtensilsCrossed, isActive: (path) => path === "/" },
  { href: "/menu", label: "Full menu", icon: BookOpen, isActive: (path) => path === "/menu" },
  { href: "/videos", label: "Videos", icon: Clapperboard, isActive: (path) => path.startsWith("/videos") },
];

// Floating black pill at the bottom of phone screens, in place of a header.
export default function BottomNav() {
  const pathname = usePathname();

  // The /menu page is the plain list given to DoorDash.
  if (pathname === "/menu") return null;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:hidden"
    >
      <ul className="flex items-center gap-2 rounded-full border border-white/10 bg-obsidian/90 p-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {items.map(({ href, label, icon: Icon, isActive }) => {
          const active = isActive(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className="relative grid h-14 w-[4.5rem] place-items-center rounded-full text-white/75 transition-colors hover:text-white"
              >
                {active && (
                  <motion.span
                    layoutId="bottom-nav-active"
                    className="absolute inset-y-0 inset-x-2 rounded-full bg-accent shadow-[0_6px_18px_rgba(107,34,38,0.55)]"
                    transition={{ type: "spring", damping: 24, stiffness: 320 }}
                  />
                )}
                <Icon size={22} strokeWidth={1.6} className={`relative ${active ? "text-white" : ""}`} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
