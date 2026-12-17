'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Media } from '@/components/ui/media';
import { EmptyState } from '@/components/ui/empty';
import { useHydrated } from '@/hooks/useHydrated';
import { formatMoney, roundMoney } from '@/lib/money';
import { api } from '@/services/http';
import { useCart, useDraft } from '@/store/commerce';
import type { Product, Settings } from '@/types';

const CheckoutDialog = dynamic(() => import('@/features/checkout/checkout-dialog').then((mod) => mod.CheckoutDialog), { ssr: false });

export function CartView({ settings }: { settings: Settings }) {
  const hydrated = useHydrated();
  const items = useCart((state) => state.items);
  const setQuantity = useCart((state) => state.setQuantity);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);
  const reconcile = useCart((state) => state.reconcile);
  const draft = useDraft((state) => state.draft);
  const [open, setOpen] = useState(false);
  const ids = items.map((item) => item.productId).join(',');
  const lookup = useQuery({
    queryKey: ['cart-sync', ids],
    enabled: hydrated && items.length > 0,
    queryFn: () => api<{ data: Product[] }>(`/api/products/lookup?ids=${ids}`),
  });

  useEffect(() => {
    if (lookup.data) reconcile(lookup.data.data);
  }, [lookup.data, reconcile]);

  if (!hydrated) return <div className="h-40 animate-pulse rounded-2xl bg-paper-deep" />;
  if (!items.length) {
    return <EmptyState title="Корзина пуста" text="Добавьте станок или расходные материалы из каталога." href="/catalog" action="Перейти в каталог" />;
  }

  const blocked = items.some((item) => !item.available);
  const total = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        {items.map((item) => (
          <article key={item.productId} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-2xl border border-line bg-white p-3 sm:grid-cols-[120px_minmax(0,1fr)_auto]">
            <Link href={`/product/${item.slug}`} className="relative block aspect-square overflow-hidden rounded-xl bg-paper-deep">
              <Media src={item.image} alt={item.title} sizes="120px" />
            </Link>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">{item.brand}</p>
              <Link href={`/product/${item.slug}`} className="mt-1 block font-medium hover:text-copper">
                {item.title}
              </Link>
              <p className="mt-1 text-sm text-muted">{item.available ? formatMoney(item.price, settings.currency) : 'Недоступен'}</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="inline-flex h-10 items-center rounded-full border border-line">
                  <button type="button" className="grid h-10 w-10 place-items-center" aria-label="Уменьшить количество" onClick={() => setQuantity(item.productId, item.quantity - 1)}>
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center text-sm">{item.quantity}</span>
                  <button type="button" className="grid h-10 w-10 place-items-center" aria-label="Увеличить количество" onClick={() => setQuantity(item.productId, item.quantity + 1)} disabled={!item.available || item.quantity >= item.stock}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button type="button" onClick={() => remove(item.productId)} className="grid h-10 w-10 place-items-center rounded-full border border-line" aria-label="Удалить из корзины">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="hidden text-right font-medium sm:block">{formatMoney(item.price * item.quantity, settings.currency)}</p>
          </article>
        ))}
      </div>
      <aside className="h-fit rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-24">
        <p className="text-sm text-muted">Итого</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight">{formatMoney(total, settings.currency)}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">Сумма пересчитается по ценам из базы в момент заявки. Отправка сообщения в WhatsApp остаётся за вами.</p>
        <button type="button" disabled={blocked} onClick={() => setOpen(true)} className="mt-5 h-12 w-full rounded-full bg-copper text-sm font-medium text-white disabled:opacity-40">
          Оформить через WhatsApp
        </button>
        {blocked ? <p className="mt-2 text-sm text-danger">Уберите недоступные позиции, чтобы продолжить.</p> : null}
        <div className="mt-3 grid gap-2">
          <Link href="/catalog" className="inline-flex h-11 items-center justify-center rounded-full border border-line text-sm">
            Продолжить покупки
          </Link>
          <button type="button" onClick={clear} className="h-11 rounded-full text-sm text-muted">
            Очистить корзину
          </button>
        </div>
        {draft?.whatsappUrl ? (
          <a href={draft.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block text-sm text-copper">
            Открыть последний черновик в WhatsApp
          </a>
        ) : null}
      </aside>
      {open ? (
        <CheckoutDialog
          open
          onClose={() => setOpen(false)}
          source="whatsapp"
          clearCart
          currency={settings.currency}
          items={items.filter((item) => item.available).map((item) => ({ productId: item.productId, quantity: item.quantity, title: item.title, price: item.price }))}
        />
      ) : null}
    </div>
  );
}
