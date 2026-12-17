'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, Input, TextArea } from '@/components/ui/field';
import { ImageDropzone } from '@/components/ui/image-dropzone';
import { api, ApiClientError } from '@/services/http';
import { toast } from '@/store/toast';
import type { Settings } from '@/types';

const pair = z.object({ title: z.string(), text: z.string() });
const schema = z.object({
  companyName: z.string().trim().min(2),
  logo: z.string().optional(),
  whatsappNumber: z.string().trim(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  workHours: z.string().optional(),
  currency: z.string().trim().min(1),
  instagram: z.string().optional(),
  telegram: z.string().optional(),
  seoTitle: z.string().trim().min(2),
  seoDescription: z.string().optional(),
  heroTitle: z.string().trim().min(2),
  heroSubtitle: z.string().optional(),
  heroImage: z.string().optional(),
  aboutLead: z.string().optional(),
  aboutBody: z.string().optional(),
  maintenanceMode: z.boolean(),
  advantages: z.array(pair),
  steps: z.array(pair),
  whyPoints: z.array(pair),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
  reviews: z.array(z.object({ author: z.string(), role: z.string(), text: z.string() })),
});

type Values = z.infer<typeof schema>;

function fromSettings(settings: Settings): Values {
  return {
    companyName: settings.companyName,
    logo: settings.logo,
    whatsappNumber: settings.whatsappNumber,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    workHours: settings.workHours,
    currency: settings.currency,
    instagram: settings.socialLinks.instagram,
    telegram: settings.socialLinks.telegram,
    seoTitle: settings.seo.title,
    seoDescription: settings.seo.description,
    heroTitle: settings.heroTitle,
    heroSubtitle: settings.heroSubtitle,
    heroImage: settings.heroImage,
    aboutLead: settings.aboutLead,
    aboutBody: settings.aboutBody,
    maintenanceMode: settings.maintenanceMode,
    advantages: settings.advantages,
    steps: settings.steps,
    whyPoints: settings.whyPoints,
    faqs: settings.faqs,
    reviews: settings.reviews,
  };
}

export default function SettingsPage() {
  const query = useQuery({ queryKey: ['settings'], queryFn: () => api<{ settings: Settings }>('/api/settings') });
  const form = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (query.data) form.reset(fromSettings(query.data.settings));
  }, [query.data, form]);

  async function onSubmit(values: Values) {
    const payload: Settings = {
      companyName: values.companyName,
      logo: values.logo ?? '',
      whatsappNumber: values.whatsappNumber,
      phone: values.phone ?? '',
      email: values.email ?? '',
      address: values.address ?? '',
      workHours: values.workHours ?? '',
      currency: values.currency,
      socialLinks: { instagram: values.instagram ?? '', telegram: values.telegram ?? '' },
      seo: { title: values.seoTitle, description: values.seoDescription ?? '', ogImage: '' },
      heroTitle: values.heroTitle,
      heroSubtitle: values.heroSubtitle ?? '',
      heroImage: values.heroImage ?? '',
      aboutLead: values.aboutLead ?? '',
      aboutBody: values.aboutBody ?? '',
      maintenanceMode: values.maintenanceMode,
      advantages: values.advantages.filter((item) => item.title.trim() && item.text.trim()),
      steps: values.steps.filter((item) => item.title.trim() && item.text.trim()),
      whyPoints: values.whyPoints.filter((item) => item.title.trim() && item.text.trim()),
      faqs: values.faqs.filter((item) => item.question.trim() && item.answer.trim()),
      reviews: values.reviews.filter((item) => item.author.trim() && item.role.trim() && item.text.trim()),
    };
    try {
      await api('/api/settings', { method: 'PUT', body: JSON.stringify(payload) });
      toast('Настройки сохранены', 'success');
      await query.refetch();
    } catch (error) {
      toast(error instanceof ApiClientError ? error.message : 'Не удалось сохранить настройки', 'error');
    }
  }

  if (!query.data) return <div className="h-40 animate-pulse rounded-2xl bg-white" />;
  const values = form.watch();

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-3xl space-y-8" noValidate>
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Настройки</h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">Телефон, тексты главной и страница «О компании». Адрес страницы на сайте менять не нужно.</p>
      </div>
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <h2 className="text-lg font-bold tracking-tight sm:col-span-2">Контакты</h2>
        <Field label="Название компании"><Input {...form.register('companyName')} /></Field>
        <Field label="Номер WhatsApp" hint="Цифры с кодом страны, без плюса. Например 996700190507"><Input {...form.register('whatsappNumber')} placeholder="996700190507" /></Field>
        <Field label="Телефон для звонка"><Input {...form.register('phone')} placeholder="+996 700 190 507" /></Field>
        <Field label="Почта"><Input {...form.register('email')} /></Field>
        <Field label="Когда отвечаете"><Input {...form.register('workHours')} placeholder="Отвечаем 24/7" /></Field>
        <Field label="Ссылка на Instagram"><Input {...form.register('instagram')} placeholder="https://instagram.com/tulga.kg" /></Field>
        <Field label="Ссылка на Telegram"><Input {...form.register('telegram')} placeholder="https://t.me/" /></Field>
        <div className="sm:col-span-2">
          <p className="mb-2 text-sm font-semibold text-ink-soft">Логотип</p>
          <ImageDropzone multiple={false} maxFiles={1} images={values.logo ? [values.logo] : []} onChange={(next) => form.setValue('logo', next[0] ?? '')} />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" {...form.register('maintenanceMode')} /> Временно закрыть сайт для покупателей</label>
      </section>
      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold tracking-tight">Главная страница</h2>
        <Field label="Большой заголовок"><Input {...form.register('heroTitle')} /></Field>
        <Field label="Текст под заголовком"><TextArea {...form.register('heroSubtitle')} /></Field>
        <div>
          <p className="mb-2 text-sm font-semibold text-ink-soft">Большое фото</p>
          <ImageDropzone multiple={false} maxFiles={1} images={values.heroImage ? [values.heroImage] : []} onChange={(next) => form.setValue('heroImage', next[0] ?? '')} />
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold tracking-tight">О компании</h2>
        <Field label="Коротко"><TextArea {...form.register('aboutLead')} /></Field>
        <Field label="Подробнее"><TextArea {...form.register('aboutBody')} /></Field>
      </section>
      <Pairs title="Почему выбирают" items={values.whyPoints ?? []} onChange={(whyPoints) => form.setValue('whyPoints', whyPoints)} />
      <Pairs title="Преимущества" items={values.advantages ?? []} onChange={(advantages) => form.setValue('advantages', advantages)} />
      <Pairs title="Как оформить заказ" items={values.steps ?? []} onChange={(steps) => form.setValue('steps', steps)} />
      <FaqEditor items={values.faqs ?? []} onChange={(faqs) => form.setValue('faqs', faqs)} />
      <ReviewEditor items={values.reviews ?? []} onChange={(reviews) => form.setValue('reviews', reviews)} />
      <Button type="submit" disabled={form.formState.isSubmitting}>Сохранить настройки</Button>
    </form>
  );
}

function Pairs({ title, items, onChange }: { title: string; items: { title: string; text: string }[]; onChange: (items: { title: string; text: string }[]) => void }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between"><h2 className="text-lg font-medium">{title}</h2><button type="button" className="text-sm text-copper" onClick={() => onChange([...items, { title: '', text: '' }])}>Добавить</button></div>
      <div className="mt-4 space-y-3">
        {items.map((item, index) => (
          <div key={`${title}-${index}`} className="grid gap-2">
            <Input value={item.title} placeholder="Заголовок" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, title: event.target.value } : row))} />
            <TextArea value={item.text} placeholder="Текст" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, text: event.target.value } : row))} />
            <button type="button" className="text-left text-sm text-muted" onClick={() => onChange(items.filter((_, rowIndex) => rowIndex !== index))}>Удалить</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function FaqEditor({ items, onChange }: { items: { question: string; answer: string }[]; onChange: (items: { question: string; answer: string }[]) => void }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between"><h2 className="text-lg font-medium">Вопросы и ответы</h2><button type="button" className="text-sm text-copper" onClick={() => onChange([...items, { question: '', answer: '' }])}>Добавить</button></div>
      <div className="mt-4 space-y-3">
        {items.map((item, index) => (
          <div key={`faq-${index}`} className="grid gap-2">
            <Input value={item.question} placeholder="Вопрос" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, question: event.target.value } : row))} />
            <TextArea value={item.answer} placeholder="Ответ" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, answer: event.target.value } : row))} />
            <button type="button" className="text-left text-sm text-muted" onClick={() => onChange(items.filter((_, rowIndex) => rowIndex !== index))}>Удалить</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function ReviewEditor({ items, onChange }: { items: { author: string; role: string; text: string }[]; onChange: (items: { author: string; role: string; text: string }[]) => void }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between"><h2 className="text-lg font-medium">Отзывы</h2><button type="button" className="text-sm text-copper" onClick={() => onChange([...items, { author: '', role: '', text: '' }])}>Добавить</button></div>
      <div className="mt-4 space-y-3">
        {items.map((item, index) => (
          <div key={`review-${index}`} className="grid gap-2">
            <Input value={item.author} placeholder="Автор" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, author: event.target.value } : row))} />
            <Input value={item.role} placeholder="Откуда клиент, например мастерская в Бишкеке" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, role: event.target.value } : row))} />
            <TextArea value={item.text} placeholder="Текст" onChange={(event) => onChange(items.map((row, rowIndex) => rowIndex === index ? { ...row, text: event.target.value } : row))} />
            <button type="button" className="text-left text-sm text-muted" onClick={() => onChange(items.filter((_, rowIndex) => rowIndex !== index))}>Удалить</button>
          </div>
        ))}
      </div>
    </section>
  );
}
