import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const variants = {
  primary: 'bg-copper text-white hover:bg-[#833c18]',
  secondary: 'border border-line bg-white text-ink hover:border-ink/20',
  dark: 'bg-graphite text-white hover:bg-graphite-raised',
  ghost: 'text-ink hover:bg-black/[0.04]',
  danger: 'border border-danger/20 bg-white text-danger hover:bg-danger/5',
} as const;

const sizes = {
  sm: 'h-10 px-3.5 text-sm',
  md: 'h-12 px-5 text-sm',
  lg: 'h-14 px-6 text-base',
} as const;

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45';

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)}>
      {children}
    </Link>
  );
}
