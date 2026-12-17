import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogScreen } from '@/features/catalog/screen';
import { parseCatalog } from '@/lib/catalog';
import { serverGet } from '@/services/http';
import type { Category } from '@/types';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { category } = await serverGet<{ category: Category }>(`/api/categories/slug/${slug}`);
    return { title: category.title, description: category.description || `${category.title} в каталоге TULGA` };
  } catch {
    return { title: 'Категория' };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  try {
    await serverGet<{ category: Category }>(`/api/categories/slug/${slug}`);
  } catch {
    notFound();
  }
  const state = parseCatalog(await searchParams, slug);
  return <CatalogScreen state={state} />;
}
