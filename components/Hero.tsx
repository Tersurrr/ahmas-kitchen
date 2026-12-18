import Image from "next/image";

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
    // lg:-mt-16 pulls the hero up under the fixed header so the photo fills the whole screen.
    <section id="home" className="relative h-[100svh] lg:-mt-16 min-h-[620px] w-full overflow-hidden bg-black">
      <div className="absolute inset-0">
        {SLIDES.map((s, i) => (
          <div key={s.src} className="hero-slide absolute inset-0" style={{ animationDelay: `${i * 7}s` }}>
            <Image src={s.src} alt={s.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </div>
        ))}
      </div>

      {/* Darken the edges so the type reads, and add a little film grain. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 via-45% to-black" />
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay" />

      {/* Round seal with the registration, turning slowly. */}
      <div className="absolute right-5 top-8 z-20 h-28 w-28 sm:right-10 lg:right-16 lg:top-28 lg:h-44 lg:w-44">
        <svg viewBox="0 0 200 200" className="animate-seal-spin h-full w-full" role="img" aria-label="Registered business, State of Massachusetts">
          <defs>
            <path id="seal-ring" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
          </defs>
          <text className="fill-white font-body" fontSize="14" fontWeight="500" letterSpacing="3">
            <textPath href="#seal-ring" textLength="470" lengthAdjust="spacing">
              REGISTERED BUSINESS · STATE OF MASSACHUSETTS ·
            </textPath>
          </text>
        </svg>
        <span
          className="absolute inset-[26%] grid place-items-center rounded-full border border-white/40 font-brand text-2xl italic text-white lg:text-3xl"
          aria-hidden="true"
        >
          MA
        </span>
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-6 pb-[calc(8rem+env(safe-area-inset-bottom))] sm:px-10 lg:pb-20">
        <h1 className="font-brand leading-[0.85] tracking-tight text-white" aria-label="Amahs Kitchen">
          <RisingWord word="Amahs" delay={150} className="text-[4.5rem] font-light sm:text-8xl lg:text-[10rem]" />
          <br />
          <RisingWord
            word="Kitchen"
            delay={420}
            className="pl-8 text-[5rem] font-medium italic sm:pl-16 sm:text-[6.5rem] lg:pl-28 lg:text-[10.5rem]"
          />
        </h1>

        <p className="animate-hero-rise relative mt-5 inline-block self-start -rotate-2 pl-10 font-script text-2xl text-white/85 [animation-delay:900ms] sm:pl-20 sm:text-3xl lg:pl-32 lg:text-4xl">
          cooked with love, served with flavor
          <svg className="absolute -bottom-2 left-10 w-[85%] sm:left-20 lg:left-32" viewBox="0 0 300 12" fill="none" aria-hidden="true">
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
    </section>
  );
}
