import { discountPercent, formatMoney } from '@/lib/money';

export function Price({ price, oldPrice, currency = 'сом', size = 'md' }: { price: number; oldPrice?: number | null; currency?: string; size?: 'sm' | 'md' | 'lg' }) {
  const discount = discountPercent(price, oldPrice);
  const current = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-base' : 'text-lg';
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`font-semibold tracking-tight ${current}`}>{formatMoney(price, currency)}</span>
      {discount > 0 && oldPrice ? <span className="text-sm text-muted line-through">{formatMoney(oldPrice, currency)}</span> : null}
      {discount > 0 ? <span className="text-sm font-medium text-copper">−{discount}%</span> : null}
    </p>
  );
}
