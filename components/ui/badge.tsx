import { cn } from '@/lib/cn';

const tones = {
  in: 'bg-[#E7F2EC] text-[#1B5E3B]',
  low: 'bg-[#F8EFD9] text-[#7A5B12]',
  out: 'bg-[#F6E8E4] text-[#8C3A2F]',
  copper: 'bg-copper-soft text-copper',
  dark: 'bg-graphite text-white',
  neutral: 'bg-paper-deep text-ink-soft',
} as const;

export function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: keyof typeof tones }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', tones[tone])}>{children}</span>;
}
