import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Visibility-dependent pages must never be stored by the CDN or browser caches.
  async headers() {
    return [{ source: '/:locale(ko|ja|en)/curations/:id', headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }] }];
  },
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
