import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/locales';
export function generateStaticParams() { return locales.map(({ id }) => ({ locale: id })); }
export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div lang={locale}>{children}</div>;
}
