// Client helpers for in-app notifications (Supabase RPCs from 20261218000000_notifications.sql).
// No polling: the unread count is read once per page load and after sign-in, then kept in step through a window event
// whenever this tab marks something read.
import type { Locale } from '@/i18n/locales';

export type NotificationRow = {
  source: 'notice' | 'member'; id: string; kind: string;
  title_ko: string | null; title_ja: string | null; title_en: string | null;
  body_ko: string | null; body_ja: string | null; body_en: string | null;
  link_path: string | null; created_at: string; is_read: boolean;
};
export const PAGE_SIZE = 20;
export const COUNT_EVENT = 'tt-notifications';

export type CountChange = { count: number } | { delta: number };
export function announceCount(change: CountChange) {
  window.dispatchEvent(new CustomEvent<CountChange>(COUNT_EVENT, { detail: change }));
}
export function applyCountChange(current: number, change: CountChange): number {
  return Math.max(0, 'count' in change ? change.count : current + change.delta);
}

// Only same-site, locale-neutral paths are linked (the database enforces the same pattern).
export function notificationHref(locale: Locale, path: string | null): string | null {
  if (!path || !/^\/[A-Za-z0-9/_?=&.-]{0,199}$/.test(path) || path.startsWith('//')) return null;
  return `/${locale}${path === '/' ? '' : path}`;
}

export function badgeText(count: number): string {
  return count > 99 ? '99+' : String(count);
}

export function relativeTime(locale: Locale, iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const abs = Math.abs(seconds);
  if (abs < 60) return rtf.format(0, 'second');
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
  if (abs < 86400 * 7) return rtf.format(Math.round(seconds / 86400), 'day');
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(iso));
}
