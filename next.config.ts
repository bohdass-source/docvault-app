import type { NextConfig } from "next";

// Tooling config, read at build time; the app itself reads env only through src/lib/env.ts.
const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy. Everything loads from this origin: no CDN,
 * no third-party scripts, no framing.
 *
 * - 'unsafe-inline' for scripts: Next streams its page data in inline
 *   scripts, and the per-request nonce that would avoid this forces
 *   every page to render dynamically. External scripts stay blocked.
 * - 'wasm-unsafe-eval' and blob: workers: the on-device OCR engine.
 * - 'unsafe-eval' only in development, for React's dev tooling.
 * - form-action lists Google and Stripe because a Server Action that
 *   starts sign-in or checkout ends in a redirect to them.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self' https://accounts.google.com https://checkout.stripe.com https://billing.stripe.com",
].join("; ");

const nextConfig: NextConfig = {
  // Baseline hardening for every response.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  // Uploads go through Server Actions. Files are capped at 4 MB in the action itself.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
