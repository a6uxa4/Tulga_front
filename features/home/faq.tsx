'use client';

import { useState } from 'react';

export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mt-6 divide-y divide-line lg:mt-0">
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.question}>
            <button type="button" className="flex w-full items-center justify-between gap-4 py-4 text-left" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : index)}>
              <span className="text-base font-semibold tracking-tight">{item.question}</span>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${expanded ? 'bg-graphite text-white' : 'bg-paper text-ink'}`} aria-hidden>
                {expanded ? '–' : '+'}
              </span>
            </button>
            {expanded ? <p className="mb-4 rounded-2xl bg-paper px-4 py-3 text-sm leading-relaxed text-ink-soft">{item.answer}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
