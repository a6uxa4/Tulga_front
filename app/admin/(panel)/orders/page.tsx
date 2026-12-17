'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Select } from '@/components/ui/field';
import { ORDER_STATUS, ORDER_STATUS_OPTIONS, orderSource } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { api } from '@/services/http';
import type { ListMeta, Order } from '@/types';

export default function OrdersPage() {
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['admin-orders', status, source, page],
    queryFn: () => api<{ data: Order[]; meta: ListMeta }>(`/api/orders?status=${status}&source=${source}&page=${page}`),
  });

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Заказы</h1>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">Новые заявки из WhatsApp ждут подтверждения менеджера. Отмена не входит в сумму продаж.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Select className="h-11 w-auto min-w-44 rounded-full px-4 text-sm" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Статус">
          <option value="">Все статусы</option>
          {ORDER_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
        <Select className="h-11 w-auto min-w-44 rounded-full px-4 text-sm" value={source} onChange={(event) => { setSource(event.target.value); setPage(1); }} aria-label="Источник">
          <option value="">Все источники</option>
          <option value="whatsapp">Заказы</option>
          <option value="consultation">Консультации</option>
          <option value="visit">Осмотр</option>
        </Select>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="p-3 font-medium">Клиент</th>
              <th className="p-3 font-medium">Сумма</th>
              <th className="p-3 font-medium">Статус</th>
              <th className="p-3 font-medium">Дата</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.data.map((order) => (
              <tr key={order._id} className="border-b border-line">
                <td className="p-3">
                  <Link href={`/admin/orders/${order._id}`} className="font-medium hover:text-copper">{order.customer.name}</Link>
                  <p className="text-xs text-muted">{order.customer.city} · {orderSource(order.source)}</p>
                </td>
                <td className="p-3">{formatMoney(order.totalPrice)}</td>
                <td className="p-3"><span className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold">{ORDER_STATUS[order.status] ?? order.status}</span></td>
                <td className="p-3">{new Date(order.createdAt).toLocaleString('ru-RU')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!query.data?.data.length ? <p className="p-6 text-sm text-muted">Заявок нет</p> : null}
      </div>
      {query.data && query.data.meta.pages > 1 ? (
        <div className="mt-4 flex gap-2">
          <button type="button" disabled={page <= 1} className="h-10 rounded-full border border-line px-4 text-sm" onClick={() => setPage((value) => value - 1)}>Назад</button>
          <button type="button" disabled={page >= query.data.meta.pages} className="h-10 rounded-full border border-line px-4 text-sm" onClick={() => setPage((value) => value + 1)}>Дальше</button>
        </div>
      ) : null}
    </div>
  );
}
