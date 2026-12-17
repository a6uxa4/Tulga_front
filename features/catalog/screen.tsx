import Link from 'next/link';
import { Container } from '@/components/layout/container';
import { ProductGrid } from '@/components/product/product-grid';
import { EmptyState } from '@/components/ui/empty';
import { CatalogFilters, CatalogToolbar, MobileFilters } from '@/features/catalog/filters';
import { catalogApi, catalogHref, facetsApi, type CatalogState } from '@/lib/catalog';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Category, Facets, ProductList, Settings } from '@/types';

const emptyFacets: Facets = { brands: [], price: { min: 0, max: 0 }, specifications: [] };
const emptyList: ProductList = { data: [], meta: { page: 1, limit: 12, total: 0, pages: 0 } };

export async function CatalogScreen({ state }: { state: CatalogState }) {
  const [list, facetResponse, categoriesResponse, settingsResponse] = await Promise.all([
    serverGetSafe<ProductList>(catalogApi(state), emptyList),
    serverGetSafe<{ facets: Facets }>(facetsApi(state), { facets: emptyFacets }),
    serverGetSafe<{ data: Category[] }>('/api/categories', { data: [] }),
    serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings }),
  ]);

  return (
    <Container className="py-8 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <CatalogFilters state={state} categories={categoriesResponse.data} facets={facetResponse.facets} />
        <div className="min-w-0">
          <div className="mb-4 lg:hidden">
            <MobileFilters state={state} categories={categoriesResponse.data} facets={facetResponse.facets} />
          </div>
          <CatalogToolbar state={state} categories={categoriesResponse.data} total={list.meta.total} />
          <div className="mt-6">
            {list.data.length ? (
              <ProductGrid products={list.data} currency={settingsResponse.settings.currency} view={state.view} />
            ) : (
              <EmptyState title="Ничего не найдено" text="Измените фильтры или сбросьте поиск. Если каталог пуст, товары добавляются в админке." href="/catalog" action="Сбросить и открыть каталог" />
            )}
          </div>
          {list.meta.pages > 1 ? (
            <nav className="mt-8 flex items-center justify-between" aria-label="Страницы каталога">
              {state.page > 1 ? (
                <Link href={catalogHref({ ...state, page: state.page - 1 })} className="h-11 rounded-full border border-line bg-white px-4 text-sm leading-[2.75rem]">
                  Назад
                </Link>
              ) : (
                <span />
              )}
              <p className="text-sm text-muted">
                {state.page} / {list.meta.pages}
              </p>
              {state.page < list.meta.pages ? (
                <Link href={catalogHref({ ...state, page: state.page + 1 })} className="h-11 rounded-full border border-line bg-white px-4 text-sm leading-[2.75rem]">
                  Дальше
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </div>
      </div>
    </Container>
  );
}
