import type { MetadataRoute } from 'next';
import { serverGetSafe } from '@/services/http';
import type { Category } from '@/types';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = ['', '/catalog', '/about', '/contacts', '/privacy'].map((path) => ({
    url: `${site}${path || '/'}`,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }));
  const categories = await serverGetSafe<{ data: Category[] }>('/api/categories', { data: [] });
  const slugs = await serverGetSafe<{ data: { slug: string; updatedAt: string }[] }>('/api/products/slugs', { data: [] });
  return [
    ...staticRoutes,
    ...categories.data.map((category) => ({ url: `${site}/catalog/${category.slug}`, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...slugs.data.filter((item) => item.slug).map((item) => ({
      url: `${site}/product/${item.slug}`,
      lastModified: item.updatedAt || undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];
}
