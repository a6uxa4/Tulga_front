'use client';

import Link from 'next/link';
import { ArrowUpRight, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Media } from '@/components/ui/media';
import { Price } from '@/components/ui/price';
import { useProductActions } from '@/features/product/use-product-actions';
import { availability } from '@/lib/labels';
import { cn } from '@/lib/cn';
import type { Product } from '@/types';

export function ProductCard({
  product,
  currency,
  view = 'grid',
  priority = false,
  onQuickView,
}: {
  product: Product;
  currency: string;
  view?: 'grid' | 'list';
  priority?: boolean;
  onQuickView?: () => void;
}) {
  const { addToCart, onFavorite, favorite } = useProductActions(product);
  const stock = availability(product);
  const specs = product.specifications.slice(0, 2).map((item) => `${item.name}: ${item.value}`).join(' · ');
  const href = `/product/${product.slug}`;

  return (
    <article className={cn('group overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition duration-300 hover:shadow-card', view === 'list' && 'sm:grid sm:grid-cols-[220px_1fr]')}>
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep sm:aspect-auto sm:min-h-[180px]">
        <Link href={href} className="absolute inset-0 z-10" aria-label={product.title} />
        <div className="absolute inset-0 transition duration-500 ease-out group-hover:scale-[1.03]">
          <Media src={product.images[0] ?? ''} alt={product.title} sizes={view === 'list' ? '220px' : '(max-width: 640px) 100vw, 25vw'} priority={priority} />
        </div>
        <div className="absolute left-3 top-3 z-20 flex flex-wrap gap-1.5">
          {product.isNew ? <Badge tone="dark">Новинка</Badge> : null}
          {product.isFeatured ? <Badge tone="copper">Хит</Badge> : null}
        </div>
        <button
          type="button"
          onClick={onFavorite}
          aria-pressed={favorite}
          aria-label={favorite ? 'Убрать из избранного' : 'В избранное'}
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-ink shadow-soft"
        >
          <Heart className={cn('h-4 w-4', favorite && 'fill-copper text-copper')} />
        </button>
        {onQuickView ? (
          <button type="button" onClick={onQuickView} className="absolute bottom-3 left-3 z-20 hidden rounded-full bg-white/95 px-3 py-2 text-xs font-medium shadow-soft sm:group-hover:inline-flex">
            Быстрый просмотр
          </button>
        ) : null}
      </div>
      <div className="flex flex-col p-4">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">{product.brand}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug tracking-tight">
          <Link href={href} className="hover:text-copper">
            {product.title}
          </Link>
        </h3>
        {specs ? <p className="mt-2 line-clamp-2 text-sm text-muted">{specs}</p> : null}
        <div className="mt-3">
          <Badge tone={stock.tone}>{stock.label}</Badge>
        </div>
        <div className="mt-4 flex flex-1 items-end justify-between gap-3">
          <Price price={product.price} oldPrice={product.oldPrice} currency={currency} size="sm" />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => addToCart(1)} className="h-11 flex-1 rounded-full bg-graphite text-sm font-medium text-white transition active:scale-[0.98] disabled:opacity-40" disabled={!product.isAvailable || product.stock <= 0}>
            В корзину
          </button>
          <Link href={href} className="grid h-11 w-11 place-items-center rounded-full border border-line" aria-label="Открыть товар">
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
