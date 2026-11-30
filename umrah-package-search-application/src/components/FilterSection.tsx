import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

interface Props {
  icon: ReactNode;
  label: string;
  count?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  forceOpen?: boolean;
  variant?: 'card' | 'plain';
  /** Optional sub-menu/preview kept visible even when collapsed ("semi-collapse") */
  preview?: ReactNode;
  children: ReactNode;
}

export function FilterSection({
  icon,
  label,
  count = 0,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  forceOpen = false,
  variant = 'card',
  preview,
  children,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (forceOpen && !open) {
      if (!isControlled) setInternalOpen(true);
      onOpenChange?.(true);
    }
  }, [forceOpen, isControlled, onOpenChange, open]);

  return (
    <section
      className={cn(
        variant === 'card'
          ? cn('rounded-lg border border-slate-200 bg-white shadow-sm', !open && 'self-start')
          : 'border-b border-slate-200 last:border-b-0',
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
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
      {preview ? (
        <div className={cn('space-y-3', variant === 'card' ? 'px-5 pb-5' : 'px-4 pb-4')}>
          {preview}
          {open && children}
        </div>
      ) : (
        open && <div className={cn('space-y-3', variant === 'card' ? 'px-5 pb-5' : 'px-4 pb-4')}>{children}</div>
      )}
    </section>
  );
}
