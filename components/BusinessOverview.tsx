import Image from "next/image";
import Link from "next/link";

const partners = ["Uber", "Lyft", "Uber Eats"];

export default function BusinessOverview() {
  return (
    <section
      aria-labelledby="business-overview-title"
      className="mx-auto max-w-container-max px-4 pt-8 pb-6 md:px-gutter md:pt-10 md:pb-8"
    >
      <div className="grid overflow-hidden rounded-2xl border border-outline-variant/25 bg-white shadow-[0_6px_24px_rgba(60,36,30,0.08)] md:grid-cols-[1.15fr_1fr]">
        <div className="px-6 py-8 sm:px-10 md:px-12 md:py-12">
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
            Amahs Kitchen is a registered Massachusetts food business serving authentic
            African cuisine for everyday meals and special occasions. Customers can browse
            the menu online, choose pickup or delivery, and send their order directly to
            the kitchen through WhatsApp.
          </p>

          <div className="mt-6 rounded-xl bg-surface-container-low px-4 py-3.5">
            <p className="text-sm font-semibold text-primary">Pickup and delivery are also available through</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {partners.map((partner) => (
                <li
                  key={partner}
                  className="rounded-full border border-outline-variant/50 bg-white px-3.5 py-1 text-sm font-semibold text-primary"
                >
                  {partner}
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/menu"
            className="mt-7 inline-flex items-center rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-on-secondary transition-colors hover:bg-secondary-dark"
          >
            Browse the menu
          </Link>
        </div>

        <div className="relative min-h-[15rem] md:min-h-full">
          <Image
            src="/images/business-overview-food.webp"
            alt="A freshly prepared bowl of African beef stew with greens and peppers"
            fill
            sizes="(max-width: 768px) calc(100vw - 2rem), 560px"
            className="object-cover object-[center_56%]"
          />
        </div>
      </div>
    </section>
  );
}
