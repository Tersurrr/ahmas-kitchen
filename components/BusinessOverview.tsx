import Image from "next/image";

export default function BusinessOverview() {
  return (
    <section
      id="about"
      aria-label="About Amahs Kitchen"
      className="mx-auto max-w-container-max scroll-mt-20 px-4 pt-8 pb-6 md:px-gutter md:pt-10 md:pb-8"
    >
      <div className="relative isolate flex min-h-[20rem] items-center overflow-hidden rounded-2xl bg-primary shadow-soft">
        <div className="absolute inset-0 -z-20 md:left-auto md:w-1/2">
          <Image
            src="/images/business-overview-food.webp"
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 768px) calc(100vw - 2rem), 600px"
            className="object-cover object-[center_56%]"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-primary/70 md:bg-gradient-to-r md:from-primary md:via-primary/85 md:via-[55%] md:to-transparent" />

        <div className="relative z-10 max-w-3xl px-6 py-12 sm:px-10 md:px-14 md:py-14">
          <p className="font-brand text-[1.75rem] font-medium leading-[1.25] text-white sm:text-[2.1rem] md:text-[2.6rem] md:leading-[1.18]">
            <span className="font-bold text-[#E0B43A]">Amahs Kitchen</span> is a registered
            Massachusetts food business serving African cuisine for everyday meals and special
            occasions.
          </p>
          <p className="mt-5 max-w-2xl font-brand text-xl font-medium leading-snug text-white/85 md:text-2xl">
            Customers can browse the menu online, choose pickup or delivery, and send their order
            directly to the kitchen through WhatsApp.
          </p>
        </div>
      </div>
    </section>
  );
}
