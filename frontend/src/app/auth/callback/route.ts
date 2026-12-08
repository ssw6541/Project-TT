import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isApprovedAuthOrigin } from '@/lib/auth-origin';

function safeNext(value: string | null): string {
  if (!value || !/^\/(ko|ja|en)(\/|\?|#|$)/.test(value) || value.startsWith('//') || value.includes('\\')) return '/en/profile';
  return value;
}
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  if (!isApprovedAuthOrigin(url.origin)) return new NextResponse('Unapproved origin', { status: 400, headers: { 'Cache-Control': 'private, no-store' } });
  const next = safeNext(url.searchParams.get('next'));
  const locale = next.split('/')[1].split(/[?#]/)[0];
  const code = url.searchParams.get('code');
  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const response = NextResponse.redirect(new URL(next, url.origin));
        response.headers.set('Cache-Control','private, no-store');
        return response;
      }
    } catch { /* Configuration or exchange failure: do not expose provider details. */ }
  }
  const response = NextResponse.redirect(new URL(`/${locale}/login?error=oauth`, url.origin));
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
