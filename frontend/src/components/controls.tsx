'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ui } from '@/i18n/ui';
import type { Locale } from '@/lib/prototype';
import { locales } from '@/i18n/locales';

export function Language({locale}: {locale:Locale}) {
 const path=usePathname();
 useEffect(()=>{document.documentElement.lang=locale;},[locale]);
 const go = (id: string) => { if (id === locale) return; const parts=path.split('/'); parts[1]=id; window.location.assign(parts.join('/') + window.location.search + window.location.hash); };
 return <div className="language-switch" role="group" aria-label="Language">{locales.map(({id,label})=><button key={id} type="button" lang={id} aria-pressed={id===locale} title={label} aria-label={label} onClick={()=>go(id)}>{id.toUpperCase()}</button>)}</div>;
}
export function Header({locale}: {locale:Locale}) {
 const [open,setOpen]=useState(false); const t=ui[locale];
 return <header className="site-header"><div className="header-inner"><Link className="wordmark" href={`/${locale}`}><span className="mark">tt</span><span>TANUKI<br/>TABLE<span className="wordmark-dot">.</span></span></Link><nav className="desktop-nav" aria-label="Main">{[['x',t.x],['explore',t.explore],['topics',t.topics],['recipes',t.recipes],['community',t.community]].map(([href,name])=><Link key={href} href={`/${locale}/${href}`}>{name}</Link>)}</nav><div className="header-actions"><Language locale={locale}/><Link className="signin" href={`/${locale}/settings`}>{t.login}</Link><button type="button" className="menu-button" aria-label={open?t.close:t.openMenu} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'×':'☰'}</button></div></div>{open&&<nav className="mobile-menu" aria-label="Mobile">{[['x',t.x],['explore',t.explore],['topics',t.topics],['recipes',t.recipes],['community',t.community],['settings',t.settings]].map(([href,name])=><Link onClick={()=>setOpen(false)} key={href} href={`/${locale}/${href}`}>{name}</Link>)}</nav>}</header>;
}
export function Search({locale}: {locale:Locale}) {
 const t=ui[locale];return <form action={`/${locale}/explore`} className="search-box"><span aria-hidden="true">⌕</span><input name="q" aria-label={t.searchPlaceholder} placeholder={t.searchPlaceholder}/><button className="button dark" type="submit">{t.search}</button></form>;
}
export function Translation({locale,original,translated,language}: {locale:Locale;original:string;translated:string;language:Locale}) {
 const t=ui[locale]; const [mode,setMode]=useState<'translated'|'original'|'compare'>('translated');
 const same=language===locale;
 return <div className="translation"><div className="translation-copy" key={mode}>{mode==='compare'?<><p><small>{t.originalLabel}</small><br/>{original}</p><p><small>{t.translationLabel}</small><br/>{translated}</p></>:<p>{mode==='original'||same?original:translated}</p>}</div>{!same&&<div className="translation-actions"><span>{t.sampleTranslation} · {({ko:{ko:'한국어',ja:'일본어',en:'영어'},ja:{ko:'韓国語',ja:'日本語',en:'英語'},en:{ko:'Korean',ja:'Japanese',en:'English'}} as const)[locale][language]}</span><button onClick={()=>setMode(mode==='original'?'translated':'original')}>{mode==='original'?t.translated:t.original}</button><button onClick={()=>setMode(mode==='compare'?'translated':'compare')}>{mode==='compare'?t.close:t.compare}</button></div>}</div>;
}
