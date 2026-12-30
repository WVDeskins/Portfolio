import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next';
import { site } from '@/lib/site';
import './globals.css';

const garamond = localFont({
  src: [
    { path: './fonts/eb-garamond-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/eb-garamond-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/eb-garamond-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/eb-garamond-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/eb-garamond-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/eb-garamond-latin-600-italic.woff2', weight: '600', style: 'italic' },
  ],
  variable: '--garamond',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: `${site.name} · Product designer`, template: `%s · ${site.name}` },
  description: site.description,
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={garamond.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
