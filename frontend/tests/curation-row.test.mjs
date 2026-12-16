import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeCurationRow, decodeCurationRow, CURATION_HEADER_MAX } from '../src/lib/curation-row.ts';

const id = '4f8c9775-69bd-46a2-9c70-4db211811f1b';
const row = { id, user_id: 'u1', x_post_id: '1', x_url: 'https://x.com/a/status/1', x_handle: 'a', note: '맛있는 가라아게 🍗 "quoted" \\ 100% & more\nline', topic: 'home', created_at: '2026-12-16T00:00:00Z' };

test('hand-off round-trips Unicode, quotes, newlines and percent signs', () => {
  const raw = encodeCurationRow(row);
  assert.ok(raw && /^[\x21-\x7e]+$/.test(raw), 'header value must be plain ASCII');
  assert.deepEqual(decodeCurationRow(raw, id.toUpperCase()), row);
});
test('hand-off is skipped for a row too large for a header (page falls back to its own read)', () => {
  const big = { ...row, note: '🍗'.repeat(500) };
  assert.equal(encodeCurationRow(big), null);
  assert.ok(encodeCurationRow({ ...row, note: '가'.repeat(400) }).length <= CURATION_HEADER_MAX);
});
test('decoding rejects missing, foreign, malformed and oversized values', () => {
  const raw = encodeCurationRow(row);
  assert.equal(decodeCurationRow(null, id), null);
  assert.equal(decodeCurationRow(raw, '00000000-0000-4000-8000-000000000000'), null);
  assert.equal(decodeCurationRow('%E0%A4%A', id), null);
  assert.equal(decodeCurationRow(encodeURIComponent('null'), id), null);
  assert.equal(decodeCurationRow(encodeURIComponent(JSON.stringify({ id })), id), null);
  assert.equal(decodeCurationRow('x'.repeat(CURATION_HEADER_MAX + 1), id), null);
});
