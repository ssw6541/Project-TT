// Add a locale here together with its UI, status and sample-content translations.
export const locales = [
  { id: 'ko', label: '한국어' },
  { id: 'ja', label: '日本語' },
  { id: 'en', label: 'English' },
] as const;
export type Locale = (typeof locales)[number]['id'];
export const isLocale = (value: string): value is Locale => locales.some(({ id }) => id === value);
