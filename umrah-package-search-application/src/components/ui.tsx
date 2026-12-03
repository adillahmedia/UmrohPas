import { useEffect, useRef, useState, type RefObject } from 'react';
import { Check, Info } from 'lucide-react';
import { cn } from '../utils/cn';

export function useClickOutside(ref: RefObject<HTMLElement | null>, handler: () => void, active = true) {
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handler();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, handler, active]);
}

interface CheckboxProps {
  checked: boolean;
  shadow?: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}

export function Checkbox({ checked, shadow = false, onChange, label, description, className }: CheckboxProps) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 select-none', className)}>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        className={cn(
          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
          'peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-300',
          checked
            ? shadow
              ? 'border-slate-400 bg-slate-400 text-white'
              : 'border-emerald-600 bg-emerald-600 text-white'
            : 'border-slate-300 bg-white',
        )}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm font-medium', shadow ? 'text-slate-500' : 'text-slate-800')}>{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </label>
  );
}

interface InfoPopoverProps {
  text: string;
  ariaLabel?: string;
  align?: 'left' | 'right' | 'center';
  buttonClassName?: string;
  iconClassName?: string;
}

export function InfoPopover({
  text,
  ariaLabel = 'Informasi tambahan',
  align = 'left',
  buttonClassName,
  iconClassName,
}: InfoPopoverProps) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const visible = pinned || hovered;

  useClickOutside(ref, () => setPinned(false), pinned);

  return (
    <span
      ref={ref}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={visible}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPinned((p) => !p);
        }}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className={cn(
          'inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300',
          buttonClassName,
        )}
      >
        <Info className={cn('h-3.5 w-3.5', iconClassName)} />
      </button>
      {visible && (
        <span
          role="tooltip"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className={cn(
            ' absolute bottom-full z-50 mb-2 w-72 whitespace-pre-line rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 text-left text-[11px] font-normal leading-relaxed text-white shadow-lg',
            align === 'left' && 'left-0',
            align === 'right' && 'right-0',
            align === 'center' && 'left-1/2 -translate-x-1/2',
          )}
        >
          {text}
        </span>
      )}
    </span>
  );
}
