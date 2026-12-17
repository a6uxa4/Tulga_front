'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight, ChevronDown, Heart, Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { Container } from '@/components/layout/container';
import { Logo } from '@/components/ui/logo';
import { useHydrated } from '@/hooks/useHydrated';
import { consultationGreeting, whatsappLink } from '@/lib/whatsapp';
import { cn } from '@/lib/cn';
import { useCart, useCompare, useFavorites } from '@/store/commerce';
import type { Category, Settings } from '@/types';

const SearchDialog = dynamic(() => import('@/features/search/search-dialog').then((mod) => mod.SearchDialog), { ssr: false });

const companyLinks = [
  { href: '/about', label: 'О компании' },
  { href: '/contacts', label: 'Контакты' },
];

export function Header({ settings, categories }: { settings: Settings; categories: Category[] }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCart((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const favorites = useFavorites((state) => state.ids.length);
  const compare = useCompare((state) => state.ids.length);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const whatsapp = whatsappLink(settings.whatsappNumber, consultationGreeting(settings.companyName));

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    if (!menu) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menu]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <Container className="flex h-16 items-center gap-3 lg:h-[72px]">
        <Link href="/" aria-label="TULGA, на главную" className="shrink-0">
          {settings.logo ? (
            <span className="inline-flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={settings.logo} alt="" className="h-8 w-8 rounded-lg object-cover" />
              <span className="text-[15px] font-semibold tracking-[0.18em]">TULGA</span>
            </span>
          ) : (
            <Logo />
          )}
        </Link>

        <nav className="ml-6 hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          <CatalogMenu categories={categories} pathname={pathname} />
          {companyLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'whitespace-nowrap text-[15px] font-semibold text-ink-soft transition-colors hover:text-ink',
                pathname === link.href && 'text-ink',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => setSearch(true)} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink shadow-soft hover:border-ink/20 sm:px-4" aria-label="Поиск">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Поиск</span>
          </button>
          <Link href="/favorites" className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-white sm:grid" aria-label="Избранное">
            <Heart className="h-5 w-5" />
            {hydrated && favorites > 0 ? <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-copper px-1 text-[10px] font-semibold text-white">{favorites}</span> : null}
          </Link>
          <Link
            href="/compare"
            className={cn(
              'relative inline-flex h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold hover:bg-white',
              pathname === '/compare' ? 'text-ink' : 'text-ink-soft',
            )}
            aria-label="Сравнение"
          >
            <ArrowLeftRight className="h-5 w-5" />
            <span className="hidden lg:inline">Сравнение</span>
            {hydrated && compare > 0 ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-copper px-1 text-[10px] font-semibold text-white">{compare}</span> : null}
          </Link>
          <Link href="/cart" className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-white" aria-label="Корзина">
            <ShoppingBag className="h-5 w-5" />
            {hydrated && count > 0 ? <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-copper px-1 text-[10px] font-semibold text-white">{count}</span> : null}
          </Link>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="ml-1 hidden h-11 items-center gap-2 whitespace-nowrap rounded-full bg-copper px-4 text-sm font-semibold text-white transition-colors hover:bg-copper-bright lg:inline-flex">
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          ) : null}
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white lg:hidden" aria-label={menu ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menu} onClick={() => setMenu((value) => !value)}>
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {menu ? (
        <div className="fixed inset-0 top-16 z-30 bg-paper lg:hidden">
          <nav className="flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto px-4 py-4" aria-label="Мобильная навигация">
            <p className="px-1 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Каталог</p>
            <Link href="/catalog" className="border-b border-line py-3.5 text-lg font-semibold">Все товары</Link>
            {categories.map((category) => (
              <Link key={category._id} href={`/catalog/${category.slug}`} className="border-b border-line py-3 pl-1 text-base font-medium text-ink-soft">
                {category.title}
              </Link>
            ))}
            <p className="px-1 pb-1 pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Компания</p>
            {companyLinks.map((link) => (
              <Link key={link.href} href={link.href} className="border-b border-line py-3.5 text-lg font-semibold">
                {link.label}
              </Link>
            ))}
            <Link href="/favorites" className="border-b border-line py-3.5 text-lg font-semibold">Избранное{hydrated && favorites ? ` (${favorites})` : ''}</Link>
            <Link href="/compare" className="border-b border-line py-3.5 text-lg font-semibold">Сравнение{hydrated && compare ? ` (${compare})` : ''}</Link>
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mb-6 mt-auto inline-flex h-14 items-center justify-center rounded-full bg-copper text-base font-semibold text-white">
                Написать в WhatsApp
              </a>
            ) : null}
          </nav>
        </div>
      ) : null}
      <SearchDialog open={search} onClose={() => setSearch(false)} currency={settings.currency} />
    </header>
  );
}

function CatalogMenu({ categories, pathname }: { categories: Category[]; pathname: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const panelId = useId();
  const columns = categories.length > 7;
  const catalogActive = pathname === '/catalog' || pathname.startsWith('/catalog/');

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1 whitespace-nowrap text-[15px] font-semibold text-ink-soft transition-colors hover:text-ink',
          (open || catalogActive) && 'text-ink',
        )}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(true)}
      >
        Каталог
        <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            role="region"
            aria-label="Разделы каталога"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute left-0 top-full z-30 pt-3"
          >
            <div className={cn('overflow-hidden rounded-2xl border border-line bg-white shadow-card', columns ? 'w-[560px]' : 'w-[320px]')}>
              <div className="flex items-center justify-between px-4 pb-1 pt-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Разделы</p>
                <p className="text-xs font-medium text-muted">{categories.length}</p>
              </div>
              <div className={cn('max-h-[min(70vh,420px)] overflow-y-auto p-2', columns && 'grid grid-cols-2 content-start')}>
                {categories.length ? (
                  categories.map((category) => {
                    const href = `/catalog/${category.slug}`;
                    const active = pathname === href;
                    return (
                      <Link
                        key={category._id}
                        href={href}
                        className={cn(
                          'flex min-w-0 items-center rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper',
                          active && 'bg-copper-soft',
                        )}
                      >
                        <span className="truncate">{category.title}</span>
                      </Link>
                    );
                  })
                ) : (
                  <p className="px-3 py-4 text-sm text-muted">Разделов пока нет</p>
                )}
              </div>
              <div className="border-t border-line p-2">
                <Link href="/catalog" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-paper">
                  Весь каталог
                  <ArrowRight className="h-4 w-4 text-copper" />
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
