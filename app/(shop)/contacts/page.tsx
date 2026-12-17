import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { ConsultButton } from '@/features/home/consult-button';
import { fallbackSettings } from '@/lib/defaults';
import { consultationGreeting, whatsappLink } from '@/lib/whatsapp';
import { serverGetSafe } from '@/services/http';
import type { Settings } from '@/types';

export const metadata: Metadata = { title: 'Контакты', description: 'Контакты TULGA: телефон, почта и заявка на консультацию.' };

export default async function ContactsPage() {
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  const map = settings.address ? `https://maps.google.com/?q=${encodeURIComponent(settings.address)}` : null;
  const whatsapp = whatsappLink(settings.whatsappNumber, consultationGreeting(settings.companyName));
  return (
    <Container className="grid gap-10 py-12 lg:grid-cols-2 lg:py-16">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight">Контакты</h1>
        <dl className="mt-8 space-y-5 text-base">
          {settings.address ? <div><dt className="text-sm text-muted">Адрес</dt><dd className="mt-1">{settings.address}</dd></div> : null}
          {settings.phone ? <div><dt className="text-sm text-muted">Телефон</dt><dd className="mt-1"><a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-copper">{settings.phone}</a></dd></div> : null}
          {settings.email ? <div><dt className="text-sm text-muted">Email</dt><dd className="mt-1"><a href={`mailto:${settings.email}`} className="hover:text-copper">{settings.email}</a></dd></div> : null}
          {settings.workHours ? <div><dt className="text-sm text-muted">Часы работы</dt><dd className="mt-1">{settings.workHours}</dd></div> : null}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <ConsultButton currency={settings.currency} />
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-full border border-line px-5 text-sm font-medium">
              WhatsApp
            </a>
          ) : null}
          {map ? (
            <a href={map} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-full border border-line px-5 text-sm font-medium">
              Открыть карту
            </a>
          ) : null}
        </div>
      </div>
      <div className="rounded-2xl bg-graphite p-8 text-white">
        <h2 className="text-2xl font-semibold tracking-tight">Как мы отвечаем</h2>
        <p className="mt-4 text-sm leading-relaxed text-white/70">Заявка с сайта сохраняется сразу. Менеджер подтверждает состав, срок и оплату после вашего сообщения в WhatsApp. До этого заказ не считается принятым.</p>
      </div>
    </Container>
  );
}
