export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatMoney(value: number, currency = 'сом'): string {
  const rounded = roundMoney(value);
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const digits = Number.isInteger(abs) ? 0 : 2;
  const [whole, fraction] = abs.toFixed(digits).split('.');
  const grouped = (whole ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const amount = fraction ? `${grouped},${fraction}` : grouped;
  return `${negative ? '-' : ''}${amount} ${currency}`;
}

export function discountPercent(price: number, oldPrice?: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function plural(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}
