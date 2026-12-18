import Image from "next/image";
import RegistrationSeal from "./RegistrationSeal";

// Unsplash photos that crossfade one after another.
const SLIDES = [
  { src: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=2000&auto=format&fit=crop", alt: "A vibrant spread of freshly prepared African cuisine" },
  { src: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=2000&auto=format&fit=crop", alt: "Spiced meat skewers on a smoky grill" },
  { src: "https://images.unsplash.com/photo-1626074353765-517a681e40be?q=80&w=2000&auto=format&fit=crop", alt: "Spicy grilled chicken on a dark plate" },
  { src: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?q=80&w=2000&auto=format&fit=crop", alt: "A bowl of red pepper stew with chilies" },
];

function RisingWord({ word, delay, className }: { word: string; delay: number; className?: string }) {
  return (
    <span className={`inline-block ${className ?? ""}`} aria-hidden="true">
      {word.split("").map((ch, i) => (
        <span key={i} className="animate-hero-rise inline-block" style={{ animationDelay: `${delay + i * 45}ms` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  return (
    <section id="home" className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-ink lg:h-[calc(100svh-5rem)]">
      <div className="absolute inset-0">
        {SLIDES.map((s, i) => (
          <div key={s.src} className="hero-slide absolute inset-0" style={{ animationDelay: `${i * 7}s` }}>
            <Image src={s.src} alt={s.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </div>
        ))}
      </div>

      {/* Even dark wash so the centred title reads, fading into the page colour at the bottom. */}
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-ink" />
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.1] mix-blend-overlay" />

      {/* On phones the seal sits at the top; on computers it is in the header. */}
      <RegistrationSeal id="seal-ring-hero" className="absolute left-1/2 top-8 z-20 h-24 w-24 -translate-x-1/2 text-base lg:hidden" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 pb-16 text-center lg:pb-0">
        <h1 className="font-mont font-semibold uppercase leading-[1.1] text-white" aria-label="Amahs Kitchen">
          <span className="block pl-[0.3em] text-[2.6rem] tracking-[0.3em] sm:text-6xl lg:text-7xl">
            <RisingWord word="Amahs" delay={1300} />
          </span>
          <span className="block pl-[0.3em] text-[2.6rem] tracking-[0.3em] sm:text-6xl lg:text-7xl">
            <RisingWord word="Kitchen" delay={1550} />
          </span>
        </h1>

        <p style={{ animationDelay: "2100ms" }} className="animate-hero-rise relative mt-6 inline-block font-script text-2xl text-white/90  sm:text-3xl lg:text-4xl">
          cooked with love, served with flavor
          <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" aria-hidden="true">
            <path
              className="animate-draw-line text-copper"
              style={{ animationDelay: "2.4s" }}
              d="M2 8 C 60 2, 120 11, 180 6 S 270 3, 298 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </p>

      </div>
    </section>
  );
}
