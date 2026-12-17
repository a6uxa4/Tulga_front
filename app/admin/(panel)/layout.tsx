import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/features/admin/shell';
import type { SessionUser } from '@/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Админка', robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('tulga_token')?.value;
  if (!token) redirect('/admin/login');
  const base = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
  const response = await fetch(`${base}/api/auth/me`, {
    headers: { cookie: `tulga_token=${token}` },
    cache: 'no-store',
  });
  if (response.status === 401) redirect('/admin/login');
  if (!response.ok) throw new Error('Не удалось проверить сессию');
  const body = (await response.json()) as { user: SessionUser };
  return <AdminShell user={body.user}>{children}</AdminShell>;
}
