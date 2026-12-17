import { cn } from '@/lib/cn';

export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill={inverted ? '#F4F2ED' : '#171716'} />
        <path fill="#C56A32" d="M8 7.5h16v3.2h-12.4V14h9.6v3h-9.6v7.5H8V7.5z" />
      </svg>
      <span className={cn('text-[15px] font-semibold tracking-[0.18em]', inverted ? 'text-white' : 'text-ink')}>TULGA</span>
    </span>
  );
}
