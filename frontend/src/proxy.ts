import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isKnownSectionPath, PROFILE_SHELL, USERNAME } from '@/lib/routes';
import { siteUrl } from '@/lib/site';
import { CURATION_FIELDS, CURATION_HEADER, encodeCurationRow } from '@/lib/curation-row';

const CURATION_PATH = /^\/(ko|ja|en)\/curations\/([^/]+)\/?$/;
const PROFILE_PATH = /^\/(ko|ja|en)\/profile\/([^/]+)\/?$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Locale = 'ko' | 'ja' | 'en';
const gone = { ko: '콘텐츠를 찾을 수 없습니다', ja: 'コンテンツが見つかりません', en: 'Content not found' } as const;
const busy = { ko: '잠시 후 다시 시도해 주세요', ja: 'しばらくしてからもう一度お試しください', en: 'Please try again shortly' } as const;
const noStore = 'private, no-store, max-age=0';
const home = { ko: '홈으로 돌아가기', ja: 'ホームに戻る', en: 'Back to home' } as const;
const page = (locale: Locale, status: number, text: string) => new NextResponse(
  `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>TANUKI TABLE</title></head><body style="font-family:sans-serif;background:#f6f1e7;color:#2b2118;display:grid;place-items:center;min-height:100vh;margin:0"><main style="text-align:center"><h1>${text}</h1><p><a href="/${locale}" style="color:#4d5a24;display:inline-block;padding:12px 8px">${home[locale]}</a></p></main></body></html>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': noStore, 'x-robots-tag': 'noindex, nofollow' } });

async function anonRead(path: string): Promise<unknown[] | 'error'> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return 'error';
  try {
    const res = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key, accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!res.ok) return 'error';
    const rows: unknown = await res.json();
    return Array.isArray(rows) ? rows : 'error';
  } catch { return 'error'; }
}

// Public curation pages: confirm visibility on every request, before anything is rendered, so a private,
// deleted or unknown item gets a real 404 with no content, metadata or card. Verification errors fail closed (503).
// The verified public row is handed to the page (request header set by this proxy only), so the page does not
// query the same row again.
async function guardCuration(request: NextRequest): Promise<{ blocked: NextResponse } | { row: Record<string, unknown>; locale: Locale; id: string } | null> {
  const m = CURATION_PATH.exec(request.nextUrl.pathname);
  if (!m) return null;
  const locale = m[1] as Locale;
  if (!UUID.test(m[2])) return { blocked: page(locale, 404, gone[locale]) };
  const rows = await anonRead(`curations?select=${CURATION_FIELDS}&id=eq.${m[2]}&is_public=eq.true`);
  if (rows === 'error') return { blocked: page(locale, 503, busy[locale]) };
  if (rows.length !== 1) return { blocked: page(locale, 404, gone[locale]) };
  return { row: rows[0] as Record<string, unknown>, locale, id: m[2] };
}

// While another host is the official service, the Cloudflare deployment sends visible curation pages to the same
// page there (temporary 302, not cached), after its own visibility check. It switches itself off when the official
// address (NEXT_PUBLIC_SITE_URL) is this host. The target is built only from the configured official origin and the
// validated locale and id, so it can never point elsewhere. The Cloudflare rendering code is kept.
function officialRedirect(request: NextRequest, locale: Locale, id: string): NextResponse | null {
  if (process.env.TT_DEPLOY_TARGET !== 'cloudflare') return null;
  const official = new URL(siteUrl());
  if (official.host === request.nextUrl.host) return null;
  const target = new URL(`/${locale}/curations/${id.toLowerCase()}`, official.origin);
  target.search = request.nextUrl.search;
  const response = NextResponse.redirect(target, 302);
  response.headers.set('cache-control', noStore);
  response.headers.set('x-robots-tag', 'noindex, nofollow');
  return response;
}

// Unknown /{locale}/{section}/... paths: answer 404 here, before rendering. With Cache Components a page that calls
// notFound() after the shell has been sent keeps a 200 status (soft 404), so the page check alone is not enough.
const SECTION_PATH = /^\/(ko|ja|en)\/([^/]+)((?:\/[^/]+)*)\/?$/;
function unknownSection(pathname: string): Locale | null {
  const m = SECTION_PATH.exec(pathname);
  if (!m || m[2] === 'curations') return null;
  const locale = m[1] as Locale;
  try {
    return isKnownSectionPath(decodeURIComponent(m[2]), m[3].split('/').filter(Boolean).map(decodeURIComponent)) ? null : locale;
  } catch { return locale; } // malformed percent-encoding
}

// Public profiles: an unknown username gets a real 404; an existing one is served the shared prerendered shell
// (the profile itself is still loaded in the browser, as before). Check errors fail closed (503).
async function guardProfile(pathname: string, request: NextRequest): Promise<{ blocked: NextResponse } | { shell: URL } | null> {
  const m = PROFILE_PATH.exec(pathname);
  if (!m || !USERNAME.test(m[2])) return null;
  const locale = m[1] as Locale;
  const rows = await anonRead(`profiles?select=username&username=eq.${m[2]}`);
  if (rows === 'error') return { blocked: page(locale, 503, busy[locale]) };
  if (rows.length !== 1) return { blocked: page(locale, 404, gone[locale]) };
  const shell = request.nextUrl.clone();
  shell.pathname = `/${locale}/profile/${PROFILE_SHELL}`;
  return { shell };
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const curation = await guardCuration(request);
  if (curation && 'blocked' in curation) return curation.blocked;
  if (curation) { const moved = officialRedirect(request, curation.locale, curation.id); if (moved) return moved; }
  const unknown = unknownSection(pathname);
  if (unknown) return page(unknown, 404, gone[unknown]);
  const profile = await guardProfile(pathname, request);
  if (profile && 'blocked' in profile) return profile.blocked;

  const forward = () => {
    const headers = new Headers(request.headers);
    headers.delete(CURATION_HEADER); // never accept this header from the client
    const handoff = curation ? encodeCurationRow(curation.row) : null;
    if (handoff) headers.set(CURATION_HEADER, handoff); // too large: the page reads the row itself
    return profile ? NextResponse.rewrite(profile.shell, { request: { headers } }) : NextResponse.next({ request: { headers } });
  };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = forward();
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: (items) => {
      items.forEach(({name,value}) => request.cookies.set(name,value));
      response = forward();
      items.forEach(({name,value,options}) => response.cookies.set(name,value,options));
      response.headers.set('Cache-Control','private, no-store');
    },
  }});
  await supabase.auth.getClaims();
  return response;
}
// Curation and profile paths must stay matched: the proxy is their access check.
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|food/|share-card|robots.txt|sitemap.xml).*)'] };
