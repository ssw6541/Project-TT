import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

// Public content and its card images stay crawlable (Twitterbot included). Only auth and API paths are excluded.
// The Cloudflare deployment serves the same file on purpose: crawlers must be allowed in to see its noindex header.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/auth/'] }], sitemap: absoluteUrl('/sitemap.xml'), host: absoluteUrl('/') };
}
