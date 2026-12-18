import Image from "next/image";

export default function Hero() {
  return (
    // lg:-mt-16 pulls the hero up under the fixed header so the photo fills the whole screen.
    <section id="home" className="relative h-[100svh] lg:-mt-16 min-h-[600px] w-full overflow-hidden bg-obsidian">
      <Image
        src="https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=2000&auto=format&fit=crop"
        alt="A vibrant spread of freshly prepared African cuisine"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      {/* Dark at the top and bottom so the text reads; the food stays clear in the middle. */}
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/20 via-50% to-obsidian/95" />

      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-between px-6 pt-8 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-10 lg:pt-28 lg:pb-14">
        <div>
          <p className="animate-hero-rise text-xs text-white/80">Registered business in Massachusetts</p>

          <a
            href="#about"
            className="animate-hero-rise mt-8 inline-block text-xs text-white/85 underline underline-offset-4 [animation-delay:100ms] hover:text-white"
          >
            Welcome to Amahs Kitchen
          </a>

          <h1 className="animate-hero-rise mt-3 max-w-xl font-brand text-[3.25rem] font-normal leading-[0.95] tracking-tight text-white [animation-delay:200ms] sm:text-7xl lg:text-8xl">
            Amahs Kitchen
          </h1>
        </div>

        <div className="animate-hero-rise max-w-sm [animation-delay:350ms]">
          <p className="text-sm leading-snug text-white/90">
            Fresh, home-style African meals for everyday eating and special occasions, ready for pickup or delivery.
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
