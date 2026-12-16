/** @type {import('next').NextConfig} */
const publicContentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "style-src-attr 'unsafe-inline'",
  // Menu photos live on the site; new ones may be shared from Google Drive.
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://images.unsplash.com",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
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
        source: "/:dir(images|media)/:path+",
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
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/d/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  // The bundled menu/video backups are read from disk at runtime.
  outputFileTracingIncludes: {
    "/**": ["./data/**"],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

module.exports = nextConfig;
