import Link from 'next/link';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { fallbackSettings } from '@/lib/defaults';
import { consultationGreeting, whatsappLink } from '@/lib/whatsapp';
import { serverGetSafe } from '@/services/http';
import type { Category, Settings } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [{ settings }, categoriesResponse] = await Promise.all([
    serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings }),
    serverGetSafe<{ data: Category[] }>('/api/categories', { data: [] }),
  ]);

  if (settings.maintenanceMode) {
    const whatsapp = whatsappLink(settings.whatsappNumber, consultationGreeting(settings.companyName));
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-6 py-16">
        <div className="max-w-lg text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-copper">{settings.companyName}</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Сайт на обслуживании</h1>
          <p className="mt-4 text-muted">Каталог временно скрыт. Если вопрос срочный, свяжитесь с нами напрямую.</p>
          <div className="mt-6 space-y-2 text-sm">
            {settings.phone ? <p>{settings.phone}</p> : null}
            {settings.email ? <p>{settings.email}</p> : null}
          </div>
          {whatsapp ? (
            <a href={whatsapp} className="mt-6 inline-flex h-12 items-center rounded-full bg-copper px-5 text-sm font-medium text-white" target="_blank" rel="noopener noreferrer">
              Написать в WhatsApp
            </a>
          ) : null}
          <p className="mt-8 text-sm">
            <Link href="/admin" className="text-copper">Вход для сотрудников</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        К содержанию
      </a>
      <Header settings={settings} categories={categoriesResponse.data} />
      <main id="content" className="min-h-[70vh]">
        {children}
      </main>
      <Footer settings={settings} categories={categoriesResponse.data} />
    </>
  );
}
