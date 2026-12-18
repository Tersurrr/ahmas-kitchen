import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const playfair = localFont({
  src: "./fonts/playfair-display-latin-variable.woff2",
  weight: "600 700",
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-variable.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-italic-variable.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

// Wide-spaced capitals for the landing page headings and labels.
const montserrat = localFont({
  src: "./fonts/montserrat-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

// Handwritten accent, used sparingly (hero note).
const caveat = localFont({
  src: "./fonts/caveat-latin-variable.woff2",
  weight: "400 700",
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: {
    default: "Amahs Kitchen | African Restaurant in Massachusetts",
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "Amahs Kitchen",
    "Amah's Kitchen",
    "African restaurant Massachusetts",
    "African food Massachusetts",
    "African catering Massachusetts",
    "African food pickup and delivery",
    ...(siteConfig.ownerName ? [siteConfig.ownerName] : []),
  ],
  creator: siteConfig.ownerName || siteConfig.name,
  authors: [
    {
      name: siteConfig.ownerName || siteConfig.name,
      url: siteConfig.url,
    },
  ],
  publisher: siteConfig.name,
  category: "restaurant",
  referrer: "origin-when-cross-origin",
  manifest: "/site.webmanifest",
  icons: {
    icon: {
      url: "/favicon.ico",
      type: "image/x-icon",
      sizes: "64x64",
    },
    apple: {
      url: "/images/amahs-kitchen-logo.webp",
      type: "image/webp",
      sizes: "512x512",
    },
  },
  openGraph: {
    title: "Amahs Kitchen | Authentic African Cuisine",
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/amahs-kitchen-social-food.jpg",
        width: 1200,
        height: 630,
        alt: "Freshly prepared puff-puff from Amahs Kitchen",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amahs Kitchen | Authentic African Cuisine",
    description: siteConfig.description,
    images: ["/images/amahs-kitchen-social-food.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${playfair.variable} ${cormorant.variable} ${caveat.variable} ${montserrat.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="font-body bg-background text-on-surface heritage-pattern antialiased">
        {children}
      </body>
    </html>
  );
}
