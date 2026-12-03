import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Armchair, ArrowUpRight, Check, Crown, Info, Plane } from 'lucide-react';
import { airlines, cabinClassOptions } from '../data/constants';
import type { AirlineCabinSubMode, CabinClass, CabinFilterValue, Filters } from '../types';
import { cn } from '../utils/cn';
import { evaluateAirlineCompatibility, getActiveAirlines } from '../utils/compatibility';
import {
  defaultCabinFilter,
  hasPremiumCabinSelected,
  isCabinCustom,
  normalizeCabinFilter,
} from '../utils/filters';
import { MultiSelect, type Option } from './MultiSelect';

interface AirlineCabinFilterProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  simpleMode?: boolean;
}

const SUB_TABS: { key: AirlineCabinSubMode; label: string; icon: typeof Plane }[] = [
  { key: 'airline', label: 'Maskapai', icon: Plane },
  { key: 'cabin', label: 'Kelas Kabin', icon: Armchair },
];

interface AirlineCabinModeTabsProps {
  filters: Filters;
  onSelectMode: (mode: AirlineCabinSubMode) => void;
  expanded?: boolean;
}

export function AirlineCabinModeTabs({
  filters,
  onSelectMode,
  expanded = true,
}: AirlineCabinModeTabsProps) {
  const cf = normalizeCabinFilter(filters.cabin);
  const activeAirlines = useMemo(() => getActiveAirlines(filters), [filters]);
  const cabinCustom = isCabinCustom(cf);

  return (
    <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
      {SUB_TABS.map((tab) => {
        const isCurrent = cf.mode === tab.key;
        const isHighlighted = expanded && isCurrent;
        const badgeCount = tab.key === 'airline' ? activeAirlines.length : cabinCustom ? cf.classes.length : 0;
        const hasSavedFilter = tab.key === 'airline' ? activeAirlines.length > 0 : cabinCustom;
        const isSavedCollapsed = !expanded && hasSavedFilter;
        const isActive = isHighlighted || isSavedCollapsed;
        const showDefaultCabinTag = tab.key === 'cabin' && !cabinCustom;
        const Icon = tab.icon;

        return (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={isHighlighted}
            onClick={() => onSelectMode(tab.key)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
              isHighlighted
                ? 'bg-white text-emerald-900 shadow-sm ring-1 ring-stone-200/80'
                : isSavedCollapsed
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                  : 'text-stone-600 hover:bg-white/70 hover:text-stone-900',
            )}
          >
            <Icon className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-emerald-700' : 'text-stone-400')} />
            <span className="truncate">{tab.label}</span>
            {badgeCount > 0 && (
              <span
                className={cn(
                  'inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold',
                  isActive ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800',
                )}
              >
                {badgeCount}
              </span>
            )}
            {showDefaultCabinTag && (
              <span className="rounded-full bg-stone-200/80 px-1.5 py-0.5 text-[9.5px] font-medium text-stone-600">
                Economy
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function AirlineCabinFilter({ filters, onChange, simpleMode = false }: AirlineCabinFilterProps) {
  const cf = normalizeCabinFilter(filters.cabin);
  const visibleCabinOptions = simpleMode
    ? cabinClassOptions.filter((option) => option.value !== 'first_jet')
    : cabinClassOptions;
  const mode = cf.mode;
  const activeAirlines = useMemo(() => getActiveAirlines(filters), [filters]);
  const shadowAirlineCount = Math.max(0, filters.aircrafts.length - activeAirlines.length);

  const [minClassWarn, setMinClassWarn] = useState(false);
  const [minCoverageWarn, setMinCoverageWarn] = useState(false);
  const [showCoverageInfo, setShowCoverageInfo] = useState(false);
  const [showUpgradeInfo, setShowUpgradeInfo] = useState(false);

  useEffect(() => {
    if (!minClassWarn) return;
    const id = window.setTimeout(() => setMinClassWarn(false), 2600);
    return () => window.clearTimeout(id);
  }, [minClassWarn]);

  useEffect(() => {
    if (!minCoverageWarn) return;
    const id = window.setTimeout(() => setMinCoverageWarn(false), 2600);
    return () => window.clearTimeout(id);
  }, [minCoverageWarn]);

  const setCabin = (patch: Partial<CabinFilterValue>) => {
    onChange({
      ...filters,
      cabin: normalizeCabinFilter({ ...cf, ...patch }),
    });
  };

  const airlineOptions = useMemo<Option[]>(
    () =>
      airlines.map((a) => {
        const compat = evaluateAirlineCompatibility(a, filters);
        const cabinSummary = a.cabinClasses
          .map((c) => cabinClassOptions.find((o) => o.value === c)?.shortLabel ?? c)
          .join(', ');
        return {
          value: a.name,
          label: a.name,
          sublabel: `Kode IATA: ${a.iata} · Kabin: ${cabinSummary}`,
          searchTerms: `${a.iata} ${a.name}`,
          locked: !compat.unlocked,
          lockReason: compat.reason,
          unlockPrompt: compat.unlockPrompt,
          unlockChoices: compat.unlockChoices?.map((choice) => ({
            label: choice.label,
            onSelect: () => onChange(choice.apply(filters)),
          })),
        };
      }),
    [filters, onChange],
  );

  const toggleClass = (cls: CabinClass) => {
    const isSelected = cf.classes.includes(cls);
    if (isSelected) {
      if (cf.classes.length <= 1) {
        setMinClassWarn(true);
        return;
      }
      setMinClassWarn(false);
      setCabin({ classes: cf.classes.filter((c) => c !== cls) });
    } else {
      setMinClassWarn(false);
      const order: CabinClass[] = ['economy', 'business', 'first_jet'];
      const next = [...cf.classes, cls].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      setCabin({ classes: next });
    }
  };

  const selectOnlyClass = (cls: CabinClass) => {
    setMinClassWarn(false);
    setCabin({ classes: [cls] });
  };

  const toggleCoverage = (key: 'fullIntl' | 'partialIntl') => {
    const nextVal = !cf[key];
    const otherVal = key === 'fullIntl' ? cf.partialIntl : cf.fullIntl;
    if (!nextVal && !otherVal) {
      setMinCoverageWarn(true);
      return;
    }
    setMinCoverageWarn(false);
    setCabin({ [key]: nextVal });
  };

  const cabinCustom = isCabinCustom(cf);
  const premiumSelected = hasPremiumCabinSelected(cf);

  return (
    <div className="space-y-3">
      {/* Mode 1: Maskapai Penerbangan */}
      {mode === 'airline' && (
        <div className="space-y-2">
          <MultiSelect
            options={airlineOptions}
            selected={filters.aircrafts}
            onChange={(aircrafts) => onChange({ ...filters, aircrafts })}
            placeholder="Semua maskapai"
            searchPlaceholder="Cari nama atau kode IATA (SV, GA, QR)..."
          />

          {cabinCustom && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 px-2.5 py-1.5 text-[11px] text-emerald-900">
              <span className="truncate">
                Filter Kabin aktif:{' '}
                <strong className="font-semibold">
                  {cf.classes
                    .map((c) => cabinClassOptions.find((o) => o.value === c)?.shortLabel ?? c)
                    .join(', ')}
                </strong>
                {cf.allowUpgrade ? ' (+ Upgrade)' : ''}
              </span>
              <button
                type="button"
                onClick={() => setCabin({ mode: 'cabin' })}
                className="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
              >
                Atur
              </button>
            </div>
          )}

          {shadowAirlineCount > 0 && (
            <p className="text-[11px] leading-snug text-stone-500">
              {shadowAirlineCount} maskapai tersimpan nonaktif (abu-abu) karena belum sesuai Bandara, Tipe
              Penerbangan, atau Kelas Kabin saat ini.
            </p>
          )}
        </div>
      )}

      {/* Mode 2: Kelas Kabin */}
      {mode === 'cabin' && (
        <div className="space-y-3">
          {/* 1. Pilih Kelas Kabin* */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Pilih Kelas Kabin
                <span className="ml-0.5 font-bold text-rose-600" title="Wajib minimal satu kelas kabin">
                  *
                </span>
              </span>
              {cabinCustom && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      cabin: { ...defaultCabinFilter(), mode: 'cabin' },
                    })
                  }
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Reset ke Economy
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {visibleCabinOptions.map((opt) => {
                const selected = cf.classes.includes(opt.value);
                const isOnlySelected = selected && cf.classes.length === 1;
                const isLuxury = opt.value === 'first_jet';
                return (
                  <div
                    key={opt.value}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition',
                      selected
                        ? isLuxury
                          ? 'border-rose-800/80 bg-rose-50/70 ring-1 ring-rose-800/25'
                          : 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
                        : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/70',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => toggleClass(opt.value)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className={cn(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition',
                          selected
                            ? isLuxury
                              ? 'border-rose-800 bg-rose-800 text-white'
                              : 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-stone-300 bg-white',
                        )}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[2.75]" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'text-xs font-semibold',
                              selected
                                ? isLuxury
                                  ? 'text-rose-950'
                                  : 'text-emerald-950'
                                : 'text-stone-800',
                            )}
                          >
                            {opt.label}
                          </span>
                          {isLuxury && (
                            <Crown className="h-3 w-3 shrink-0 text-rose-800" />
                          )}
                        </div>
                        <p className="truncate text-[11px] text-stone-500">{opt.subtitle}</p>
                      </div>
                    </button>

                    {!isOnlySelected && (
                      <button
                        type="button"
                        onClick={() => selectOnlyClass(opt.value)}
                        title={`Pilih hanya ${opt.label}`}
                        className="shrink-0 rounded-md border border-stone-200/90 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-stone-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        Hanya ini
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {minClassWarn && (
              <div className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>Minimal satu kelas kabin harus dipilih.</span>
              </div>
            )}
          </div>

          {/* 2. Cakupan Rute Non-Economy & Upgrade Switch (only when Business or First/Jet is active) */}
          {premiumSelected && (
            <div className="space-y-2.5 rounded-xl border border-stone-200/90 bg-stone-50/75 p-2.5">
              {/* Cakupan Rute Non-Economy */}
              {!simpleMode && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold text-stone-700">
                      Cakupan Rute Non-Economy
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCoverageInfo((v) => !v)}
                      aria-expanded={showCoverageInfo}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition',
                        showCoverageInfo
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-stone-200/70 text-stone-600 hover:bg-stone-200 hover:text-stone-900',
                      )}
                    >
                      <Info className="h-3 w-3" />
                      <span>Info Rute</span>
                    </button>
                  </div>

                  {showCoverageInfo && (
                    <div className="mb-2 space-y-1 rounded-lg border border-emerald-200/80 bg-white p-2.5 text-[11px] leading-relaxed text-stone-600">
                      <p>
                        <strong className="font-semibold text-stone-800">Full Internasional PP:</strong>{' '}
                        Seluruh segmen internasional pergi-pulang memakai kabin Business / First. Untuk
                        keberangkatan daerah via hub domestik, kabin feeder domestik menyesuaikan armada
                        maskapai (ditampilkan transparan pada detail paket).
                      </p>
                      <p>
                        <strong className="font-semibold text-stone-800">Sebagian Rute / Kombinasi:</strong>{' '}
                        Kabin non-Economy hanya pada segmen tertentu (mis. leg jauh CGK–Dubai/Istanbul
                        atau kepulangan saja) dengan harga lebih hemat.
                      </p>
                      <p className="text-[10.5px] text-stone-500">
                        Catatan: Kelas kursi <strong>Kereta Cepat Haramain</strong> diatur terpisah dari
                        kelas kabin pesawat.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => toggleCoverage('fullIntl')}
                      className={cn(
                        'flex items-start gap-2 rounded-lg border p-2 text-left transition',
                        cf.fullIntl
                          ? 'border-emerald-600/70 bg-white text-emerald-950 shadow-xs'
                          : 'border-stone-200 bg-white/60 text-stone-600 hover:border-stone-300',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition',
                          cf.fullIntl
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-stone-300 bg-white',
                        )}
                      >
                        {cf.fullIntl && <Check className="h-3 w-3 stroke-[2.75]" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11.5px] font-semibold leading-tight">
                          Full Internasional PP
                        </span>
                        <span className="mt-0.5 block text-[10.5px] leading-snug text-stone-500">
                          Utuh pergi-pulang internasional
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCoverage('partialIntl')}
                      className={cn(
                        'flex items-start gap-2 rounded-lg border p-2 text-left transition',
                        cf.partialIntl
                          ? 'border-emerald-600/70 bg-white text-emerald-950 shadow-xs'
                          : 'border-stone-200 bg-white/60 text-stone-600 hover:border-stone-300',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition',
                          cf.partialIntl
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-stone-300 bg-white',
                        )}
                      >
                        {cf.partialIntl && <Check className="h-3 w-3 stroke-[2.75]" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11.5px] font-semibold leading-tight">
                          Sebagian Rute / Kombinasi
                        </span>
                        <span className="mt-0.5 block text-[10.5px] leading-snug text-stone-500">
                          Leg jauh / salah satu arah
                        </span>
                      </span>
                    </button>
                  </div>

                  {minCoverageWarn && (
                    <div className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>Minimal satu cakupan rute harus aktif.</span>
                    </div>
                  )}
                </div>

              )}

              {/* Divider */}
              <div className="border-t border-stone-200/80" />

              {/* Sertakan paket yang bisa Upgrade Kelas Kabin */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span className="text-[11.5px] font-semibold text-stone-800">
                      Sertakan paket yang bisa Upgrade Kabin
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowUpgradeInfo((v) => !v)}
                      aria-label="Info opsi upgrade kelas kabin"
                      className="rounded-full p-0.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={cf.allowUpgrade}
                    onClick={() => setCabin({ allowUpgrade: !cf.allowUpgrade })}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
                      cf.allowUpgrade ? 'bg-emerald-700' : 'bg-stone-300',
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200',
                        cf.allowUpgrade ? 'translate-x-4' : 'translate-x-0',
                      )}
                    />
                  </button>
                </div>

                {showUpgradeInfo && (
                  <p className="mt-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] leading-relaxed text-amber-950">
                    Jika aktif, hasil pencarian juga menyertakan paket berharga dasar{' '}
                    <strong>Economy</strong> (atau Business) yang menyediakan kuota resmi upgrade kursi ke{' '}
                    <strong>Business / First Class</strong> dengan biaya tambahan (+Rp/pax).
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
