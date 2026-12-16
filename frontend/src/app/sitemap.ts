import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { absoluteUrl } from '@/lib/site';
import { indexableSections, topics } from '@/lib/routes';

const locales = ['ko', 'ja', 'en'] as const;
const entry = (rest: string, lastModified?: string): MetadataRoute.Sitemap[number][] => locales.map(locale => ({
  url: absoluteUrl(`/${locale}${rest}`),
  ...(lastModified ? { lastModified } : {}),
  alternates: { languages: { ko: absoluteUrl(`/ko${rest}`), ja: absoluteUrl(`/ja${rest}`), en: absoluteUrl(`/en${rest}`), 'x-default': absoluteUrl(`/en${rest}`) } },
}));

// Public curations are listed fresh on every request (visibility can change at any time). A failed lookup only
// drops them from the list; it never exposes anything. Login, personal, management and noindex pages are excluded,
// and so are public profiles (no search metadata, and members have not opted into search listing).
async function publicCurations(): Promise<{ id: string; updated_at: string }[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(`${url}/rest/v1/curations?select=id,updated_at&is_public=eq.true&order=updated_at.desc&limit=1000`, { headers: { apikey: key, accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const rows: unknown = await res.json();
    return Array.isArray(rows) ? rows.filter((r): r is { id: string; updated_at: string } => typeof r?.id === 'string') : [];
  } catch { return []; }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  return [
    ...entry(''),
    ...indexableSections.flatMap(section => entry(`/${section}`)),
    ...topics.flatMap(topic => entry(`/topics/${topic}`)),
    ...(await publicCurations()).flatMap(c => entry(`/curations/${c.id}`, c.updated_at)),
  ];
}
