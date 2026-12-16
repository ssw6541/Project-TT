import type { Metadata } from 'next';
import { absoluteUrl } from './site';
import type { Locale } from '@/i18n/locales';

export type CardImage = { url: string; alt: string; width?: number; height?: number };
const ogLocale: Record<Locale, string> = { ko: 'ko_KR', ja: 'ja_JP', en: 'en_US' };
// Brand card: used only when a content item has no image that TT has the right to show.
export const brandCard = (alt: string): CardImage => ({ url: absoluteUrl('/share-card.png'), alt, width: 1200, height: 630 });

// hreflang for a page that exists in every locale. `rest` is the path after the locale prefix ('' for the landing).
// x-default is English, where the root URL redirects. URLs use the official origin, like canonical.
export function localeAlternates(locale: Locale, rest: string): NonNullable<Metadata['alternates']> {
  return { canonical: absoluteUrl(`/${locale}${rest}`), languages: { ko: absoluteUrl(`/ko${rest}`), ja: absoluteUrl(`/ja${rest}`), en: absoluteUrl(`/en${rest}`), 'x-default': absoluteUrl(`/en${rest}`) } };
}

// twitter:site / twitter:creator are intentionally omitted until an official TT X account exists.
export function cardMetadata(o: { locale: Locale; title: string; description: string; path: string; image: CardImage; type?: 'website' | 'article' }): Metadata {
  const url = absoluteUrl(o.path);
  const image = { url: o.image.url, alt: o.image.alt, ...(o.image.width ? { width: o.image.width, height: o.image.height } : {}) };
  return {
    title: o.title,
    description: o.description,
    alternates: localeAlternates(o.locale, o.path.replace(/^\/(ko|ja|en)(?=\/|$)/, '')),
    openGraph: { title: o.title, description: o.description, url, siteName: 'TANUKI TABLE', type: o.type ?? 'website', locale: ogLocale[o.locale], images: [image] },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, images: [{ url: image.url, alt: image.alt }] },
  };
}

export const clip = (text: string, max: number) => { const t = text.replace(/\s+/g, ' ').trim(); return [...t].length > max ? `${[...t].slice(0, max - 1).join('').trimEnd()}…` : t; };
