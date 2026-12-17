// Ad placement rules. Self-contained (no imports) so it can be unit-tested and used from any component.
//
// Nothing here loads an ad script or makes an ad request. Modes:
//   off      (default, also any unknown value) -> slots render nothing
//   preview  -> a labelled, fixed-height placeholder, for development and presentations only
//   live     -> reserved for a future provider integration; today it behaves like "off"
//
// Only content pages may carry ads. Anything not in AD_PLACEMENTS (login, profile, profile edit, curation form,
// settings, saved list, error pages) can never render a slot, whatever the configuration says.
export const AD_PLACEMENTS = ['curation-detail', 'explore', 'recipes', 'topics'] as const;
export type AdPlacement = typeof AD_PLACEMENTS[number];
export type AdSlotState = 'none' | 'preview';

export function adSlotState(placement: string, mode: string | undefined, enabledList?: string, deployEnv?: string): AdSlotState {
  if (!(AD_PLACEMENTS as readonly string[]).includes(placement)) return 'none';
  if (mode !== 'preview') return 'none'; // 'live' is intentionally not implemented yet
  // Never show the preview on the official production deployment, even if the variable is set by mistake.
  if (deployEnv === 'production') return 'none';
  const enabled = (enabledList ?? '').split(',').map(x => x.trim()).filter(Boolean);
  if (enabled.length && !enabled.includes(placement)) return 'none';
  return 'preview';
}

// Shape of the future provider configuration (read from environment variables, public values only).
// Not consumed anywhere yet: no provider script is loaded and no ad request is made.
export type AdProviderConfig = { provider: 'adsense'; client: string; slot: string } | null;
export function adProviderConfig(placement: AdPlacement, env: Record<string, string | undefined> = process.env): AdProviderConfig {
  const client = env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  const slot = env[`NEXT_PUBLIC_ADSENSE_SLOT_${placement.toUpperCase().replace(/-/g, '_')}`]?.trim();
  return env.NEXT_PUBLIC_ADS_PROVIDER === 'adsense' && client && slot ? { provider: 'adsense', client, slot } : null;
}
