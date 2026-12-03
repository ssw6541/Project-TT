'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Language } from './controls';
import { ui } from '@/i18n/ui';
import type { Locale } from '@/lib/prototype';

export function AppShell({locale,section,deck=false,actions,children}:{locale:Locale;section:string;deck?:boolean;actions?:React.ReactNode;children:React.ReactNode}) {
 const t=ui[locale];const [drawer,setDrawer]=useState(false);const [share,setShare]=useState(false);
 useEffect(()=>{if(!drawer&&!share)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setDrawer(false);setShare(false);}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[drawer,share]);
 const nav=[['x','𝕏',t.x],['community','⌂',t.all],['explore','⌕',t.explore],['topics','◉',t.topics],['recipes','▤',t.recipes],['collection','◇',t.saved],['notifications','♧',t.notifications],['profile','○',t.profile],['settings','⚙',t.settings]];
 return <div className={`workspace app-frame ${deck?'deck':'single'} ${section==='x'?'frame-x':'app-bg'}`}>
  <header className="workspace-header"><Link className="workspace-brand" href={`/${locale}`}><span className="workspace-brand-mark" aria-hidden="true">tt</span><span className="workspace-brand-name">TANUKI<br/>TABLE<span>.</span></span></Link><form action={`/${locale}/explore`} className="workspace-search"><input name="q" aria-label={t.search} placeholder={t.searchPlaceholder}/><button aria-label={t.search}>⌕</button></form>{actions}<Language locale={locale}/><Link className="workspace-profile" href={`/${locale}/profile`}>{t.profile}</Link><button className="workspace-menu" aria-label={t.openMenu} aria-expanded={drawer} onClick={()=>setDrawer(true)}>☰</button></header>
  <div className="workspace-body"><aside className="workspace-nav"><nav aria-label="Navigation">{nav.map(([href,icon,name])=><Link href={`/${locale}/${href}`} key={href} title={name} aria-current={section===href?'page':undefined}><span aria-hidden="true">{icon}</span><b>{name}</b></Link>)}</nav><button className="workspace-share" onClick={()=>setShare(true)} aria-label={t.share}><span>{t.share}</span></button></aside><div className="app-frame-content">{children}</div></div>
  <nav className="workspace-bottom" aria-label="Mobile navigation">{nav.filter(([href])=>['x','community','explore','collection'].includes(href)).map(([href,icon,name])=><Link key={href} href={`/${locale}/${href}`} aria-current={section===href?'page':undefined}><span>{icon}</span><small>{name}</small></Link>)}<button onClick={()=>setDrawer(true)}><span>☰</span><small>{t.more}</small></button></nav>
  {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}><div className="drawer" role="dialog" aria-modal="true" aria-label={t.openMenu} onClick={e=>e.stopPropagation()}><div className="drawer-head"><strong>TANUKI TABLE.</strong><button className="icon-button" aria-label={t.close} onClick={()=>setDrawer(false)}>×</button></div>{nav.map(([href,icon,name])=><Link key={href} href={`/${locale}/${href}`} aria-current={section===href?'page':undefined} onClick={()=>setDrawer(false)}>{icon} &nbsp; {name}</Link>)}<Language locale={locale}/></div></div>}
  {share&&<div className="overlay modal-overlay" onClick={()=>setShare(false)}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="share-title" onClick={e=>e.stopPropagation()}><button className="icon-button modal-close" aria-label={t.close} onClick={()=>setShare(false)}>×</button><h2 id="share-title">{t.share}</h2><p>{t.future}</p><p>{t.sample}</p><button className="button dark" onClick={()=>setShare(false)}>{t.close}</button></div></div>}
 </div>;
}
