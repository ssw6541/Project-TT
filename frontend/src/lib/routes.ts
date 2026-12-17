// Route table for /[locale]/[section]/[[...slug]], shared by the page and the proxy.
// Kept free of other imports so the proxy bundle stays small.
export const topics = ['home','street','tradition','dessert','coffee','noodles','bread','seafood','recipes','travel'] as const;
// /status is an internal debugging screen: it exists only in development or when TT_DEV_PAGES=1 is set at build and
// run time. Everywhere else it is an unknown path and the proxy answers a real 404.
const devPages = process.env.NODE_ENV !== 'production' || process.env.TT_DEV_PAGES === '1';
export const sections: readonly string[] = ['community','explore','topics','recipes','x','collection','profile','settings','notifications','login','curate','terms','privacy','contact','plus', ...(devPages ? ['status'] : [])];
export const USERNAME = /^[a-z0-9_]{3,30}$/;
// Prerendered shell shared by every public profile. Not a valid username, so it is never reachable directly:
// the proxy rewrites /{locale}/profile/{existing username} to it and the browser reads the username from the URL.
export const PROFILE_SHELL = '-';
// Public, indexable sections (sitemap, canonical, hreflang). Personal and management pages are excluded.
export const indexableSections = ['community','explore','topics','recipes','terms','privacy','contact'] as const;

export function isKnownSectionPath(section: string, slug: readonly string[] = []): boolean {
  if (!sections.includes(section)) return false;
  if (slug.length === 0) return true;
  if (slug.length !== 1) return false;
  return (section === 'topics' && (topics as readonly string[]).includes(slug[0])) || (section === 'profile' && USERNAME.test(slug[0]));
}
