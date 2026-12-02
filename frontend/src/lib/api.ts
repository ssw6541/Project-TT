export async function checkHealth() {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const response = await fetch(`${base.replace(/\/$/, '')}/api/v1/health`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('API unavailable');
  return response.json() as Promise<{ status: string }>;
}
