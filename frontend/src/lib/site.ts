// Official public origin used for canonical URLs, Open Graph and X share links.
// Change NEXT_PUBLIC_SITE_URL to move to a custom domain; individual Vercel deployment URLs are never used.
export const DEFAULT_SITE_URL = 'https://project-tt-sage.vercel.app';
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return DEFAULT_SITE_URL;
    return url.origin;
  } catch { return DEFAULT_SITE_URL; }
}
export const absoluteUrl = (path: string): string => `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
