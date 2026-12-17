'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Field, Input, TextArea } from '@/components/ui/field';
import { ImageDropzone } from '@/components/ui/image-dropzone';
import { api, ApiClientError } from '@/services/http';
import { toast } from '@/store/toast';
import type { Category } from '@/types';

const schema = z.object({
  title: z.string().trim().min(2, 'Введите название'),
  description: z.string().trim().max(800).optional(),
  image: z.string().trim().optional(),
  isActive: z.boolean(),
});

type Values = z.infer<typeof schema>;

export default function CategoriesPage() {
  const [editing, setEditing] = useState<Category | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const query = useQuery({ queryKey: ['admin-categories'], queryFn: () => api<{ data: Category[] }>('/api/categories/all') });
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', image: '', isActive: true },
  });

  function edit(category: Category) {
    setEditing(category);
    form.reset({ title: category.title, description: category.description, image: category.image, isActive: category.isActive });
  }

  async function onSubmit(values: Values) {
    const nextOrder = editing
      ? editing.order
      : (query.data?.data.reduce((max, item) => Math.max(max, item.order), 0) ?? 0) + 1;
    const payload = {
      ...values,
      description: values.description ?? '',
      image: values.image ?? '',
      slug: editing?.slug ?? '',
      order: nextOrder,
    };
    try {
      if (editing) await api(`/api/categories/${editing._id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('/api/categories', { method: 'POST', body: JSON.stringify(payload) });
      toast(editing ? 'Категория обновлена' : 'Категория создана', 'success');
      setEditing(null);
      form.reset({ title: '', description: '', image: '', isActive: true });
      await query.refetch();
    } catch (error) {
      toast(error instanceof ApiClientError ? error.message : 'Не удалось сохранить', 'error');
    }
  }

  async function remove(category: Category) {
    setDeleting(true);
    try {
      await api(`/api/categories/${category._id}`, { method: 'DELETE' });
      toast('Категория удалена', 'success');
      setPendingDelete(null);
      await query.refetch();
    } catch (error) {
      toast(error instanceof ApiClientError ? error.message : 'Не удалось удалить', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Категории</h1>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
          {query.data?.data.map((category) => (
            <li key={category._id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{category.title}</p>
                <p className="text-xs text-muted">{category.isActive ? 'Видна на сайте' : 'Скрыта'}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button type="button" className="text-copper" onClick={() => edit(category)}>Изменить</button>
                <button type="button" className="font-semibold text-danger" onClick={() => setPendingDelete(category)}>Удалить</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-fit space-y-3 rounded-2xl border border-line bg-white p-5" noValidate>
        <h2 className="text-xl font-bold tracking-tight">{editing ? 'Редактирование' : 'Новая категория'}</h2>
        <Field label="Название" error={form.formState.errors.title?.message}><Input {...form.register('title')} placeholder="Например, 3D-принтеры" /></Field>
        <Field label="Короткое описание"><TextArea {...form.register('description')} /></Field>
        <div>
          <p className="mb-2 text-sm font-semibold text-ink-soft">Обложка</p>
          <ImageDropzone multiple={false} maxFiles={1} images={form.watch('image') ? [form.watch('image') ?? ''] : []} onChange={(next) => form.setValue('image', next[0] ?? '')} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...form.register('isActive')} /> Показывать на сайте</label>
        <Button type="submit" className="w-full">{editing ? 'Сохранить' : 'Создать'}</Button>
        {editing ? <button type="button" className="text-sm font-semibold text-muted" onClick={() => { setEditing(null); form.reset({ title: '', description: '', image: '', isActive: true }); }}>Отменить</button> : null}
      </form>
    </div>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Удалить категорию"
        text={pendingDelete ? `«${pendingDelete.title}» пропадёт из каталога. Товары в ней нужно будет перенести заранее.` : ''}
        pending={deleting}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => { if (pendingDelete) void remove(pendingDelete); }}
      />
    </>
  );
}
