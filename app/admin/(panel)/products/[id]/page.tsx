'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { ProductForm } from '@/features/admin/product-form';
import { api } from '@/services/http';
import type { Product } from '@/types';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['admin-product', params.id],
    queryFn: () => api<{ product: Product }>(`/api/admin/products/${params.id}`),
  });
  if (!query.data) return <div className="h-40 animate-pulse rounded-2xl bg-white" />;
  return (
    <div>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Редактирование</h1>
      <ProductForm product={query.data.product} />
    </div>
  );
}
