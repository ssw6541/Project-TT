import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // OpenNext currently cannot reliably resume Cache Components/PPR. Keep Vercel unchanged.
  cacheComponents: process.env.TT_CLOUDFLARE_PREVIEW !== '1',
  // Visibility-dependent pages must never be stored by the CDN or browser caches.
  async headers() {
    return [
      ...(process.env.TT_CLOUDFLARE_PREVIEW === '1' ? [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }] : []),
      { source: '/:locale(ko|ja|en)/curations/:id', headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }] },
    ];
  },
  partialPrefetching: process.env.TT_CLOUDFLARE_PREVIEW !== '1',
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
