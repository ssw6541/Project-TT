'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import type { Locale } from '@/lib/prototype';
const words={ko:{title:'회원 탈퇴 (테스트)',desc:'프로필, 개인 설정 및 아바타가 삭제됩니다. 복구할 수 없습니다. 최근 다시 로그인한 뒤 DELETE를 입력하세요.',label:'확인 문구',button:'탈퇴하기',busy:'처리 중…',error:'처리하지 못했습니다. 다시 로그인 후 재시도하거나 관리자에게 문의하세요.'},ja:{title:'退会 (テスト)',desc:'プロフィール、個人設定、画像は削除され、復元できません。再ログイン後、DELETEと入力してください。',label:'確認',button:'退会する',busy:'処理中…',error:'処理できませんでした。再ログインしてもう一度お試しください。'},en:{title:'Delete account (test)',desc:'Your profile, settings and avatar will be deleted and cannot be recovered. Sign in again and type DELETE.',label:'Confirmation',button:'Delete account',busy:'Deleting…',error:'Could not complete deletion. Sign in again and retry or contact support.'}} as const;
export function DeleteAccount({locale}:{locale:Locale}){
 const t=words[locale],router=useRouter(),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function remove(){if(confirm!=='DELETE')return;setBusy(true);setError('');try{const supabase=createClient();const {data}=await supabase.auth.getSession();if(!data.session?.access_token)throw new Error();const base=process.env.NEXT_PUBLIC_API_URL||'http://localhost:8000';const response=await fetch(`${base.replace(/\/$/,'')}/api/v1/account/delete`,{method:'POST',headers:{Authorization:`Bearer ${data.session.access_token}`,'Content-Type':'application/json'},body:JSON.stringify({confirm}),cache:'no-store'});if(!response.ok)throw new Error();const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error;router.push(`/${locale}`);router.refresh();}catch{setError(t.error);setBusy(false);}}
 return <section className="account-form"><h2>{t.title}</h2><p>{t.desc}</p><label>{t.label}<input value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="off"/></label><button className="button outline" disabled={busy||confirm!=='DELETE'} onClick={remove}>{busy?t.busy:t.button}</button>{error&&<p role="alert">{error}</p>}</section>;
}
