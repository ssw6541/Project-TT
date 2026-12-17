'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import { ProfileView, type ProfileData } from './profile-view';
import type { Locale } from '@/lib/prototype';
const copy={ko:{loading:'프로필을 불러오는 중…',missing:'프로필을 찾을 수 없습니다.',failed:'프로필을 불러오지 못했습니다.'},ja:{loading:'プロフィールを読み込み中…',missing:'プロフィールが見つかりません。',failed:'プロフィールを読み込めませんでした。'},en:{loading:'Loading profile…',missing:'Profile not found.',failed:'Could not load profile.'}} as const;
// Served from one prerendered shell for every username: the username comes from the browser URL. The first render
// is the same loading state for everyone, so the shell hydrates without a mismatch.
export function PublicProfile({locale,username:given}:{locale:Locale;username?:string}){
 const pathname=usePathname(), username=given??decodeURIComponent(pathname.split('/')[3]??'');
 const t=copy[locale], [profile,setProfile]=useState<ProfileData|null>(null),[viewer,setViewer]=useState<string|null>(null), [status,setStatus]=useState<'loading'|'missing'|'failed'|'ready'>('loading');
 useEffect(()=>{let alive=true;async function load(){try{const client=createClient();const {data,error}=await client.from('profiles').select('id,username,nickname,bio,avatar_url').eq('username',username).maybeSingle();if(alive){setProfile(data);setStatus(error?'failed':data?'ready':'missing');const {data:{session}}=await client.auth.getSession();if(alive)setViewer(session?.user.id??null);}}catch{if(alive)setStatus('failed');}}void load();return()=>{alive=false}},[username]);
 if(status!=='ready'||!profile)return <main className="account-panel" role="status">{t[status==='ready'?'missing':status]}</main>;
 return <ProfileView locale={locale} profile={profile} isOwner={viewer===profile.id}/>;
}
