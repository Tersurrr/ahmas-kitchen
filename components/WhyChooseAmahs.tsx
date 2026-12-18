"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

export type WhyChooseSlide = {
  reason: string;
  dishName: string;
  image: string;
};

const SLIDE_MS = 4500;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function subscribeNothing() {
  return () => {};
}

export default function WhyChooseAmahs({ slides }: { slides: WhyChooseSlide[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  // null until the visitor presses pause/play themselves.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);

  // false on the server and during hydration, true once running in the browser.
  const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const playing = userPaused === null ? !reducedMotion : !userPaused;

  // Wake the section up when the visitor scrolls down to it, and rest it again
  // when it leaves the screen.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [playing, inView, slides.length]);

  if (slides.length === 0) return null;

  // The box starts lowered and faded, then rises into place the first time it
  // is on screen. Without JavaScript, or with reduced motion, it simply shows.
  const waitingToReveal = isClient && !seen && !reducedMotion;

  return (
    <section
      id="why-amahs"
      aria-labelledby="why-amahs-title"
      className="mx-auto max-w-container-max px-4 pb-section-gap md:px-gutter"
    >
      <h2
        id="why-amahs-title"
        className="text-center font-mont text-2xl font-semibold uppercase leading-snug tracking-[0.35em] text-white md:text-3xl"
      >
        Why choose <span className="whitespace-nowrap">Amahs Kitchen</span>
      </h2>
      <ul className="sr-only">
        {slides.map((slide) => (
          <li key={slide.reason}>{slide.reason}</li>
        ))}
      </ul>

      <div
        ref={boxRef}
        className={`mt-8 grid overflow-hidden border border-white/10 bg-white/[0.03] transition-all duration-700 ease-out md:grid-cols-2 ${
          waitingToReveal ? "translate-y-10 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div aria-hidden="true" className="relative h-64 overflow-hidden sm:h-80 md:order-2 md:h-auto md:min-h-[27rem]">
          {slides.map((slide, index) => {
            const isActive = index === active;
            return (
              <div
                key={slide.image}
                className={`absolute inset-0 transition-opacity duration-1000 ${isActive ? "opacity-100" : "opacity-0"}`}
              >
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) calc(100vw - 2rem), 600px"
                  className={`object-cover ${
                    isActive && seen
                      ? "scale-100 transition-transform duration-[6000ms] ease-out"
                      : "scale-110 transition-transform delay-[1100ms] duration-0"
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 md:order-1 md:px-12 md:py-12">
          <div aria-hidden="true" className="grid">
            {slides.map((slide, index) => {
              const isActive = index === active;
              return (
                <div
                  key={slide.reason}
                  className={`[grid-area:1/1] transition-all duration-700 ease-out ${
                    isActive ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
                  }`}
                >
                  <p className="font-mont text-2xl font-semibold uppercase leading-snug tracking-[0.2em] text-white md:text-4xl">
                    {slide.reason}
                  </p>
                  <p className="mt-4 font-mont text-[0.7rem] uppercase tracking-[0.25em] text-white/60">Pictured: {slide.dishName}</p>
                </div>
              );
            })}
          </div>

          <div aria-hidden="true" className="mt-6 flex gap-2">
            {slides.map((slide, index) => (
              <span
                key={slide.reason}
                className={`h-0.5 transition-all duration-500 ${
                  index === active ? "w-8 bg-copper" : "w-4 bg-white/30"
                }`}
              />
            ))}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <Link
              href="/menu"
              className="inline-flex items-center bg-white px-6 py-3 font-mont text-xs font-semibold uppercase tracking-[0.3em] text-ink transition-colors hover:bg-copper hover:text-white"
            >
              Order Now
            </Link>
            {slides.length > 1 && (
              <button
                type="button"
                onClick={() => setUserPaused(playing)}
                aria-label={playing ? "Pause the photo slideshow" : "Play the photo slideshow"}
                className="grid h-11 w-11 place-items-center border border-white/35 text-white transition-colors hover:bg-white/10"
              >
                {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
