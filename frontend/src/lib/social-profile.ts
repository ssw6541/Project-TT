// Default values for a first profile, taken from what Google or X actually put in the Supabase user metadata
// (name, picture, and for X the handle). They are only suggestions: nothing is saved or made public until the
// member confirms them on the profile edit screen. E-mail, tokens and other claims are never read.
export type SocialSuggestion = { name: string | null; username: string | null; avatar: string | null };

const USERNAME = /^[a-z0-9_]{3,30}$/;
const AVATAR_HOSTS = [/(^|\.)googleusercontent\.com$/, /(^|\.)twimg\.com$/];

const text = (value: unknown) => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim() : '';

export function socialSuggestion(meta: unknown): SocialSuggestion {
  const m = meta && typeof meta === 'object' ? meta as Record<string, unknown> : {};
  const name = (text(m.full_name) || text(m.name)).slice(0, 80) || null;
  const handle = (text(m.user_name) || text(m.preferred_username)).toLowerCase();
  const username = USERNAME.test(handle) ? handle : null;
  let avatar: string | null = null;
  const raw = text(m.avatar_url) || text(m.picture);
  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === 'https:' && !url.username && !url.password && AVATAR_HOSTS.some(h => h.test(url.hostname))) {
        // Larger renditions of the same image (the default ones are 48-96 px).
        avatar = url.toString().replace(/=s\d+-c$/, '=s256-c').replace(/_normal(\.\w+)$/, '_400x400$1');
      }
    } catch { /* not a URL */ }
  }
  return { name, username, avatar };
}
