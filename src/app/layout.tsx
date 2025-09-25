import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { SessionProvider } from '@/contexts/SessionContext';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const cormorantGaramond = Cormorant_Garamond({
  variable: '--font-cormorant-garamond',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GlobeMart Admin Dashboard',
  description: 'GlobeMart Administration Dashboard - Manage your e-commerce platform',
  keywords: ['admin', 'dashboard', 'e-commerce', 'globemart'],
  authors: [{ name: 'GlobeMart Team' }],
  robots: 'noindex, nofollow', // Admin panel should not be indexed
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorantGaramond.variable}`}>
      <body className="antialiased" suppressHydrationWarning={true}>
        <SessionProvider>
          {/* <a href="#main-content" className="skip-link">
            Skip to main content
          </a> */}
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
