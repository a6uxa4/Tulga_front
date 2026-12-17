'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, TextArea } from '@/components/ui/field';
import { ImageDropzone } from '@/components/ui/image-dropzone';
import { api, ApiClientError } from '@/services/http';
import { uploadFiles } from '@/services/upload';
import { toast } from '@/store/toast';
import type { Category, Product } from '@/types';

const schema = z.object({
  title: z.string().trim().min(2, 'Введите название'),
  sku: z.string().trim().min(1, 'Введите код товара'),
  brand: z.string().trim().min(1, 'Укажите производителя'),
  category: z.string().min(1, 'Выберите категорию'),
  price: z.coerce.number().positive('Укажите цену'),
  oldPrice: z.string().optional(),
  stock: z.coerce.number().int().min(0),
  shortDescription: z.string().trim().max(300),
  description: z.string().trim().min(10, 'Добавьте описание'),
  manualUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  isAvailable: z.boolean(),
  isFeatured: z.boolean(),
  isNew: z.boolean(),
  isActive: z.boolean(),
});

type Values = z.infer<typeof schema>;

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const categories = useQuery({ queryKey: ['admin-categories'], queryFn: () => api<{ data: Category[] }>('/api/categories/all') });
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [specs, setSpecs] = useState(product?.specifications ?? [{ name: '', value: '' }]);
  const [kit, setKit] = useState<string[]>(product?.kit.length ? product.kit : ['']);
  const [advantages, setAdvantages] = useState<string[]>(product?.advantages.length ? product.advantages : ['']);
  const [pdfName, setPdfName] = useState('');
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: product?.title ?? '',
      sku: product?.sku ?? '',
      brand: product?.brand ?? '',
      category: product?.category._id ?? '',
      price: product?.price ?? 0,
      oldPrice: product?.oldPrice ? String(product.oldPrice) : '',
      stock: product?.stock ?? 0,
      shortDescription: product?.shortDescription ?? '',
      description: product?.description ?? '',
      manualUrl: product?.manualUrl ?? '',
      videoUrl: product?.videoUrl ?? '',
      isAvailable: product?.isAvailable ?? true,
      isFeatured: product?.isFeatured ?? false,
      isNew: product?.isNew ?? false,
      isActive: product?.isActive ?? true,
    },
  });

  async function uploadPdf(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast('Инструкция должна быть PDF', 'error');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast('PDF больше 8 МБ', 'error');
      return;
    }
    try {
      const urls = await uploadFiles([file]);
      const url = urls[0];
      if (url) {
        form.setValue('manualUrl', url);
        setPdfName(file.name);
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Не удалось загрузить файл', 'error');
    }
  }

  async function onSubmit(values: Values) {
    if (!images.length) {
      toast('Добавьте хотя бы одну фотографию', 'error');
      return;
    }
    const oldPrice = values.oldPrice?.trim() ? Number(values.oldPrice) : null;
    const payload = {
      ...values,
      oldPrice,
      images,
      specifications: specs.filter((item) => item.name.trim() && item.value.trim()),
      kit: kit.map((item) => item.trim()).filter(Boolean),
      advantages: advantages.map((item) => item.trim()).filter(Boolean),
      manualUrl: values.manualUrl ?? '',
      videoUrl: values.videoUrl ?? '',
      slug: product?.slug ?? '',
      popularity: product?.popularity ?? 0,
    };
    try {
      if (product) {
        await api(`/api/products/${product._id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast('Изменения сохранены', 'success');
      } else {
        await api('/api/products', { method: 'POST', body: JSON.stringify(payload) });
        toast('Товар опубликован', 'success');
      }
      router.push('/admin/products');
      router.refresh();
    } catch (error) {
      toast(error instanceof ApiClientError ? error.message : 'Не удалось сохранить товар', 'error');
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]" noValidate>
      <div className="space-y-5">
        <Section title="Основное" text="Эти данные покупатель видит в каталоге и в заявке.">
          <Field label="Название" error={form.formState.errors.title?.message}><Input {...form.register('title')} placeholder="Например, Лазерный станок TULGA 6040" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Код товара" hint="Короткий код, чтобы отличать товар. Например 6040" error={form.formState.errors.sku?.message}><Input {...form.register('sku')} placeholder="6040" /></Field>
            <Field label="Производитель" error={form.formState.errors.brand?.message}><Input {...form.register('brand')} placeholder="TULGA" /></Field>
            <Field label="Категория" error={form.formState.errors.category?.message}>
              <Select {...form.register('category')}>
                <option value="">Выберите</option>
                {categories.data?.data.map((category) => (
                  <option key={category._id} value={category._id}>{category.title}</option>
                ))}
              </Select>
            </Field>
          </div>
        </Section>
        <Section title="Цена и остаток" text="Старую цену заполняйте только если есть скидка. Остаток — сколько штук можно заказать.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Цена, сом" error={form.formState.errors.price?.message}><Input inputMode="decimal" {...form.register('price')} /></Field>
            <Field label="Старая цена" hint="Оставьте пустым, если скидки нет"><Input inputMode="decimal" {...form.register('oldPrice')} placeholder="Без скидки" /></Field>
            <Field label="Сколько штук" error={form.formState.errors.stock?.message}><Input inputMode="numeric" {...form.register('stock')} /></Field>
          </div>
        </Section>
        <Section title="Описание">
          <Field label="Коротко" hint="Одна-две фразы в карточке товара" error={form.formState.errors.shortDescription?.message}><TextArea {...form.register('shortDescription')} /></Field>
          <Field label="Подробно" error={form.formState.errors.description?.message}><TextArea className="min-h-40" {...form.register('description')} /></Field>
        </Section>
        <Section title="Характеристики и комплектация">
          <ListEditor title="Характеристики" rows={specs.map((item) => `${item.name}|${item.value}`)} onChange={(rows) => setSpecs(rows.map((row) => { const [name, ...rest] = row.split('|'); return { name: name ?? '', value: rest.join('|') }; }))} paired />
          <StringEditor title="Комплектация" values={kit} onChange={setKit} />
          <StringEditor title="Преимущества" values={advantages} onChange={setAdvantages} />
        </Section>
        <Section title="Фотографии" text="Уже загруженные снимки остаются, пока вы сами их не удалите. Перетащите карточки, чтобы сменить порядок.">
          <ImageDropzone images={images} onChange={setImages} />
          <Field label="Ссылка на видео" hint="Необязательно. Можно вставить ролик с YouTube"><Input {...form.register('videoUrl')} placeholder="https://" /></Field>
          <input type="hidden" {...form.register('manualUrl')} />
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-dashed border-ink/25 px-4 text-sm font-semibold hover:border-copper">
              {form.watch('manualUrl') ? 'Заменить инструкцию' : 'Добавить инструкцию PDF'}
              <input type="file" accept="application/pdf" className="sr-only" onChange={(event) => void uploadPdf(event.target.files)} />
            </label>
            {form.watch('manualUrl') ? (
              <button type="button" className="text-sm font-semibold text-muted" onClick={() => { form.setValue('manualUrl', ''); setPdfName(''); }}>
                Убрать инструкцию
              </button>
            ) : null}
          </div>
          {pdfName || form.watch('manualUrl') ? <p className="text-sm text-muted">{pdfName || 'Инструкция уже прикреплена'}</p> : null}
        </Section>
      </div>
      <aside className="space-y-3 rounded-2xl border border-line bg-white p-5 shadow-soft xl:sticky xl:top-6">
        <h2 className="text-lg font-bold tracking-tight">Публикация</h2>
        <Check label="Можно заказать" name="isAvailable" form={form} />
        <Check label="Показывать в популярных" name="isFeatured" form={form} />
        <Check label="Это новинка" name="isNew" form={form} />
        <Check label="Показывать на сайте" name="isActive" form={form} />
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Сохраняем…' : product ? 'Сохранить изменения' : 'Опубликовать товар'}
        </Button>
      </aside>
    </form>
  );
}

function Section({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {text ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p> : null}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Check({ label, name, form }: { label: string; name: 'isAvailable' | 'isFeatured' | 'isNew' | 'isActive'; form: ReturnType<typeof useForm<Values>> }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-3 text-sm font-semibold">
      {label}
      <input type="checkbox" className="h-4 w-4 accent-[#9A451C]" {...form.register(name)} />
    </label>
  );
}

function StringEditor({ title, values, onChange }: { title: string; values: string[]; onChange: (values: string[]) => void }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium">{title}</p>
        <button type="button" className="text-sm text-copper" onClick={() => onChange([...values, ''])}>Добавить</button>
      </div>
      <div className="space-y-2">
        {values.map((value, index) => (
          <div key={`${title}-${index}`} className="flex gap-2">
            <Input value={value} onChange={(event) => onChange(values.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))} />
            <button type="button" className="text-sm text-muted" onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}>Удалить</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ListEditor({ title, rows, onChange }: { title: string; rows: string[]; onChange: (rows: string[]) => void; paired?: boolean }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium">{title}</p>
        <button type="button" className="text-sm text-copper" onClick={() => onChange([...rows, '|'])}>Добавить</button>
      </div>
      <div className="space-y-2">
        {rows.map((row, index) => {
          const [name, ...rest] = row.split('|');
          return (
            <div key={`${title}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <Input value={name ?? ''} placeholder="Например, Мощность" onChange={(event) => onChange(rows.map((item, itemIndex) => (itemIndex === index ? `${event.target.value}|${rest.join('|')}` : item)))} />
              <Input value={rest.join('|')} placeholder="Например, 60 Вт" onChange={(event) => onChange(rows.map((item, itemIndex) => (itemIndex === index ? `${name ?? ''}|${event.target.value}` : item)))} />
              <button type="button" className="text-sm text-muted" onClick={() => onChange(rows.filter((_, itemIndex) => itemIndex !== index))}>Удалить</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
