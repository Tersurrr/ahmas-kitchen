import Link from "next/link";
import { Mail, Phone, MessageCircle, Facebook, Music2, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { orderOptions } from "@/components/OrderOptions";
import type { PublicSiteInfo } from "@/lib/types";

const linkClass = "text-on-surface-variant hover:text-secondary transition-colors";

export default function Footer({ info }: { info: PublicSiteInfo }) {
  const phoneHref = `tel:${siteConfig.phone.replace(/[^+\d]/g, "")}`;

  return (
    <footer
      id="contact"
      className="scroll-mt-16 bg-surface-container-highest pt-16 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10 px-4 md:px-gutter"
    >
      <div className="max-w-container-max mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          <div>
            <p className="font-brand text-3xl font-semibold text-primary">{siteConfig.name}</p>
            <p className="mt-2 text-sm text-on-surface-variant">
              Authentic Cameroonian and West African food, freshly prepared in Massachusetts.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-on-surface-variant">
              <MapPin size={15} aria-hidden="true" /> Massachusetts, USA
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Amahs Kitchen on Facebook"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-surface-container-high px-3 text-sm font-semibold text-primary hover:bg-secondary hover:text-white transition-all"
              >
                <Facebook size={18} aria-hidden="true" />
                Facebook
              </a>
              <a
                href={siteConfig.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Amahs Kitchen on TikTok"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-surface-container-high px-3 text-sm font-semibold text-primary hover:bg-secondary hover:text-white transition-all"
              >
                <Music2 size={18} aria-hidden="true" />
                TikTok
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold tracking-widest uppercase text-primary mb-5">Order</h2>
            <ul className="space-y-3 text-sm">
              {orderOptions(info).map(({ key, label, href, external }) => (
                <li key={key}>
                  {!href ? (
                    <span className="text-on-surface-variant/70">{label} (coming soon)</span>
                  ) : external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{label}</a>
                  ) : (
                    <Link href={href} className={linkClass}>{label}</Link>
                  )}
                </li>
              ))}
              <li><Link href="/menu" className={linkClass}>Full menu</Link></li>
              <li><Link href="/menu#category-catering" className={linkClass}>Catering &amp; party trays</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold tracking-widest uppercase text-primary mb-5">Contact</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a href={phoneHref} className={`flex items-center gap-2 ${linkClass}`}>
                  <Phone size={16} aria-hidden="true" /> {siteConfig.phone}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${siteConfig.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 ${linkClass}`}
                >
                  <MessageCircle size={16} aria-hidden="true" /> WhatsApp us
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.email}`} className={`flex items-center gap-2 break-all ${linkClass}`}>
                  <Mail size={16} aria-hidden="true" className="shrink-0" /> {siteConfig.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold tracking-widest uppercase text-primary mb-5">Hours</h2>
            {info.pickupHours || info.deliveryHours ? (
              <dl className="space-y-2 text-sm text-on-surface-variant">
                {info.pickupHours && (
                  <div>
                    <dt className="font-semibold text-primary">Pickup</dt>
                    <dd>{info.pickupHours}</dd>
                  </div>
                )}
                {info.deliveryHours && (
                  <div>
                    <dt className="font-semibold text-primary">Delivery</dt>
                    <dd>{info.deliveryHours}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-sm text-on-surface-variant">Message us on WhatsApp for today&apos;s hours.</p>
            )}
          </div>
        </div>

        <div className="border-t border-outline-variant/30 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-xs text-on-surface-variant">
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap justify-center gap-4 text-xs">
            <li><Link href="/#about" className={linkClass}>About</Link></li>
            <li><Link href="/privacy" className={linkClass}>Privacy Policy</Link></li>
            <li><Link href="/cookies" className={linkClass}>Cookie Notice</Link></li>
            <li><Link href="/accessibility" className={linkClass}>Accessibility</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
