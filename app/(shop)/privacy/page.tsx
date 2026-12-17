import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { fallbackSettings } from '@/lib/defaults';
import { serverGetSafe } from '@/services/http';
import type { Settings } from '@/types';

export const metadata: Metadata = { title: 'Политика конфиденциальности' };

export default async function PrivacyPage() {
  const { settings } = await serverGetSafe<{ settings: Settings }>('/api/settings', { settings: fallbackSettings });
  return (
    <Container className="py-12 lg:py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Политика конфиденциальности</h1>
      <div className="mt-8 max-w-3xl space-y-5 text-base leading-relaxed text-ink-soft">
        <p>{settings.companyName} обрабатывает данные, которые вы сами оставляете при заявке: имя, телефон, город, комментарий и состав корзины. Они нужны, чтобы менеджер мог связаться с вами и подтвердить заказ.</p>
        <p>Заявка сохраняется в базе сайта до перехода в WhatsApp. Сообщение в WhatsApp отправляете вы. Пока менеджер не подтвердил заявку, она остаётся черновиком, а не оплаченным заказом.</p>
        <p>Избранное, сравнение, корзина и последний черновик хранятся в вашем браузере. Мы не продаём эти данные и не используем их для рекламных сетей.</p>
        <p>Пароль сотрудника хранится в виде хеша. Покупательский раздел не требует аккаунта.</p>
        <p>Чтобы уточнить или удалить заявку, напишите на {settings.email || 'контактный email компании'} или по телефону {settings.phone || 'указанному на сайте'}.</p>
      </div>
    </Container>
  );
}
