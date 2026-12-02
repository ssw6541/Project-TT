import { notFound } from 'next/navigation';
import { messages } from '@/i18n/messages';
export function generateStaticParams() { return Object.keys(messages).map(locale => ({ locale })); }
export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!Object.hasOwn(messages, locale)) notFound();
  return <div lang={locale}>{children}</div>;
}
