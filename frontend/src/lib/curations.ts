import { cache } from 'react';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { CURATION_FIELDS, CURATION_HEADER } from './curation-row';

export type PublicCuration = { id: string; x_post_id: string; x_url: string; x_handle: string | null; note: string | null; topic: string | null; created_at: string; curator: string | null };
type Row = Omit<PublicCuration, 'curator'> & { user_id: string };
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function anonRows(url: string, key: string, path: string): Promise<unknown[] | null> {
  const res = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key, accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000) });
  if (!res.ok) return null;
  const rows: unknown = await res.json();
  return Array.isArray(rows) ? rows : null;
}

// The proxy verifies visibility on this request and passes the public row in a header it always overwrites.
function verifiedRow(raw: string | null, id: string): Row | null {
  if (!raw) return null;
  try {
    const row = JSON.parse(decodeURIComponent(raw)) as Row;
    return row && typeof row.id === 'string' && row.id.toLowerCase() === id.toLowerCase() && typeof row.user_id === 'string' ? row : null;
  } catch { return null; }
}

// Visibility can change at any moment (public -> private, deletion), so this is never cached across requests:
// it opts the render into request time and bypasses every fetch cache. Any error fails closed (null).
// Anonymous, cookie-free reads: RLS decides what is public, so private, deleted and unknown ids look identical.
// cache() shares one result between generateMetadata and the page within a request.
export const getPublicCuration = cache(async (id: string): Promise<PublicCuration | null> => {
  await connection();
  if (!UUID.test(id)) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    let row = verifiedRow((await headers()).get(CURATION_HEADER), id);
    if (!row) {
      // Fallback when the proxy did not run for this render: query and verify here.
      const rows = await anonRows(url, key, `curations?select=${CURATION_FIELDS}&id=eq.${id}&is_public=eq.true`);
      if (!rows || rows.length !== 1) return null;
      row = rows[0] as Row;
    }
    const profiles = await anonRows(url, key, `profiles?select=nickname&id=eq.${row.user_id}`).catch(() => null);
    const nickname = (profiles?.[0] as { nickname?: string | null } | undefined)?.nickname ?? null;
    return { id: row.id, x_post_id: row.x_post_id, x_url: row.x_url, x_handle: row.x_handle, note: row.note, topic: row.topic, created_at: row.created_at, curator: nickname };
  } catch { return null; }
});
