import test from 'node:test';
import assert from 'node:assert/strict';
import { notificationHref, badgeText, relativeTime } from '../src/lib/notifications.ts';

test('notification links stay on this site and get the locale prefix', () => {
  assert.equal(notificationHref('ko', '/explore'), '/ko/explore');
  assert.equal(notificationHref('ja', '/topics/noodles'), '/ja/topics/noodles');
  assert.equal(notificationHref('en', '/'), '/en');
  for (const bad of [null, '', 'explore', '//evil.com', 'https://evil.com', '/a b', '/x"onmouseover', 'javascript:alert(1)'])
    assert.equal(notificationHref('ko', bad), null, String(bad));
});

test('badge caps at 99+', () => {
  assert.equal(badgeText(1), '1');
  assert.equal(badgeText(99), '99');
  assert.equal(badgeText(100), '99+');
});

test('relative time is localized', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  assert.equal(relativeTime('en', '2026-12-18T09:00:00Z', now), '3 hours ago');
  assert.equal(relativeTime('ko', '2026-12-18T11:59:30Z', now), '지금');
  assert.match(relativeTime('ja', '2026-12-17T12:00:00Z', now), /昨日/);
});

test('badge count follows absolute and relative changes without going negative', async () => {
  const { applyCountChange } = await import('../src/lib/notifications.ts');
  assert.equal(applyCountChange(3, { delta: -1 }), 2);
  assert.equal(applyCountChange(0, { delta: -1 }), 0);
  assert.equal(applyCountChange(5, { count: 0 }), 0);
});
