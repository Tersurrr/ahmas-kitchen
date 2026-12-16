import Link from "next/link";
import { ArrowUpRight, Car, ShoppingBag, Store } from "lucide-react";
import clsx from "clsx";
import type { PublicSiteInfo } from "@/lib/types";

type Option = {
  key: string;
  label: string;
  detail: string;
  href: string | null;
  external: boolean;
  icon: typeof ShoppingBag;
};

export function orderOptions(info: Pick<PublicSiteInfo, "doordashUrl" | "uberEatsUrl">): Option[] {
  return [
    {
      key: "online",
      label: "Order online",
      detail: "Pickup or delivery. Your order goes straight to the kitchen.",
      href: "/menu",
      external: false,
      icon: ShoppingBag,
    },
    {
      key: "doordash",
      label: "DoorDash pickup",
      detail: info.doordashUrl ? "Order on DoorDash and pick up from the kitchen." : "Our DoorDash store is being set up.",
      href: info.doordashUrl,
      external: true,
      icon: Store,
    },
    {
      key: "uber",
      label: "Uber Eats pickup",
      detail: info.uberEatsUrl ? "Order on Uber Eats and pick up from the kitchen." : "Our Uber Eats store is being set up.",
      href: info.uberEatsUrl,
      external: true,
      icon: Car,
    },
  ];
}

/** Three ways to order. "buttons" sits on the hero photo; "cards" sits on a light background. */
export default function OrderOptions({
  info,
  variant = "cards",
}: {
  info: Pick<PublicSiteInfo, "doordashUrl" | "uberEatsUrl">;
  variant?: "buttons" | "cards";
}) {
  const options = orderOptions(info);

  if (variant === "buttons") {
    return (
      <ul className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
        {options.map(({ key, label, href, external, icon: Icon }, index) => {
          const className = clsx(
            "inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition-colors sm:w-auto",
            index === 0
              ? "bg-secondary text-on-secondary hover:bg-secondary-dark"
              : "bg-white/95 text-primary hover:bg-white",
            !href && "cursor-default opacity-80",
          );
          const content = (
            <>
              <Icon size={18} aria-hidden="true" />
              {label}
              {!href && <span className="text-xs font-medium text-on-surface-variant">(soon)</span>}
            </>
          );
          return (
            <li key={key}>
              {!href ? (
                <span className={className} aria-disabled="true">{content}</span>
              ) : external ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>
              ) : (
                <Link href={href} className={className}>{content}</Link>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {options.map(({ key, label, detail, href, external, icon: Icon }, index) => {
        const className = clsx(
          "group flex h-full items-start gap-3 rounded-xl border p-4 transition-colors",
          index === 0
            ? "border-secondary bg-secondary/10 hover:bg-secondary/20"
            : "border-outline-variant/40 bg-white hover:border-secondary",
          !href && "pointer-events-none opacity-70",
        );
        const content = (
          <>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
              <Icon size={19} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 font-semibold text-primary">
                {label}
                {href && external && <ArrowUpRight size={15} aria-hidden="true" />}
                {!href && (
                  <span className="ml-1 rounded-full bg-surface-container-high px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                    Coming soon
                  </span>
                )}
              </span>
              <span className="mt-1 block text-sm text-on-surface-variant">{detail}</span>
            </span>
          </>
        );
        return (
          <li key={key}>
            {!href ? (
              <div className={className} aria-disabled="true">{content}</div>
            ) : external ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>
            ) : (
              <Link href={href} className={className}>{content}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
