import { siteConfig } from "@/lib/site-config";

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-16 py-section-gap px-4 md:px-gutter max-w-container-max mx-auto">
      <div className="mx-auto max-w-3xl rounded-2xl border border-outline-variant/25 bg-white px-6 py-9 text-center shadow-[0_6px_24px_rgba(60,36,30,0.08)] sm:px-10 md:px-14 md:py-12">
        <span className="font-dm text-sm font-bold uppercase tracking-widest text-secondary">About Us</span>
        <h2 className="mt-3 mb-5 font-dm text-3xl font-bold tracking-tight text-primary md:text-4xl">
          About Amahs Kitchen
        </h2>
        <p className="text-on-surface-variant leading-relaxed">
          {siteConfig.ownerName
            ? `Founded and operated by ${siteConfig.ownerName}, Amahs Kitchen is dedicated`
            : "Amahs Kitchen is dedicated"}{" "}
          to sharing the rich taste of African cuisine through
          carefully prepared meals made with quality ingredients. Every dish reflects our
          commitment to freshness, consistency, and exceptional service. From everyday meals to
          special celebrations, we strive to create a memorable dining experience for every
          customer.
        </p>
      </div>
    </section>
  );
}
