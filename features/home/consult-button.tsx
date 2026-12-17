'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const CheckoutDialog = dynamic(() => import('@/features/checkout/checkout-dialog').then((mod) => mod.CheckoutDialog), { ssr: false });

export function ConsultButton({
  currency,
  label = 'Получить консультацию',
  comment = '',
  variant = 'primary',
  source = 'consultation',
}: {
  currency: string;
  label?: string;
  comment?: string;
  variant?: 'primary' | 'light' | 'outline';
  source?: 'consultation' | 'visit';
}) {
  const [open, setOpen] = useState(false);
  const className =
    variant === 'light'
      ? 'h-12 rounded-full bg-white px-5 text-sm font-semibold text-ink'
      : variant === 'outline'
        ? 'h-12 rounded-full border border-white/30 px-5 text-sm font-semibold text-white hover:bg-white/10'
        : 'h-12 rounded-full bg-copper px-5 text-sm font-semibold text-white';
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
      {open ? <CheckoutDialog open onClose={() => setOpen(false)} source={source} items={[]} currency={currency} presetComment={comment} /> : null}
    </>
  );
}
