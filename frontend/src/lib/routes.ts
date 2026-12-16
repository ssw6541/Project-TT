// Route table for /[locale]/[section]/[[...slug]], shared by the page and the proxy.
// Kept free of other imports so the proxy bundle stays small.
export const topics = ['home','street','tradition','dessert','coffee','noodles','bread','seafood','recipes','travel'] as const;
export const sections = ['community','explore','topics','recipes','x','collection','profile','settings','notifications','status','login','curate'] as const;
export const USERNAME = /^[a-z0-9_]{3,30}$/;
// Prerendered shell shared by every public profile. Not a valid username, so it is never reachable directly:
// the proxy rewrites /{locale}/profile/{existing username} to it and the browser reads the username from the URL.
export const PROFILE_SHELL = '-';
// Public, indexable sections (sitemap, canonical, hreflang). Personal and management pages are excluded.
export const indexableSections = ['community','explore','topics','recipes'] as const;

export function isKnownSectionPath(section: string, slug: readonly string[] = []): boolean {
  if (!(sections as readonly string[]).includes(section)) return false;
  if (slug.length === 0) return true;
  if (slug.length !== 1) return false;
  return (section === 'topics' && (topics as readonly string[]).includes(slug[0])) || (section === 'profile' && USERNAME.test(slug[0]));
}
