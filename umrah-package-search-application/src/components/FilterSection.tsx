import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

interface Props {
  icon: ReactNode;
  label: string;
  count?: number;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  variant?: 'card' | 'plain';
  children: ReactNode;
}

export function FilterSection({ icon, label, count = 0, defaultOpen = true, forceOpen = false, variant = 'card', children }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);
  return (
    <section
      className={cn(
        variant === 'card'
          ? 'rounded-lg border border-slate-200 bg-white shadow-sm'
          : 'border-b border-slate-200 last:border-b-0',
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          'flex w-full items-center gap-2.5 text-left',
          variant === 'card' ? 'px-5 py-4' : 'px-4 py-3.5',
        )}
      >
        <span className="text-emerald-600">{icon}</span>
        <span className="flex-1 text-sm font-semibold text-slate-900">{label}</span>
        {count > 0 && (
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">{count}</span>
        )}
        <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className={cn('space-y-3', variant === 'card' ? 'px-5 pb-5' : 'px-4 pb-4')}>{children}</div>
      )}
    </section>
  );
}
