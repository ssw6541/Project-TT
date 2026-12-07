import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/locales';
import { getPublicCuration } from '@/lib/curations';
import { brandCard, cardMetadata, clip } from '@/lib/meta';
import { curationShareText, curationTitle, siteTagline } from '@/lib/curation-text';
import { CurationDetail } from '@/components/curation-detail';
import { labels } from '@/lib/prototype';

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const c = await getPublicCuration(id);
  // Private, deleted or unknown content exposes nothing and is not indexed.
  if (!c) return { title: 'TANUKI TABLE', robots: { index: false, follow: false } };
  const topic = c.topic ? labels[locale][c.topic] : null;
  const title = clip(c.note?.split('\n')[0] || curationTitle(locale, c.x_handle), 70);
  const description = clip([c.note, topic && `#${topic}`, siteTagline[locale]].filter(Boolean).join(' · '), 200);
  // No image TT is licensed to show is stored for X curations, so the brand card is used.
  return cardMetadata({ locale, title, description, path: `/${locale}/curations/${c.id}`, image: brandCard(curationTitle(locale, c.x_handle)), type: 'article' });
}

export default async function CurationPage({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const c = await getPublicCuration(id);
  if (!c) notFound();
  return <CurationDetail locale={locale} curation={c} shareText={curationShareText(locale, c.note, c.x_handle)} title={curationTitle(locale, c.x_handle)}/>;
}
