'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import { apiConfigured, fetchXPostPreview, type XPostPreview } from '@/lib/api';
import { labels, topics, type Locale } from '@/lib/prototype';
import { XShareActions } from './x-share';
import { onTabKeys } from '@/lib/tab-keys';
import { curationShareText } from '@/lib/curation-text';

type Curation = { id: string; user_id: string; x_post_id: string; x_url: string; x_handle: string | null; note: string | null; topic: string | null; is_public: boolean; created_at: string };
type Author = { nickname: string | null; username: string | null };
type Tab = 'mine' | 'public';

const words = {
 ko: { detail: '상세·공유', shareOff: '비공개는 공유할 수 없음', shareHint: '공개 큐레이션만 X에 공유할 수 있습니다.', savedShare: '저장했습니다. 공개 큐레이션이라 X에 공유할 수 있습니다.', cacheWarn: '공개를 해제하거나 삭제해도 X에 이미 공유된 게시물과 미리보기 캐시는 자동으로 지워지지 않습니다.', embedNo: '게시물을 표시하지 못했습니다. 삭제되었거나 비공개이거나 X가 차단되었을 수 있습니다. 아래 링크로 원문을 열어 보세요.', title: '큐레이션', intro: 'X에서 발견한 게시물의 링크를 모아 나만의 코멘트와 토픽으로 정리하세요.', mine: '내 큐레이션', pub: '공개 큐레이션', new: '새 큐레이션', edit: '큐레이션 수정', url: 'X 게시물 주소', urlHint: 'https://x.com/계정/status/숫자', note: '내 코멘트', topic: '토픽', none: '토픽 없음', pubLabel: '다른 회원에게 공개', add: '추가', save: '저장', cancel: '취소', del: '삭제', delConfirm: '정말 삭제할까요?', yes: '삭제', editBtn: '수정', show: '게시물 보기', hide: '게시물 닫기', open: 'X에서 열기', invalid: 'x.com 또는 twitter.com의 게시물 주소를 입력해 주세요.', dup: '이미 큐레이션한 게시물입니다.', fail: '처리하지 못했습니다. 다시 시도해 주세요.', empty: '아직 큐레이션이 없습니다.', emptyPub: '공개된 큐레이션이 아직 없습니다.', login: '큐레이션을 만들려면 로그인하세요.', signin: '로그인', loading: '불러오는 중…', previewing: '게시물 확인 중…', previewNo: '미리보기를 불러오지 못했습니다. 저장 후 공식 임베드로 확인할 수 있습니다.', private: '비공개', public: '공개', by: '큐레이터', saved: '저장했습니다.', removed: '삭제했습니다.', original: 'X 원문은 저장하지 않고 링크와 공식 임베드로만 표시합니다.' },
 ja: { detail: '詳細・シェア', shareOff: '非公開はシェア不可', shareHint: '公開キュレーションのみXにシェアできます。', savedShare: '保存しました。公開キュレーションなのでXにシェアできます。', cacheWarn: '非公開にしたり削除しても、Xにすでに共有された投稿やプレビューのキャッシュは自動では消えません。', embedNo: '投稿を表示できませんでした。削除・非公開、またはXがブロックされている可能性があります。下のリンクから元の投稿を開いてください。', title: 'キュレーション', intro: 'Xで見つけた投稿のリンクを集め、自分のコメントとトピックで整理しましょう。', mine: 'マイキュレーション', pub: '公開キュレーション', new: '新規キュレーション', edit: 'キュレーションを編集', url: 'Xの投稿URL', urlHint: 'https://x.com/アカウント/status/数字', note: '自分のコメント', topic: 'トピック', none: 'トピックなし', pubLabel: '他のメンバーに公開', add: '追加', save: '保存', cancel: 'キャンセル', del: '削除', delConfirm: '本当に削除しますか？', yes: '削除する', editBtn: '編集', show: '投稿を表示', hide: '投稿を閉じる', open: 'Xで開く', invalid: 'x.com または twitter.com の投稿URLを入力してください。', dup: 'すでにキュレーション済みの投稿です。', fail: '処理できませんでした。もう一度お試しください。', empty: 'まだキュレーションがありません。', emptyPub: '公開されたキュレーションはまだありません。', login: 'キュレーションを作るにはログインしてください。', signin: 'ログイン', loading: '読み込み中…', previewing: '投稿を確認中…', previewNo: 'プレビューを取得できませんでした。保存後、公式埋め込みで確認できます。', private: '非公開', public: '公開', by: 'キュレーター', saved: '保存しました。', removed: '削除しました。', original: 'Xの本文は保存せず、リンクと公式埋め込みのみで表示します。' },
 en: { detail: 'Details & share', shareOff: 'Private: cannot share', shareHint: 'Only public curations can be shared to X.', savedShare: 'Saved. This curation is public, so you can share it on X.', cacheWarn: 'Making this private or deleting it does not remove posts already shared on X or their cached previews.', embedNo: 'The post could not be displayed. It may be deleted, protected, or X may be blocked. Use the link below to open the original.', title: 'Curations', intro: 'Collect posts you find on X and organize them with your own notes and topics.', mine: 'My curations', pub: 'Public curations', new: 'New curation', edit: 'Edit curation', url: 'X post URL', urlHint: 'https://x.com/account/status/123…', note: 'Your note', topic: 'Topic', none: 'No topic', pubLabel: 'Share with other members', add: 'Add', save: 'Save', cancel: 'Cancel', del: 'Delete', delConfirm: 'Delete this curation?', yes: 'Delete', editBtn: 'Edit', show: 'Show post', hide: 'Hide post', open: 'Open on X', invalid: 'Enter a post URL from x.com or twitter.com.', dup: 'You have already curated this post.', fail: 'Something went wrong. Please try again.', empty: 'No curations yet.', emptyPub: 'No public curations yet.', login: 'Sign in to create curations.', signin: 'Sign in', loading: 'Loading…', previewing: 'Checking the post…', previewNo: 'Preview unavailable. You can view the official embed after saving.', private: 'Private', public: 'Public', by: 'Curated by', saved: 'Saved.', removed: 'Deleted.', original: 'We store only the link and your note. The post itself is shown through the official X embed.' },
} as const;

export function parseXUrl(value: string): { id: string; handle: string; url: string } | null {
 const m = value.trim().match(/^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,25})(?:[/?#].*)?$/i);
 return m ? { id: m[2], handle: m[1], url: `https://x.com/${m[1]}/status/${m[2]}` } : null;
}

// The preview is optional. After the paid API refuses once, stop calling it for this page session.
let previewPausedUntil = 0;

type Twttr = { widgets: { createTweet: (id: string, el: HTMLElement, options: Record<string, unknown>) => Promise<HTMLElement | undefined> } };
let widgetsPromise: Promise<Twttr> | null = null;
function loadWidgets(): Promise<Twttr> {
 const w = window as unknown as { twttr?: Twttr };
 if (w.twttr?.widgets) return Promise.resolve(w.twttr);
 widgetsPromise ??= new Promise<Twttr>((resolve, reject) => {
  const script = document.createElement('script');
  script.src = 'https://platform.twitter.com/widgets.js';
  script.async = true;
  script.onload = () => (w.twttr?.widgets ? resolve(w.twttr) : reject(new Error('widgets')));
  script.onerror = () => { widgetsPromise = null; reject(new Error('widgets')); };
  document.head.appendChild(script);
 });
 return widgetsPromise;
}

export function Embed({ id, locale }: { id: string; locale: Locale }) {
 const ref = useRef<HTMLDivElement>(null);
 const [failed, setFailed] = useState(false);
 useEffect(() => {
  let active = true;
  const el = ref.current;
  // widgets.js can hang when blocked by the network or an extension; fall back to the saved note and link.
  const timer = setTimeout(() => { if (active && !el?.firstChild) setFailed(true); }, 10000);
  loadWidgets().then(t => t.widgets.createTweet(id, el!, { theme: 'light', lang: locale, dnt: true, align: 'center' })).then(node => { if (active && !node) setFailed(true); }).catch(() => { if (active) setFailed(true); });
  return () => { active = false; clearTimeout(timer); };
 }, [id, locale]);
 return <div className="curation-embed"><div ref={ref} />{failed && <p className="curation-muted" role="status">{words[locale].embedNo}</p>}</div>;
}

export function Curation({ locale }: { locale: Locale }) {
 const t = words[locale];
 const [userId, setUserId] = useState<string | null>(null);
 const [ready, setReady] = useState(false);
 const [tab, setTab] = useState<Tab>('public');
 const [items, setItems] = useState<Curation[]>([]);
 const [authors, setAuthors] = useState<Record<string, Author>>({});
 const [loading, setLoading] = useState(true);
 const [message, setMessage] = useState('');
 const [editing, setEditing] = useState<Curation | null>(null);
 const [url, setUrl] = useState('');
 const [note, setNote] = useState('');
 const [topic, setTopic] = useState('');
 const [isPublic, setIsPublic] = useState(false);
 const [busy, setBusy] = useState(false);
 const [preview, setPreview] = useState<{ state: 'idle' | 'loading' | 'ok' | 'none'; data?: XPostPreview }>({ state: 'idle' });
 const [shown, setShown] = useState<string[]>([]);
 const [confirming, setConfirming] = useState<string | null>(null);
 const [justSaved, setJustSaved] = useState<{ id: string; text: string } | null>(null);

 useEffect(() => {
  let active = true;
  (async () => {
   try {
    const { data: { user } } = await createClient().auth.getUser();
    if (!active) return;
    setUserId(user?.id ?? null);
    if (user) setTab('mine');
   } catch { /* anonymous browsing still works for public curations */ }
   if (active) setReady(true);
  })();
  return () => { active = false; };
 }, []);

 const load = useCallback(async () => {
  setLoading(true);
  try {
   const client = createClient();
   let query = client.from('curations').select('id,user_id,x_post_id,x_url,x_handle,note,topic,is_public,created_at').order('created_at', { ascending: false }).limit(50);
   query = tab === 'mine' ? query.eq('user_id', userId ?? '') : query.eq('is_public', true);
   const { data, error } = await query;
   if (error) throw error;
   const rows = (data ?? []) as Curation[];
   setItems(rows);
   const ids = [...new Set(rows.map(r => r.user_id))];
   if (tab === 'public' && ids.length) {
    const { data: profiles } = await client.from('profiles').select('id,nickname,username').in('id', ids);
    setAuthors(Object.fromEntries((profiles ?? []).map((p: { id: string } & Author) => [p.id, p])));
   }
   setMessage('');
  } catch { setItems([]); setMessage(t.fail); }
  setLoading(false);
 }, [tab, userId, t.fail]);
 useEffect(() => { if (ready && (tab === 'public' || userId)) { const timer = setTimeout(() => void load(), 0); return () => clearTimeout(timer); } }, [ready, tab, userId, load]);

 const parsed = parseXUrl(url);
 useEffect(() => {
  if (!parsed || !userId || editing || !apiConfigured() || Date.now() < previewPausedUntil) { const timer = setTimeout(() => setPreview({ state: 'idle' }), 0); return () => clearTimeout(timer); }
  let active = true;
  const timer = setTimeout(async () => {
   setPreview({ state: 'loading' });
   try {
    const { data: { session } } = await createClient().auth.getSession();
    if (!session) throw new Error();
    const data = await fetchXPostPreview(session.access_token, parsed.id);
    if (active) setPreview({ state: 'ok', data });
   } catch (error) { if ((error as { status?: number }).status !== 404) previewPausedUntil = Date.now() + 10 * 60 * 1000; if (active) setPreview({ state: 'none' }); }
  }, 500);
  return () => { active = false; clearTimeout(timer); };
 }, [parsed?.id, userId, editing]); // eslint-disable-line react-hooks/exhaustive-deps

 function reset() { setEditing(null); setUrl(''); setNote(''); setTopic(''); setIsPublic(false); setPreview({ state: 'idle' }); }
 function startEdit(item: Curation) { setJustSaved(null); setEditing(item); setUrl(item.x_url); setNote(item.note ?? ''); setTopic(item.topic ?? ''); setIsPublic(item.is_public); setMessage(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }

 async function submit(event: React.FormEvent) {
  event.preventDefault();
  if (!userId || busy) return;
  const values = { note: note.trim() || null, topic: topic || null, is_public: isPublic };
  if (!editing && !parsed) { setMessage(t.invalid); return; }
  setBusy(true); setMessage('');
  try {
   const client = createClient();
   const { data: { user } } = await client.auth.getUser();
   if (!user || user.id !== userId) throw new Error();
   if (editing) {
    const { data, error } = await client.from('curations').update(values).eq('id', editing.id).eq('user_id', user.id).select('id');
    if (error || !data?.length) throw error ?? new Error();
   } else {
    const { data: created, error } = await client.from('curations').insert({ x_post_id: parsed!.id, x_url: parsed!.url, x_handle: parsed!.handle, ...values }).select('id').single();
    if (error) { setMessage(error.code === '23505' ? t.dup : t.fail); setBusy(false); return; }
    // Sharing is offered only after the save succeeded and the public URL (the row id) exists.
    if (values.is_public && created?.id) setJustSaved({ id: created.id, text: curationShareText(locale, values.note, parsed!.handle) });
   }
   reset(); setMessage(t.saved);
   if (tab !== 'mine') setTab('mine'); else await load();
  } catch { setMessage(t.fail); }
  setBusy(false);
 }

 async function remove(item: Curation) {
  setBusy(true); setMessage('');
  try {
   const { data, error } = await createClient().from('curations').delete().eq('id', item.id).eq('user_id', userId ?? '').select('id');
   if (error || !data?.length) throw error ?? new Error();
   setItems(list => list.filter(x => x.id !== item.id)); setConfirming(null); setMessage(t.removed);
   if (editing?.id === item.id) reset();
  } catch { setMessage(t.fail); }
  setBusy(false);
 }

 const date = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(value));
 return <main className="curation-page"><div className="page-title"><h1>{t.title}</h1><p>{t.intro}</p></div>
  {ready && !userId && <p className="curation-login">{t.login} <Link href={`/${locale}/login?next=/${locale}/curate`}>{t.signin}</Link></p>}
  {userId && <form className="curation-form" onSubmit={submit}><h2>{editing ? t.edit : t.new}</h2>
   <label>{t.url}<input value={url} onChange={e => setUrl(e.target.value)} placeholder={t.urlHint} inputMode="url" autoComplete="off" disabled={!!editing} required aria-invalid={!!url && !parsed}/></label>
   {url && !parsed && !editing && <p className="curation-error" role="alert">{t.invalid}</p>}
   {preview.state === 'loading' && <p className="curation-muted" role="status">{t.previewing}</p>}
   {preview.state === 'none' && <p className="curation-muted">{t.previewNo}</p>}
   {preview.state === 'ok' && preview.data && <blockquote className="curation-preview"><strong>{preview.data.author_name} <span>@{preview.data.author_username}</span></strong><p>{preview.data.text}</p></blockquote>}
   <label>{t.note}<textarea value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={3}/></label>
   <div className="curation-row"><label>{t.topic}<select value={topic} onChange={e => setTopic(e.target.value)}><option value="">{t.none}</option>{topics.map(id => <option key={id} value={id}>{labels[locale][id]}</option>)}</select></label>
    <label className="curation-check"><input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)}/> {t.pubLabel}</label></div>
   <p className="curation-muted">{t.original}</p>
   {editing?.is_public && <p className="curation-muted">{t.cacheWarn}</p>}
   <div className="curation-actions"><button className="button dark" disabled={busy || (!editing && !parsed)}>{editing ? t.save : t.add}</button>{editing && <button type="button" className="button outline" onClick={reset}>{t.cancel}</button>}</div>
  </form>}
  {message && <p className="curation-message" role="status">{message}</p>}
  {justSaved && <div className="curation-saved"><p className="curation-muted" role="status">{t.savedShare}</p><XShareActions locale={locale} text={justSaved.text} path={`/${locale}/curations/${justSaved.id}`} compact/></div>}
  <div className="curation-tabs" role="tablist" onKeyDown={onTabKeys}>{userId && <button role="tab" tabIndex={tab === 'mine' ? 0 : -1} aria-selected={tab === 'mine'} onClick={() => setTab('mine')}>{t.mine}</button>}<button role="tab" tabIndex={tab === 'public' ? 0 : -1} aria-selected={tab === 'public'} onClick={() => setTab('public')}>{t.pub}</button></div>
  {loading ? <p className="curation-muted" role="status">{t.loading}</p> : items.length === 0 ? <div className="empty-state"><p>{tab === 'mine' ? t.empty : t.emptyPub}</p></div> :
   <ul className="curation-list">{items.map(item => { const author = authors[item.user_id]; const open = shown.includes(item.id); const own = item.user_id === userId; return <li key={item.id} className="curation-item">
    <div className="curation-meta"><strong>@{item.x_handle ?? 'x'}</strong><span>· {date(item.created_at)}</span>{item.topic && <Link href={`/${locale}/topics/${item.topic}`}>#{labels[locale][item.topic]}</Link>}{own && <span className="curation-badge">{item.is_public ? t.public : t.private}</span>}</div>
    {item.note && <p className="curation-note">{item.note}</p>}
    {tab === 'public' && <p className="curation-muted">{t.by} {author?.username ? <Link href={`/${locale}/profile/${author.username}`}>{author.nickname || `@${author.username}`}</Link> : author?.nickname || '—'}</p>}
    {open && <Embed id={item.x_post_id} locale={locale}/>}
    <div className="curation-actions"><button onClick={() => setShown(s => open ? s.filter(x => x !== item.id) : [...s, item.id])} aria-expanded={open}>{open ? t.hide : t.show}</button><a href={item.x_url} target="_blank" rel="noreferrer noopener">{t.open} ↗</a>{item.is_public ? <Link href={`/${locale}/curations/${item.id}`}>{t.detail}</Link> : <button type="button" disabled title={t.shareHint} aria-label={t.shareHint}>{t.shareOff}</button>}
     {own && (confirming === item.id ? <><span>{t.delConfirm}</span><button className="danger" disabled={busy} onClick={() => remove(item)}>{t.yes}</button><button onClick={() => setConfirming(null)}>{t.cancel}</button></> : <><button onClick={() => startEdit(item)}>{t.editBtn}</button><button className="danger" onClick={() => setConfirming(item.id)}>{t.del}</button></>)}</div>
   </li>; })}</ul>}
 </main>;
}
