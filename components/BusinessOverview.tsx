import Reveal from "./Reveal";
import Shards from "./Shards";

// About: the welcome from the kitchen and the latest news, set in small spaced capitals.
export default function BusinessOverview() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-20 bg-ink px-6 py-20 md:px-gutter md:py-28">
      <Shards />
      <div className="relative mx-auto max-w-5xl">
        <Reveal>
          <h2 id="about-title" className="text-center font-mont text-3xl font-semibold uppercase tracking-[0.5em] text-white md:text-4xl">
            <span className="pl-[0.5em]">About</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 text-center md:grid-cols-2 md:gap-16 md:text-left">
          <Reveal delay={0.1}>
            <p className="font-mont text-[0.8rem] uppercase leading-[1.9] tracking-[0.18em] text-white/85">
              Amahs Kitchen is a registered Massachusetts food business serving African cuisine for everyday meals and
              special occasions.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div>
              <p className="font-mont text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-copper">News</p>
              <p className="mt-3 font-mont text-[0.8rem] uppercase leading-[1.9] tracking-[0.18em] text-white/85">
                Customers can browse the menu online, choose pickup or delivery, and send their order directly to the
                kitchen through WhatsApp.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
