// Round seal: "Registered business · State of Massachusetts" around "MA".
export default function RegistrationSeal({ className = "", id = "seal-ring" }: { className?: string; id?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 200 200" className="animate-seal-spin h-full w-full" role="img" aria-label="Registered business, State of Massachusetts">
        <defs>
          <path id={id} d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
        </defs>
        <circle cx="100" cy="100" r="97" fill="none" stroke="#BA9370" strokeOpacity="0.7" strokeWidth="1.5" />
        <text className="fill-white font-mont" fontSize="14" fontWeight="600" letterSpacing="3">
          <textPath href={`#${id}`} textLength="470" lengthAdjust="spacing">
            REGISTERED BUSINESS · STATE OF MASSACHUSETTS ·
          </textPath>
        </text>
      </svg>
      <span
        className="absolute inset-[27%] grid place-items-center rounded-full border border-copper/70 font-mont text-[0.8em] font-semibold tracking-[0.15em] text-copper"
        aria-hidden="true"
      >
        MA
      </span>
    </div>
  );
}
