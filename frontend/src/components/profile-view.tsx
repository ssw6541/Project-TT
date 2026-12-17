'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/browser';
import { XShareActions } from './x-share';
import type { Locale } from '@/lib/prototype';

export type ProfileData = { id: string; username: string | null; nickname: string | null; bio: string | null; avatar_url: string | null };
type Item = { id: string; x_handle: string | null; note: string | null; created_at: string };
const copy = {
 ko: { avatar: '프로필 이미지', edit: '프로필 수정', curations: '공개 큐레이션', none: '아직 공개한 큐레이션이 없습니다.', noneOwn: '아직 공개한 큐레이션이 없습니다. 큐레이션을 추가하고 공개로 전환하면 여기에 표시됩니다.', failed: '큐레이션을 불러오지 못했습니다.', post: '게시물', noUsername: '계정명을 설정하면 공개 프로필 주소가 생기고 다른 회원이 프로필을 볼 수 있습니다.', setUsername: '계정명 설정', copy: '프로필 링크 복사', share: '프로필 공유', ownNote: '공개 큐레이션만 표시됩니다. 비공개 큐레이션은 본인만 볼 수 있습니다.', noBio: '자기소개가 아직 없습니다.' },
 ja: { avatar: 'プロフィール画像', edit: 'プロフィールを編集', curations: '公開キュレーション', none: '公開したキュレーションはまだありません。', noneOwn: '公開したキュレーションはまだありません。キュレーションを追加して公開にすると、ここに表示されます。', failed: 'キュレーションを読み込めませんでした。', post: '投稿', noUsername: 'ユーザー名を設定すると公開プロフィールのアドレスが作成され、他のメンバーがプロフィールを見られます。', setUsername: 'ユーザー名を設定', copy: 'プロフィールのリンクをコピー', share: 'プロフィールを共有', ownNote: '公開キュレーションのみ表示されます。非公開のキュレーションは本人だけが見られます。', noBio: '自己紹介はまだありません。' },
 en: { avatar: 'Profile image', edit: 'Edit profile', curations: 'Public curations', none: 'No public curations yet.', noneOwn: 'No public curations yet. Add a curation and make it public to show it here.', failed: 'Could not load curations.', post: 'Post', noUsername: 'Set a username to get a public profile address that other members can open.', setUsername: 'Set username', copy: 'Copy profile link', share: 'Share profile', ownNote: 'Only public curations are shown. Private curations are visible only to you.', noBio: 'No bio yet.' },
} as const;
const dateFormat = (locale: Locale, iso: string) => { try { return new Date(iso).toLocaleDateString(locale, { year: 'numeric', month: 'numeric', day: 'numeric' }); } catch { return ''; } };

// Read-only profile, shared by the public profile page and the member's own profile. Only public data is read here
// (RLS): the profile columns that are public and curations with is_public = true.
export function ProfileView({ locale, profile, isOwner, footer }: { locale: Locale; profile: ProfileData; isOwner: boolean; footer?: React.ReactNode }) {
 const t = copy[locale];
 const [items, setItems] = useState<Item[] | null>(null), [failed, setFailed] = useState(false);
 useEffect(() => {
  let alive = true;
  async function load() {
   try {
    const { data, error } = await createClient().from('curations').select('id,x_handle,note,created_at').eq('user_id', profile.id).eq('is_public', true).order('created_at', { ascending: false }).limit(30);
    if (alive) { if (error) setFailed(true); else setItems(data ?? []); }
   } catch { if (alive) setFailed(true); }
  }
  void load();
  return () => { alive = false; };
 }, [profile.id]);
 const title = profile.nickname || profile.username || '';
 const path = profile.username ? `/${locale}/profile/${profile.username}` : null;
 return <main className="account-panel profile-view">
  <header className="profile-head">
   {profile.avatar_url ? <Image unoptimized src={profile.avatar_url} width={96} height={96} alt={t.avatar} className="profile-avatar"/> : <div className="avatar profile-avatar" role="img" aria-label={t.avatar}>tt</div>}
   <div className="profile-id">
    {title && <h1>{title}</h1>}
    {profile.username && <p className="profile-handle">@{profile.username}</p>}
   </div>
   {isOwner && <Link className="button outline profile-edit" href={`/${locale}/profile?edit=1`}>{t.edit}</Link>}
  </header>
  {profile.bio ? <p className="profile-bio">{profile.bio}</p> : isOwner && <p className="profile-bio profile-bio-empty">{t.noBio}</p>}
  {path ? <div className="profile-share"><XShareActions locale={locale} text={title || `@${profile.username}`} path={path} compact/></div>
   : isOwner && <p className="account-hint">{t.noUsername} <Link className="account-public" href={`/${locale}/profile?edit=1`}>{t.setUsername}</Link></p>}
  <section className="profile-curations" aria-labelledby="profile-curations">
   <h2 id="profile-curations">{t.curations}{items ? <span className="profile-count"> {items.length}</span> : null}</h2>
   {isOwner && <p className="account-hint">{t.ownNote}</p>}
   {failed ? <p role="status" className="account-message">{t.failed}</p>
    : items === null ? <p className="account-hint" role="status">…</p>
    : items.length === 0 ? <p className="account-hint">{isOwner ? t.noneOwn : t.none}</p>
    : <ul className="profile-list">{items.map(i => <li key={i.id}><Link href={`/${locale}/curations/${i.id}`}>
      <span className="profile-item-note">{i.note || `${t.post}${i.x_handle ? ` · @${i.x_handle}` : ''}`}</span>
      <span className="profile-item-meta">{i.x_handle ? `@${i.x_handle} · ` : ''}{dateFormat(locale, i.created_at)}</span></Link></li>)}</ul>}
  </section>
  {footer}
 </main>;
}
