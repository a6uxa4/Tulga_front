import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Settings } from '@/types';

export const metadata: Metadata = { title: 'О компании' };

export default async function AboutPage() {
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  return (
    <Container className="py-12 lg:py-16">
      <p className="text-xs uppercase tracking-[0.18em] text-copper">{settings.companyName}</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">О компании</h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft">{settings.aboutLead}</p>
      <div className="mt-6 max-w-3xl whitespace-pre-line text-base leading-relaxed text-ink-soft">{settings.aboutBody}</div>
      {settings.whyPoints.length ? (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {settings.whyPoints.map((point) => (
            <article key={point.title} className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-xl font-medium">{point.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{point.text}</p>
            </article>
          ))}
        </div>
      ) : null}
    </Container>
  );
}
