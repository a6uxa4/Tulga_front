'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { Select } from '@/components/ui/field';
import { ORDER_STATUS, ORDER_STATUS_OPTIONS, orderSource } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { api, ApiClientError } from '@/services/http';
import { toast } from '@/store/toast';
import type { Order } from '@/types';

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const query = useQuery({ queryKey: ['admin-order', params.id], queryFn: () => api<{ order: Order }>(`/api/orders/${params.id}`) });
  const order = query.data?.order;
  if (!order) return <div className="h-40 animate-pulse rounded-2xl bg-white" />;

  async function changeStatus(status: string) {
    try {
      await api(`/api/orders/${order?._id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      toast('Статус обновлён', 'success');
      await query.refetch();
    } catch (error) {
      toast(error instanceof ApiClientError ? error.message : 'Не удалось обновить статус', 'error');
    }
  }

  return (
    <div className="max-w-3xl">
      <p className="text-sm text-muted">{orderSource(order.source)}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{order.customer.name}</h1>
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-muted">Телефон</dt><dd>{order.customer.phone}</dd></div>
        <div><dt className="text-muted">Город</dt><dd>{order.customer.city}</dd></div>
        <div><dt className="text-muted">Дата</dt><dd>{new Date(order.createdAt).toLocaleString('ru-RU')}</dd></div>
        <div>
          <dt className="text-muted">Статус</dt>
          <dd className="mt-1">
            <Select className="h-11 w-auto min-w-44 rounded-full px-4" value={order.status} aria-label="Статус заказа" onChange={(event) => void changeStatus(event.target.value)}>
              {ORDER_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </Select>
          </dd>
        </div>
      </dl>
      {order.comment ? <p className="mt-6 rounded-2xl bg-white p-4 text-sm">{order.comment}</p> : null}
      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
        {order.items.map((item) => (
          <li key={`${item.sku}-${item.title}`} className="flex justify-between gap-3 p-4 text-sm">
            <span>{item.title}<span className="block text-xs text-muted">{item.sku} · {item.quantity} × {formatMoney(item.price)}</span></span>
            <span>{formatMoney(item.price * item.quantity)}</span>
          </li>
        ))}
        {!order.items.length ? <li className="p-4 text-sm text-muted">Без товарных позиций</li> : null}
      </ul>
      <p className="mt-4 text-xl font-semibold">Итого {formatMoney(order.totalPrice)}</p>
      <ol className="mt-6 space-y-1 text-sm text-muted">
        {order.statusHistory.map((entry) => (
          <li key={`${entry.status}-${entry.at}`}>{ORDER_STATUS[entry.status] ?? entry.status} · {new Date(entry.at).toLocaleString('ru-RU')}</li>
        ))}
      </ol>
    </div>
  );
}
