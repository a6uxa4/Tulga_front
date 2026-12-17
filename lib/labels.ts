export const ORDER_STATUS: Record<string, string> = {
  new: 'Новый',
  contacted: 'Связались',
  confirmed: 'Подтверждён',
  paid: 'Оплачен',
  shipped: 'Отправлен',
  completed: 'Завершён',
  cancelled: 'Отменён',
};

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS).map(([value, label]) => ({ value, label }));

export const ORDER_SOURCE: Record<string, string> = {
  whatsapp: 'WhatsApp',
  consultation: 'Консультация',
  visit: 'Осмотр',
};

export function orderSource(source: string): string {
  return ORDER_SOURCE[source] ?? source;
}

export function availability(product: { isAvailable: boolean; stock: number }): { label: string; tone: 'in' | 'low' | 'out' } {
  if (!product.isAvailable || product.stock <= 0) return { label: 'Нет в наличии', tone: 'out' };
  if (product.stock <= 3) return { label: `Осталось ${product.stock}`, tone: 'low' };
  return { label: 'В наличии', tone: 'in' };
}
