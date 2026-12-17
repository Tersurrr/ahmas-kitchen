import Image from "next/image";
import { ChevronDown, ShieldCheck } from "lucide-react";

export default function Hero() {
  return (
    // lg:-mt-16 pulls the hero up under the fixed header so the photo fills the whole screen.
    <section id="home" className="relative h-[100svh] lg:-mt-16 min-h-[560px] w-full overflow-hidden bg-obsidian">
      <Image
        src="https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=2000&auto=format&fit=crop"
        alt="A vibrant spread of freshly prepared African cuisine"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/60 via-obsidian/35 to-obsidian" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        <h1 className="animate-hero-rise font-brand text-[4.25rem] font-semibold leading-[0.95] tracking-tight text-champagne-light drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)] sm:text-8xl md:text-9xl">
          Amahs Kitchen
        </h1>
        <p className="animate-hero-rise mt-5 max-w-md text-base text-white/85 [animation-delay:150ms] sm:text-lg">
          Fresh, flavorful African meals for pickup and delivery
        </p>
        <div className="animate-hero-rise mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur-md [animation-delay:300ms]">
          <ShieldCheck size={18} className="text-champagne-light" aria-hidden="true" />
          Registered business in Massachusetts
        </div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to our welcome message"
        className="absolute bottom-8 left-1/2 z-10 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
      >
        <ChevronDown size={22} className="animate-bounce" />
      </a>
    </section>
  );
}
