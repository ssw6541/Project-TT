import { createClient } from '@supabase/supabase-js';
import { cacheLife, cacheTag } from 'next/cache';

export type PublicCuration = { id: string; x_post_id: string; x_url: string; x_handle: string | null; note: string | null; topic: string | null; created_at: string; curator: string | null };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Anonymous, cookie-free read: RLS decides what is public, so a private, deleted or unknown id all return null.
// Cached briefly; a content item switched to private stops being served within the revalidate window.
export async function getPublicCuration(id: string): Promise<PublicCuration | null> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  if (!UUID.test(id)) return null;
  cacheTag(`curation:${id}`);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.from('curations').select('id,user_id,x_post_id,x_url,x_handle,note,topic,created_at').eq('id', id).eq('is_public', true).maybeSingle();
  if (error || !data) return null;
  const { data: profile } = await client.from('profiles').select('nickname').eq('id', data.user_id).maybeSingle();
  return { id: data.id, x_post_id: data.x_post_id, x_url: data.x_url, x_handle: data.x_handle, note: data.note, topic: data.topic, created_at: data.created_at, curator: profile?.nickname ?? null };
}
