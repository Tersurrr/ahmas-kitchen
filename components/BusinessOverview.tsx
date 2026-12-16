import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, PartyPopper, Soup, Truck, UtensilsCrossed } from "lucide-react";
import OrderOptions from "@/components/OrderOptions";
import type { PublicSiteInfo } from "@/lib/types";

export default function BusinessOverview({ info }: { info: PublicSiteInfo }) {
  const facts = [
    {
      icon: Soup,
      label: "Cuisine",
      value: "Cameroonian & West African: Ndolé, Eru, Poulet DG, pepper soups, fried rice and more",
    },
    {
      icon: Truck,
      label: "Ways to get your food",
      value: "Pickup or local delivery",
    },
    {
      icon: Clock,
      label: "Pickup hours",
      value: info.pickupHours || "Message us on WhatsApp for today's hours",
    },
    ...(info.deliveryHours
      ? [{ icon: Clock, label: "Delivery hours", value: info.deliveryHours }]
      : []),
    {
      icon: PartyPopper,
      label: "Catering",
      value: "Small, medium and large party trays. Please order ahead for events.",
    },
    {
      icon: MapPin,
      label: "Location",
      value: "Massachusetts",
    },
  ];

  return (
    <section
      aria-labelledby="business-overview-title"
      className="mx-auto max-w-container-max px-4 pt-12 pb-6 md:px-gutter md:pt-16"
    >
      <div className="overflow-hidden rounded-2xl bg-white shadow-soft">
        <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr]">
          <div className="p-6 sm:p-10">
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-secondary">
              Business overview
            </span>
            <h2
              id="business-overview-title"
              className="mt-3 font-display text-3xl font-bold leading-tight text-primary md:text-4xl"
            >
              Amahs Kitchen at a glance
            </h2>
            <p className="mt-4 text-base leading-relaxed text-on-surface-variant">
              Amahs Kitchen is a Massachusetts kitchen cooking authentic Cameroonian and West
              African food, from everyday plates and soups to party trays for special occasions.
              Browse the menu, choose pickup or delivery, and your order goes straight to the
              kitchen.
            </p>

            <dl className="mt-6 divide-y divide-outline-variant/30 border-y border-outline-variant/30">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3 py-3">
                  <dt className="flex w-40 shrink-0 items-start gap-2 text-sm font-semibold text-primary">
                    <Icon size={17} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="text-sm text-on-surface-variant">{value}</dd>
                </div>
              ))}
            </dl>

            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-dark"
            >
              <UtensilsCrossed size={17} aria-hidden="true" />
              Browse the menu
            </Link>
          </div>

          <div className="relative min-h-[16rem] md:min-h-full">
            <Image
              src="/images/business-overview-food.webp"
              alt="A bowl of African beef stew with greens and peppers from Amahs Kitchen"
              fill
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="border-t border-outline-variant/30 bg-surface-container-low p-6 sm:p-8">
          <h3 className="mb-4 font-display text-xl font-bold text-primary">How to order</h3>
          <OrderOptions info={info} variant="cards" />
        </div>
      </div>
    </section>
  );
}
