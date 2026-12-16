'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/browser';
import type { Locale } from '@/lib/prototype';
type Profile={username:string;nickname:string|null;bio:string|null;avatar_url:string|null};
const copy={ko:{loading:'프로필을 불러오는 중…',missing:'프로필을 찾을 수 없습니다.',failed:'프로필을 불러오지 못했습니다.',avatar:'프로필 이미지'},ja:{loading:'プロフィールを読み込み中…',missing:'プロフィールが見つかりません。',failed:'プロフィールを読み込めませんでした。',avatar:'プロフィール画像'},en:{loading:'Loading profile…',missing:'Profile not found.',failed:'Could not load profile.',avatar:'Profile image'}} as const;
// Served from one prerendered shell for every username: the username comes from the browser URL. The first render
// is the same loading state for everyone, so the shell hydrates without a mismatch.
export function PublicProfile({locale,username:given}:{locale:Locale;username?:string}){
 const pathname=usePathname(), username=given??decodeURIComponent(pathname.split('/')[3]??'');
 const t=copy[locale], [profile,setProfile]=useState<Profile|null>(null), [status,setStatus]=useState<'loading'|'missing'|'failed'|'ready'>('loading');
 useEffect(()=>{let alive=true;async function load(){try{const {data,error}=await createClient().from('profiles').select('username,nickname,bio,avatar_url').eq('username',username).maybeSingle();if(alive){setProfile(data);setStatus(error?'failed':data?'ready':'missing');}}catch{if(alive)setStatus('failed');}}void load();return()=>{alive=false}},[username]);
 if(status!=='ready'||!profile)return <main className="account-panel" role="status">{t[status==='ready'?'missing':status]}</main>;
 return <main className="account-panel">{profile.avatar_url&&<Image unoptimized src={profile.avatar_url} width={80} height={80} alt={t.avatar}/>}<h1>{profile.nickname||profile.username}</h1><p>@{profile.username}</p>{profile.bio&&<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{profile.bio}</p>}</main>;
}
