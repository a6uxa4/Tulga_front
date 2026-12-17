'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { api, ApiClientError } from '@/services/http';

const schema = z.object({
  email: z.string().trim().email('Введите email'),
  password: z.string().min(8, 'Минимум 8 символов'),
});

type Values = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  async function onSubmit(values: Values) {
    setError('');
    try {
      await api('/api/auth/login', { method: 'POST', body: JSON.stringify(values) });
      router.replace('/admin');
      router.refresh();
    } catch (reason) {
      setError(reason instanceof ApiClientError ? reason.message : 'Не удалось войти');
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-4">
      <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-soft" noValidate>
        <p className="text-xs uppercase tracking-[0.18em] text-copper">TULGA</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Вход для сотрудников</h1>
        <div className="mt-6 space-y-4">
          <Field label="Email" error={form.formState.errors.email?.message}>
            <Input type="email" autoComplete="username" {...form.register('email')} />
          </Field>
          <Field label="Пароль" error={form.formState.errors.password?.message}>
            <Input type="password" autoComplete="current-password" {...form.register('password')} />
          </Field>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Входим…' : 'Войти'}
          </Button>
        </div>
      </form>
    </div>
  );
}
