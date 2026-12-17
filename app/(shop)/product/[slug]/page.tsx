import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container } from '@/components/layout/container';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { ProductGrid } from '@/components/product/product-grid';
import { BuyBox } from '@/components/product/buy-box';
import { Gallery } from '@/components/product/gallery';
import { fallbackSettings } from '@/lib/defaults';
import { resolveMedia, videoEmbed } from '@/lib/media';
import { serverGet, serverGetSafe } from '@/services/http';
import { RememberProduct, RecentlyViewed } from '@/features/product/recent';
import type { Product, Settings } from '@/types';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { product } = await serverGet<{ product: Product }>(`/api/products/slug/${slug}`);
    const image = product.images[0] ? resolveMedia(product.images[0]) : undefined;
    return {
      title: product.title,
      description: product.shortDescription || product.description.slice(0, 180),
      alternates: { canonical: `/product/${product.slug}` },
      openGraph: {
        title: product.title,
        description: product.shortDescription,
        images: image ? [{ url: image }] : undefined,
      },
    };
  } catch {
    return { title: 'Товар' };
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let payload: { product: Product; related: Product[] };
  try {
    payload = await serverGet<{ product: Product; related: Product[] }>(`/api/products/slug/${slug}`);
  } catch {
    notFound();
  }
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  const { product, related } = payload;
  const video = videoEmbed(product.videoUrl);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    sku: product.sku,
    image: product.images.map((image) => resolveMedia(image)),
    description: product.shortDescription || product.description,
    brand: { '@type': 'Brand', name: product.brand },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'KGS',
      price: product.price,
      availability: product.isAvailable && product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <Container className="py-8 pb-28 lg:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RememberProduct id={product._id} />
      <Breadcrumbs
        items={[
          { href: '/', label: 'Главная' },
          { href: '/catalog', label: 'Каталог' },
          ...(product.category.slug ? [{ href: `/catalog/${product.category.slug}`, label: product.category.title || 'Категория' }] : []),
          { label: product.title },
        ]}
      />
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Gallery images={product.images} title={product.title} />
        </div>
        <div className="lg:col-span-5">
          <BuyBox product={product} settings={settings} />
        </div>
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-8">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Описание</h2>
            <div className="mt-4 max-w-3xl whitespace-pre-line text-base leading-relaxed text-ink-soft">{product.description}</div>
          </section>
          {product.specifications.length ? (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">Характеристики</h2>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {product.specifications.map((spec) => (
                  <div key={`${spec.name}-${spec.value}`} className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:gap-6">
                    <dt className="text-sm text-muted">{spec.name}</dt>
                    <dd className="text-sm">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          {product.kit.length ? (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">Комплектация</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-soft">
                {product.kit.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {product.advantages.length ? (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">Преимущества</h2>
              <ul className="mt-4 space-y-3">
                {product.advantages.map((item) => (
                  <li key={item} className="border-l-2 border-copper pl-4 text-sm leading-relaxed text-ink-soft">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {product.manualUrl ? (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">Документация</h2>
              <a href={product.manualUrl.startsWith('http') ? product.manualUrl : product.manualUrl} className="mt-4 inline-flex text-sm font-medium text-copper" target="_blank" rel="noopener noreferrer">
                Открыть инструкцию
              </a>
            </section>
          ) : null}
          {video ? (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">Видеообзор</h2>
              {video.kind === 'youtube' || video.kind === 'vimeo' ? (
                <div className="mt-4 aspect-video overflow-hidden rounded-2xl bg-black">
                  <iframe src={video.src} title={`Видео: ${product.title}`} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                </div>
              ) : video.kind === 'file' ? (
                <video className="mt-4 w-full rounded-2xl" controls src={video.src} />
              ) : (
                <a href={video.src} className="mt-4 inline-flex text-sm font-medium text-copper" target="_blank" rel="noopener noreferrer">
                  Смотреть видео
                </a>
              )}
            </section>
          ) : null}
        </div>
      </div>

      {related.length ? (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Похожие товары</h2>
            {product.category.slug ? (
              <Link href={`/catalog/${product.category.slug}`} className="text-sm text-copper">
                Вся категория
              </Link>
            ) : null}
          </div>
          <ProductGrid products={related} currency={settings.currency} />
        </section>
      ) : null}
      <RecentlyViewed currency={settings.currency} exclude={product._id} />
    </Container>
  );
}
