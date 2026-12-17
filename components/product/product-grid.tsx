'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ProductCard } from '@/components/product/product-card';
import type { Product } from '@/types';

const QuickView = dynamic(() => import('@/components/product/quick-view').then((mod) => mod.QuickView), { ssr: false });

export function ProductGrid({ products, currency, view = 'grid' }: { products: Product[]; currency: string; view?: 'grid' | 'list' }) {
  const [active, setActive] = useState<Product | null>(null);
  return (
    <>
      <div className={view === 'list' ? 'flex flex-col gap-4' : 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'}>
        {products.map((product, index) => (
          <ProductCard key={product._id} product={product} currency={currency} view={view} priority={index < 2} onQuickView={() => setActive(product)} />
        ))}
      </div>
      <QuickView product={active} currency={currency} onClose={() => setActive(null)} />
    </>
  );
}
