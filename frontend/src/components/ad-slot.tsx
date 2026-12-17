import { adSlotState, type AdPlacement } from '@/lib/ads';
import type { Locale } from '@/lib/prototype';

const label = { ko: '광고 미리보기 · 실제 광고 아님', ja: '広告プレビュー · 実際の広告ではありません', en: 'Ad preview · not a real ad' } as const;

// Reusable ad slot. With the default configuration it renders nothing at all (no wrapper, no spacing).
// It is always placed below the page's content, with a reserved height, so enabling it cannot move content.
export function AdSlot({ placement, locale }: { placement: AdPlacement; locale: Locale }) {
  const state = adSlotState(placement, process.env.NEXT_PUBLIC_ADS_MODE, process.env.NEXT_PUBLIC_ADS_PLACEMENTS, process.env.TT_VERCEL_ENV);
  if (state !== 'preview') return null;
  return <aside className="ad-slot" data-ad-placement={placement} aria-label={label[locale]}><span>{label[locale]}</span></aside>;
}
