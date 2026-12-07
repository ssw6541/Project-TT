import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

// Public content and its card images stay crawlable (Twitterbot included). Only auth and API paths are excluded.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/auth/'] }], host: absoluteUrl('/') };
}
