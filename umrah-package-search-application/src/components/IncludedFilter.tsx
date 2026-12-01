import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, ChevronDown, Search, X } from 'lucide-react';
import { includedFlatItems, type IncludedFlatOption } from '../data/constants';
import type {
  IncludedFilterValue,
  IncludedFlatKey,
  IncludedSegment,
  IncludedTriState,
} from '../types';
import { cn } from '../utils/cn';
import {
  defaultIncludedFilter,
  describeIncludedFilter,
  hasNonUmumInclude,
  includedSegmentState,
  normalizeIncludedFilter,
  perlengkapanGroupState,
  seragamGroupState,
  tasPortabelGroupState,
  utilitasLainGroupState,
} from '../utils/filters';
import { Checkbox, InfoPopover } from './ui';

interface Props {
  value: IncludedFilterValue;
  onChange: (next: IncludedFilterValue) => void;
}

const segments: { mode: IncludedSegment; label: string }[] = [
  { mode: 'umum', label: 'Umum' },
  { mode: 'khusus', label: 'Khusus' },
  { mode: 'trending', label: 'Trending' },
];

interface TabsProps {
  value: IncludedFilterValue;
  onSelectMode: (mode: IncludedSegment) => void;
  expanded?: boolean;
}

export function IncludedModeTabs({ value, onSelectMode, expanded = true }: TabsProps) {
  const current = normalizeIncludedFilter(value);

  return (
    <div role="tablist" className="grid grid-cols-3 rounded-lg bg-slate-100 p-1">
      {segments.map((s) => {
        const isCurrent = current.mode === s.mode;
        const isHighlighted = expanded && isCurrent;
        const segState = includedSegmentState(current, s.mode);
        const active = segState.hasInclude || segState.hasExclude;
        const isSavedCollapsed = !expanded && active;

        return (
          <button
            key={s.mode}
            role="tab"
            type="button"
            aria-selected={isHighlighted}
            onClick={() => onSelectMode(s.mode)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition',
              isHighlighted
                ? 'bg-white text-slate-900 shadow-sm'
                : isSavedCollapsed
                  ? segState.hasExclude && !segState.hasInclude
                    ? 'bg-[#faf2f4] text-[#63182b] ring-1 ring-[#cfa0ad]'
                    : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                  : 'text-slate-600 hover:bg-white/70 hover:text-slate-900',
            )}
          >
            <span>{s.label}</span>
            {segState.hasInclude && (
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
            {segState.hasExclude && (
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#962642]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

function TriStateLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
      <span className="inline-flex items-center gap-1">
        <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-emerald-600 text-white">
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
        <span>Wajib ada</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-[#962642] text-white">
          <X className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
        <span>Tanpa (klik tombol ✕ di kanan)</span>
      </span>
    </div>
  );
}

function FlatPillGrid({
  items,
  selected,
  excluded,
  onToggleInclude,
  onToggleExclude,
}: {
  items: IncludedFlatOption[];
  selected: IncludedFlatKey[];
  excluded: IncludedFlatKey[];
  onToggleInclude: (key: IncludedFlatKey) => void;
  onToggleExclude: (key: IncludedFlatKey) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => {
        const isInc = selected.includes(item.key);
        const isExc = excluded.includes(item.key);
        const allowExclude = item.segment !== 'umum';

        if (!allowExclude) {
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={isInc}
              onClick={() => onToggleInclude(item.key)}
              className={cn(
                'flex items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-semibold transition',
                isInc
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
              )}
            >
              <span
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                  isInc ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white',
                )}
              >
                {isInc && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        }

        return (
          <div
            key={item.key}
            className={cn(
              'flex items-center rounded-md border transition',
              isInc
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : isExc
                  ? 'border-[#cfa0ad] bg-[#faf2f4] text-[#63182b]'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
            )}
          >
            <button
              type="button"
              aria-pressed={isInc}
              onClick={() => onToggleInclude(item.key)}
              className="flex min-w-0 flex-1 items-center gap-2 py-2 pl-2.5 pr-1 text-left text-xs font-semibold"
            >
              <span
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                  isInc
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : isExc
                      ? 'border-[#962642] bg-[#962642] text-white'
                      : 'border-slate-300 bg-white',
                )}
              >
                {isInc && <Check className="h-3 w-3" strokeWidth={3} />}
                {isExc && <X className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className="min-w-0 truncate">
                {isExc ? `Tanpa ${item.label}` : item.label}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={isExc}
              aria-label={`Tanpa ${item.label}`}
              title={isExc ? `Batalkan Tanpa ${item.label}` : `Kecualikan (Tanpa ${item.label})`}
              onClick={() => onToggleExclude(item.key)}
              className={cn(
                'mr-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded transition',
                isExc
                  ? 'bg-[#962642] text-white hover:bg-[#7e1f37]'
                  : 'text-slate-400 hover:bg-[#f3e3e8] hover:text-[#962642]',
              )}
            >
              <X className="h-3 w-3" strokeWidth={2.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function TriStateCheckRow({
  state,
  shadow = false,
  mixed = false,
  label,
  ariaName,
  onToggleInclude,
  onToggleExclude,
  trailing,
}: {
  state: IncludedTriState;
  shadow?: boolean;
  mixed?: boolean;
  label: ReactNode;
  ariaName: string;
  onToggleInclude: () => void;
  onToggleExclude: () => void;
  trailing?: ReactNode;
}) {
  const isInc = !shadow && state === 'include';
  const isExc = !shadow && state === 'exclude';
  const isShadow = shadow && state !== 'neutral';

  return (
    <div className="flex items-center justify-between gap-2">
      <div
        onClick={onToggleInclude}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            onToggleInclude();
          }
        }}
        className="flex min-w-0 flex-1 cursor-pointer select-none items-center gap-2.5 text-sm text-slate-700"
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
        {isExc && !mixed && (
          <span className="shrink-0 rounded bg-[#f3e3e8] px-1.5 py-0.5 text-[10px] font-semibold text-[#63182b]">
            Tanpa
          </span>
        )}
        {mixed && (
          <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
            Campuran
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-pressed={isExc}
          aria-label={`Tanpa ${ariaName}`}
          title={isExc ? `Batalkan Tanpa ${ariaName}` : `Kecualikan (Tanpa ${ariaName})`}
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

function KhususGroup({
  value,
  onChange,
  forceExpand = false,
}: {
  value: IncludedFilterValue;
  onChange: (patch: Partial<IncludedFilterValue>) => void;
  forceExpand?: boolean;
}) {
  const [equipOpen, setEquipOpen] = useState(false);
  const [seragamOpen, setSeragamOpen] = useState(false);
  const [utilitasOpen, setUtilitasOpen] = useState(false);
  const [tasPortabelOpen, setTasPortabelOpen] = useState(false);
  const [mealOpen, setMealOpen] = useState(false);

  useEffect(() => {
    if (value.perlengkapan || forceExpand) setEquipOpen(true);
  }, [value.perlengkapan, forceExpand]);

  useEffect(() => {
    if (value.seragam || forceExpand) setSeragamOpen(true);
  }, [value.seragam, forceExpand]);

  useEffect(() => {
    if (value.utilitasLain || forceExpand) setUtilitasOpen(true);
  }, [value.utilitasLain, forceExpand]);

  useEffect(() => {
    if (value.tasPortabel || forceExpand) setTasPortabelOpen(true);
  }, [value.tasPortabel, forceExpand]);

  useEffect(() => {
    if (value.makan || forceExpand) setMealOpen(true);
  }, [value.makan, forceExpand]);

  // --- Perlengkapan parent & child states ---
  const equipParentState = perlengkapanGroupState(value);
  const equipMixed =
    value.perlengkapan &&
    perlengkapanGroupState(value) === 'include' &&
    [
      value.koperBesar,
      value.koperKabin,
      seragamGroupState(value),
      utilitasLainGroupState(value),
    ].some((s) => s === 'exclude');
  const equipAllExc = value.perlengkapan && equipParentState === 'exclude';

  const seragamParentState = seragamGroupState(value);
  const seragamMixed =
    value.seragam &&
    seragamParentState === 'include' &&
    [value.seragamBatik, value.seragamGamis, value.seragamRompi, value.seragamJaket].some(
      (s) => s === 'exclude',
    );
  const seragamAllExc = value.seragam && seragamParentState === 'exclude';

  const utilitasParentState = utilitasLainGroupState(value);
  const utilitasMixed =
    value.utilitasLain &&
    utilitasParentState === 'include' &&
    [
      value.bantalLeher,
      value.syal,
      tasPortabelGroupState(value),
      value.bukuTuntunan,
      value.mukenaAkhwat,
    ].some((s) => s === 'exclude');
  const utilitasAllExc = value.utilitasLain && utilitasParentState === 'exclude';

  const tasParentState = tasPortabelGroupState(value);
  const tasMixed =
    value.tasPortabel &&
    tasParentState === 'include' &&
    [value.tasMultifungsi, value.tasSandal, value.ranselPremium].some(
      (s) => s === 'exclude',
    );
  const tasAllExc = value.tasPortabel && tasParentState === 'exclude';

  const allSeragamInclude = {
    seragamBatik: 'include' as const,
    seragamGamis: 'include' as const,
    seragamRompi: 'include' as const,
    seragamJaket: 'include' as const,
  };
  const allSeragamExclude = {
    seragamBatik: 'exclude' as const,
    seragamGamis: 'exclude' as const,
    seragamRompi: 'exclude' as const,
    seragamJaket: 'exclude' as const,
  };
  const allTasInclude = {
    tasMultifungsi: 'include' as const,
    tasSandal: 'include' as const,
    ranselPremium: 'include' as const,
  };
  const allTasExclude = {
    tasMultifungsi: 'exclude' as const,
    tasSandal: 'exclude' as const,
    ranselPremium: 'exclude' as const,
  };

  const toggleEquipParentInclude = () => {
    if (!value.perlengkapan || equipAllExc) {
      setEquipOpen(true);
      setSeragamOpen(true);
      setUtilitasOpen(true);
      setTasPortabelOpen(true);
      onChange({
        perlengkapan: true,
        koperBesar: 'include',
        koperKabin: 'include',
        seragam: true,
        ...allSeragamInclude,
        utilitasLain: true,
        bantalLeher: 'include',
        syal: 'include',
        tasPortabel: true,
        ...allTasInclude,
        bukuTuntunan: 'include',
        mukenaAkhwat: 'include',
      });
    } else {
      onChange({
        perlengkapan: false,
        koperBesar: value.koperBesar === 'include' ? 'include' : 'neutral',
        koperKabin: value.koperKabin === 'include' ? 'include' : 'neutral',
        seragam: false,
        seragamBatik: value.seragamBatik === 'include' ? 'include' : 'neutral',
        seragamGamis: value.seragamGamis === 'include' ? 'include' : 'neutral',
        seragamRompi: value.seragamRompi === 'include' ? 'include' : 'neutral',
        seragamJaket: value.seragamJaket === 'include' ? 'include' : 'neutral',
        utilitasLain: false,
        bantalLeher: value.bantalLeher === 'include' ? 'include' : 'neutral',
        syal: value.syal === 'include' ? 'include' : 'neutral',
        tasPortabel: false,
        tasMultifungsi: value.tasMultifungsi === 'include' ? 'include' : 'neutral',
        tasSandal: value.tasSandal === 'include' ? 'include' : 'neutral',
        ranselPremium: value.ranselPremium === 'include' ? 'include' : 'neutral',
        bukuTuntunan: value.bukuTuntunan === 'include' ? 'include' : 'neutral',
        mukenaAkhwat: value.mukenaAkhwat === 'include' ? 'include' : 'neutral',
      });
    }
  };

  const toggleEquipParentExclude = () => {
    const allDirectExclude =
      value.perlengkapan &&
      value.koperBesar === 'exclude' &&
      value.koperKabin === 'exclude' &&
      seragamAllExc &&
      utilitasAllExc;
    if (allDirectExclude) {
      onChange({
        perlengkapan: false,
        koperBesar: 'include',
        koperKabin: 'include',
        seragam: false,
        ...allSeragamInclude,
        utilitasLain: false,
        bantalLeher: 'include',
        syal: 'include',
        tasPortabel: false,
        ...allTasInclude,
        bukuTuntunan: 'include',
        mukenaAkhwat: 'include',
      });
    } else {
      setEquipOpen(true);
      setSeragamOpen(true);
      setUtilitasOpen(true);
      setTasPortabelOpen(true);
      onChange({
        perlengkapan: true,
        koperBesar: 'exclude',
        koperKabin: 'exclude',
        seragam: true,
        ...allSeragamExclude,
        utilitasLain: true,
        bantalLeher: 'exclude',
        syal: 'exclude',
        tasPortabel: true,
        ...allTasExclude,
        bukuTuntunan: 'exclude',
        mukenaAkhwat: 'exclude',
      });
    }
  };

  const toggleEquipLeafInclude = (field: 'koperBesar' | 'koperKabin') => {
    if (!value.perlengkapan) {
      onChange({ perlengkapan: true, [field]: 'include' });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'include' ? 'neutral' : 'include';
    const next = {
      koperBesar: field === 'koperBesar' ? nextState : value.koperBesar,
      koperKabin: field === 'koperKabin' ? nextState : value.koperKabin,
    };
    const anyLeft =
      next.koperBesar !== 'neutral' ||
      next.koperKabin !== 'neutral' ||
      seragamGroupState(value) !== 'neutral' ||
      utilitasLainGroupState(value) !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true }
        : {
            perlengkapan: false,
            koperBesar: 'include',
            koperKabin: 'include',
            seragam: false,
            ...allSeragamInclude,
            utilitasLain: false,
            bantalLeher: 'include',
            syal: 'include',
            tasPortabel: false,
            ...allTasInclude,
            bukuTuntunan: 'include',
            mukenaAkhwat: 'include',
          },
    );
  };

  const toggleEquipLeafExclude = (field: 'koperBesar' | 'koperKabin') => {
    if (!value.perlengkapan) {
      onChange({
        perlengkapan: true,
        koperBesar: field === 'koperBesar' ? 'exclude' : 'neutral',
        koperKabin: field === 'koperKabin' ? 'exclude' : 'neutral',
      });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'exclude' ? 'neutral' : 'exclude';
    const next = {
      koperBesar: field === 'koperBesar' ? nextState : value.koperBesar,
      koperKabin: field === 'koperKabin' ? nextState : value.koperKabin,
    };
    const anyLeft =
      next.koperBesar !== 'neutral' ||
      next.koperKabin !== 'neutral' ||
      seragamGroupState(value) !== 'neutral' ||
      utilitasLainGroupState(value) !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true }
        : {
            perlengkapan: false,
            koperBesar: 'include',
            koperKabin: 'include',
            seragam: false,
            ...allSeragamInclude,
            utilitasLain: false,
            bantalLeher: 'include',
            syal: 'include',
            tasPortabel: false,
            ...allTasInclude,
            bukuTuntunan: 'include',
            mukenaAkhwat: 'include',
          },
    );
  };

  // --- Seragam group toggles ---
  const toggleSeragamParentInclude = () => {
    if (!value.seragam || seragamAllExc) {
      setSeragamOpen(true);
      onChange({ perlengkapan: true, seragam: true, ...allSeragamInclude });
    } else {
      onChange({
        seragam: false,
        seragamBatik: value.seragamBatik === 'include' ? 'include' : 'neutral',
        seragamGamis: value.seragamGamis === 'include' ? 'include' : 'neutral',
        seragamRompi: value.seragamRompi === 'include' ? 'include' : 'neutral',
        seragamJaket: value.seragamJaket === 'include' ? 'include' : 'neutral',
      });
    }
  };

  const toggleSeragamParentExclude = () => {
    if (value.seragam && seragamAllExc) {
      onChange({ seragam: false, ...allSeragamInclude });
    } else {
      setSeragamOpen(true);
      onChange({ perlengkapan: true, seragam: true, ...allSeragamExclude });
    }
  };

  const toggleSeragamChildInclude = (
    field: 'seragamBatik' | 'seragamGamis' | 'seragamRompi' | 'seragamJaket',
  ) => {
    if (!value.seragam) {
      onChange({ perlengkapan: true, seragam: true, [field]: 'include' });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'include' ? 'neutral' : 'include';
    const next = {
      seragamBatik: field === 'seragamBatik' ? nextState : value.seragamBatik,
      seragamGamis: field === 'seragamGamis' ? nextState : value.seragamGamis,
      seragamRompi: field === 'seragamRompi' ? nextState : value.seragamRompi,
      seragamJaket: field === 'seragamJaket' ? nextState : value.seragamJaket,
    };
    const anyLeft =
      next.seragamBatik !== 'neutral' ||
      next.seragamGamis !== 'neutral' ||
      next.seragamRompi !== 'neutral' ||
      next.seragamJaket !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true, seragam: true }
        : { seragam: false, ...allSeragamInclude },
    );
  };

  const toggleSeragamChildExclude = (
    field: 'seragamBatik' | 'seragamGamis' | 'seragamRompi' | 'seragamJaket',
  ) => {
    if (!value.seragam) {
      onChange({
        perlengkapan: true,
        seragam: true,
        seragamBatik: field === 'seragamBatik' ? 'exclude' : 'neutral',
        seragamGamis: field === 'seragamGamis' ? 'exclude' : 'neutral',
        seragamRompi: field === 'seragamRompi' ? 'exclude' : 'neutral',
        seragamJaket: field === 'seragamJaket' ? 'exclude' : 'neutral',
      });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'exclude' ? 'neutral' : 'exclude';
    const next = {
      seragamBatik: field === 'seragamBatik' ? nextState : value.seragamBatik,
      seragamGamis: field === 'seragamGamis' ? nextState : value.seragamGamis,
      seragamRompi: field === 'seragamRompi' ? nextState : value.seragamRompi,
      seragamJaket: field === 'seragamJaket' ? nextState : value.seragamJaket,
    };
    const anyLeft =
      next.seragamBatik !== 'neutral' ||
      next.seragamGamis !== 'neutral' ||
      next.seragamRompi !== 'neutral' ||
      next.seragamJaket !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true, seragam: true }
        : { seragam: false, ...allSeragamInclude },
    );
  };

  // --- Utilitas Lain group toggles ---
  const toggleUtilitasParentInclude = () => {
    if (!value.utilitasLain || utilitasAllExc) {
      setUtilitasOpen(true);
      setTasPortabelOpen(true);
      onChange({
        perlengkapan: true,
        utilitasLain: true,
        bantalLeher: 'include',
        syal: 'include',
        tasPortabel: true,
        ...allTasInclude,
        bukuTuntunan: 'include',
        mukenaAkhwat: 'include',
      });
    } else {
      onChange({
        utilitasLain: false,
        bantalLeher: value.bantalLeher === 'include' ? 'include' : 'neutral',
        syal: value.syal === 'include' ? 'include' : 'neutral',
        tasPortabel: false,
        tasMultifungsi: value.tasMultifungsi === 'include' ? 'include' : 'neutral',
        tasSandal: value.tasSandal === 'include' ? 'include' : 'neutral',
        ranselPremium: value.ranselPremium === 'include' ? 'include' : 'neutral',
        bukuTuntunan: value.bukuTuntunan === 'include' ? 'include' : 'neutral',
        mukenaAkhwat: value.mukenaAkhwat === 'include' ? 'include' : 'neutral',
      });
    }
  };

  const toggleUtilitasParentExclude = () => {
    const allUtilitasExclude =
      value.utilitasLain &&
      value.bantalLeher === 'exclude' &&
      value.syal === 'exclude' &&
      tasAllExc &&
      value.bukuTuntunan === 'exclude' &&
      value.mukenaAkhwat === 'exclude';
    if (allUtilitasExclude) {
      onChange({
        utilitasLain: false,
        bantalLeher: 'include',
        syal: 'include',
        tasPortabel: false,
        ...allTasInclude,
        bukuTuntunan: 'include',
        mukenaAkhwat: 'include',
      });
    } else {
      setUtilitasOpen(true);
      setTasPortabelOpen(true);
      onChange({
        perlengkapan: true,
        utilitasLain: true,
        bantalLeher: 'exclude',
        syal: 'exclude',
        tasPortabel: true,
        ...allTasExclude,
        bukuTuntunan: 'exclude',
        mukenaAkhwat: 'exclude',
      });
    }
  };

  const toggleUtilitasLeafInclude = (
    field: 'bantalLeher' | 'syal' | 'bukuTuntunan' | 'mukenaAkhwat',
  ) => {
    if (!value.utilitasLain) {
      onChange({ perlengkapan: true, utilitasLain: true, [field]: 'include' });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'include' ? 'neutral' : 'include';
    const next = {
      bantalLeher: field === 'bantalLeher' ? nextState : value.bantalLeher,
      syal: field === 'syal' ? nextState : value.syal,
      bukuTuntunan: field === 'bukuTuntunan' ? nextState : value.bukuTuntunan,
      mukenaAkhwat: field === 'mukenaAkhwat' ? nextState : value.mukenaAkhwat,
    };
    const anyLeft =
      next.bantalLeher !== 'neutral' ||
      next.syal !== 'neutral' ||
      tasPortabelGroupState(value) !== 'neutral' ||
      next.bukuTuntunan !== 'neutral' ||
      next.mukenaAkhwat !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true, utilitasLain: true }
        : {
            utilitasLain: false,
            bantalLeher: 'include',
            syal: 'include',
            tasPortabel: false,
            ...allTasInclude,
            bukuTuntunan: 'include',
            mukenaAkhwat: 'include',
          },
    );
  };

  const toggleUtilitasLeafExclude = (
    field: 'bantalLeher' | 'syal' | 'bukuTuntunan' | 'mukenaAkhwat',
  ) => {
    if (!value.utilitasLain) {
      onChange({
        perlengkapan: true,
        utilitasLain: true,
        bantalLeher: field === 'bantalLeher' ? 'exclude' : 'neutral',
        syal: field === 'syal' ? 'exclude' : 'neutral',
        bukuTuntunan: field === 'bukuTuntunan' ? 'exclude' : 'neutral',
        mukenaAkhwat: field === 'mukenaAkhwat' ? 'exclude' : 'neutral',
      });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'exclude' ? 'neutral' : 'exclude';
    const next = {
      bantalLeher: field === 'bantalLeher' ? nextState : value.bantalLeher,
      syal: field === 'syal' ? nextState : value.syal,
      bukuTuntunan: field === 'bukuTuntunan' ? nextState : value.bukuTuntunan,
      mukenaAkhwat: field === 'mukenaAkhwat' ? nextState : value.mukenaAkhwat,
    };
    const anyLeft =
      next.bantalLeher !== 'neutral' ||
      next.syal !== 'neutral' ||
      tasPortabelGroupState(value) !== 'neutral' ||
      next.bukuTuntunan !== 'neutral' ||
      next.mukenaAkhwat !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true, utilitasLain: true }
        : {
            utilitasLain: false,
            bantalLeher: 'include',
            syal: 'include',
            tasPortabel: false,
            ...allTasInclude,
            bukuTuntunan: 'include',
            mukenaAkhwat: 'include',
          },
    );
  };

  // --- Tas Portabel subgroup toggles ---
  const toggleTasParentInclude = () => {
    if (!value.tasPortabel || tasAllExc) {
      setTasPortabelOpen(true);
      onChange({ perlengkapan: true, utilitasLain: true, tasPortabel: true, ...allTasInclude });
    } else {
      onChange({
        tasPortabel: false,
        tasMultifungsi: value.tasMultifungsi === 'include' ? 'include' : 'neutral',
        tasSandal: value.tasSandal === 'include' ? 'include' : 'neutral',
        ranselPremium: value.ranselPremium === 'include' ? 'include' : 'neutral',
      });
    }
  };

  const toggleTasParentExclude = () => {
    if (value.tasPortabel && tasAllExc) {
      onChange({ tasPortabel: false, ...allTasInclude });
    } else {
      setTasPortabelOpen(true);
      onChange({ perlengkapan: true, utilitasLain: true, tasPortabel: true, ...allTasExclude });
    }
  };

  const toggleTasChildInclude = (
    field: 'tasMultifungsi' | 'tasSandal' | 'ranselPremium',
  ) => {
    if (!value.tasPortabel) {
      onChange({ perlengkapan: true, utilitasLain: true, tasPortabel: true, [field]: 'include' });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'include' ? 'neutral' : 'include';
    const next = {
      tasMultifungsi: field === 'tasMultifungsi' ? nextState : value.tasMultifungsi,
      tasSandal: field === 'tasSandal' ? nextState : value.tasSandal,
      ranselPremium: field === 'ranselPremium' ? nextState : value.ranselPremium,
    };
    const anyLeft =
      next.tasMultifungsi !== 'neutral' ||
      next.tasSandal !== 'neutral' ||
      next.ranselPremium !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true, utilitasLain: true, tasPortabel: true }
        : { tasPortabel: false, ...allTasInclude },
    );
  };

  const toggleTasChildExclude = (
    field: 'tasMultifungsi' | 'tasSandal' | 'ranselPremium',
  ) => {
    if (!value.tasPortabel) {
      onChange({
        perlengkapan: true,
        utilitasLain: true,
        tasPortabel: true,
        tasMultifungsi: field === 'tasMultifungsi' ? 'exclude' : 'neutral',
        tasSandal: field === 'tasSandal' ? 'exclude' : 'neutral',
        ranselPremium: field === 'ranselPremium' ? 'exclude' : 'neutral',
      });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'exclude' ? 'neutral' : 'exclude';
    const next = {
      tasMultifungsi: field === 'tasMultifungsi' ? nextState : value.tasMultifungsi,
      tasSandal: field === 'tasSandal' ? nextState : value.tasSandal,
      ranselPremium: field === 'ranselPremium' ? nextState : value.ranselPremium,
    };
    const anyLeft =
      next.tasMultifungsi !== 'neutral' ||
      next.tasSandal !== 'neutral' ||
      next.ranselPremium !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, perlengkapan: true, utilitasLain: true, tasPortabel: true }
        : { tasPortabel: false, ...allTasInclude },
    );
  };

  // --- Makan parent & child states ---
  const mealChildren = [value.makanFullBoard, value.makanSpesifik];
  const mealHasInc = value.makan && mealChildren.some((s) => s === 'include');
  const mealHasExc = value.makan && mealChildren.some((s) => s === 'exclude');
  const mealAllExc =
    value.makan &&
    mealChildren.every((s) => s === 'exclude' || s === 'neutral') &&
    mealHasExc;
  const mealParentState: IncludedTriState = !value.makan
    ? 'neutral'
    : mealAllExc
      ? 'exclude'
      : 'include';
  const mealMixed = mealHasInc && mealHasExc;

  const toggleMealParentInclude = () => {
    if (!value.makan || mealAllExc) {
      setMealOpen(true);
      onChange({
        makan: true,
        makanFullBoard: 'include',
        makanSpesifik: 'include',
      });
    } else {
      onChange({
        makan: false,
        makanFullBoard: value.makanFullBoard === 'include' ? 'include' : 'neutral',
        makanSpesifik: value.makanSpesifik === 'include' ? 'include' : 'neutral',
      });
    }
  };

  const toggleMealParentExclude = () => {
    if (value.makan && mealChildren.every((s) => s === 'exclude')) {
      onChange({
        makan: false,
        makanFullBoard: 'include',
        makanSpesifik: 'include',
      });
    } else {
      setMealOpen(true);
      onChange({
        makan: true,
        makanFullBoard: 'exclude',
        makanSpesifik: 'exclude',
      });
    }
  };

  const toggleMealChildInclude = (field: 'makanFullBoard' | 'makanSpesifik') => {
    if (!value.makan) {
      onChange({ makan: true, [field]: 'include' });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'include' ? 'neutral' : 'include';
    const next = {
      makanFullBoard: field === 'makanFullBoard' ? nextState : value.makanFullBoard,
      makanSpesifik: field === 'makanSpesifik' ? nextState : value.makanSpesifik,
    };
    const anyLeft = next.makanFullBoard !== 'neutral' || next.makanSpesifik !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, makan: true }
        : { makan: false, makanFullBoard: 'include', makanSpesifik: 'include' },
    );
  };

  const toggleMealChildExclude = (field: 'makanFullBoard' | 'makanSpesifik') => {
    if (!value.makan) {
      onChange({
        makan: true,
        makanFullBoard: field === 'makanFullBoard' ? 'exclude' : 'neutral',
        makanSpesifik: field === 'makanSpesifik' ? 'exclude' : 'neutral',
      });
      return;
    }
    const nextState: IncludedTriState = value[field] === 'exclude' ? 'neutral' : 'exclude';
    const next = {
      makanFullBoard: field === 'makanFullBoard' ? nextState : value.makanFullBoard,
      makanSpesifik: field === 'makanSpesifik' ? nextState : value.makanSpesifik,
    };
    const anyLeft = next.makanFullBoard !== 'neutral' || next.makanSpesifik !== 'neutral';
    onChange(
      anyLeft
        ? { ...next, makan: true }
        : { makan: false, makanFullBoard: 'include', makanSpesifik: 'include' },
    );
  };

  // --- Fuel Surcharge ---
  const fuelState: IncludedTriState = value.items.includes('fuel_surcharge')
    ? 'include'
    : value.excludedItems.includes('fuel_surcharge')
      ? 'exclude'
      : 'neutral';

  const toggleFuelInclude = () => {
    if (fuelState === 'include') {
      onChange({ items: value.items.filter((k) => k !== 'fuel_surcharge') });
    } else {
      onChange({
        items: [...value.items.filter((k) => k !== 'fuel_surcharge'), 'fuel_surcharge'],
        excludedItems: value.excludedItems.filter((k) => k !== 'fuel_surcharge'),
      });
    }
  };

  const toggleFuelExclude = () => {
    if (fuelState === 'exclude') {
      onChange({ excludedItems: value.excludedItems.filter((k) => k !== 'fuel_surcharge') });
    } else {
      onChange({
        items: value.items.filter((k) => k !== 'fuel_surcharge'),
        excludedItems: [
          ...value.excludedItems.filter((k) => k !== 'fuel_surcharge'),
          'fuel_surcharge',
        ],
      });
    }
  };

  const equipShadow = !value.perlengkapan;
  const seragamShadow = equipShadow || !value.seragam;
  const utilitasShadow = equipShadow || !value.utilitasLain;
  const tasShadow = utilitasShadow || !value.tasPortabel;
  const mealShadow = !value.makan;

  return (
    <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
      {/* Perlengkapan */}
      <div className="px-3.5 py-2.5">
        <TriStateCheckRow
          state={equipParentState}
          mixed={equipMixed}
          label="Perlengkapan"
          ariaName="Perlengkapan"
          onToggleInclude={toggleEquipParentInclude}
          onToggleExclude={toggleEquipParentExclude}
          trailing={
            <button
              type="button"
              onClick={() => setEquipOpen((o) => !o)}
              aria-expanded={equipOpen}
              aria-label={
                equipOpen ? 'Ciutkan sub-opsi Perlengkapan' : 'Bentangkan sub-opsi Perlengkapan'
              }
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
            >
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform duration-200', equipOpen && 'rotate-180')}
              />
            </button>
          }
        />
        {equipOpen && (
          <div
            className={cn(
              'mt-2.5 ml-2 space-y-2 border-l-2 pl-3.5',
              equipShadow
                ? 'border-slate-300'
                : equipAllExc
                  ? 'border-[#cfa0ad]'
                  : 'border-emerald-200',
            )}
          >
            <TriStateCheckRow
              state={value.koperBesar}
              shadow={equipShadow}
              label="Koper Besar Bagasi"
              ariaName="Koper Besar Bagasi"
              onToggleInclude={() => toggleEquipLeafInclude('koperBesar')}
              onToggleExclude={() => toggleEquipLeafExclude('koperBesar')}
            />
            <TriStateCheckRow
              state={value.koperKabin}
              shadow={equipShadow}
              label="Koper Kecil Kabin"
              ariaName="Koper Kecil Kabin"
              onToggleInclude={() => toggleEquipLeafInclude('koperKabin')}
              onToggleExclude={() => toggleEquipLeafExclude('koperKabin')}
            />
            {/* Seragam (group) */}
            <div>
              <TriStateCheckRow
                state={seragamParentState}
                shadow={equipShadow}
                mixed={seragamMixed}
                label="Seragam"
                ariaName="Seragam"
                onToggleInclude={toggleSeragamParentInclude}
                onToggleExclude={toggleSeragamParentExclude}
                trailing={
                  <button
                    type="button"
                    onClick={() => setSeragamOpen((o) => !o)}
                    aria-expanded={seragamOpen}
                    aria-label={
                      seragamOpen ? 'Ciutkan sub-opsi Seragam' : 'Bentangkan sub-opsi Seragam'
                    }
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-200',
                        seragamOpen && 'rotate-180',
                      )}
                    />
                  </button>
                }
              />
              {seragamOpen && (
                <div
                  className={cn(
                    'mt-2 ml-2 space-y-2 border-l-2 pl-3.5',
                    seragamShadow
                      ? 'border-slate-300'
                      : seragamAllExc
                        ? 'border-[#cfa0ad]'
                        : 'border-emerald-200',
                  )}
                >
                  <TriStateCheckRow
                    state={value.seragamBatik}
                    shadow={seragamShadow}
                    label="Batik"
                    ariaName="Seragam Batik"
                    onToggleInclude={() => toggleSeragamChildInclude('seragamBatik')}
                    onToggleExclude={() => toggleSeragamChildExclude('seragamBatik')}
                  />
                  <TriStateCheckRow
                    state={value.seragamGamis}
                    shadow={seragamShadow}
                    label="Gamis"
                    ariaName="Seragam Gamis"
                    onToggleInclude={() => toggleSeragamChildInclude('seragamGamis')}
                    onToggleExclude={() => toggleSeragamChildExclude('seragamGamis')}
                  />
                  <TriStateCheckRow
                    state={value.seragamRompi}
                    shadow={seragamShadow}
                    label="Rompi"
                    ariaName="Seragam Rompi"
                    onToggleInclude={() => toggleSeragamChildInclude('seragamRompi')}
                    onToggleExclude={() => toggleSeragamChildExclude('seragamRompi')}
                  />
                  <TriStateCheckRow
                    state={value.seragamJaket}
                    shadow={seragamShadow}
                    label="Jaket"
                    ariaName="Seragam Jaket"
                    onToggleInclude={() => toggleSeragamChildInclude('seragamJaket')}
                    onToggleExclude={() => toggleSeragamChildExclude('seragamJaket')}
                  />
                </div>
              )}
            </div>
            {/* Utilitas Lain (group) */}
            <div>
              <TriStateCheckRow
                state={utilitasParentState}
                shadow={equipShadow}
                mixed={utilitasMixed}
                label="Utilitas Lain"
                ariaName="Utilitas Lain"
                onToggleInclude={toggleUtilitasParentInclude}
                onToggleExclude={toggleUtilitasParentExclude}
                trailing={
                  <button
                    type="button"
                    onClick={() => setUtilitasOpen((o) => !o)}
                    aria-expanded={utilitasOpen}
                    aria-label={
                      utilitasOpen
                        ? 'Ciutkan sub-opsi Utilitas Lain'
                        : 'Bentangkan sub-opsi Utilitas Lain'
                    }
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-200',
                        utilitasOpen && 'rotate-180',
                      )}
                    />
                  </button>
                }
              />
              {utilitasOpen && (
                <div
                  className={cn(
                    'mt-2 ml-2 space-y-2 border-l-2 pl-3.5',
                    utilitasShadow
                      ? 'border-slate-300'
                      : utilitasAllExc
                        ? 'border-[#cfa0ad]'
                        : 'border-emerald-200',
                  )}
                >
                  <TriStateCheckRow
                    state={value.bantalLeher}
                    shadow={utilitasShadow}
                    label="Bantal Leher"
                    ariaName="Bantal Leher"
                    onToggleInclude={() => toggleUtilitasLeafInclude('bantalLeher')}
                    onToggleExclude={() => toggleUtilitasLeafExclude('bantalLeher')}
                  />
                  <TriStateCheckRow
                    state={value.syal}
                    shadow={utilitasShadow}
                    label="Syal"
                    ariaName="Syal"
                    onToggleInclude={() => toggleUtilitasLeafInclude('syal')}
                    onToggleExclude={() => toggleUtilitasLeafExclude('syal')}
                  />
                  {/* Tas Portabel (subgroup) */}
                  <div>
                    <TriStateCheckRow
                      state={tasParentState}
                      shadow={utilitasShadow}
                      mixed={tasMixed}
                      label="Tas Portabel"
                      ariaName="Tas Portabel"
                      onToggleInclude={toggleTasParentInclude}
                      onToggleExclude={toggleTasParentExclude}
                      trailing={
                        <button
                          type="button"
                          onClick={() => setTasPortabelOpen((o) => !o)}
                          aria-expanded={tasPortabelOpen}
                          aria-label={
                            tasPortabelOpen
                              ? 'Ciutkan sub-opsi Tas Portabel'
                              : 'Bentangkan sub-opsi Tas Portabel'
                          }
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                        >
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform duration-200',
                              tasPortabelOpen && 'rotate-180',
                            )}
                          />
                        </button>
                      }
                    />
                    {tasPortabelOpen && (
                      <div
                        className={cn(
                          'mt-2 ml-2 space-y-2 border-l-2 pl-3.5',
                          tasShadow
                            ? 'border-slate-300'
                            : tasAllExc
                              ? 'border-[#cfa0ad]'
                              : 'border-emerald-200',
                        )}
                      >
                        <TriStateCheckRow
                          state={value.tasMultifungsi}
                          shadow={tasShadow}
                          label={
                            <span className="inline-flex items-center gap-1">
                              <span>Tas Multifungsi</span>
                              <InfoPopover
                                text="Jenis Selempang, Jinjing, dan/atau Pinggang"
                                ariaLabel="Info Tas Multifungsi"
                                align="left"
                              />
                            </span>
                          }
                          ariaName="Tas Multifungsi"
                          onToggleInclude={() => toggleTasChildInclude('tasMultifungsi')}
                          onToggleExclude={() => toggleTasChildExclude('tasMultifungsi')}
                        />
                        <TriStateCheckRow
                          state={value.tasSandal}
                          shadow={tasShadow}
                          label={
                            <span className="inline-flex items-center gap-1">
                              <span>Tas Sandal</span>
                              <InfoPopover
                                text="Jenis Pouch, Serut, dan/atau Tote"
                                ariaLabel="Info Tas Sandal"
                                align="left"
                              />
                            </span>
                          }
                          ariaName="Tas Sandal"
                          onToggleInclude={() => toggleTasChildInclude('tasSandal')}
                          onToggleExclude={() => toggleTasChildExclude('tasSandal')}
                        />
                        <TriStateCheckRow
                          state={value.ranselPremium}
                          shadow={tasShadow}
                          label="Ransel Premium"
                          ariaName="Ransel Premium"
                          onToggleInclude={() => toggleTasChildInclude('ranselPremium')}
                          onToggleExclude={() => toggleTasChildExclude('ranselPremium')}
                        />
                      </div>
                    )}
                  </div>
                  <TriStateCheckRow
                    state={value.bukuTuntunan}
                    shadow={utilitasShadow}
                    label="Buku Tuntunan Umroh"
                    ariaName="Buku Tuntunan Umroh"
                    onToggleInclude={() => toggleUtilitasLeafInclude('bukuTuntunan')}
                    onToggleExclude={() => toggleUtilitasLeafExclude('bukuTuntunan')}
                  />
                  <TriStateCheckRow
                    state={value.mukenaAkhwat}
                    shadow={utilitasShadow}
                    label="Mukenah (Akhwat)"
                    ariaName="Mukenah (Akhwat)"
                    onToggleInclude={() => toggleUtilitasLeafInclude('mukenaAkhwat')}
                    onToggleExclude={() => toggleUtilitasLeafExclude('mukenaAkhwat')}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Makan */}
      <div className="px-3.5 py-2.5">
        <TriStateCheckRow
          state={mealParentState}
          mixed={mealMixed}
          label="Makan"
          ariaName="Makan"
          onToggleInclude={toggleMealParentInclude}
          onToggleExclude={toggleMealParentExclude}
          trailing={
            <button
              type="button"
              onClick={() => setMealOpen((o) => !o)}
              aria-expanded={mealOpen}
              aria-label={mealOpen ? 'Ciutkan sub-opsi Makan' : 'Bentangkan sub-opsi Makan'}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
            >
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform duration-200', mealOpen && 'rotate-180')}
              />
            </button>
          }
        />
        {mealOpen && (
          <div
            className={cn(
              'mt-2.5 ml-2 space-y-2 border-l-2 pl-3.5',
              mealShadow
                ? 'border-slate-300'
                : mealAllExc
                  ? 'border-[#cfa0ad]'
                  : 'border-emerald-200',
            )}
          >
            <TriStateCheckRow
              state={value.makanFullBoard}
              shadow={mealShadow}
              label="Full Board"
              ariaName="Makan Full Board"
              onToggleInclude={() => toggleMealChildInclude('makanFullBoard')}
              onToggleExclude={() => toggleMealChildExclude('makanFullBoard')}
            />
            <TriStateCheckRow
              state={value.makanSpesifik}
              shadow={mealShadow}
              label={
                <span className="inline-flex items-center gap-1">
                  <span>Spesifik</span>
                  <InfoPopover
                    text="Sarapan saja, sahur / buka puasa saja, dsb."
                    ariaLabel="Info opsi makan spesifik"
                    align="left"
                  />
                </span>
              }
              ariaName="Makan Spesifik"
              onToggleInclude={() => toggleMealChildInclude('makanSpesifik')}
              onToggleExclude={() => toggleMealChildExclude('makanSpesifik')}
            />
          </div>
        )}
      </div>

      {/* Fuel Surcharge */}
      <div className="px-3.5 py-2.5">
        <TriStateCheckRow
          state={fuelState}
          label="Fuel Surcharge"
          ariaName="Fuel Surcharge"
          onToggleInclude={toggleFuelInclude}
          onToggleExclude={toggleFuelExclude}
        />
      </div>
    </div>
  );
}

function UpgradeOptionSwitch({
  checked,
  hasEligibleInclude,
  onChange,
}: {
  checked: boolean;
  hasEligibleInclude: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border px-3 py-2 transition',
        checked && hasEligibleInclude
          ? 'border-amber-300 bg-amber-50/70'
          : 'border-slate-200 bg-slate-50/80',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Checkbox
          checked={checked}
          onChange={onChange}
          label={
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>Sertakan paket yang bisa Upgrade / Add-on</span>
            </span>
          }
        />
        <InfoPopover
          text="Menampilkan juga paket yang belum menyertakan fasilitas terpilih di harga dasar, namun menyediakan opsi tambah/upgrade berbayar (ditandai label kuning + Upgrade pada hasil)."
          ariaLabel="Info opsi Upgrade / Add-on"
          align="right"
        />
      </div>
      {checked && !hasEligibleInclude && (
        <p className="mt-1 pl-6 text-[11px] text-slate-500">
          Akan aktif saat memilih fasilitas wajib ada (✓) pada tab Khusus / Trending.
        </p>
      )}
    </div>
  );
}

export function IncludedFilterBody({ value, onChange }: Props) {
  const [query, setQuery] = useState('');
  const current = normalizeIncludedFilter(value);
  const set = (patch: Partial<IncludedFilterValue>) => onChange({ ...current, ...patch });

  const toggleFlatInclude = (key: IncludedFlatKey) => {
    const isInc = current.items.includes(key);
    set({
      items: isInc ? current.items.filter((k) => k !== key) : [...current.items, key],
      excludedItems: current.excludedItems.filter((k) => k !== key),
    });
  };

  const toggleFlatExclude = (key: IncludedFlatKey) => {
    const isExc = current.excludedItems.includes(key);
    set({
      items: current.items.filter((k) => k !== key),
      excludedItems: isExc
        ? current.excludedItems.filter((k) => k !== key)
        : [...current.excludedItems, key],
    });
  };

  const umumItems = useMemo(() => includedFlatItems.filter((i) => i.segment === 'umum'), []);
  const trendingItems = useMemo(() => includedFlatItems.filter((i) => i.segment === 'trending'), []);

  const q = query.trim().toLowerCase();
  const matchedFlat = useMemo(() => {
    if (!q) return [];
    return includedFlatItems.filter((i) =>
      `${i.label} ${i.keywords}`.toLowerCase().includes(q),
    );
  }, [q]);

  const matchesKhususHierarchy = useMemo(() => {
    if (!q) return false;
    return 'perlengkapan koper besar bagasi koper kecil kabin seragam batik gamis rompi jaket utilitas lain bantal leher syal tas portabel multifungsi selempang jinjing pinggang sandal pouch serut tote ransel premium buku tuntunan mukenah akhwat makan full board spesifik sarapan sahur buka puasa fuel surcharge'.includes(
      q,
    );
  }, [q]);

  const showNonUmumControls = q
    ? matchesKhususHierarchy || matchedFlat.some((i) => i.segment !== 'umum')
    : current.mode !== 'umum';

  const activeSummary = useMemo(() => describeIncludedFilter(current), [current]);
  const eligibleUpgrade = useMemo(() => hasNonUmumInclude(current), [current]);

  return (
    <div className="space-y-2.5">
      {/* 2B Philosophy: Instant cross-segment search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari komponen (mis. Kereta Haramain, Koper, Visa)..."
          className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-8 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Bersihkan pencarian"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {showNonUmumControls && <TriStateLegend />}

      {q ? (
        <div className="space-y-2.5">
          {matchedFlat.length > 0 && (
            <FlatPillGrid
              items={matchedFlat}
              selected={current.items}
              excluded={current.excludedItems}
              onToggleInclude={toggleFlatInclude}
              onToggleExclude={toggleFlatExclude}
            />
          )}
          {matchesKhususHierarchy && (
            <KhususGroup value={current} onChange={set} forceExpand />
          )}
          {matchedFlat.length === 0 && !matchesKhususHierarchy && (
            <p className="py-2 text-center text-xs text-slate-500">
              Komponen tidak ditemukan
            </p>
          )}
        </div>
      ) : (
        <>
          {current.mode === 'umum' && (
            <FlatPillGrid
              items={umumItems}
              selected={current.items}
              excluded={current.excludedItems}
              onToggleInclude={toggleFlatInclude}
              onToggleExclude={toggleFlatExclude}
            />
          )}
          {current.mode === 'khusus' && <KhususGroup value={current} onChange={set} />}
          {current.mode === 'trending' && (
            <FlatPillGrid
              items={trendingItems}
              selected={current.items}
              excluded={current.excludedItems}
              onToggleInclude={toggleFlatInclude}
              onToggleExclude={toggleFlatExclude}
            />
          )}
        </>
      )}

      {showNonUmumControls && (
        <UpgradeOptionSwitch
          checked={current.allowUpgrade}
          hasEligibleInclude={eligibleUpgrade}
          onChange={(allowUpgrade) => set({ allowUpgrade })}
        />
      )}

      {activeSummary.length > 0 && (
        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-500">
          <span className="truncate">
            Filter aktif: <span className="font-medium text-slate-800">{activeSummary.join(' · ')}</span>
          </span>
          <button
            type="button"
            onClick={() => onChange({ ...defaultIncludedFilter(), mode: current.mode })}
            className="shrink-0 font-medium text-slate-500 hover:text-slate-800"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}

export function IncludedFilter({ value, onChange }: Props) {
  const current = normalizeIncludedFilter(value);
  return (
    <div className="space-y-3">
      <IncludedModeTabs
        value={current}
        onSelectMode={(mode) => onChange({ ...current, mode })}
        expanded
      />
      <IncludedFilterBody value={current} onChange={onChange} />
    </div>
  );
}
