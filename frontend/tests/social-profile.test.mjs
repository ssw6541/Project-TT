import test from 'node:test';
import assert from 'node:assert/strict';
import { socialSuggestion } from '../src/lib/social-profile.ts';

test('Google metadata: name and enlarged picture, no handle, e-mail ignored', () => {
  const s = socialSuggestion({ full_name: '  Tanuki Kim ', name: 'x', email: 'a@b.c', picture: 'https://lh3.googleusercontent.com/a/abc=s96-c', avatar_url: 'https://lh3.googleusercontent.com/a/abc=s96-c' });
  assert.deepEqual(s, { name: 'Tanuki Kim', username: null, avatar: 'https://lh3.googleusercontent.com/a/abc=s256-c' });
});
test('X metadata: handle is lower-cased, picture enlarged', () => {
  const s = socialSuggestion({ name: 'Tanuki', user_name: 'Tanuki_Table', avatar_url: 'https://pbs.twimg.com/profile_images/1/abc_normal.jpg' });
  assert.deepEqual(s, { name: 'Tanuki', username: 'tanuki_table', avatar: 'https://pbs.twimg.com/profile_images/1/abc_400x400.jpg' });
});
test('unusable values are dropped, never invented', () => {
  assert.deepEqual(socialSuggestion(null), { name: null, username: null, avatar: null });
  assert.deepEqual(socialSuggestion({}), { name: null, username: null, avatar: null });
  assert.equal(socialSuggestion({ user_name: 'ab' }).username, null);
  assert.equal(socialSuggestion({ user_name: 'bad-name!' }).username, null);
  assert.equal(socialSuggestion({ name: 'a'.repeat(200) }).name.length, 80);
  for (const picture of ['http://lh3.googleusercontent.com/a', 'https://evil.example/a.png', 'https://googleusercontent.com.evil.example/a', 'https://u:p@pbs.twimg.com/a.jpg', 'javascript:alert(1)', 'nope', 42])
    assert.equal(socialSuggestion({ picture }).avatar, null, String(picture));
});
