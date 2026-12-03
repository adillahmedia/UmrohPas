import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import type { IncludedTriState } from '../types';
import { cn } from '../utils/cn';

interface Props {
  state: IncludedTriState;
  shadow?: boolean;
  mixed?: boolean;
  label: ReactNode;
  ariaName: string;
  onToggleInclude: () => void;
  onToggleExclude: () => void;
  showStateText?: boolean;
  labelAccessory?: ReactNode;
  trailing?: ReactNode;
}

export function TriStateCheckRow({
  state,
  shadow = false,
  mixed = false,
  label,
  ariaName,
  onToggleInclude,
  onToggleExclude,
  showStateText = false,
  labelAccessory,
  trailing,
}: Props) {
  const isInc = !shadow && state === 'include';
  const isExc = !shadow && state === 'exclude';
  const isShadow = shadow && state !== 'neutral';

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <div
          onClick={onToggleInclude}
          role="button"
          aria-pressed={isInc}
          aria-label={`Wajib ada: ${ariaName}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              onToggleInclude();
            }
          }}
          className="flex min-w-0 flex-1 cursor-pointer select-none items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 text-sm text-slate-700"
        >
          <span
            className={cn(
              'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
              isInc
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : isExc
                  ? 'border-[#962642] bg-[#962642] text-white'
                  : isShadow
                    ? 'border-slate-300 bg-slate-200 text-slate-500'
                    : 'border-slate-300 bg-white',
            )}
          >
            {(isInc || isShadow) && <Check className="h-3 w-3" strokeWidth={3} />}
            {isExc && <X className="h-3 w-3" strokeWidth={3} />}
          </span>
          <span
            className={cn(
              'min-w-0 leading-snug',
              isShadow && 'text-slate-500',
              isExc && 'font-medium text-[#63182b]',
              isInc && 'font-medium text-slate-900',
            )}
          >
            {label}
          </span>
          {showStateText ? (
            <span
              className={cn(
                'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold',
                state === 'include'
                  ? 'bg-emerald-50 text-emerald-800'
                  : state === 'exclude'
                    ? 'bg-[#f3e3e8] text-[#63182b]'
                    : 'bg-slate-100 text-slate-600',
              )}
            >
              {state === 'include' ? 'Wajib ada' : state === 'exclude' ? 'Dilarang ada' : 'Kosong = Bebas'}
            </span>
          ) : (
            isExc &&
            !mixed && (
              <span className="shrink-0 rounded bg-[#f3e3e8] px-1.5 py-0.5 text-[10px] font-semibold text-[#63182b]">
                Dilarang ada
              </span>
            )
          )}
          {mixed && (
            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              Campuran
            </span>
          )}
        </div>
        {labelAccessory}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-pressed={isExc}
          aria-label={`Dilarang ada: ${ariaName}`}
          title={isExc ? `Batalkan larangan ${ariaName}` : `Dilarang ada: ${ariaName}`}
          onClick={onToggleExclude}
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-md border transition',
            isExc
              ? 'border-[#962642] bg-[#962642] text-white hover:bg-[#7e1f37]'
              : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-[#cfa0ad] hover:bg-[#faf2f4] hover:text-[#962642]',
          )}
        >
          <X className="h-3 w-3" strokeWidth={2.75} />
        </button>
        {trailing}
      </div>
    </div>
  );
}
