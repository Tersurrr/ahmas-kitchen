import Image from "next/image";

const MENU_IMAGES = "https://yhxpaadaaxohtagsbwha.supabase.co/storage/v1/object/public/menu-images";

// Photos crossfade one after another. All but the first are dishes from the kitchen's own menu.
const SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=2000&auto=format&fit=crop",
    alt: "A vibrant spread of freshly prepared African cuisine",
  },
  {
    src: `${MENU_IMAGES}/1783935976673-b6679e57-e6c6-4a52-a327-a51a9775b07d-whatsapp-image-2026-07-12-at-12-09-52-pm.webp`,
    alt: "Poulet DG with fried plantains and peppers",
  },
  {
    src: `${MENU_IMAGES}/1797458623818-cb01a158-26a2-4b9b-847c-ce4b3e7276e1-033de566-e61b-46d7-a5f9-cf1ce5882979.jpeg`,
    alt: "Fried pork and fried plantains with onions",
  },
  {
    src: `${MENU_IMAGES}/1784405245705-415b0266-1e1b-419e-9140-db1abfae4233-d64e0e7c-5b5c-40b5-aede-9e6fb16c9930.jpeg`,
    alt: "Mbongo Tchobi with boiled plantains",
  },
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
    // lg:-mt-16 pulls the hero up under the fixed header so the photo fills the whole screen.
    <section id="home" className="relative h-[100svh] lg:-mt-16 min-h-[620px] w-full overflow-hidden bg-obsidian">
      <div className="absolute inset-0">
        {SLIDES.map((s, i) => (
          <div key={s.src} className="hero-slide absolute inset-0" style={{ animationDelay: `${i * 7}s` }}>
            <Image src={s.src} alt={s.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </div>
        ))}
      </div>

      {/* Darken top and bottom for the text, warm it with a burgundy glow, add film grain. */}
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/90 via-obsidian/30 via-50% to-obsidian" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_85%,rgba(107,34,38,0.55),transparent_60%)]" />
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay" />

      {/* Registration tag hanging on a string from the top edge. */}
      <div className="absolute right-5 top-0 z-20 origin-top sm:right-10 lg:right-24 lg:top-16 lg:scale-125">
        <div className="animate-tag-swing flex flex-col items-center">
          <span className="block h-10 w-px bg-champagne-light/60 lg:h-8" aria-hidden="true" />
          <div className="relative -mt-1 w-[7.5rem] rounded-[3px] bg-accent px-3 pb-3 pt-6 text-center shadow-[0_10px_24px_rgba(0,0,0,0.45)] [clip-path:polygon(22%_0,78%_0,100%_14%,100%_100%,0_100%,0_14%)]">
            <span className="absolute left-1/2 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-obsidian ring-1 ring-champagne-light/50" aria-hidden="true" />
            <span className="block text-[0.6rem] uppercase tracking-[0.2em] text-champagne-light/80">Registered</span>
            <span className="mt-0.5 block font-brand text-lg italic leading-none text-white">Business</span>
            <span className="mx-auto my-2 block h-px w-8 bg-champagne-light/40" aria-hidden="true" />
            <span className="block text-[0.6rem] uppercase leading-tight tracking-[0.14em] text-champagne-light/80">
              State of Massachusetts
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-between px-6 pt-10 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-10 lg:pt-32 lg:pb-14">
        <div className="pt-24 sm:pt-16 lg:pt-0">
          <a
            href="#about"
            className="animate-hero-rise text-xs tracking-wide text-white/85 underline underline-offset-4 hover:text-white"
          >
            Welcome to Amahs Kitchen
          </a>

          <h1 className="mt-3 font-brand leading-[0.85] tracking-tight text-white" aria-label="Amahs Kitchen">
            <RisingWord word="Amahs" delay={150} className="text-[4.25rem] font-light sm:text-8xl lg:text-9xl" />
            <br />
            <RisingWord
              word="Kitchen"
              delay={420}
              className="pl-8 text-[4.75rem] font-medium italic text-champagne-light sm:pl-16 sm:text-[6.5rem] lg:text-[9rem]"
            />
          </h1>

          <p className="animate-hero-rise relative mt-4 inline-block -rotate-3 pl-10 font-script text-2xl text-champagne-light [animation-delay:900ms] sm:pl-20 sm:text-3xl lg:text-4xl">
            cooked with love, served with flavor
            <svg className="absolute -bottom-2 left-10 w-[85%] sm:left-20" viewBox="0 0 300 12" fill="none" aria-hidden="true">
              <path
                className="animate-draw-line"
                d="M2 8 C 60 2, 120 11, 180 6 S 270 3, 298 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </p>
        </div>

        <div className="animate-hero-rise max-w-sm [animation-delay:1100ms]">
          <p className="text-sm leading-snug text-white/90 lg:text-base">
            Fresh, <span className="font-brand text-lg italic leading-none text-champagne-light">home-style</span> African meals for
            everyday eating and special occasions, ready for pickup or delivery.
          </p>
          <a
            href="#menu"
            className="mt-5 inline-block rounded-sm bg-[#F7F2EA] px-4 py-2 text-xs font-medium text-obsidian transition-colors hover:bg-white"
          >
            See our menu
          </a>
        </div>
      </div>
    </section>
  );
}
