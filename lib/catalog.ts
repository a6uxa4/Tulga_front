export type SortKey = 'popular' | 'new' | 'price_asc' | 'price_desc';

export type CatalogState = {
  q: string;
  category: string;
  brands: string[];
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  specs: string[];
  sort: SortKey;
  page: number;
  view: 'grid' | 'list';
};

type RawParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function many(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).map((item) => item.trim()).filter(Boolean);
}

export function parseCatalog(params: RawParams, category = ''): CatalogState {
  const sort = one(params.sort);
  const view = one(params.view);
  const page = Number(one(params.page));
  return {
    q: one(params.q).slice(0, 80),
    category: category || one(params.category),
    brands: many(params.brand),
    minPrice: one(params.minPrice),
    maxPrice: one(params.maxPrice),
    inStock: one(params.inStock) === '1',
    specs: many(params.spec),
    sort: sort === 'new' || sort === 'price_asc' || sort === 'price_desc' ? sort : 'popular',
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 1000) : 1,
    view: view === 'list' ? 'list' : 'grid',
  };
}

export function catalogHref(state: CatalogState, patch: Partial<CatalogState> = {}): string {
  const next = { ...state, ...patch };
  if (!('page' in patch)) next.page = patch.page ?? (Object.keys(patch).length ? 1 : state.page);
  const params = new URLSearchParams();
  if (next.q) params.set('q', next.q);
  next.brands.forEach((brand) => params.append('brand', brand));
  if (next.minPrice) params.set('minPrice', next.minPrice);
  if (next.maxPrice) params.set('maxPrice', next.maxPrice);
  if (next.inStock) params.set('inStock', '1');
  next.specs.forEach((spec) => params.append('spec', spec));
  if (next.sort !== 'popular') params.set('sort', next.sort);
  if (next.page > 1) params.set('page', String(next.page));
  if (next.view === 'list') params.set('view', 'list');
  const path = next.category ? `/catalog/${next.category}` : '/catalog';
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function catalogApi(state: CatalogState): string {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  state.brands.forEach((brand) => params.append('brand', brand));
  if (state.minPrice) params.set('minPrice', state.minPrice);
  if (state.maxPrice) params.set('maxPrice', state.maxPrice);
  if (state.inStock) params.set('inStock', '1');
  state.specs.forEach((spec) => params.append('spec', spec));
  params.set('sort', state.sort);
  params.set('page', String(state.page));
  params.set('limit', '12');
  return `/api/products?${params.toString()}`;
}

export function facetsApi(state: CatalogState): string {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.inStock) params.set('inStock', '1');
  return `/api/products/facets?${params.toString()}`;
}

export function encodeSpec(name: string, value: string): string {
  return `${name}~${value}`;
}
