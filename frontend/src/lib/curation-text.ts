import type { Locale } from '@/i18n/locales';
export const curationTitle = (locale: Locale, handle: string | null) => ({ ko: `@${handle ?? 'x'}의 X 게시물 큐레이션`, ja: `@${handle ?? 'x'} のX投稿キュレーション`, en: `Curated X post by @${handle ?? 'x'}` }[locale]);
export const curationShareText = (locale: Locale, note: string | null, handle: string | null) => (note?.trim() || curationTitle(locale, handle));
export const siteTagline: Record<Locale, string> = { ko: 'X에서 발견한 이야기를 모아 정리하는 TANUKI TABLE 큐레이션입니다.', ja: 'Xで見つけた投稿を集めて整理するTANUKI TABLEのキュレーションです。', en: 'A TANUKI TABLE curation of a post found on X.' };
export const shareHashtags = (locale: Locale) => (locale === 'ja' ? ['TanukiTable', 'たぬき'] : ['TanukiTable']);
