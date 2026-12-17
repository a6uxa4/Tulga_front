'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/field';
import { useDebounced } from '@/hooks/useDebounced';
import { formatMoney } from '@/lib/money';
import { api } from '@/services/http';
import type { Category, Product } from '@/types';

type SearchResponse = { products: Product[]; categories: Category[] };

export function SearchDialog({ open, onClose, currency }: { open: boolean; onClose: () => void; currency: string }) {
  const [q, setQ] = useState('');
  const debounced = useDebounced(q, 300);
  const query = useQuery({
    queryKey: ['search', debounced],
    queryFn: () => api<SearchResponse>(`/api/search?q=${encodeURIComponent(debounced)}`),
    enabled: open && debounced.trim().length > 1,
  });

  useEffect(() => {
    if (!open) setQ('');
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Поиск" placement="top">
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <Input autoFocus value={q} onChange={(event) => setQ(event.target.value)} placeholder="Станок, артикул или бренд" aria-label="Поиск по каталогу" />
      </form>
      <div className="mt-4 min-h-16 space-y-4">
        {query.data?.categories.length ? (
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-muted">Категории</p>
            <ul className="mt-2">
              {query.data.categories.map((category) => (
                <li key={category._id}>
                  <Link href={`/catalog/${category.slug}`} onClick={onClose} className="block py-2 text-sm hover:text-copper">
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {query.data?.products.length ? (
          <ul className="divide-y divide-line">
            {query.data.products.map((product) => (
              <li key={product._id}>
                <Link href={`/product/${product.slug}`} onClick={onClose} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-paper">
                  <span>
                    <span className="block text-sm font-medium">{product.title}</span>
                    <span className="text-xs text-muted">{product.brand}</span>
                  </span>
                  <span className="shrink-0 text-sm">{formatMoney(product.price, currency)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {query.isFetching ? <p className="text-sm text-muted">Ищем…</p> : null}
        {query.isError ? <p className="text-sm font-medium text-danger">Поиск сейчас недоступен. Обновите страницу и попробуйте ещё раз.</p> : null}
        {debounced.trim().length > 1 && !query.isFetching && query.data && query.data.products.length === 0 && query.data.categories.length === 0 ? (
          <p className="text-sm text-muted">Ничего не нашлось. Попробуйте артикул или бренд.</p>
        ) : null}
        {debounced.trim() ? (
          <Link href={`/catalog?q=${encodeURIComponent(debounced.trim())}`} onClick={onClose} className="inline-flex text-sm font-medium text-copper">
            Все результаты
          </Link>
        ) : (
          <p className="text-sm text-muted">Начните вводить название, бренд или артикул.</p>
        )}
      </div>
    </Modal>
  );
}
