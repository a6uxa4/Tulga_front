'use client';

import { ProductForm } from '@/features/admin/product-form';

export default function NewProductPage() {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Новый товар</h1>
      <ProductForm />
    </div>
  );
}
