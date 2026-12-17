import type { Metadata } from 'next';
import { CatalogScreen } from '@/features/catalog/screen';
import { parseCatalog } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Каталог оборудования',
  description: '3D-принтеры, лазерные и фрезерные станки, расходные материалы и комплектующие TULGA.',
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const state = parseCatalog(await searchParams);
  return <CatalogScreen state={state} />;
}
