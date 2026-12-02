import { messages, type Locale } from '@/i18n/messages';
import { HealthCheck } from './status';
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const text = messages[locale as Locale];
  if (!text) return null;
  return <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-12 sm:py-20">
    <nav aria-label="Language" className="flex gap-4">{Object.keys(messages).map(lang => <a key={lang} href={`/${lang}`}>{lang.toUpperCase()}</a>)}</nav>
    <header><p className="text-sm tracking-widest">TANUKI TABLE</p><h1 className="mt-4 text-4xl font-semibold">{text.title}</h1><p className="mt-4">{text.intro}</p></header>
    <HealthCheck text={text} />
  </main>;
}
