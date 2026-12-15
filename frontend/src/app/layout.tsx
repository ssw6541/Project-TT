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
  twitter: { card: 'summary_large_image', title: 'TANUKI TABLE', description: 'Love, Peace & Good Food', images: [{ url: '/share-card.png', alt: 'TANUKI TABLE' }] },
};
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
