import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Account } from '@/components/account';
import { AccountSettings } from '@/components/account-settings';
import { Curation } from '@/components/curation';
import { PublicProfile } from '@/components/public-profile';
import { CommunityApp } from '@/components/community';
import { topics, type Locale } from '@/lib/prototype';
import { ui } from '@/i18n/ui';
import { HealthCheck } from '../../status';
import { messages } from '@/i18n/messages';

const sections=['community','explore','topics','recipes','x','collection','profile','settings','notifications','status','login','curate'];
export default async function Section({params}:{params:Promise<{locale:string;section:string;slug?:string[]}>}) {
 const {locale,section,slug}=await params;
 if(!Object.hasOwn(ui,locale)||!sections.includes(section)|| (slug?.length && (slug.length!==1||!((section==='topics'&&topics.includes(slug[0] as typeof topics[number]))||(section==='profile'&&/^[a-z0-9_]{3,30}$/.test(slug[0])))))) notFound();
 if(section==='profile'&&slug?.[0])return <PublicProfile locale={locale as Locale} username={slug[0]}/>;
 if(section==='curate')return <Curation locale={locale as Locale}/>;
 if(section==='settings')return <AccountSettings locale={locale as Locale}/>;
 if(section==='login'||section==='profile')return <Suspense fallback={<div role="status">Loading…</div>}><Account locale={locale as Locale} view={section}/></Suspense>;
 if(section==='status')return <main className="status-page"><div className="status-panel"><span className="status-brand">TANUKI TABLE.</span><h1>{ui[locale as Locale].health}</h1><HealthCheck text={messages[locale as Locale]}/></div></main>;
 return <Suspense fallback={<div className="page-skeleton" role="status">Loading…</div>}><CommunityApp locale={locale as Locale} section={section} slug={slug?.[0]}/></Suspense>;
}
