import { Megaphone } from "lucide-react";
import Reveal from "./Reveal";

// The welcome message from the kitchen and the latest news, shown right after the hero.
export default function BusinessOverview() {
  return (
    <section id="about" aria-label="Welcome to Amahs Kitchen" className="scroll-mt-20 bg-obsidian px-4 pt-16 pb-8 md:px-gutter md:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-champagne">A welcome from our kitchen</p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 font-brand text-[1.9rem] font-medium leading-[1.25] text-white sm:text-[2.4rem] md:text-5xl md:leading-[1.15]">
            <span className="text-champagne-light">Amahs Kitchen</span> is a registered Massachusetts food business serving
            African cuisine for everyday meals and special occasions.
          </p>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="mx-auto mt-10 flex max-w-xl items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-left backdrop-blur-md">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-white">
              <Megaphone size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">News</p>
              <p className="mt-1 text-[15px] leading-relaxed text-white/85">
                Customers can browse the menu online, choose pickup or delivery, and send their order directly to the
                kitchen through WhatsApp.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
