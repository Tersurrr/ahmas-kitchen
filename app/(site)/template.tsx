// Each page fades in softly when it opens, including when going back. A CSS
// animation (not JavaScript) so pages stay visible even before scripts load,
// and only opacity, because a transform would break fixed-position pop-ups.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-fade-in">{children}</div>;
}
