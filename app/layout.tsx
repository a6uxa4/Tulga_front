import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import { Providers } from '@/components/providers';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Settings } from '@/types';
import '@/styles/globals.css';

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-manrope',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#F4F2ED',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    metadataBase: new URL(site),
    title: { default: settings.seo.title, template: `%s — ${settings.companyName}` },
    description: settings.seo.description,
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      siteName: settings.companyName,
      title: settings.seo.title,
      description: settings.seo.description,
    },
    twitter: { card: 'summary_large_image' },
    robots: settings.maintenanceMode ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={manrope.variable}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
