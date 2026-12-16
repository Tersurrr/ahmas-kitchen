import Image from "next/image";
import { MapPin } from "lucide-react";
import OrderOptions from "@/components/OrderOptions";
import type { PublicSiteInfo } from "@/lib/types";

export default function Hero({ info }: { info: PublicSiteInfo }) {
  return (
    <section id="home" aria-labelledby="home-title" className="relative scroll-mt-16">
      <div className="relative min-h-[600px] w-full overflow-hidden sm:min-h-[640px] md:h-[80vh] md:h-[80dvh]">
        <Image
          src="https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=2000&auto=format&fit=crop"
          alt="A spread of freshly prepared African dishes"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/25" />

        <div className="relative z-10 mx-auto flex min-h-[600px] max-w-container-max flex-col items-center justify-center px-6 py-16 text-center sm:min-h-[640px] md:h-full">
          <div className="flex items-center gap-3 sm:gap-4">
            <Image
              src="/images/amahs-kitchen-logo.webp"
              alt=""
              aria-hidden="true"
              width={96}
              height={96}
              className="h-14 w-14 shrink-0 rounded-full object-cover sm:h-20 sm:w-20 md:h-24 md:w-24"
            />
            <p className="whitespace-nowrap font-brand text-[2.6rem] font-semibold leading-none tracking-tight text-[#C9A227] drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)] sm:text-7xl md:text-8xl">
              Amahs Kitchen
            </p>
          </div>

          <h1
            id="home-title"
            className="mt-6 max-w-3xl font-display text-3xl font-bold leading-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.6)] sm:text-4xl md:text-5xl"
          >
            Authentic African Food, Freshly Prepared
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)] sm:text-lg">
            Cameroonian and West African meals, soups and party trays for pickup, delivery and
            catering.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white/85">
            <MapPin size={16} aria-hidden="true" />
            Cooking in Massachusetts
          </p>

          <div className="mt-8 flex w-full justify-center">
            <OrderOptions info={info} variant="buttons" />
          </div>
        </div>
      </div>
    </section>
  );
}
