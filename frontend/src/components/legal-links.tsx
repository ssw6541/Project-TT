import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@/lib/prototype';

// Small on purpose: imported by the app frame and the landing page, so it must not pull in the policy texts.
export const legalPages = ['terms', 'privacy', 'contact'] as const;
const labels = {
 ko: { terms: '이용약관', privacy: '개인정보처리방침', contact: '문의' },
 ja: { terms: '利用規約', privacy: 'プライバシーポリシー', contact: 'お問い合わせ' },
 en: { terms: 'Terms', privacy: 'Privacy', contact: 'Contact' },
} as const;
const navLabel = { ko: '정책 및 문의', ja: 'ポリシーとお問い合わせ', en: 'Policies and contact' } as const;
export function LegalLinks({ locale, className = 'legal-links', onNavigate }: { locale: Locale; className?: string; onNavigate?: () => void }) {
 return <nav className={className} aria-label={navLabel[locale]}>{legalPages.map(p => <Link key={p} href={`/${locale}/${p}`} onClick={onNavigate}>{labels[locale][p]}</Link>)}</nav>;
}

const consent = {
 ko: (t: ReactNode, p: ReactNode) => <>가입하면 {t}과 {p}에 동의하게 됩니다.</>,
 ja: (t: ReactNode, p: ReactNode) => <>登録すると、{t}と{p}に同意したことになります。</>,
 en: (t: ReactNode, p: ReactNode) => <>By signing up, you agree to the {t} and the {p}.</>,
} as const;
const consentLabel = { ko: ['이용약관', '개인정보처리방침'], ja: ['利用規約', 'プライバシーポリシー'], en: ['Terms', 'Privacy Policy'] } as const;
export function ConsentNote({ locale, className }: { locale: Locale; className?: string }) {
 const [t, p] = consentLabel[locale];
 return <p className={className}>{consent[locale](<Link href={`/${locale}/terms`}>{t}</Link>, <Link href={`/${locale}/privacy`}>{p}</Link>)}</p>;
}
