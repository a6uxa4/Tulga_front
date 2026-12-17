'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Heart, MessageCircle, Minus, Plus, ArrowLeftRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Price } from '@/components/ui/price';
import { useProductActions } from '@/features/product/use-product-actions';
import { availability } from '@/lib/labels';
import { whatsappLink, consultationGreeting } from '@/lib/whatsapp';
import type { Product, Settings } from '@/types';

const CheckoutDialog = dynamic(() => import('@/features/checkout/checkout-dialog').then((mod) => mod.CheckoutDialog), { ssr: false });

export function BuyBox({ product, settings }: { product: Product; settings: Settings }) {
  const [quantity, setQuantity] = useState(1);
  const [mode, setMode] = useState<'whatsapp' | 'consultation' | 'visit' | null>(null);
  const { addToCart, onFavorite, onCompare, favorite, compared } = useProductActions(product);
  const stock = availability(product);
  const disabled = !product.isAvailable || product.stock <= 0;
  const max = Math.max(product.stock, 1);
  const direct = whatsappLink(settings.whatsappNumber, `${consultationGreeting(settings.companyName)}\n\nИнтересует: ${product.title}`);

  return (
    <div className="lg:sticky lg:top-24">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">{product.brand}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{product.title}</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">{product.shortDescription}</p>
      <div className="mt-6">
        <Price price={product.price} oldPrice={product.oldPrice} currency={settings.currency} size="lg" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone={stock.tone}>{stock.label}</Badge>
        <span className="text-sm text-muted">Артикул {product.sku}</span>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <div className="inline-flex h-12 items-center rounded-full border border-line">
          <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Меньше" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
          <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Больше" onClick={() => setQuantity((value) => Math.min(max, value + 1))} disabled={disabled}>
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button type="button" onClick={onFavorite} aria-pressed={favorite} className="grid h-12 w-12 place-items-center rounded-full border border-line" aria-label="Избранное">
          <Heart className={`h-4 w-4 ${favorite ? 'fill-copper text-copper' : ''}`} />
        </button>
        <button type="button" onClick={onCompare} aria-pressed={compared} className="grid h-12 w-12 place-items-center rounded-full border border-line" aria-label="Сравнить">
          <ArrowLeftRight className={`h-4 w-4 ${compared ? 'text-copper' : ''}`} />
        </button>
      </div>
      <div className="mt-4 grid gap-2">
        <button type="button" disabled={disabled} onClick={() => addToCart(quantity)} className="h-12 rounded-full bg-graphite text-sm font-medium text-white disabled:opacity-40">
          Добавить в корзину
        </button>
        <button type="button" disabled={disabled} onClick={() => setMode('whatsapp')} className="h-12 rounded-full bg-copper text-sm font-medium text-white disabled:opacity-40">
          Купить через WhatsApp
        </button>
        <button type="button" onClick={() => setMode('consultation')} className="h-12 rounded-full border border-line text-sm font-semibold">
          Получить консультацию
        </button>
        <button type="button" onClick={() => setMode('visit')} className="h-12 rounded-full border border-line text-sm font-semibold">
          Показать вживую
        </button>
      </div>
      {direct ? (
        <a href={direct} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-copper">
          <MessageCircle className="h-4 w-4" />
          Написать без заявки
        </a>
      ) : null}
      <dl className="mt-8 space-y-3 border-t border-line pt-5 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-muted">Производитель</dt><dd>{product.brand}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted">Категория</dt><dd>{product.category.title}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted">В наличии</dt><dd>{product.stock}</dd></div>
      </dl>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <Price price={product.price} oldPrice={product.oldPrice} currency={settings.currency} size="sm" />
          </div>
          <button type="button" disabled={disabled} onClick={() => addToCart(quantity)} className="h-12 shrink-0 rounded-full bg-graphite px-5 text-sm font-medium text-white disabled:opacity-40">
            В корзину
          </button>
        </div>
      </div>
      {mode ? (
        <CheckoutDialog
          open
          onClose={() => setMode(null)}
          source={mode}
          currency={settings.currency}
          presetComment={mode === 'visit' ? `Хочу посмотреть вживую: ${product.title}` : mode === 'consultation' ? `Интересует: ${product.title}` : ''}
          items={[{ productId: product._id, quantity, title: product.title, price: product.price }]}
        />
      ) : null}
    </div>
  );
}
