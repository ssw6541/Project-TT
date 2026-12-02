import { Landing } from '@/components/landing';
import { ui } from '@/i18n/ui';
import type { Locale } from '@/lib/prototype';
import { notFound } from 'next/navigation';
export default async function Page({params}:{params:Promise<{locale:string}>}) { const {locale}=await params; if(!Object.hasOwn(ui,locale)) notFound(); return <Landing locale={locale as Locale}/>; }
