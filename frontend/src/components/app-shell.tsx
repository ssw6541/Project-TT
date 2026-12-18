'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { XShareActions } from './x-share';
import { labels, topics } from '@/lib/prototype';
import { Language } from './controls';
import { ui } from '@/i18n/ui';
import { LegalLinks } from './legal-links';
import type { Locale } from '@/lib/prototype';
import { applyCountChange, badgeText, COUNT_EVENT, type CountChange } from '@/lib/notifications';

const icons: Record<string, string> = {
 x: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
 community: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 explore: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2',
 topics: 'M5 9h14M5 15h14M10 4 8 20M16 4l-2 16',
 recipes: 'M5 4h14v15H7a2 2 0 0 0-2 2zM5 4v17',
 curate: 'M4 6h10M4 12h8M4 18h6M17 14v6M14 17h6',
 collection: 'M6 3h12v18l-6-4-6 4z',
 notifications: 'M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 19a2 2 0 0 0 4 0',
 profile: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
 settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
 plus: 'M12 4v16M4 12h16',
 focus: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
 globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9',
 translate: 'M4 5h9M8.5 3v2M6 5c.8 3 2.8 5.6 5.5 7M11 5c-.8 3.4-3.2 6.4-6.5 8M13 21l4-9 4 9M14.5 18h5',
 compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
 check: 'M5 12.5l4.5 4.5L19 7.5',
 more: 'M5 12h.01M12 12h.01M19 12h.01',
};
export function Icon({ name }: { name: string }) {
 return <svg className="xs-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{name === 'x' ? <path d={icons.x} fill="currentColor"/> : <path d={icons[name]} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>}</svg>;
}

const curateLabel: Record<Locale, string> = { ko: '큐레이션', ja: 'キュレーション', en: 'Curations' };
const skipLabel: Record<Locale, string> = { ko: '본문으로 건너뛰기', ja: '本文へスキップ', en: 'Skip to main content' };
const composeLabel: Record<Locale, string> = { ko: '큐레이션 추가', ja: 'キュレーション追加', en: 'Curate a post' };
const unreadLabel: Record<Locale, (n: number) => string> = { ko: n => `읽지 않은 알림 ${n}개`, ja: n => `未読のお知らせ ${n}件`, en: n => `${n} unread notification${n === 1 ? '' : 's'}` };

// Unread notification count for signed-in members. Read once when the shell mounts (it persists across client
// navigation) and again on sign-in; the notifications page announces changes. No polling.
function useUnreadCount(): number {
 const [count, setCount] = useState(0);
 useEffect(() => {
  let alive = true; let unsubscribe = () => {};
  const onCount = (event: Event) => { const change = (event as CustomEvent<CountChange>).detail; if (change) setCount(c => applyCountChange(c, change)); };
  window.addEventListener(COUNT_EVENT, onCount);
  import('@/lib/supabase/browser').then(async ({ createClient }) => {
   const supabase = createClient();
   const refresh = async (signedIn: boolean) => {
    if (!signedIn) { if (alive) setCount(0); return; }
    const { data } = await supabase.rpc('unread_notification_count');
    if (alive && typeof data === 'number') setCount(data);
   };
   const { data: { session } } = await supabase.auth.getSession();
   await refresh(!!session);
   const { data: sub } = supabase.auth.onAuthStateChange((event, s) => { if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') refresh(!!s).catch(() => {}); });
   unsubscribe = () => sub.subscription.unsubscribe();
   if (!alive) unsubscribe();
  }).catch(() => {});
  return () => { alive = false; unsubscribe(); window.removeEventListener(COUNT_EVENT, onCount); };
 }, []);
 return count;
}
function Badge({ count, locale }: { count: number; locale: Locale }) {
 return count > 0 ? <span className="nav-badge"><span aria-hidden="true">{badgeText(count)}</span><span className="sr-only">{unreadLabel[locale](count)}</span></span> : null;
}

export function AppShell({ locale, section, deck = false, actions, children }: { locale: Locale; section: string; deck?: boolean; actions?: React.ReactNode; children: React.ReactNode }) {
 const t = ui[locale];
 const path = usePathname();
 const topic = path.split('/')[2] === 'topics' ? path.split('/')[3] : undefined;
 const sharePath = topic && (topics as readonly string[]).includes(topic) ? `/${locale}/topics/${topic}` : /^\/[a-z]{2}\/curations\/[0-9a-f-]{36}$/.test(path) ? path : null;
 const [drawer, setDrawer] = useState(false);
 const [share, setShare] = useState(false);
 const unread = useUnreadCount();
 useEffect(() => {
  if (!drawer && !share) return;
  const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setDrawer(false); setShare(false); } };
  window.addEventListener('keydown', close);
  return () => window.removeEventListener('keydown', close);
 }, [drawer, share]);
 const nav: [string, string][] = [['x', t.x], ['community', t.all], ['explore', t.explore], ['topics', t.topics], ['recipes', t.recipes], ['curate', curateLabel[locale]], ['collection', t.saved], ['notifications', t.notifications], ['profile', t.profile], ['settings', t.settings], ['plus', 'Plus']];
 const primary = ['community', 'explore', 'topics', 'curate', 'collection'];
 const mobile = ['community', 'explore', 'curate', 'collection'];
 const more = nav.filter(([href]) => !primary.includes(href));
 return <div className={`workspace app-frame xs ${deck ? 'deck' : 'single'} ${section === 'x' ? 'frame-x' : 'app-bg'}`}>
  <a className="skip-link" href="#main-content">{skipLabel[locale]}</a>
  <header className="topbar"><div className="topbar-inner">
   <Link className="topbar-brand" href={`/${locale}`} aria-label="TANUKI TABLE"><span className="xs-logo" aria-hidden="true">tt</span><span className="topbar-name">TANUKI TABLE</span></Link>
   <nav className="topnav" aria-label="Service navigation">{nav.filter(([href]) => primary.includes(href)).map(([href, name]) => <Link key={href} href={`/${locale}/${href}`} title={name} aria-current={section === href ? 'page' : undefined}><Icon name={href}/><span>{name}</span></Link>)}
    <details className="topmore"><summary>{t.more}<span aria-hidden="true"> ▾</span></summary><div className="topmore-panel">{more.map(([href, name]) => <Link key={href} href={`/${locale}/${href}`} aria-current={section === href ? 'page' : undefined}><Icon name={href}/>{name}{href === 'notifications' && <Badge count={unread} locale={locale}/>}</Link>)}{actions && <div className="topmore-actions">{actions}</div>}<button className="topmore-share" onClick={() => setShare(true)}>{t.share}</button></div></details>
   </nav>
   <form action={`/${locale}/explore`} className="topsearch"><input name="q" aria-label={t.search} placeholder={t.searchPlaceholder}/><button aria-label={t.search}>⌕</button></form>
   <Language locale={locale}/>
   <Link className="topbell" href={`/${locale}/notifications`} aria-label={t.notifications} aria-current={section === 'notifications' ? 'page' : undefined}><Icon name="notifications"/><Badge count={unread} locale={locale}/></Link>
   <Link className="topcompose" href={`/${locale}/curate`}>+ <span>{composeLabel[locale]}</span></Link>
   <button className="workspace-menu" aria-label={t.openMenu} aria-expanded={drawer} onClick={() => setDrawer(true)}>☰</button>
  </div></header>
  <div className="workspace-body"><div className="app-frame-content" id="main-content" tabIndex={-1}>{children}{section !== 'x' && <LegalLinks locale={locale}/>}</div></div>
  <nav className="workspace-bottom" aria-label="Mobile navigation">{nav.filter(([href]) => mobile.includes(href)).map(([href, name]) => <Link key={href} href={`/${locale}/${href}`} aria-current={section === href ? 'page' : undefined}><Icon name={href}/><span>{name}</span></Link>)}<button onClick={() => setDrawer(true)}><Icon name="more"/><span>{t.more}</span></button></nav>
  {drawer && <div className="overlay" onClick={() => setDrawer(false)}><div className="drawer" role="dialog" aria-modal="true" aria-label={t.openMenu} onClick={e => e.stopPropagation()}><div className="drawer-head"><strong>TANUKI TABLE.</strong><button className="icon-button" aria-label={t.close} onClick={() => setDrawer(false)}>×</button></div><form action={`/${locale}/explore`} className="topsearch drawer-search"><input name="q" aria-label={t.search} placeholder={t.searchPlaceholder}/><button aria-label={t.search}>⌕</button></form>{nav.map(([href, name]) => <Link key={href} href={`/${locale}/${href}`} aria-current={section === href ? 'page' : undefined} onClick={() => setDrawer(false)}><Icon name={href}/>{name}{href === 'notifications' && <Badge count={unread} locale={locale}/>}</Link>)}<LegalLinks locale={locale} className="legal-links drawer-legal" onNavigate={() => setDrawer(false)}/><Language locale={locale}/></div></div>}
  {share && <div className="overlay modal-overlay" onClick={() => setShare(false)}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="share-title" onClick={e => e.stopPropagation()}><button className="icon-button modal-close" aria-label={t.close} onClick={() => setShare(false)}>×</button><h2 id="share-title">{t.share}</h2><XShareActions locale={locale} text={topic ? `${labels[locale][topic]} · TANUKI TABLE` : 'TANUKI TABLE'} path={sharePath ?? `/${locale}`}/><button className="button dark" onClick={() => setShare(false)}>{t.close}</button></div></div>}
 </div>;
}
