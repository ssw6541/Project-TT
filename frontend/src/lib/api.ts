export async function checkHealth() {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const response = await fetch(`${base.replace(/\/$/, '')}/api/v1/health`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('API unavailable');
  return response.json() as Promise<{ status: string }>;
}

// The API independently verifies this token; the session object is not an authorization decision.
export async function checkAuthenticatedAccount(accessToken: string): Promise<{user_id:string}> {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const response = await fetch(`${base.replace(/\/$/, '')}/api/v1/account/me`, {
    headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store', signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Authenticated API unavailable');
  return response.json() as Promise<{user_id:string}>;
}

export type XPostPreview = { id: string; text: string; author_name: string | null; author_username: string | null };
// Members-only lookup through our API, which keeps the X credential on the server.
export async function fetchXPostPreview(accessToken: string, postId: string): Promise<XPostPreview> {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const response = await fetch(`${base.replace(/\/$/, '')}/api/v1/x/posts/${encodeURIComponent(postId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store', signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Object.assign(new Error('Preview unavailable'), { status: response.status });
  return response.json() as Promise<XPostPreview>;
}
