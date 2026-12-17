'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/field';
import { useDebounced } from '@/hooks/useDebounced';
import { formatMoney } from '@/lib/money';
import { resolveMedia } from '@/lib/media';
import { api, ApiClientError } from '@/services/http';
import { toast } from '@/store/toast';
import type { Product, ListMeta } from '@/types';

export default function ProductsAdminPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const debounced = useDebounced(q, 300);
  const query = useQuery({
    queryKey: ['admin-products', debounced, page],
    queryFn: () => api<{ data: Product[]; meta: ListMeta }>(`/api/admin/products?q=${encodeURIComponent(debounced)}&page=${page}`),
  });

  async function remove(product: Product) {
    setDeleting(true);
    try {
      await api(`/api/products/${product._id}`, { method: 'DELETE' });
      toast('Товар удалён', 'success');
      setPending(null);
      await query.refetch();
    } catch (error) {
      toast(error instanceof ApiClientError ? error.message : 'Не удалось удалить', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Товары</h1>
        <Link href="/admin/products/new" className="inline-flex h-11 items-center rounded-full bg-copper px-4 text-sm font-medium text-white">Новый товар</Link>
      </div>
      <div className="mt-4 max-w-sm">
        <Input value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} placeholder="Поиск" aria-label="Поиск товаров" />
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="p-3 font-medium">Товар</th>
              <th className="p-3 font-medium">Цена</th>
              <th className="p-3 font-medium">Остаток</th>
              <th className="p-3 font-medium">Статус</th>
              <th className="p-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {query.data?.data.map((product) => {
              const photo = product.images[0] ?? '';
              return (
              <tr key={product._id} className="border-b border-line transition hover:bg-paper/60">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-paper-deep">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo.startsWith('/') ? photo : resolveMedia(photo)} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </span>
                    <span>
                      <span className="block font-semibold">{product.title}</span>
                      <span className="text-sm text-muted">{product.sku} · {product.brand}</span>
                    </span>
                  </div>
                </td>
                <td className="p-3 font-semibold">{formatMoney(product.price)}</td>
                <td className="p-3">{product.stock}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.isActive ? 'bg-ok/10 text-ok' : 'bg-paper-deep text-muted'}`}>{product.isActive ? 'На сайте' : 'Скрыт'}</span>
                </td>
                <td className="p-3 text-right">
                  <Link href={`/admin/products/${product._id}`} className="font-semibold text-copper">Изменить</Link>
                  <button type="button" className="ml-3 font-semibold text-danger" onClick={() => setPending(product)}>Удалить</button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {query.data && query.data.meta.pages > 1 ? (
        <div className="mt-4 flex gap-2">
          <button type="button" className="h-10 rounded-full border border-line px-4 text-sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Назад</button>
          <button type="button" className="h-10 rounded-full border border-line px-4 text-sm" disabled={page >= query.data.meta.pages} onClick={() => setPage((value) => value + 1)}>Дальше</button>
        </div>
      ) : null}
      <ConfirmDialog
        open={Boolean(pending)}
        title="Удалить товар"
        text={pending ? `«${pending.title}» исчезнет из каталога. Уже созданные заявки сохранят название и цену.` : ''}
        pending={deleting}
        onClose={() => setPending(null)}
        onConfirm={() => { if (pending) void remove(pending); }}
      />
    </div>
  );
}
