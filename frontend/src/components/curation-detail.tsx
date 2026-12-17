'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Embed } from './curation';
import { XShareActions } from './x-share';
import { AdSlot } from './ad-slot';
import { labels, type Locale } from '@/lib/prototype';
import type { PublicCuration } from '@/lib/curations';

const words = {
 ko: { by: '큐레이터', show: '게시물 보기', hide: '게시물 닫기', open: 'X에서 원문 열기', back: '큐레이션 목록', note: 'X 원문은 저장하지 않고 링크와 공식 임베드로만 표시합니다.' },
 ja: { by: 'キュレーター', show: '投稿を表示', hide: '投稿を閉じる', open: 'Xで元の投稿を開く', back: 'キュレーション一覧', note: 'Xの本文は保存せず、リンクと公式埋め込みのみで表示します。' },
 en: { by: 'Curated by', show: 'Show post', hide: 'Hide post', open: 'Open original on X', back: 'All curations', note: 'We store only the link and a note. The post is shown through the official X embed.' },
} as const;

export function CurationDetail({ locale, curation, shareText, title }: { locale: Locale; curation: PublicCuration; shareText: string; title: string }) {
 const t = words[locale];
 const [open, setOpen] = useState(false);
 const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(curation.created_at));
 return <main className="curation-page curation-detail">
  <div className="page-title"><h1>{title}</h1><p><Link href={`/${locale}/curate`}>← {t.back}</Link></p></div>
  <article className="curation-item">
   <div className="curation-meta"><strong>@{curation.x_handle ?? 'x'}</strong><span>· {date}</span>{curation.topic && <Link href={`/${locale}/topics/${curation.topic}`}>#{labels[locale][curation.topic]}</Link>}</div>
   {curation.note && <p className="curation-note">{curation.note}</p>}
   {curation.curator && <p className="curation-muted">{t.by} {curation.curator}</p>}
   {open && <Embed id={curation.x_post_id} locale={locale}/>}
   <div className="curation-actions"><button onClick={() => setOpen(v => !v)} aria-expanded={open}>{open ? t.hide : t.show}</button><a href={curation.x_url} target="_blank" rel="noreferrer noopener">{t.open} ↗</a></div>
   <p className="curation-muted">{t.note}</p>
  </article>
  <XShareActions locale={locale} text={shareText} path={`/${locale}/curations/${curation.id}`} preview={{ title: shareText.split('\n')[0], description: title }}/>
  <AdSlot placement="curation-detail" locale={locale}/>
 </main>;
}
