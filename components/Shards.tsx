// Small copper triangles that drift behind a section, for a little movement.
const SHARDS = [
  { left: "8%", top: "18%", size: 14, t: "11s", dx: "18px", dy: "-22px", r: "40deg" },
  { left: "22%", top: "70%", size: 9, t: "9s", dx: "-12px", dy: "-16px", r: "-30deg" },
  { left: "46%", top: "12%", size: 18, t: "13s", dx: "10px", dy: "20px", r: "25deg" },
  { left: "58%", top: "82%", size: 11, t: "10s", dx: "16px", dy: "-12px", r: "-45deg" },
  { left: "74%", top: "28%", size: 22, t: "14s", dx: "-20px", dy: "14px", r: "30deg" },
  { left: "88%", top: "64%", size: 10, t: "8s", dx: "-10px", dy: "-20px", r: "50deg" },
  { left: "34%", top: "44%", size: 7, t: "12s", dx: "12px", dy: "12px", r: "-20deg" },
  { left: "92%", top: "10%", size: 8, t: "10s", dx: "-14px", dy: "16px", r: "35deg" },
];

export default function Shards() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SHARDS.map((s, i) => (
        <svg
          key={i}
          className="shard absolute text-copper"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, opacity: 0.55, ["--t" as string]: s.t, ["--dx" as string]: s.dx, ["--dy" as string]: s.dy, ["--r" as string]: s.r }}
          viewBox="0 0 20 20"
        >
          <path d="M1 18 L19 3 L11 19 Z" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
