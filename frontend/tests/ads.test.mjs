import test from 'node:test';
import assert from 'node:assert/strict';
import { adSlotState, adProviderConfig, AD_PLACEMENTS } from '../src/lib/ads.ts';

test('ads are off by default and for any unknown mode', () => {
  for (const mode of [undefined, '', 'off', 'live', 'true', '1', 'PREVIEW', 'adsense'])
    for (const p of AD_PLACEMENTS) assert.equal(adSlotState(p, mode), 'none', `${mode}/${p}`);
});
test('preview shows only on content placements', () => {
  for (const p of AD_PLACEMENTS) assert.equal(adSlotState(p, 'preview'), 'preview');
  for (const p of ['login', 'profile', 'profile-edit', 'curate', 'settings', 'collection', 'notifications', 'error', 'not-found', 'terms', 'privacy', 'contact', '', 'x'])
    assert.equal(adSlotState(p, 'preview'), 'none', p);
});
test('placement list narrows but never widens the allowed set', () => {
  assert.equal(adSlotState('explore', 'preview', 'explore,recipes'), 'preview');
  assert.equal(adSlotState('topics', 'preview', 'explore,recipes'), 'none');
  assert.equal(adSlotState('login', 'preview', 'login,explore'), 'none');
});
test('the preview never appears on the official production deployment', () => {
  assert.equal(adSlotState('explore', 'preview', undefined, 'production'), 'none');
  assert.equal(adSlotState('explore', 'preview', undefined, 'preview'), 'preview');
});
test('provider config needs a provider, client and slot; nothing is loaded from it', () => {
  assert.equal(adProviderConfig('explore', {}), null);
  assert.equal(adProviderConfig('explore', { NEXT_PUBLIC_ADS_PROVIDER: 'adsense', NEXT_PUBLIC_ADSENSE_CLIENT: 'ca-pub-x' }), null);
  assert.deepEqual(adProviderConfig('curation-detail', { NEXT_PUBLIC_ADS_PROVIDER: 'adsense', NEXT_PUBLIC_ADSENSE_CLIENT: 'ca-pub-x', NEXT_PUBLIC_ADSENSE_SLOT_CURATION_DETAIL: '123' }), { provider: 'adsense', client: 'ca-pub-x', slot: '123' });
});
