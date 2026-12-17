import Link from 'next/link';
import { Container } from '@/components/layout/container';
import { ProductGrid } from '@/components/product/product-grid';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty';
import { Media } from '@/components/ui/media';
import { Reveal } from '@/components/ui/reveal';
import { ConsultButton } from '@/features/home/consult-button';
import { FaqList } from '@/features/home/faq';
import { RecentlyViewed } from '@/features/product/recent';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Category, ProductList, Settings } from '@/types';

const emptyList: ProductList = { data: [], meta: { page: 1, limit: 4, total: 0, pages: 0 } };

export default async function HomePage() {
  const [{ settings }, categoriesResponse, featured, newest, offers] = await Promise.all([
    serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings }),
    serverGetSafe<{ data: Category[] }>('/api/categories', { data: [] }),
    serverGetSafe<ProductList>('/api/products?featured=1&limit=4&sort=popular', emptyList),
    serverGetSafe<ProductList>('/api/products?isNew=1&sort=new&limit=4', emptyList),
    serverGetSafe<ProductList>('/api/products?discounted=1&limit=4', emptyList),
  ]);
  const categories = categoriesResponse.data;
  const hasProducts = featured.data.length + newest.data.length + offers.data.length > 0;

  return (
    <>
      <section className="border-b border-line">
        <Container className="grid items-center gap-10 py-10 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-copper">Промышленное оборудование</p>
            <h1 className="mt-4 text-display">{settings.heroTitle}</h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">{settings.heroSubtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/catalog" size="lg">Смотреть каталог</ButtonLink>
              <ButtonLink href="/#consult" variant="secondary" size="lg">Получить консультацию</ButtonLink>
            </div>
            <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                ['Формат', 'Под задачу'],
                ['Заказ', 'Через WhatsApp'],
                ['Состав', 'Фиксируется'],
              ].map(([title, value]) => (
                <div key={title}>
                  <dt className="text-xs text-muted">{title}</dt>
                  <dd className="mt-1 text-sm font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="hidden lg:col-span-7 lg:block">
            <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-graphite">
              {settings.heroImage ? (
                <Media src={settings.heroImage} alt="Производственное оборудование TULGA" sizes="(max-width: 1024px) 100vw, 58vw" priority />
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      {categories.length ? (
        <section className="py-16 lg:py-24">
          <Container>
            <Reveal>
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Категории</h2>
                <Link href="/catalog" className="text-sm text-copper">Весь каталог</Link>
              </div>
            </Reveal>
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {categories.map((category, index) => (
                <Link key={category._id} href={`/catalog/${category.slug}`} className={`group relative overflow-hidden rounded-2xl bg-graphite ${index === 0 ? 'col-span-2 row-span-2 min-h-[280px] md:min-h-[420px]' : 'min-h-[160px]'}`}>
                  {category.image ? (
                    <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]">
                      <Media src={category.image} alt="" sizes={index === 0 ? '(max-width: 768px) 100vw, 40vw' : '(max-width: 768px) 50vw, 20vw'} />
                    </div>
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <h3 className="text-lg font-medium text-white sm:text-xl">{category.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <ProductRail title="Популярные товары" href="/catalog?sort=popular" products={featured.data} currency={settings.currency} />
      <ProductRail title="Новинки" href="/catalog?sort=new" products={newest.data} currency={settings.currency} />
      <ProductRail title="Специальные предложения" href="/catalog" products={offers.data} currency={settings.currency} />

      {!hasProducts ? (
        <Container className="pb-16">
          <EmptyState title="Каталог пока пуст" text="Товары появятся здесь после публикации в админке. Цены и фотографии не зашиты в сайт." href="/admin" action="Открыть админку" />
        </Container>
      ) : null}

      {settings.whyPoints.length ? (
        <section className="bg-graphite py-16 text-white lg:py-24">
          <Container>
            <h2 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">Почему выбирают {settings.companyName}</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {settings.whyPoints.map((point, index) => (
                <article key={point.title} className="border-t border-white/15 pt-5">
                  <p className="text-sm text-copper-bright">0{index + 1}</p>
                  <h3 className="mt-3 text-xl font-medium">{point.title}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">{point.text}</p>
                </article>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {settings.advantages.length || settings.steps.length ? (
        <section className="bg-paper-deep py-12 lg:py-16">
          <Container className="space-y-4">
            {settings.advantages.length ? (
              <div className="rounded-3xl bg-white p-6 shadow-soft sm:p-8">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 className="text-3xl font-bold tracking-tight">Наши преимущества</h2>
                  <p className="max-w-sm text-sm leading-relaxed text-muted">Подбор, цена и доставка собираются в одну заявку.</p>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {settings.advantages.map((item, index) => (
                    <article key={item.title} className={index === 0 ? 'rounded-2xl bg-graphite p-5 text-white' : 'rounded-2xl bg-paper p-5'}>
                      <p className={`text-xs font-bold tracking-[0.14em] ${index === 0 ? 'text-copper-bright' : 'text-copper'}`}>0{index + 1}</p>
                      <h3 className="mt-2 text-lg font-semibold tracking-tight">{item.title}</h3>
                      <p className={`mt-1.5 text-sm leading-relaxed ${index === 0 ? 'text-white/75' : 'text-ink-soft'}`}>{item.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
            {settings.steps.length ? (
              <div className="rounded-3xl bg-white p-6 shadow-soft sm:p-8">
                <h2 className="text-3xl font-bold tracking-tight">Как оформить заказ</h2>
                <ol className="mt-6 grid gap-6 md:grid-cols-4">
                  {settings.steps.map((step, index) => (
                    <li key={step.title} className="md:border-l md:border-line md:pl-5 md:first:border-l-0 md:first:pl-0">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-graphite text-sm font-bold text-white">{index + 1}</span>
                      <h3 className="mt-3 text-base font-semibold tracking-tight">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </Container>
        </section>
      ) : null}

      {settings.reviews.length ? (
        <section className="bg-graphite py-14 text-white lg:py-20">
          <Container>
            <h2 className="text-3xl font-bold tracking-tight">Отзывы клиентов</h2>
            <div className="mt-8 grid gap-3 lg:grid-cols-3">
              {settings.reviews.map((review) => (
                <figure key={review.author} className="flex flex-col rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                  <blockquote className="flex-1 text-[15px] font-medium leading-relaxed text-white/90">{review.text}</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-copper text-xs font-bold text-white">{initials(review.author)}</span>
                    <span>
                      <span className="block text-sm font-semibold">{review.author}</span>
                      <span className="text-sm text-white/60">{review.role}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {settings.faqs.length ? (
        <section className="bg-paper-deep py-12 lg:py-16">
          <Container>
            <div className="rounded-3xl bg-white p-6 shadow-soft sm:p-8 lg:grid lg:grid-cols-[0.7fr_1.3fr] lg:gap-10">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Вопросы</h2>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">Коротко о заявке, наличии и доставке.</p>
              </div>
              <FaqList items={settings.faqs} />
            </div>
          </Container>
        </section>
      ) : null}

      <section id="consult" className="bg-graphite py-16 text-white lg:py-20">
        <Container className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Консультация специалиста</h2>
            <p className="mt-4 max-w-xl text-white/70">Опишите задачу: материал, размер и город. Мы сохраним обращение и откроем WhatsApp с готовым текстом. Это не подтверждённый заказ.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-self-end">
            <ConsultButton currency={settings.currency} variant="light" label="Консультация" />
            <ConsultButton currency={settings.currency} source="visit" variant="outline" label="Показать вживую" />
          </div>
        </Container>
      </section>
      <Container className="py-16">
        <RecentlyViewed currency={settings.currency} />
      </Container>
    </>
  );
}

function initials(name: string): string {
  const parts = name.replace(/[«»"]/g, '').split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
}

function ProductRail({ title, href, products, currency }: { title: string; href: string; products: ProductList['data']; currency: string }) {
  if (!products.length) return null;
  return (
    <section className="pb-16">
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
          <Link href={href} className="text-sm text-copper">Смотреть все</Link>
        </div>
        <ProductGrid products={products} currency={currency} />
      </Container>
    </section>
  );
}
