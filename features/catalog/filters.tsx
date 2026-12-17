'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { Input, Select } from '@/components/ui/field';
import { useDebounced } from '@/hooks/useDebounced';
import { catalogHref, encodeSpec, type CatalogState } from '@/lib/catalog';
import { plural } from '@/lib/money';
import type { Category, Facets } from '@/types';

export function CatalogToolbar({ state, categories, total }: { state: CatalogState; categories: Category[]; total: number }) {
  const router = useRouter();
  const [q, setQ] = useState(state.q);
  const debounced = useDebounced(q, 400);
  const title = state.category ? categories.find((item) => item.slug === state.category)?.title ?? 'Каталог' : 'Каталог оборудования';

  useEffect(() => setQ(state.q), [state.q]);
  useEffect(() => {
    if (debounced === state.q) return;
    router.replace(catalogHref({ ...state, q: debounced, page: 1 }), { scroll: false });
  }, [debounced, router, state]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">
            {total} {plural(total, 'позиция', 'позиции', 'позиций')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="catalog-sort">Сортировка</label>
          <Select
            id="catalog-sort"
            aria-label="Сортировка"
            className="h-11 w-auto min-w-48 rounded-full px-4 text-sm"
            value={state.sort}
            onChange={(event) => router.push(catalogHref({ ...state, sort: event.target.value as CatalogState['sort'], page: 1 }))}
          >
            <option value="popular">По популярности</option>
            <option value="new">Сначала новые</option>
            <option value="price_asc">Сначала дешевле</option>
            <option value="price_desc">Сначала дороже</option>
          </Select>
          <div className="inline-flex rounded-full border border-line bg-white p-1">
            <Link href={catalogHref({ ...state, view: 'grid' })} scroll={false} aria-label="Сетка" className={`grid h-9 w-9 place-items-center rounded-full ${state.view === 'grid' ? 'bg-graphite text-white' : ''}`}>
              <LayoutGrid className="h-4 w-4" />
            </Link>
            <Link href={catalogHref({ ...state, view: 'list' })} scroll={false} aria-label="Список" className={`grid h-9 w-9 place-items-center rounded-full ${state.view === 'list' ? 'bg-graphite text-white' : ''}`}>
              <List className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
      <div className="mt-4 max-w-xl">
        <Input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Поиск по названию, бренду или артикулу" aria-label="Поиск в каталоге" />
      </div>
    </div>
  );
}

export function CatalogFilters({ state, categories, facets }: { state: CatalogState; categories: Category[]; facets: Facets }) {
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24">
        <FilterBody state={state} categories={categories} facets={facets} />
      </div>
    </aside>
  );
}

export function MobileFilters({ state, categories, facets }: { state: CatalogState; categories: Category[]; facets: Facets }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm lg:hidden" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="h-4 w-4" />
        Фильтры
      </button>
      {open ? (
        <div className="fixed inset-0 z-40 bg-ink/40">
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,400px)] flex-col bg-paper p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-lg font-semibold">Фильтры</p>
              <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full bg-white" aria-label="Закрыть фильтры">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="overflow-y-auto pb-8"
              onClick={(event) => {
                if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
              }}
            >
              <FilterBody state={state} categories={categories} facets={facets} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function FilterBody({ state, categories, facets }: { state: CatalogState; categories: Category[]; facets: Facets }) {
  const router = useRouter();
  const reset = state.category ? `/catalog/${state.category}` : '/catalog';
  return (
    <div>
      <FilterGroup title="Категория">
        <FilterLink href={catalogHref({ ...state, category: '', page: 1 })} active={!state.category}>Все</FilterLink>
        {categories.map((category) => (
          <FilterLink key={category._id} href={catalogHref({ ...state, category: category.slug, page: 1 })} active={state.category === category.slug}>
            {category.title}
          </FilterLink>
        ))}
      </FilterGroup>
      <FilterGroup title="Цена, сом">
        <form
          className="grid grid-cols-2 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            router.push(catalogHref({ ...state, minPrice: String(data.get('min') ?? ''), maxPrice: String(data.get('max') ?? ''), page: 1 }));
          }}
        >
          <Input name="min" inputMode="numeric" defaultValue={state.minPrice} placeholder={facets.price.min ? String(facets.price.min) : 'от'} aria-label="Цена от" />
          <Input name="max" inputMode="numeric" defaultValue={state.maxPrice} placeholder={facets.price.max ? String(facets.price.max) : 'до'} aria-label="Цена до" />
          <button type="submit" className="col-span-2 h-11 rounded-full border border-line bg-white text-sm">Применить</button>
        </form>
      </FilterGroup>
      {facets.brands.length ? (
        <FilterGroup title="Производитель">
          {facets.brands.map((brand) => {
            const active = state.brands.includes(brand.name);
            const brands = active ? state.brands.filter((item) => item !== brand.name) : [...state.brands, brand.name];
            return (
              <FilterLink key={brand.name} href={catalogHref({ ...state, brands, page: 1 })} active={active}>
                {brand.name} <span className="text-muted">{brand.count}</span>
              </FilterLink>
            );
          })}
        </FilterGroup>
      ) : null}
      <FilterGroup title="Наличие">
        <FilterLink href={catalogHref({ ...state, inStock: !state.inStock, page: 1 })} active={state.inStock}>Только в наличии</FilterLink>
      </FilterGroup>
      {facets.specifications.map((group) => (
        <FilterGroup key={group.name} title={group.name}>
          {group.values.map((value) => {
            const token = encodeSpec(group.name, value.value);
            const active = state.specs.includes(token);
            const specs = active ? state.specs.filter((item) => item !== token) : [...state.specs, token];
            return (
              <FilterLink key={token} href={catalogHref({ ...state, specs, page: 1 })} active={active}>
                {value.value}
              </FilterLink>
            );
          })}
        </FilterGroup>
      ))}
      <Link href={reset} className="mt-4 inline-flex text-sm font-medium text-copper">Сбросить фильтры</Link>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-4">
      <p className="mb-2 text-sm font-medium">{title}</p>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} scroll={false} className={`rounded-lg px-2 py-2 text-sm ${active ? 'bg-white font-medium' : 'text-ink-soft hover:text-ink'}`} aria-current={active ? 'true' : undefined}>
      {children}
    </Link>
  );
}
