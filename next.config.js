/** @type {import('next').NextConfig} */
const supabaseUrl = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "");
  } catch {
    return null;
  }
})();
const supabaseHostname = supabaseUrl?.hostname || "";
const supabaseSources = supabaseUrl ? [supabaseUrl.origin] : [];
const supabaseSocketSources = supabaseUrl ? [`wss://${supabaseUrl.host}`] : [];

// Build each directive from a list of sources so they are always separated by
// a space. A missing space glues two sources into one invalid source, which the
// browser drops: "'self'https://..." once removed 'self' from connect-src and
// blocked the checkout's request to /api/orders.
const directive = (name, ...sources) => [name, ...sources].join(" ");

const publicContentSecurityPolicy = [
  directive("default-src", "'self'"),
  directive("base-uri", "'self'"),
  directive("object-src", "'none'"),
  directive("frame-ancestors", "'none'"),
  directive("form-action", "'self'"),
  directive("script-src", "'self'", "'unsafe-inline'"),
  directive("style-src", "'self'", "'unsafe-inline'"),
  directive("style-src-attr", "'unsafe-inline'"),
  directive("img-src", "'self'", "data:", "blob:", ...supabaseSources, "https://images.unsplash.com"),
  directive("media-src", "'self'", "blob:", ...supabaseSources),
  directive("font-src", "'self'", "data:"),
  directive("connect-src", "'self'", ...supabaseSources, ...supabaseSocketSources),
].join("; ");

const nextConfig = {
  // Keep Turbopack scoped to this project when another package-lock.json exists higher up.
  turbopack: {
    root: __dirname,
  },
  // CI and diagnostics can isolate their build cache without affecting production defaults.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Content-Security-Policy", value: publicContentSecurityPolicy },
        ],
      },
    ];
  },
  images: {
    // Next.js 16 only permits configured image quality values.
    qualities: [65, 75, 80],
    remotePatterns: [
      ...(supabaseHostname
        ? [{
            protocol: "https",
            hostname: supabaseHostname,
            pathname: "/storage/v1/object/public/**",
          }]
        : []),
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

module.exports = nextConfig;
