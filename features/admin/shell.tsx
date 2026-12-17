'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, PanelLeft, Settings, ShoppingBag, X } from 'lucide-react';
import { api } from '@/services/http';
import { cn } from '@/lib/cn';
import type { SessionUser } from '@/types';

const links = [
  { href: '/admin', label: 'Обзор', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Товары', icon: Package },
  { href: '/admin/categories', label: 'Категории', icon: FolderTree },
  { href: '/admin/orders', label: 'Заказы', icon: ShoppingBag },
  { href: '/admin/settings', label: 'Настройки', icon: Settings },
];

export function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem('tulga-admin-collapsed') === '1');
  }, []);

  useEffect(() => {
    setMobile(false);
  }, [pathname]);

  function toggleCollapsed() {
    setCollapsed((value) => {
      window.localStorage.setItem('tulga-admin-collapsed', value ? '0' : '1');
      return !value;
    });
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Админка">
      {links.map((link) => {
        const active = link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            title={link.label}
            className={cn(
              'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition',
              active ? 'bg-graphite text-white' : 'text-ink-soft hover:bg-paper hover:text-ink',
              collapsed && 'lg:justify-center lg:px-0',
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
            <span className={cn(collapsed && 'lg:sr-only')}>{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className={cn('min-h-screen bg-paper lg:grid', collapsed ? 'lg:grid-cols-[84px_minmax(0,1fr)]' : 'lg:grid-cols-[260px_minmax(0,1fr)]')}>
      <aside className="sticky top-0 z-30 hidden h-screen flex-col border-r border-line bg-white lg:flex">
        <div className={cn('flex h-16 items-center px-5', collapsed && 'justify-center px-2')}>
          <Link href="/admin" className="text-sm font-bold tracking-[0.18em]">
            {collapsed ? 'T' : 'TULGA'}
          </Link>
        </div>
        {nav}
        <div className="space-y-1 border-t border-line p-3">
          <button type="button" onClick={toggleCollapsed} className={cn('flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink-soft hover:bg-paper', collapsed && 'lg:justify-center lg:px-0')}>
            <PanelLeft className="h-[18px] w-[18px]" aria-hidden />
            <span className={cn(collapsed && 'lg:sr-only')}>{collapsed ? 'Развернуть' : 'Свернуть'}</span>
          </button>
          <Link href="/" className={cn('flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink-soft hover:bg-paper', collapsed && 'lg:justify-center lg:px-0')}>
            <ExternalLink className="h-[18px] w-[18px]" aria-hidden />
            <span className={cn(collapsed && 'lg:sr-only')}>На сайт</span>
          </Link>
          <button type="button" onClick={() => void logout()} className={cn('flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink-soft hover:bg-paper', collapsed && 'lg:justify-center lg:px-0')}>
            <LogOut className="h-[18px] w-[18px]" aria-hidden />
            <span className={cn(collapsed && 'lg:sr-only')}>Выйти</span>
          </button>
          <p className={cn('truncate px-3 pb-2 pt-1 text-xs font-medium text-muted', collapsed && 'lg:hidden')}>{user.name}</p>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur lg:hidden">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white" aria-label="Открыть меню" onClick={() => setMobile(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/admin" className="text-sm font-bold tracking-[0.18em]">TULGA</Link>
          <Link href="/" className="text-sm font-semibold text-copper">Сайт</Link>
        </div>
        <AnimatePresence>
          {mobile ? (
            <motion.div className="fixed inset-0 z-50 lg:hidden" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Закрыть меню" onClick={() => setMobile(false)} />
              <motion.div
                className="absolute inset-y-0 left-0 flex w-[min(100%,300px)] flex-col bg-white shadow-card"
                initial={reduce ? false : { x: -24 }}
                animate={{ x: 0 }}
                exit={reduce ? undefined : { x: -24 }}
              >
                <div className="flex h-14 items-center justify-between px-4">
                  <span className="text-sm font-bold tracking-[0.18em]">TULGA</span>
                  <button type="button" className="grid h-10 w-10 place-items-center rounded-full" aria-label="Закрыть" onClick={() => setMobile(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {nav}
                <div className="space-y-1 border-t border-line p-3">
                  <button type="button" onClick={() => void logout()} className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold">
                    <LogOut className="h-[18px] w-[18px]" /> Выйти
                  </button>
                  <p className="px-3 text-sm text-muted">{user.name}</p>
                </div>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
