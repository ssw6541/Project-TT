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
