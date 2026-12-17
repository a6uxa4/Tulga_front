'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/modal';
import { Field, Input, TextArea } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { api, ApiClientError } from '@/services/http';
import { useCart, useDraft } from '@/store/commerce';
import { toast } from '@/store/toast';
import { formatMoney } from '@/lib/money';
import type { Order } from '@/types';

const schema = z.object({
  name: z.string().trim().min(2, 'Введите имя').max(80),
  phone: z.string().trim().min(8, 'Введите телефон').max(20),
  city: z.string().trim().min(2, 'Укажите город').max(80),
  comment: z.string().trim().max(1000).optional(),
}).superRefine((value, ctx) => {
  const digits = value.phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Введите корректный телефон' });
  }
});

type FormValues = z.infer<typeof schema>;

type Line = { productId: string; quantity: number; title: string; price: number };

type Result = { order: Order; whatsappUrl: string | null; message: string };

export function CheckoutDialog({
  open,
  onClose,
  source,
  items,
  currency,
  presetComment = '',
  clearCart = false,
}: {
  open: boolean;
  onClose: () => void;
  source: 'whatsapp' | 'consultation' | 'visit';
  items: Line[];
  currency: string;
  presetComment?: string;
  clearCart?: boolean;
}) {
  const saveDraft = useDraft((state) => state.save);
  const clear = useCart((state) => state.clear);
  const [phase, setPhase] = useState<'form' | 'opened' | 'saved'>('form');
  const [link, setLink] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', city: '', comment: presetComment },
  });

  async function onSubmit(values: FormValues) {
    const popup = window.open('about:blank', '_blank');
    try {
      const result = await api<Result>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          source,
          comment: values.comment ?? '',
          customer: { name: values.name, phone: values.phone, city: values.city },
          items: source === 'whatsapp' ? items.map((item) => ({ productId: item.productId, quantity: item.quantity })) : [],
        }),
      });
      saveDraft({
        orderId: result.order._id,
        message: result.message,
        whatsappUrl: result.whatsappUrl,
        createdAt: result.order.createdAt,
        source,
      });
      if (clearCart && source === 'whatsapp') clear();
      if (result.whatsappUrl) {
        if (popup) popup.location.href = result.whatsappUrl;
        setLink(result.whatsappUrl);
        setPhase('opened');
      } else {
        popup?.close();
        setPhase('saved');
      }
    } catch (error) {
      popup?.close();
      toast(error instanceof ApiClientError ? error.message : 'Не удалось сохранить заявку', 'error');
    }
  }

  function close() {
    setPhase('form');
    setLink(null);
    onClose();
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Modal open={open} onClose={close} title={source === 'consultation' ? 'Консультация' : source === 'visit' ? 'Показать вживую' : 'Заявка в WhatsApp'}>
      {phase === 'form' ? (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {source === 'whatsapp' ? (
            <ul className="space-y-2 rounded-xl bg-paper p-3 text-sm">
              {items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-3">
                  <span>
                    {item.title}
                    <span className="text-muted"> × {item.quantity}</span>
                  </span>
                  <span className="shrink-0">{formatMoney(item.price * item.quantity, currency)}</span>
                </li>
              ))}
              <li className="flex justify-between border-t border-line pt-2 font-medium">
                <span>Итого</span>
                <span>{formatMoney(total, currency)}</span>
              </li>
            </ul>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              {source === 'visit'
                ? 'Оставьте контакты, чтобы договориться о показе станка. Это просмотр, а не оплата и не подтверждённый заказ.'
                : 'Оставьте контакты. Мы сохраним обращение и откроем WhatsApp с готовым текстом. Это ещё не заказ.'}
            </p>
          )}
          <Field label="Имя" error={form.formState.errors.name?.message}>
            <Input autoComplete="name" {...form.register('name')} />
          </Field>
          <Field label="Телефон" error={form.formState.errors.phone?.message}>
            <Input autoComplete="tel" inputMode="tel" placeholder="+996 555 123 456" {...form.register('phone')} />
          </Field>
          <Field label="Город" error={form.formState.errors.city?.message}>
            <Input autoComplete="address-level2" {...form.register('city')} />
          </Field>
          <Field label="Комментарий" error={form.formState.errors.comment?.message}>
            <TextArea {...form.register('comment')} />
          </Field>
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Готовим сообщение…' : 'Открыть WhatsApp'}
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-ink-soft">
            {phase === 'opened'
              ? `${clearCart ? 'Корзина очищена. ' : ''}Черновик сохранён, и мы открыли WhatsApp с готовым текстом. ${source === 'visit' ? 'Визит не назначен, пока менеджер не подтвердит время.' : 'Заказ не считается принятым, пока вы не отправите сообщение, а менеджер его не подтвердит.'}`
              : 'Заявка сохранена в системе. Номер WhatsApp компании пока не настроен, поэтому сообщение не открылось. Менеджер увидит заявку в админке.'}
          </p>
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 w-full items-center justify-center rounded-full bg-copper text-sm font-medium text-white">
              Открыть WhatsApp ещё раз
            </a>
          ) : null}
          <Button type="button" variant="secondary" className="w-full" onClick={close}>
            Вернуться к покупкам
          </Button>
        </div>
      )}
    </Modal>
  );
}
