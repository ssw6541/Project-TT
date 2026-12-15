import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

// Read-only cache: serves only HTML prerendered at build time (landing pages, robots, error pages) from Workers
// static assets, without rendering on each request. No revalidation, no remote storage. Visibility-sensitive
// curation pages are dynamic (connection(), no-store) and are never prerendered, so they are never served from it.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
