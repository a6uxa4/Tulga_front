'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { ORDER_STATUS, orderSource } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { api } from '@/services/http';
import type { Order, Product } from '@/types';

type Stats = {
  products: number;
  categories: number;
  savedOrders: number;
  consultations: number;
  visits: number;
  registeredSum: number;
  confirmedSum: number;
  confirmedCount: number;
  byStatus: Record<string, number>;
  recentOrders: Order[];
  popularProducts: Product[];
  recentProducts: { _id: string; title: string; slug: string; isActive: boolean; updatedAt: string }[];
};

const statusOrder = ['new', 'contacted', 'confirmed', 'paid', 'shipped', 'completed', 'cancelled'] as const;

export default function DashboardPage() {
  const query = useQuery({ queryKey: ['admin-stats'], queryFn: () => api<{ stats: Stats }>('/api/admin/stats') });
  const stats = query.data?.stats;
  if (query.isLoading || !stats) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  const maxStatus = Math.max(1, ...statusOrder.map((key) => stats.byStatus[key] ?? 0));
  const average = stats.confirmedCount ? Math.round(stats.confirmedSum / stats.confirmedCount) : 0;
  const conversion = stats.savedOrders ? Math.round((stats.confirmedCount / stats.savedOrders) * 100) : 0;
  const report = [
    { label: 'Заявки WhatsApp', value: String(stats.savedOrders), note: formatMoney(stats.registeredSum) },
    { label: 'Подтверждено', value: String(stats.confirmedCount), note: formatMoney(stats.confirmedSum) },
    { label: 'Средний чек', value: stats.confirmedCount ? formatMoney(average) : '—', note: 'По подтверждённым' },
    { label: 'Доля подтверждённых', value: `${conversion}%`, note: 'От заявок WhatsApp' },
    { label: 'Консультации', value: String(stats.consultations), note: 'Без состава' },
    { label: 'Показ', value: String(stats.visits), note: 'Посмотреть вживую' },
    { label: 'Отменено', value: String(stats.byStatus.cancelled ?? 0), note: 'Не входит в сумму' },
    { label: 'Каталог', value: String(stats.products), note: `${stats.categories} категорий` },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Обзор</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">Продажа начинается со статуса «Подтверждён». Черновик WhatsApp в эту сумму не входит.</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-copper px-4 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" /> Новый товар
        </Link>
      </div>

      <section className="mt-5 overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-bold">Отчёт</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-copper">Все заявки</Link>
        </div>
        <dl className="grid sm:grid-cols-2 xl:grid-cols-4">
          {report.map((row) => (
            <div key={row.label} className="border-b border-line px-4 py-3 xl:border-r last:xl:border-r-0">
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{row.label}</dt>
              <dd className="mt-1 text-xl font-bold tracking-tight">{row.value}</dd>
              <dd className="text-sm text-muted">{row.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-3 grid gap-3 xl:grid-cols-[280px_minmax(0,1fr)]">
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="text-sm font-bold">По статусам</h2>
          <ul className="mt-3 space-y-2">
            {statusOrder.map((key) => {
              const count = stats.byStatus[key] ?? 0;
              return (
                <li key={key}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>{ORDER_STATUS[key]}</span>
                    <span className="text-muted">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full rounded-full bg-graphite" style={{ width: `${(count / maxStatus) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-bold">Последние заявки</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-copper">Все</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-2 font-semibold">Клиент</th>
                  <th className="px-4 py-2 font-semibold">Тип</th>
                  <th className="px-4 py-2 font-semibold">Статус</th>
                  <th className="px-4 py-2 text-right font-semibold">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order._id} className="border-t border-line">
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/orders/${order._id}`} className="font-semibold hover:text-copper">{order.customer.name}</Link>
                      <p className="text-xs text-muted">{order.customer.city}</p>
                    </td>
                    <td className="px-4 py-2.5 text-muted">{orderSource(order.source)}</td>
                    <td className="px-4 py-2.5">{ORDER_STATUS[order.status] ?? order.status}</td>
                    <td className="px-4 py-2.5 text-right font-semibold">{formatMoney(order.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!stats.recentOrders.length ? <p className="px-4 py-6 text-sm text-muted">Заявок пока нет</p> : null}
          </div>
        </section>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="text-sm font-bold">Популярные товары</h2>
          <ul className="mt-2 divide-y divide-line">
            {stats.popularProducts.map((product) => (
              <li key={product._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/admin/products/${product._id}`} className="font-semibold hover:text-copper">{product.title}</Link>
                <span className="shrink-0 text-muted">{formatMoney(product.price)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="text-sm font-bold">Недавние правки</h2>
          <ul className="mt-2 divide-y divide-line">
            {stats.recentProducts.map((product) => (
              <li key={product._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/admin/products/${product._id}`} className="font-semibold hover:text-copper">{product.title}</Link>
                <span className="text-muted">{product.isActive ? 'На сайте' : 'Скрыт'}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
