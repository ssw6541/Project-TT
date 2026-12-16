import type { Metadata } from 'next';
import { siteUrl } from '@/lib/site';
import './globals.css';
import './app-theme.css';
// Defaults for pages without their own card. Content pages override these with real, per-item metadata.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'TANUKI TABLE',
  description: 'Love, Peace & Good Food',
  openGraph: { siteName: 'TANUKI TABLE', type: 'website', title: 'TANUKI TABLE', description: 'Love, Peace & Good Food', images: [{ url: '/share-card.png', width: 1200, height: 630, alt: 'TANUKI TABLE' }] },
  // Search engine ownership tags, emitted only when the codes are configured (public values, set per deployment).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: Object.fromEntries(Object.entries({ 'naver-site-verification': process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION, 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }).filter((e): e is [string, string] => !!e[1])),
  },
  twitter: { card: 'summary_large_image', title: 'TANUKI TABLE', description: 'Love, Peace & Good Food', images: [{ url: '/share-card.png', alt: 'TANUKI TABLE' }] },
};
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
