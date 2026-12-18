'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import { announceCount, notificationHref, PAGE_SIZE, relativeTime, type NotificationRow } from '@/lib/notifications';
import type { Locale } from '@/lib/prototype';

const copy = {
 ko: { title: '알림', intro: 'TANUKI TABLE 운영팀 공지와 내 계정 소식을 모아 보여 줍니다.', loading: '알림을 불러오는 중…', error: '알림을 불러오지 못했습니다.', retry: '다시 시도', empty: '새 알림이 없습니다', emptyHelp: '운영팀 공지나 계정 소식이 생기면 여기에 표시됩니다.', explore: '미식 탐색하기', guest: '알림은 로그인한 회원에게 표시됩니다.', signin: '로그인', markAll: '모두 읽음', more: '이전 알림 더 보기', unread: '읽지 않음', read: '읽음으로 표시', markFail: '읽음 처리하지 못했습니다. 다시 시도해 주세요.', kinds: { announcement: '운영팀 공지', content: '새 공식 콘텐츠', update: '서비스 업데이트', welcome: '계정' }, welcomeTitle: 'TANUKI TABLE에 오신 것을 환영합니다', welcomeBody: 'X에서 발견한 음식 이야기를 큐레이션으로 모아 보세요. 공개한 큐레이션은 다른 회원과 나눌 수 있습니다.' },
 ja: { title: 'お知らせ', intro: 'TANUKI TABLE運営チームからのお知らせと、アカウントに関するお知らせをまとめて表示します。', loading: 'お知らせを読み込み中…', error: 'お知らせを読み込めませんでした。', retry: '再試行', empty: '新しいお知らせはありません', emptyHelp: '運営チームからのお知らせやアカウントのお知らせが届くと、ここに表示されます。', explore: '食を探す', guest: 'お知らせはログインした会員に表示されます。', signin: 'ログイン', markAll: 'すべて既読', more: '以前のお知らせをもっと見る', unread: '未読', read: '既読にする', markFail: '既読にできませんでした。もう一度お試しください。', kinds: { announcement: '運営チームからのお知らせ', content: '新しい公式コンテンツ', update: 'サービスのアップデート', welcome: 'アカウント' }, welcomeTitle: 'TANUKI TABLEへようこそ', welcomeBody: 'Xで見つけた食の話をキュレーションにまとめましょう。公開したキュレーションはほかの会員と共有できます。' },
 en: { title: 'Notifications', intro: 'Notices from the TANUKI TABLE team and news about your account, in one place.', loading: 'Loading notifications…', error: 'Notifications could not be loaded.', retry: 'Try again', empty: 'No new notifications', emptyHelp: 'Notices from the team and account news will appear here.', explore: 'Explore food', guest: 'Notifications are shown to signed-in members.', signin: 'Sign in', markAll: 'Mark all as read', more: 'Show earlier notifications', unread: 'Unread', read: 'Mark as read', markFail: 'Could not mark as read. Please try again.', kinds: { announcement: 'Team notice', content: 'New official content', update: 'Service update', welcome: 'Account' }, welcomeTitle: 'Welcome to TANUKI TABLE', welcomeBody: 'Gather the food stories you find on X into curations. Public curations can be shared with other members.' },
} as const;

async function fetchPage(after?: NotificationRow): Promise<NotificationRow[]> {
 const { data, error } = await createClient().rpc('my_notifications', { p_before_at: after?.created_at ?? null, p_before_id: after?.id ?? null, p_limit: PAGE_SIZE + 1 });
 if (error || !Array.isArray(data)) throw error ?? new Error('bad response');
 return data as NotificationRow[];
}

type State = { phase: 'loading' | 'guest' | 'error' | 'ready'; items: NotificationRow[]; more: boolean };
const failed: State = { phase: 'error', items: [], more: false };

export function Notifications({ locale }: { locale: Locale }) {
 const t = copy[locale];
 const [state, setState] = useState<State>({ phase: 'loading', items: [], more: false });
 const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
 const apply = useCallback((rows: NotificationRow[], append: boolean) => setState(s => ({ phase: 'ready', items: [...(append ? s.items : []), ...rows.slice(0, PAGE_SIZE)], more: rows.length > PAGE_SIZE })), []);
 const firstPage = useCallback(() => createClient().auth.getSession().then(async ({ data: { session } }) => {
  if (!session) { setState({ phase: 'guest', items: [], more: false }); return; }
  apply(await fetchPage(), false);
 }), [apply]);
 useEffect(() => { firstPage().catch(() => setState(failed)); }, [firstPage]);
 const start = () => { setState({ phase: 'loading', items: [], more: false }); firstPage().catch(() => setState(failed)); };
 const unread = state.items.filter(i => !i.is_read).length;

 async function markRead(item: NotificationRow) {
  if (item.is_read) return;
  setState(s => ({ ...s, items: s.items.map(i => i.id === item.id ? { ...i, is_read: true } : i) }));
  const { error } = await createClient().rpc('mark_notification_read', { p_source: item.source, p_id: item.id });
  if (error) { setState(s => ({ ...s, items: s.items.map(i => i.id === item.id ? { ...i, is_read: false } : i) })); setMessage(t.markFail); return; }
  setMessage(''); announceCount({ delta: -1 });
 }
 async function markAll() {
  setBusy(true); setMessage('');
  const { error } = await createClient().rpc('mark_all_notifications_read');
  if (error) setMessage(t.markFail);
  else { setState(s => ({ ...s, items: s.items.map(i => ({ ...i, is_read: true })) })); announceCount({ count: 0 }); }
  setBusy(false);
 }
 async function loadMore() {
  setBusy(true); setMessage('');
  try { apply(await fetchPage(state.items[state.items.length - 1]), true); } catch { setMessage(t.error); }
  setBusy(false);
 }

 return <main className="notifications-page">
  <div className="notifications-head"><div><span className="eyebrow">TANUKI TABLE</span><h1>{t.title}</h1><p>{t.intro}</p></div>
   {state.phase === 'ready' && unread > 0 && <button className="button outline" onClick={markAll} disabled={busy}>{t.markAll}</button>}</div>
  {message && <p className="notifications-alert" role="alert">{message}</p>}
  {state.phase === 'loading' && <p className="notifications-status" role="status">{t.loading}</p>}
  {state.phase === 'error' && <div className="empty-state" role="alert"><h2>{t.error}</h2><button className="button outline" onClick={start}>{t.retry}</button></div>}
  {state.phase === 'guest' && <div className="empty-state"><h2>{t.guest}</h2><Link className="button dark" href={`/${locale}/login?next=/${locale}/notifications`}>{t.signin}</Link></div>}
  {state.phase === 'ready' && (state.items.length === 0
   ? <div className="empty-state"><h2>{t.empty}</h2><p>{t.emptyHelp}</p><Link className="button outline" href={`/${locale}/explore`}>{t.explore}</Link></div>
   : <ul className="notification-list">{state.items.map(item => {
     const welcome = item.source === 'member' && item.kind === 'welcome';
     const title = welcome ? t.welcomeTitle : item[`title_${locale}`] ?? '';
     const body = welcome ? t.welcomeBody : item[`body_${locale}`] ?? '';
     const href = notificationHref(locale, item.link_path);
     const kind = (t.kinds as Record<string, string>)[item.kind] ?? '';
     return <li key={`${item.source}-${item.id}`} className={`notification-item ${item.is_read ? 'is-read' : 'is-unread'}`}>
      <span className="notification-dot" aria-hidden="true"/>
      <div className="notification-body">
       <div className="notification-meta"><span>{kind}</span><time dateTime={item.created_at} title={new Date(item.created_at).toLocaleString(locale)}>{relativeTime(locale, item.created_at)}</time>{!item.is_read && <span className="sr-only">{t.unread}</span>}</div>
       <h2>{href ? <Link href={href} onClick={() => { markRead(item); }}>{title}</Link> : title}</h2>
       <p>{body}</p>
      </div>
      {!item.is_read && <button className="tiny-action" onClick={() => markRead(item)}>{t.read}</button>}
     </li>;
    })}</ul>)}
  {state.phase === 'ready' && state.more && <button className="button outline notifications-more" onClick={loadMore} disabled={busy}>{t.more}</button>}
 </main>;
}
