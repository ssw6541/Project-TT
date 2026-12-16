// Shared between the proxy (which verifies visibility and reads the row) and the curation page.
export const CURATION_FIELDS = 'id,user_id,x_post_id,x_url,x_handle,note,topic,created_at';
export const CURATION_HEADER = 'x-tt-curation';
// Upper bound for the hand-off header. A 500-character note can encode to several KB, and request headers share
// a size limit with the auth cookies. A larger row is not handed off: the page then reads it itself (same check).
export const CURATION_HEADER_MAX = 4096;

export function encodeCurationRow(row: unknown): string | null {
  try {
    const value = encodeURIComponent(JSON.stringify(row));
    return value.length <= CURATION_HEADER_MAX ? value : null;
  } catch { return null; }
}

// Returns the handed-off row only when it is intact and belongs to the requested id; anything else means
// "not handed off" and the caller falls back to its own query.
export function decodeCurationRow<T extends { id: string; user_id: string }>(raw: string | null, id: string): T | null {
  if (!raw || raw.length > CURATION_HEADER_MAX) return null;
  try {
    const row = JSON.parse(decodeURIComponent(raw)) as T | null;
    return row && typeof row === 'object' && typeof row.id === 'string' && row.id.toLowerCase() === id.toLowerCase() && typeof row.user_id === 'string' ? row : null;
  } catch { return null; }
}
