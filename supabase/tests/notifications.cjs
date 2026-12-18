// Isolated PGlite check for notifications (Supabase Auth schema is a stand-in, not the real service).
// Usage: NODE_PATH=<dir with node_modules/@electric-sql/pglite> node supabase/tests/notifications.cjs
const {PGlite}=require('@electric-sql/pglite');const fs=require('fs');
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',G='99999999-9999-4999-8999-999999999999';
const ok=[];const check=(c,m)=>{if(!c)throw Error(m);ok.push(m)};
(async()=>{const db=new PGlite();try{
await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql stable as 'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid'; grant usage on schema public,auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated; alter default privileges in schema public grant all on tables to anon,authenticated; create schema storage; create table storage.buckets (id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects (bucket_id text,name text,owner_id text); alter table storage.objects enable row level security; grant usage on schema storage to authenticated; grant select,insert,update,delete on storage.objects to authenticated; create function storage.foldername(text) returns text[] language sql immutable as 'select string_to_array($1,''/'')';`);
for(const f of fs.readdirSync('supabase/migrations').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const as=async(uid)=>{await db.exec('reset role');await db.exec(uid?`set role authenticated; set request.jwt.claim.sub='${uid}'`:`set role anon; set request.jwt.claim.sub=''`)};
const fails=async(sql)=>{try{await db.exec(sql);return false}catch{return true}};
const rows=async(sql)=>(await db.query(sql)).rows;
const count=async()=>(await rows(`select public.unread_notification_count() as n`))[0].n;
const notice=(key,kind,at)=>`insert into public.notices (dedupe_key,kind,title_ko,title_ja,title_en,body_ko,body_ja,body_en,link_path,published_at) values ('${key}','${kind}','제목','タイトル','Title','본문','本文','Body','/explore',${at}) on conflict (dedupe_key) do nothing`;
// account creation is the real event behind the welcome notification
await db.exec(`insert into auth.users values ('${A}'),('${B}')`);
check((await rows(`select 1 from public.user_notifications where user_id='${A}' and kind='welcome'`)).length===1,'account creation creates one welcome notification');
await db.exec(`insert into public.profiles (id) values ('${A}') on conflict do nothing`);
await db.exec(`insert into public.user_notifications (user_id,kind,dedupe_key) values ('${A}','welcome','welcome') on conflict do nothing`);
check((await rows(`select 1 from public.user_notifications where user_id='${A}'`)).length===1,'welcome is never duplicated');
// operator notices: one shared row, duplicate keys ignored, future notices hidden
await db.exec(notice('update-1','update',"now() - interval '2 hours'"));
await db.exec(notice('update-1','update',"now()"));
await db.exec(notice('content-1','content',"now() - interval '1 hour'"));
await db.exec(notice('future-1','announcement',"now() + interval '1 day'"));
check((await rows(`select 1 from public.notices`)).length===3,'duplicate notice key is ignored');
check(await fails(`insert into public.notices (dedupe_key,kind,title_ko,title_ja,title_en,body_ko,body_ja,body_en,link_path) values ('bad-link','update','a','a','a','a','a','a','//evil.com')`),'protocol-relative link rejected');
check(await fails(`insert into public.notices (dedupe_key,kind,title_ko,title_ja,title_en,body_ko,body_ja,body_en,link_path) values ('bad-link2','update','a','a','a','a','a','a','https://evil.com')`),'absolute link rejected');
check((await rows(`select 1 from public.notice_reads`)).length===0,'notices are not copied per member');
// member A
await as(A);
check(await count()===3,'A unread = 2 published notices + welcome');
const list=await rows(`select * from public.my_notifications(null,null,20)`);
check(list.length===3&&!list.some(r=>r.kind==='announcement'),'future notice is not listed');
check(list[0].source==='member'&&list[1].kind==='content'&&list[2].kind==='update','newest first');
const page1=await rows(`select * from public.my_notifications(null,null,2)`);
const p=page1[1];const page2=await rows(`select * from public.my_notifications('${p.created_at.toISOString()}','${p.id}',2)`);
check(page1.length===2&&page2.length===1&&page2[0].id!==p.id,'keyset pagination returns the rest without repeats');
const upd=list.find(r=>r.kind==='update');
await db.exec(`select public.mark_notification_read('notice','${upd.id}')`);
await db.exec(`select public.mark_notification_read('notice','${upd.id}')`);
check(await count()===2,'marking one notice read lowers the count');
check((await rows(`select 1 from public.notice_reads`)).length===1,'marking twice keeps one read row');
const future=(await (async()=>{await db.exec('reset role');const r=await rows(`select id from public.notices where dedupe_key='future-1'`);await as(A);return r[0].id})());
check(await fails(`select public.mark_notification_read('notice','${future}')`),'cannot mark an unpublished notice');
check(await fails(`insert into public.notices (dedupe_key,kind,title_ko,title_ja,title_en,body_ko,body_ja,body_en) values ('x-member','update','a','a','a','a','a','a')`),'member cannot create notices');
check(await fails(`update public.notices set title_ko='x'`),'member cannot edit notices');
check(await fails(`delete from public.notices`),'member cannot delete notices');
check(await fails(`insert into public.user_notifications (user_id,kind,dedupe_key) values ('${A}','welcome','other')`),'member cannot create notifications');
check(await fails(`insert into public.notice_reads (user_id,notice_id) values ('${B}','${upd.id}')`),'member cannot write read state for another member');
// member B is isolated from A
await as(B);
check(await count()===3,'B count unaffected by A reads');
check((await rows(`select 1 from public.notice_reads`)).length===0,'B cannot see A read rows');
check((await rows(`select 1 from public.user_notifications`)).length===1,'B sees only own notification');
const aWelcome=(await (async()=>{await db.exec('reset role');const r=await rows(`select id from public.user_notifications where user_id='${A}'`);await as(B);return r[0].id})());
await db.exec(`select public.mark_notification_read('member','${aWelcome}')`);
check((await rows(`update public.user_notifications set read_at=now() where id='${aWelcome}' returning 1`)).length===0,'B cannot mark A notification read');
await db.exec('reset role');check((await rows(`select read_at from public.user_notifications where id='${aWelcome}'`))[0].read_at===null,'A notification still unread after B attempts');
await as(B);
await db.exec(`select public.mark_all_notifications_read()`);
check(await count()===0,'mark all read clears B');
await db.exec(`select public.mark_all_notifications_read()`);
check((await rows(`select 1 from public.notice_reads`)).length===2,'mark all twice adds no duplicates');
await as(A);check(await count()===2,'A count unchanged by B mark all');
// anonymous
await as(null);
check(await fails(`select 1 from public.notices`),'anon cannot read notices');
check(await fails(`select public.unread_notification_count()`),'anon cannot call count');
check(await fails(`select * from public.my_notifications()`),'anon cannot list');
// deleted member with still-valid JWT
await as(G);
check(await fails(`select public.mark_all_notifications_read()`),'deleted member cannot write read state');
// account deletion cascades
await db.exec('reset role');await db.exec(`delete from auth.users where id='${A}'`);
check((await rows(`select 1 from public.user_notifications where user_id='${A}'`)).length===0&&(await rows(`select 1 from public.notice_reads where user_id='${A}'`)).length===0,'account deletion removes notifications and read state');
check((await rows(`select 1 from public.notices`)).length===3,'shared notices remain');
console.log('PASS\n - '+ok.join('\n - '));
}catch(e){console.log('FAIL',e.message,'\nafter:',ok.slice(-2));process.exitCode=1}finally{await db.close()}})();
