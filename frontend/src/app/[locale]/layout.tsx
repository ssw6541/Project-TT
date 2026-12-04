import { Suspense } from 'react';
﻿import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/locales';
import { AppFrame } from '@/components/app-frame';
export function generateStaticParams() { return locales.map(({ id }) => ({ locale: id })); }
export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const font = locales.find(item => item.id === locale)!.font;
  const href = `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&family=${font}&display=swap`;
  return <div lang={locale}><link rel="stylesheet" href={href}/><Suspense fallback={<div className="page-skeleton" role="status">Loading…</div>}><AppFrame locale={locale}>{children}</AppFrame></Suspense></div>;
}
