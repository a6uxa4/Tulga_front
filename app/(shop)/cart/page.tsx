import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { CartView } from '@/features/cart/cart-view';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Settings } from '@/types';

export const metadata: Metadata = { title: 'Корзина', robots: { index: false, follow: false } };

export default async function CartPage() {
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  return (
    <Container className="py-8 lg:py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Корзина</h1>
      <div className="mt-8">
        <CartView settings={settings} />
      </div>
    </Container>
  );
}
