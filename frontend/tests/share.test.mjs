// Run: node --test --experimental-strip-types tests/share.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildShare, weightedLength } from '../src/lib/share.ts';

const url = 'https://project-tt-sage.vercel.app/ko/curations/00000000-0000-4000-8000-000000000000';
const parse = (intent) => new URL(intent).searchParams;

test('encodes Korean, Japanese, English, emoji, newlines and specials', () => {
  for (const text of ['오늘의 돈지루 🍲', '豚汁おいしい', 'A & B = "C" #d?e', 'line1\nline2']) {
    const r = buildShare({ text, url });
    assert.ok(r.intent.startsWith('https://x.com/intent/tweet?'));
    assert.equal(parse(r.intent).get('text'), text);
    assert.equal(parse(r.intent).get('url'), url);
    assert.ok(!r.intent.includes('+'));
  }
});
test('hashtags are optional and sanitised', () => {
  assert.equal(parse(buildShare({ text: 'a', url }).intent).get('hashtags'), null);
  assert.equal(parse(buildShare({ text: 'a', url, hashtags: ['#TanukiTable', 'たぬき', 'bad tag!'] }).intent).get('hashtags'), 'TanukiTable,たぬき,badtag');
});
test('long text is shortened to fit 280 weighted characters with the 23-character URL', () => {
  for (const text of ['가'.repeat(400), 'a'.repeat(600), '🍜'.repeat(300)]) {
    const r = buildShare({ text, url, hashtags: ['TanukiTable', 'たぬき'] });
    assert.ok(r.truncated);
    const total = weightedLength(r.text) + 1 + 23 + r.hashtags.reduce((n, t) => n + weightedLength(t) + 2, 0);
    assert.ok(total <= 280, `weight ${total}`);
  }
  assert.equal(buildShare({ text: 'short', url }).truncated, false);
});
