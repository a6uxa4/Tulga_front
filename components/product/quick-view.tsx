'use client';

import Link from 'next/link';
import { Modal } from '@/components/ui/modal';
import { Media } from '@/components/ui/media';
import { Price } from '@/components/ui/price';
import { Badge } from '@/components/ui/badge';
import { useProductActions } from '@/features/product/use-product-actions';
import { availability } from '@/lib/labels';
import type { Product } from '@/types';

export function QuickView({ product, currency, onClose }: { product: Product | null; currency: string; onClose: () => void }) {
  if (!product) return <Modal open={false} title="" onClose={onClose}>{null}</Modal>;
  return <QuickViewBody product={product} currency={currency} onClose={onClose} />;
}

function QuickViewBody({ product, currency, onClose }: { product: Product; currency: string; onClose: () => void }) {
  const { addToCart } = useProductActions(product);
  const stock = availability(product);
  return (
    <Modal open title={product.title} onClose={onClose} wide>
      <div className="grid gap-6 sm:grid-cols-[1.1fr_0.9fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-paper-deep">
          <Media src={product.images[0] ?? ''} alt={product.title} sizes="(max-width: 768px) 100vw, 480px" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">{product.brand}</p>
          <div className="mt-3">
            <Price price={product.price} oldPrice={product.oldPrice} currency={currency} />
          </div>
          <div className="mt-3">
            <Badge tone={stock.tone}>{stock.label}</Badge>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">{product.shortDescription}</p>
          <ul className="mt-4 space-y-2 text-sm text-ink-soft">
            {product.specifications.slice(0, 4).map((spec) => (
              <li key={spec.name} className="flex justify-between gap-4 border-b border-line py-2">
                <span className="text-muted">{spec.name}</span>
                <span className="text-right">{spec.value}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => addToCart(1)} disabled={!product.isAvailable || product.stock <= 0} className="h-12 flex-1 rounded-full bg-copper text-sm font-medium text-white disabled:opacity-40">
              В корзину
            </button>
            <Link href={`/product/${product.slug}`} className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-line text-sm font-medium" onClick={onClose}>
              Подробнее
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
