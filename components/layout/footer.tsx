import Link from 'next/link';
import { Container } from '@/components/layout/container';
import { Logo } from '@/components/ui/logo';
import type { Category, Settings } from '@/types';

export function Footer({ settings, categories }: { settings: Settings; categories: Category[] }) {
  return (
    <footer className="border-t border-white/10 bg-graphite text-white">
      <Container className="grid gap-10 py-14 md:grid-cols-4">
        <div>
          <Logo inverted />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{settings.aboutLead || settings.seo.description}</p>
        </div>
        <div>
          <p className="text-sm font-medium">Каталог</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {categories.slice(0, 6).map((category) => (
              <li key={category._id}>
                <Link href={`/catalog/${category.slug}`} className="hover:text-white">{category.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium">Компания</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li><Link href="/about" className="hover:text-white">О компании</Link></li>
            <li><Link href="/contacts" className="hover:text-white">Контакты</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Политика конфиденциальности</Link></li>
            <li><Link href="/admin" className="hover:text-white">Сотрудникам</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium">Контакты</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {settings.phone ? <li><a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-white">{settings.phone}</a></li> : null}
            {settings.email ? <li><a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a></li> : null}
            {settings.address ? <li>{settings.address}</li> : null}
            {settings.workHours ? <li>{settings.workHours}</li> : null}
            {settings.socialLinks.instagram ? <li><a href={settings.socialLinks.instagram} className="hover:text-white" target="_blank" rel="noopener noreferrer">Instagram</a></li> : null}
            {settings.socialLinks.telegram ? <li><a href={settings.socialLinks.telegram} className="hover:text-white" target="_blank" rel="noopener noreferrer">Telegram</a></li> : null}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.companyName}</p>
          <p>Цены и наличие обновляются администратором</p>
        </Container>
      </div>
    </footer>
  );
}
