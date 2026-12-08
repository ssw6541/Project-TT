// Add a locale here together with its UI, status and sample-content translations.
export const locales = [
  { id: 'ko', label: '한국어', font: 'Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@600' },
  { id: 'ja', label: '日本語', font: 'Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@600' },
  { id: 'en', label: 'English', font: 'Noto+Sans:wght@400;500;700' },
] as const;
export type Locale = (typeof locales)[number]['id'];
export const isLocale = (value: string): value is Locale => locales.some(({ id }) => id === value);

// Content translations are maintained independently of interface routing.
export const contentTranslationLocales = ['ko', 'ja', 'en'] as const;
