import type { Metadata } from 'next';
import './globals.css';
import './app-theme.css';
export const metadata: Metadata = { title: 'TANUKI TABLE', description: 'Love, Peace & Good Food' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
