// The name on a dark screen for a moment while the page settles, then it fades away.
export default function Preloader() {
  return (
    <div aria-hidden="true" className="preloader fixed inset-0 z-[100] grid place-items-center bg-ink">
      <div className="preloader-word text-center font-mont text-white">
        <p className="pl-[0.5em] text-xl font-semibold uppercase tracking-[0.5em] sm:text-2xl">Amahs Kitchen</p>
        <p className="mt-3 pl-[0.4em] text-[0.65rem] uppercase tracking-[0.4em] text-copper">African cuisine</p>
      </div>
    </div>
  );
}
