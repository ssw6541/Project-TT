import { Landing } from '@/components/landing';
import { ui } from '@/i18n/ui';
import type { Locale } from '@/lib/prototype';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { localeAlternates } from '@/lib/meta';
export async function generateMetadata({params}:{params:Promise<{locale:string}>}): Promise<Metadata> { const {locale}=await params; return Object.hasOwn(ui,locale) ? { alternates: localeAlternates(locale as Locale, '') } : {}; }
export default async function Page({params}:{params:Promise<{locale:string}>}) { const {locale}=await params; if(!Object.hasOwn(ui,locale)) notFound(); return <Landing locale={locale as Locale}/>; }
