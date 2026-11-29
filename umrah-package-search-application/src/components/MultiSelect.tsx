import { useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { useClickOutside } from './ui';

export interface Option {
  value: string;
  label: string;
  sublabel?: string;
}

interface Props {
  options: Option[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  showChips?: boolean;
  chipLabel?: (value: string) => string;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder,
  searchPlaceholder = 'Cari...',
  searchable = true,
  showChips = true,
  chipLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => `${o.label} ${o.sublabel ?? ''}`.toLowerCase().includes(q));
  }, [options, query]);

  const toggle = (value: string) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  const labelOf = (value: string) => chipLabel?.(value) ?? options.find((o) => o.value === value)?.label ?? value;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition',
          open ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-300 hover:border-slate-400',
        )}
      >
        <span className={cn('truncate', selected.length ? 'font-medium text-slate-900' : 'text-slate-500')}>
          {selected.length ? `${selected.length} dipilih` : placeholder}
        </span>
        <span className="flex items-center gap-2">
          {selected.length > 0 && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
              {selected.length}
            </span>
          )}
          <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform', open && 'rotate-180')} />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          {searchable && (
            <div className="relative border-b border-slate-100 p-2">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          )}
          <ul role="listbox" aria-multiselectable className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 && <li className="px-3 py-4 text-center text-sm text-slate-500">Tidak ditemukan</li>}
            {filtered.map((o) => {
              const checked = selected.includes(o.value);
              return (
                <li key={o.value} role="option" aria-selected={checked}>
                  <button
                    type="button"
                    onClick={() => toggle(o.value)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
                  >
                    <span
                      className={cn(
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                        checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300',
                      )}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-800">{o.label}</span>
                      {o.sublabel && <span className="block truncate text-xs text-slate-500">{o.sublabel}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-2 text-xs">
            <span className="text-slate-500">{selected.length} dipilih</span>
            <div className="flex gap-3">
              {selected.length > 0 && (
                <button type="button" onClick={() => onChange([])} className="font-medium text-slate-600 hover:text-slate-900">
                  Hapus semua
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} className="font-semibold text-emerald-700 hover:text-emerald-800">
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {showChips && selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((v) => (
            <span
              key={v}
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-emerald-800"
            >
              <span className="truncate">{labelOf(v)}</span>
              <button
                type="button"
                onClick={() => toggle(v)}
                aria-label={`Hapus ${labelOf(v)}`}
                className="rounded p-0.5 hover:bg-emerald-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
