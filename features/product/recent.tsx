'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ProductGrid } from '@/components/product/product-grid';
import { useHydrated } from '@/hooks/useHydrated';
import { api } from '@/services/http';
import { useRecent } from '@/store/commerce';
import type { Product } from '@/types';

export function RememberProduct({ id }: { id: string }) {
  const remember = useRecent((state) => state.remember);
  useEffect(() => {
    remember(id);
  }, [id, remember]);
  return null;
}

export function RecentlyViewed({ currency, exclude }: { currency: string; exclude?: string }) {
  const hydrated = useHydrated();
  const ids = useRecent((state) => state.ids).filter((id) => id !== exclude);
  const query = useQuery({
    queryKey: ['recent', ids],
    enabled: hydrated && ids.length > 0,
    queryFn: () => api<{ data: Product[] }>(`/api/products/lookup?ids=${ids.join(',')}`),
  });
  const products = query.data?.data ?? [];
  if (!products.length) return null;
  return (
    <section className="mt-16">
      <h2 className="text-2xl font-semibold tracking-tight">Вы смотрели</h2>
      <div className="mt-6">
        <ProductGrid products={products} currency={currency} />
      </div>
    </section>
  );
}
