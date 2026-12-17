import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { FavoritesView } from '@/features/cart/saved-views';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Settings } from '@/types';

export const metadata: Metadata = { title: 'Избранное', robots: { index: false, follow: false } };

export default async function FavoritesPage() {
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  return (
    <Container className="py-8 lg:py-12">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">Избранное</h1>
      <FavoritesView currency={settings.currency} />
    </Container>
  );
}
