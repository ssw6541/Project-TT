// Isolated PGlite check (Supabase Auth/Storage schemas are stand-ins, not the real services).
// Usage: NODE_PATH=<dir with node_modules/@electric-sql/pglite> node supabase/tests/active-member.cjs
const {PGlite}=require('@electric-sql/pglite');const fs=require('fs');
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',G='99999999-9999-4999-8999-999999999999';
const ok=[];const check=(c,m)=>{if(!c)throw Error(m);ok.push(m)};
(async()=>{const db=new PGlite();try{
await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql stable as 'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid'; grant usage on schema public,auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated; alter default privileges in schema public grant all on tables to anon,authenticated; create schema storage; create table storage.buckets (id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects (bucket_id text,name text,owner_id text); alter table storage.objects enable row level security; grant usage on schema storage to authenticated; grant select,insert,update,delete on storage.objects to authenticated; create function storage.foldername(text) returns text[] language sql immutable as 'select string_to_array($1,''/'')';`);
for(const f of fs.readdirSync('supabase/migrations').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
await db.exec(`insert into auth.users values ('${A}'),('${B}')`);
const as=async(uid)=>{await db.exec('reset role');await db.exec(uid?`set role authenticated; set request.jwt.claim.sub='${uid}'`:`set role anon; set request.jwt.claim.sub=''`)};
const fails=async(sql)=>{try{await db.exec(sql);return false}catch{return true}};
const n=async(sql)=>(await db.query(sql)).rows.length;
// active member
await as(A);
await db.exec(`insert into storage.objects values ('avatars','${A}/a.png','${A}')`);ok.push('active member uploads own avatar');
check(await fails(`insert into storage.objects values ('avatars','${B}/a.png','${A}')`),'cannot upload into another user folder');
await db.exec(`insert into public.curations (x_post_id,x_url,x_handle,note,topic,is_public) values ('123','https://x.com/someone/status/123','someone','note','street',true)`);
await db.exec(`insert into public.curations (x_post_id,x_url,is_public) values ('124','https://x.com/someone/status/124',false)`);ok.push('active member creates curations');
check(await fails(`insert into public.curations (x_post_id,x_url) values ('123','https://x.com/someone/status/123')`),'duplicate post rejected');
for(const [id,url] of [['1','http://x.com/a/status/1'],['1','https://evil.com/a/status/1'],['1','https://x.com/a/status/1?x=<script>'],['abc','https://x.com/a/status/1'],['1','javascript:alert(1)']])check(await fails(`insert into public.curations (x_post_id,x_url) values ('${id}','${url}')`),'rejects '+url);
check(await fails(`insert into public.curations (x_post_id,x_url,note) values ('5','https://x.com/a/status/5','${'a'.repeat(501)}')`),'501-char note rejected');
check(await fails(`insert into public.curations (user_id,x_post_id,x_url) values ('${B}','6','https://x.com/a/status/6')`),'cannot set user_id');
check(await fails(`update public.curations set x_url='https://x.com/a/status/9' where x_post_id='123'`),'cannot change immutable columns');
await db.exec(`update public.curations set note='edited' where x_post_id='123'`);
check((await db.query(`select note from public.curations where x_post_id='123'`)).rows[0].note==='edited','owner edits note');
// other member
await as(B);
check(await n(`select 1 from public.curations`)===1,'other member sees only the public row');
check(await n(`update public.curations set note='x' where x_post_id='123' returning 1`)===0,'other member cannot update');
check(await n(`delete from public.curations where x_post_id='123' returning 1`)===0,'other member cannot delete');
// anonymous
await as(null);
check(await n(`select 1 from public.curations`)===1,'anon sees only public');
check(await fails(`insert into public.curations (x_post_id,x_url) values ('7','https://x.com/a/status/7')`),'anon cannot insert');
check(await fails(`insert into storage.objects values ('avatars','${A}/z.png','${A}')`),'anon cannot upload');
check(await fails(`select private.is_active_member()`),'anon cannot call guard');
// deleted member with still-valid JWT (uid no longer in auth.users)
await as(G);
check(await fails(`insert into storage.objects values ('avatars','${G}/a.png','${G}')`),'deleted member cannot upload to Storage');
check(await fails(`insert into public.curations (x_post_id,x_url) values ('8','https://x.com/a/status/8')`),'deleted member cannot create curation');
await db.exec('reset role');
await db.exec(`insert into storage.objects values ('avatars','${G}/old.png','${G}')`);
await as(G);
check(await n(`update storage.objects set name='${G}/new.png' where owner_id='${G}' returning 1`)===0,'deleted member cannot update own object');
check(await n(`delete from storage.objects where owner_id='${G}' returning 1`)===0,'deleted member cannot delete own object');
// account deletion cascades curations
await db.exec('reset role');await db.exec(`delete from auth.users where id='${A}'`);
check(await n(`select 1 from public.curations`)===0,'account deletion cascades curations');
console.log('PASS\n - '+ok.join('\n - '));
}catch(e){console.log('FAIL',e.message,'\nafter:',ok.slice(-2));process.exitCode=1}finally{await db.close()}})();
