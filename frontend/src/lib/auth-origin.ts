// A callback may redirect only to explicitly approved application origins.
const defaultOrigins = ['https://project-tt-sage.vercel.app', 'http://localhost:3000', 'http://127.0.0.1:8787', 'http://localhost:8787'];
export function isApprovedAuthOrigin(origin: string): boolean {
  const configured = (process.env.NEXT_PUBLIC_AUTH_ORIGINS || '').split(',').map(item => item.trim()).filter(Boolean);
  return [...defaultOrigins, ...configured].some(item => {
    try {
      const parsed = new URL(item);
      return parsed.origin === item && (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname))) && parsed.origin === origin;
    } catch { return false; }
  });
}
