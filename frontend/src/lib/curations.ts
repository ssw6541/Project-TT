import { createClient } from '@supabase/supabase-js';
import { connection } from 'next/server';

export type PublicCuration = { id: string; x_post_id: string; x_url: string; x_handle: string | null; note: string | null; topic: string | null; created_at: string; curator: string | null };
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Visibility can change at any moment (public -> private, deletion), so this is never cached:
// it opts the render into request time and bypasses every fetch cache. Any error fails closed (null).
// Anonymous, cookie-free read: RLS decides what is public, so private, deleted and unknown ids look identical.
export async function getPublicCuration(id: string): Promise<PublicCuration | null> {
  await connection();
  if (!UUID.test(id)) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) } });
    const { data, error } = await client.from('curations').select('id,user_id,x_post_id,x_url,x_handle,note,topic,created_at').eq('id', id).eq('is_public', true).maybeSingle();
    if (error || !data) return null;
    const { data: profile } = await client.from('profiles').select('nickname').eq('id', data.user_id).maybeSingle();
    return { id: data.id, x_post_id: data.x_post_id, x_url: data.x_url, x_handle: data.x_handle, note: data.note, topic: data.topic, created_at: data.created_at, curator: profile?.nickname ?? null };
  } catch { return null; }
}
