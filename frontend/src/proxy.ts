import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isKnownSectionPath } from '@/lib/routes';

const CURATION_PATH = /^\/(ko|ja|en)\/curations\/([^/]+)\/?$/;
const gone = { ko: '콘텐츠를 찾을 수 없습니다', ja: 'コンテンツが見つかりません', en: 'Content not found' } as const;
const busy = { ko: '잠시 후 다시 시도해 주세요', ja: 'しばらくしてからもう一度お試しください', en: 'Please try again shortly' } as const;
const page = (locale: keyof typeof gone, status: number, text: string) => new NextResponse(
  `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>TANUKI TABLE</title></head><body style="font-family:sans-serif;background:#f6f1e7;color:#2b2118;display:grid;place-items:center;min-height:100vh;margin:0"><main style="text-align:center"><h1>${text}</h1><p><a href="/${locale}/curate" style="color:#4d5a24">TANUKI TABLE</a></p></main></body></html>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store, max-age=0', 'x-robots-tag': 'noindex, nofollow' } });

// Public curation pages: confirm visibility on every request, before anything is rendered, so a private,
// deleted or unknown item gets a real 404 with no content, metadata or card. Verification errors fail closed (503).
async function guardCuration(request: NextRequest): Promise<NextResponse | null> {
  const m = CURATION_PATH.exec(request.nextUrl.pathname);
  if (!m) return null;
  const locale = m[1] as keyof typeof gone;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(m[2])) return page(locale, 404, gone[locale]);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return page(locale, 503, busy[locale]);
  try {
    const res = await fetch(`${url}/rest/v1/curations?select=id&id=eq.${m[2]}&is_public=eq.true`, { headers: { apikey: key, accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!res.ok) return page(locale, 503, busy[locale]);
    const rows = await res.json();
    return Array.isArray(rows) && rows.length === 1 ? null : page(locale, 404, gone[locale]);
  } catch { return page(locale, 503, busy[locale]); }
}

// Unknown /{locale}/{section}/... paths: answer 404 here, before rendering. With Cache Components a page that calls
// notFound() after the shell has been sent keeps a 200 status (soft 404), so the page check alone is not enough.
const SECTION_PATH = /^\/(ko|ja|en)\/([^/]+)((?:\/[^/]+)*)\/?$/;
function unknownSection(pathname: string): keyof typeof gone | null {
  const m = SECTION_PATH.exec(pathname);
  if (!m || m[2] === 'curations') return null;
  const locale = m[1] as keyof typeof gone;
  try {
    return isKnownSectionPath(decodeURIComponent(m[2]), m[3].split('/').filter(Boolean).map(decodeURIComponent)) ? null : locale;
  } catch { return locale; } // malformed percent-encoding
}

export async function proxy(request: NextRequest) {
  const blocked = await guardCuration(request);
  if (blocked) return blocked;
  const unknown = unknownSection(request.nextUrl.pathname);
  if (unknown) return page(unknown, 404, gone[unknown]);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: (items) => {
      items.forEach(({name,value}) => request.cookies.set(name,value));
      response = NextResponse.next({ request });
      items.forEach(({name,value,options}) => response.cookies.set(name,value,options));
      response.headers.set('Cache-Control','private, no-store');
    },
  }});
  await supabase.auth.getClaims();
  return response;
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|food/|share-card|robots.txt).*)'] };
