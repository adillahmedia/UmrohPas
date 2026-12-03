import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, ChevronDown, Lock, Search, Unlock, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { matchSearchOptions } from '../utils/searchMatching';
import { useClickOutside } from './ui';

export interface OptionUnlockChoice {
  label: string;
  onSelect: () => void;
}

export interface Option {
  value: string;
  label: string;
  sublabel?: string;
  searchTerms?: string;
  searchAliases?: string[];
  locked?: boolean;
  lockReason?: string;
  unlockPrompt?: string;
  unlockChoices?: OptionUnlockChoice[];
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
  errorMessage?: string;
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
  errorMessage,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [expandedLockedValue, setExpandedLockedValue] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(
    ref,
    () => {
      setOpen(false);
      setExpandedLockedValue(null);
    },
    open,
  );

  const optionMap = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);

  const searchMatches = useMemo(() => matchSearchOptions(options, query), [options, query]);
  const filtered = useMemo(() => searchMatches.map((match) => match.option), [searchMatches]);
  const fuzzyMatchValues = useMemo(
    () => new Set(searchMatches.filter((match) => match.kind === 'fuzzy').map((match) => match.option.value)),
    [searchMatches],
  );
  const exactMatchCount = useMemo(
    () => searchMatches.filter((match) => match.kind === 'direct').length,
    [searchMatches],
  );
  const firstFuzzyMatch = searchMatches.find((match) => match.kind === 'fuzzy')?.option;

  const availableOptions = useMemo(() => filtered.filter((o) => !o.locked), [filtered]);
  const lockedOptions = useMemo(() => filtered.filter((o) => o.locked), [filtered]);

  const activeSelected = useMemo(
    () => selected.filter((v) => !optionMap.get(v)?.locked),
    [selected, optionMap],
  );
  const shadowSelected = useMemo(
    () => selected.filter((v) => Boolean(optionMap.get(v)?.locked)),
    [selected, optionMap],
  );

  const toggle = (value: string) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  const labelOf = (value: string) => chipLabel?.(value) ?? optionMap.get(value)?.label ?? value;

  const triggerText = () => {
    if (activeSelected.length > 0 && shadowSelected.length > 0) {
      return `${activeSelected.length} dipilih · ${shadowSelected.length} terkunci`;
    }
    if (activeSelected.length > 0) {
      return `${activeSelected.length} dipilih`;
    }
    if (shadowSelected.length > 0) {
      return `${shadowSelected.length} tersimpan (terkunci)`;
    }
    return placeholder;
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={Boolean(errorMessage)}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition',
          open
            ? 'border-emerald-500 ring-2 ring-emerald-200'
            : errorMessage
              ? 'border-red-400 hover:border-red-500'
              : 'border-slate-300 hover:border-slate-400',
        )}
      >
        <span
          className={cn(
            'truncate',
            activeSelected.length > 0
              ? 'font-medium text-slate-900'
              : shadowSelected.length > 0
                ? 'font-medium text-slate-500'
                : 'text-slate-500',
          )}
        >
          {triggerText()}
        </span>
        <span className="flex items-center gap-1.5">
          {activeSelected.length > 0 && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
              {activeSelected.length}
            </span>
          )}
          {shadowSelected.length > 0 && (
            <span
              title="Pilihan tersimpan sementara (terkunci)"
              className="rounded-full bg-slate-400 px-2 py-0.5 text-[11px] font-semibold text-white"
            >
              {shadowSelected.length}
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
          {query.trim() && exactMatchCount === 0 && firstFuzzyMatch && (
            <p role="status" className="border-b border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Tidak ada ejaan persis. Mungkin maksud Anda: <strong>{firstFuzzyMatch.label}</strong>
              {firstFuzzyMatch.sublabel && <> — {firstFuzzyMatch.sublabel}</>}?
            </p>
          )}
          <ul role="listbox" aria-multiselectable className="max-h-72 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-4 text-center text-sm text-slate-500">Tidak ditemukan</li>
            )}

            {availableOptions.map((o) => {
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
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                        checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white',
                      )}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="block truncate text-sm font-medium text-slate-800">{o.label}</span>
                        {fuzzyMatchValues.has(o.value) && (
                          <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                            Saran ejaan
                          </span>
                        )}
                      </span>
                      {o.sublabel && <span className="block truncate text-xs text-slate-500">{o.sublabel}</span>}
                    </span>
                  </button>
                </li>
              );
            })}

            {lockedOptions.length > 0 && (
              <>
                <li
                  role="presentation"
                  className="sticky top-0 border-y border-slate-100 bg-slate-50/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 backdrop-blur"
                >
                  Tidak tersedia untuk pilihan saat ini
                </li>
                {lockedOptions.map((o) => {
                  const shadowChecked = selected.includes(o.value);
                  const hasUnlock = Boolean(o.unlockChoices && o.unlockChoices.length > 0);
                  const isPromptOpen = expandedLockedValue === o.value;

                  return (
                    <li
                      key={o.value}
                      role="option"
                      aria-selected={shadowChecked}
                      aria-disabled="true"
                      className="border-b border-slate-50 last:border-b-0"
                    >
                      <div className="flex w-full items-center gap-3 px-3 py-2 hover:bg-slate-50/80">
                        {shadowChecked ? (
                          <button
                            type="button"
                            onClick={() => toggle(o.value)}
                            title="Hapus centang bayangan (shadow check)"
                            aria-label={`Hapus pilihan tersimpan ${o.label}`}
                            className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-400 bg-slate-400 text-white transition hover:border-slate-500 hover:bg-slate-500"
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => hasUnlock && setExpandedLockedValue(isPromptOpen ? null : o.value)}
                            aria-label={`${o.label} terkunci`}
                            className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-100 text-slate-400"
                          >
                            <Lock className="h-2.5 w-2.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => hasUnlock && setExpandedLockedValue(isPromptOpen ? null : o.value)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-medium text-slate-400 line-through">
                              {o.label}
                            </span>
                            {shadowChecked && (
                              <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                Tersimpan
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-xs text-amber-700/90">
                            {o.lockReason ?? o.sublabel}
                          </span>
                        </button>

                        {hasUnlock && (
                          <button
                            type="button"
                            onClick={() => setExpandedLockedValue(isPromptOpen ? null : o.value)}
                            className={cn(
                              'shrink-0 inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold transition',
                              isPromptOpen
                                ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                            )}
                          >
                            <Unlock className="h-2.5 w-2.5" /> Buka
                          </button>
                        )}
                      </div>

                      {isPromptOpen && o.unlockChoices && o.unlockChoices.length > 0 && (
                        <div className="mx-3 mb-2 rounded-md border border-emerald-200 bg-emerald-50/70 px-2.5 py-2 text-xs">
                          {o.unlockPrompt && (
                            <p className="mb-1.5 font-medium text-slate-700">{o.unlockPrompt}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {o.unlockChoices.map((choice) => (
                              <button
                                key={choice.label}
                                type="button"
                                onClick={() => {
                                  choice.onSelect();
                                  setExpandedLockedValue(null);
                                }}
                                className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                              >
                                {choice.label}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setExpandedLockedValue(null)}
                              className="px-1.5 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-700"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </>
            )}
          </ul>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-2 text-xs">
            <span className="text-slate-500">
              {activeSelected.length} aktif
              {shadowSelected.length > 0 ? ` · ${shadowSelected.length} terkunci` : ''}
            </span>
            <div className="flex gap-3">
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="font-medium text-slate-600 hover:text-slate-900"
                >
                  Hapus semua
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setExpandedLockedValue(null);
                }}
                className="font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {errorMessage}
        </p>
      )}

      {showChips && selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((v) => {
            const opt = optionMap.get(v);
            const isLocked = Boolean(opt?.locked);
            const primaryUnlock = opt?.unlockChoices?.[0];

            if (isLocked) {
              return (
                <span
                  key={v}
                  title={opt?.lockReason ? `${opt.lockReason} (tersimpan sebagai shadow check)` : undefined}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-300 bg-slate-100 py-1 pl-2 pr-1.5 text-xs font-medium text-slate-500"
                >
                  <Lock className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate line-through">{labelOf(v)}</span>
                  {primaryUnlock && (
                    <button
                      type="button"
                      onClick={primaryUnlock.onSelect}
                      title={primaryUnlock.label}
                      className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-emerald-700"
                    >
                      Buka
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggle(v)}
                    aria-label={`Hapus ${labelOf(v)}`}
                    className="rounded p-0.5 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            }

            return (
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
            );
          })}
        </div>
      )}
    </div>
  );
}
