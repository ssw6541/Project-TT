// Pure helpers for X Web Intent sharing (https://x.com/intent/tweet). No API credentials are involved.
const MAX_WEIGHT = 280;
const URL_WEIGHT = 23; // X counts any URL as 23 characters
const INTENT = 'https://x.com/intent/tweet';

// Approximation of X's weighting: Latin-range characters count 1, CJK, Hangul, kana and emoji count 2.
const light = (cp: number) => cp <= 0x10ff || (cp >= 0x2000 && cp <= 0x200d) || (cp >= 0x2010 && cp <= 0x201f) || (cp >= 0x2032 && cp <= 0x2037);
export function weightedLength(text: string): number {
  let total = 0;
  for (const ch of text) total += light(ch.codePointAt(0)!) ? 1 : 2;
  return total;
}

export function truncateWeighted(text: string, budget: number): string {
  if (budget <= 0) return '';
  if (weightedLength(text) <= budget) return text;
  let out = '';
  let used = 0;
  for (const ch of text) {
    const w = weightedLength(ch);
    if (used + w > budget - 2) break; // the ellipsis weighs 2
    out += ch; used += w;
  }
  return `${out.trimEnd()}…`;
}

export const cleanHashtags = (tags: readonly string[] = []) => [...new Set(tags.map(t => t.replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '')).filter(Boolean))];

export type ShareInput = { text: string; url: string; hashtags?: readonly string[] };
// Shortens only the share text. The original TT content is never changed.
export function buildShare({ text, url, hashtags = [] }: ShareInput): { text: string; url: string; hashtags: string[]; intent: string; truncated: boolean } {
  const tags = cleanHashtags(hashtags);
  const tagWeight = tags.reduce((n, t) => n + weightedLength(t) + 2, 0); // " #tag"
  const budget = MAX_WEIGHT - URL_WEIGHT - 1 - tagWeight;
  const body = text.replace(/\r\n/g, '\n').trim();
  const shortened = truncateWeighted(body, budget);
  const params = new URLSearchParams();
  if (shortened) params.set('text', shortened);
  params.set('url', url);
  if (tags.length) params.set('hashtags', tags.join(','));
  return { text: shortened, url, hashtags: tags, intent: `${INTENT}?${params.toString().replace(/\+/g, '%20')}`, truncated: shortened !== body };
}
