'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { X } from 'lucide-react';
import { ProductGrid } from '@/components/product/product-grid';
import { EmptyState } from '@/components/ui/empty';
import { useHydrated } from '@/hooks/useHydrated';
import { api } from '@/services/http';
import { useCompare, useFavorites } from '@/store/commerce';
import type { Product } from '@/types';

function useLookup(ids: string[]) {
  const hydrated = useHydrated();
  return useQuery({
    queryKey: ['lookup', ids],
    enabled: hydrated && ids.length > 0,
    queryFn: () => api<{ data: Product[] }>(`/api/products/lookup?ids=${ids.join(',')}`),
  });
}

export function FavoritesView({ currency }: { currency: string }) {
  const hydrated = useHydrated();
  const ids = useFavorites((state) => state.ids);
  const query = useLookup(ids);
  if (!hydrated) return <div className="h-40 animate-pulse rounded-2xl bg-paper-deep" />;
  if (!ids.length) return <EmptyState title="В избранном пусто" text="Отмечайте станки, чтобы вернуться к ним позже." href="/catalog" action="Открыть каталог" />;
  if (!query.data) return <div className="h-40 animate-pulse rounded-2xl bg-paper-deep" />;
  return <ProductGrid products={query.data.data} currency={currency} />;
}

export function CompareView({ currency }: { currency: string }) {
  const hydrated = useHydrated();
  const ids = useCompare((state) => state.ids);
  const remove = useCompare((state) => state.remove);
  const query = useLookup(ids);
  if (!hydrated) return <div className="h-40 animate-pulse rounded-2xl bg-paper-deep" />;
  if (ids.length < 1) return <EmptyState title="Нечего сравнивать" text="Добавьте до четырёх станков кнопкой сравнения в карточке товара." href="/catalog" action="Выбрать оборудование" />;
  const products = query.data?.data ?? [];
  if (!products.length) return <div className="h-40 animate-pulse rounded-2xl bg-paper-deep" />;
  const names = Array.from(new Set(products.flatMap((product) => product.specifications.map((spec) => spec.name))));
  return (
    <div>
      {products.length < 2 ? <p className="mb-4 text-sm text-muted">Добавьте ещё хотя бы одну модель, чтобы сравнение было полезным.</p> : null}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="p-4 font-medium text-muted">Параметр</th>
              {products.map((product) => (
                <th key={product._id} className="min-w-52 p-4 align-bottom font-medium">
                  <div className="flex flex-col items-start gap-2">
                    <Link href={`/product/${product.slug}`} className="text-sm font-semibold leading-snug hover:text-copper">{product.title}</Link>
                    <button type="button" onClick={() => remove(product._id)} className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-paper px-2.5 text-xs font-semibold text-ink hover:border-danger/30 hover:text-danger">
                      <X className="h-3.5 w-3.5" />
                      Убрать
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <th className="p-4 font-normal text-muted">Цена</th>
              {products.map((product) => (
                <td key={product._id} className="p-4">{product.price.toLocaleString('ru-RU')} {currency}</td>
              ))}
            </tr>
            {names.map((name) => (
              <tr key={name} className="border-b border-line">
                <th className="p-4 font-normal text-muted">{name}</th>
                {products.map((product) => (
                  <td key={product._id} className="p-4">{product.specifications.find((spec) => spec.name === name)?.value ?? '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
