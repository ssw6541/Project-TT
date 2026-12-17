import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Account } from '@/components/account';
import { AccountSettings } from '@/components/account-settings';
import { Curation } from '@/components/curation';
import { PublicProfile } from '@/components/public-profile';
import { CommunityApp } from '@/components/community';
import type { Metadata } from 'next';
import { feedFoods, labels, topics, type Locale } from '@/lib/prototype';
import { indexableSections, isKnownSectionPath, PROFILE_SHELL, sections } from '@/lib/routes';
import { absoluteUrl } from '@/lib/site';
import { brandCard, cardMetadata, localeAlternates } from '@/lib/meta';
import { ui } from '@/i18n/ui';
import { PolicyView, policyTitle, policyPages, type PolicyPage } from '@/components/policy-page';
import { PlusView, plusTitle, plusDescription } from '@/components/plus-page';
import { HealthCheck } from '../../status';
import { messages } from '@/i18n/messages';

const topicBlurb: Record<Locale, string> = { ko: '세계 곳곳의 식탁 이야기를 토픽으로 모아 보세요. TANUKI TABLE', ja: '世界の食卓の話をトピックで集めて楽しもう。TANUKI TABLE', en: 'Stories from tables around the world, gathered by topic. TANUKI TABLE' };
const photoSize: Record<string, [number, number]> = { china: [960, 475], italy: [960, 960], japan: [879, 659], korea: [800, 600], mexico: [960, 720], taiwan: [960, 636], turkey: [960, 962], usa: [960, 720] };
// Topic pages are public: the card uses a bundled sample food photo of that topic, or the brand card.
export async function generateMetadata({ params }: { params: Promise<{ locale: string; section: string; slug?: string[] }> }): Promise<Metadata> {
 const { locale, section, slug } = await params;
 if (Object.hasOwn(ui, locale) && !slug?.length && (indexableSections as readonly string[]).includes(section)) return { ...((policyPages as readonly string[]).includes(section) ? { title: `${policyTitle(locale as Locale, section as PolicyPage)} · TANUKI TABLE` } : {}), alternates: localeAlternates(locale as Locale, `/${section}`) };
 if (Object.hasOwn(ui, locale) && section === 'plus' && !slug?.length) return { title: `${plusTitle(locale as Locale)}`, description: plusDescription(locale as Locale), robots: { index: false, follow: true } };
 if (!Object.hasOwn(ui, locale) || section !== 'topics' || slug?.length !== 1 || !topics.includes(slug[0] as typeof topics[number])) return {};
 const l = locale as Locale; const topic = slug[0]; const label = labels[l][topic];
 const food = feedFoods.find(f => f.tags.includes(topic) && photoSize[f.country] && f.image.startsWith('/food/'));
 const dims = food ? photoSize[food.country] : undefined;
 const image = food ? { url: `${absoluteUrl(food.image)}`, alt: food.name[l], width: dims?.[0], height: dims?.[1] } : brandCard(label);
 return cardMetadata({ locale: l, title: `${label} · TANUKI TABLE`, description: topicBlurb[l], path: `/${l}/topics/${topic}`, image });
}
// Prerender every fixed section and topic page. They contain no per-user data (session UI is client-side),
// so they are served as static HTML instead of being rendered on each request. Public profiles stay on demand.
export function generateStaticParams() {
 return [...sections.map(section=>({section,slug:undefined as string[]|undefined})),...topics.map(topic=>({section:'topics',slug:[topic]})),{section:'profile',slug:[PROFILE_SHELL]}];
}
export default async function Section({params}:{params:Promise<{locale:string;section:string;slug?:string[]}>}) {
 const {locale,section,slug}=await params;
 if(Object.hasOwn(ui,locale)&&section==='profile'&&slug?.length===1&&slug[0]===PROFILE_SHELL)return <PublicProfile locale={locale as Locale}/>;
 if(!Object.hasOwn(ui,locale)||!isKnownSectionPath(section,slug)) notFound();
 if(section==='profile'&&slug?.[0])return <PublicProfile locale={locale as Locale} username={slug[0]}/>;
 if(section==='curate')return <Curation locale={locale as Locale}/>;
 if(section==='settings')return <AccountSettings locale={locale as Locale}/>;
 if(section==='login'||section==='profile')return <Suspense fallback={<div role="status">Loading…</div>}><Account locale={locale as Locale} view={section}/></Suspense>;
 if((policyPages as readonly string[]).includes(section))return <PolicyView locale={locale as Locale} page={section as PolicyPage}/>;
 if(section==='plus')return <PlusView locale={locale as Locale}/>;
 if(section==='status')return <main className="status-page"><div className="status-panel"><span className="status-brand">TANUKI TABLE.</span><h1>{ui[locale as Locale].health}</h1><HealthCheck text={messages[locale as Locale]}/></div></main>;
 return <Suspense fallback={<div className="page-skeleton" role="status">Loading…</div>}><CommunityApp locale={locale as Locale} section={section} slug={slug?.[0]}/></Suspense>;
}
