'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import { Language } from './controls';
import type { Locale } from '@/lib/prototype';

// Compact settings list. It only shows things that work today and links to the screens that already own each task.
// The stored translation preferences (account_settings) are left untouched: content translation is not live, so the
// choice is not offered here; it is described on the Plus page as a coming-soon feature.
const copy = {
 ko: { title: '설정', loading: '불러오는 중…', language: '화면 언어', languageHint: '선택하면 바로 바뀝니다.', account: '계정', provider: '로그인 방법', profile: '프로필 보기', edit: '프로필 수정', privacy: '개인정보와 문의', privacyLink: '개인정보처리방침', contact: '문의 · 계정 삭제 요청', terms: '이용약관', plus: 'TANUKI TABLE Plus', plusHint: '콘텐츠 번역 등 출시 예정 기능 소개', logout: '로그아웃', working: '처리 중…', fail: '로그아웃하지 못했습니다. 다시 시도해 주세요.', guest: '로그인하면 프로필과 계정 항목이 표시됩니다.', signin: '로그인', more: '서비스 안내' },
 ja: { title: '設定', loading: '読み込み中…', language: '表示言語', languageHint: '選ぶとすぐに切り替わります。', account: 'アカウント', provider: 'ログイン方法', profile: 'プロフィールを見る', edit: 'プロフィールを編集', privacy: '個人情報とお問い合わせ', privacyLink: 'プライバシーポリシー', contact: 'お問い合わせ・アカウント削除の依頼', terms: '利用規約', plus: 'TANUKI TABLE Plus', plusHint: 'コンテンツ翻訳など近日公開予定の機能紹介', logout: 'ログアウト', working: '処理中…', fail: 'ログアウトできませんでした。もう一度お試しください。', guest: 'ログインすると、プロフィールとアカウントの項目が表示されます。', signin: 'ログイン', more: 'サービス案内' },
 en: { title: 'Settings', loading: 'Loading…', language: 'Interface language', languageHint: 'Changes right away.', account: 'Account', provider: 'Signed in with', profile: 'View profile', edit: 'Edit profile', privacy: 'Privacy and contact', privacyLink: 'Privacy Policy', contact: 'Contact · request account deletion', terms: 'Terms', plus: 'TANUKI TABLE Plus', plusHint: 'Coming-soon features such as content translation', logout: 'Sign out', working: 'Working…', fail: 'Could not sign out. Please try again.', guest: 'Sign in to see your profile and account items.', signin: 'Sign in', more: 'About the service' },
} as const;
const providerName = (p?: string) => p === 'google' ? 'Google' : p === 'twitter' || p === 'x' ? 'X' : p || '—';

export function AccountSettings({ locale }: { locale: Locale }) {
 const t = copy[locale], router = useRouter();
 const [state, setState] = useState<{ loaded: boolean; signedIn: boolean; provider?: string }>({ loaded: false, signedIn: false });
 const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
 useEffect(() => {
  let alive = true;
  createClient().auth.getUser().then(({ data: { user } }) => { if (alive) setState({ loaded: true, signedIn: !!user, provider: user?.app_metadata?.provider }); }).catch(() => { if (alive) setState({ loaded: true, signedIn: false }); });
  return () => { alive = false; };
 }, []);
 async function logout() { setBusy(true); setMessage(''); try { const { error } = await createClient().auth.signOut(); if (error) throw error; router.push(`/${locale}`); router.refresh(); } catch { setMessage(t.fail); setBusy(false); } }
 if (!state.loaded) return <main className="account-panel settings-list" role="status">{t.loading}</main>;
 return <main className="account-panel settings-list">
  <h1>{t.title}</h1>
  {message && <p role="alert">{message}</p>}
  <section aria-labelledby="set-lang"><h2 id="set-lang">{t.language}</h2><div className="settings-row"><Language locale={locale}/><span className="settings-hint">{t.languageHint}</span></div></section>
  <section aria-labelledby="set-account"><h2 id="set-account">{t.account}</h2>
   {state.signedIn ? <ul>
    <li className="settings-row"><span>{t.provider}</span><strong>{providerName(state.provider)}</strong></li>
    <li><Link href={`/${locale}/profile`}>{t.profile}</Link></li>
    <li><Link href={`/${locale}/profile?edit=1`}>{t.edit}</Link></li>
   </ul> : <div className="settings-row"><span className="settings-hint">{t.guest}</span><Link className="button dark" href={`/${locale}/login?next=/${locale}/settings`}>{t.signin}</Link></div>}
  </section>
  <section aria-labelledby="set-privacy"><h2 id="set-privacy">{t.privacy}</h2><ul>
   <li><Link href={`/${locale}/contact`}>{t.contact}</Link></li>
   <li><Link href={`/${locale}/privacy`}>{t.privacyLink}</Link></li>
   <li><Link href={`/${locale}/terms`}>{t.terms}</Link></li>
  </ul></section>
  <section aria-labelledby="set-more"><h2 id="set-more">{t.more}</h2><ul>
   <li><Link href={`/${locale}/plus`}><span className="settings-stack"><span>{t.plus}</span><span className="settings-hint">{t.plusHint}</span></span></Link></li>
  </ul></section>
  {state.signedIn && <button type="button" className="button outline settings-logout" disabled={busy} onClick={logout}>{busy ? t.working : t.logout}</button>}
 </main>;
}
