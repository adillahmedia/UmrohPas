import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Compass,
  Info,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ALL_MAJOR_PLUS_IDS,
  ALL_STOPOVER_PLUS_IDS,
  plusDestinations,
  travelDaysOptions,
} from '../data/constants';
import { allPackages } from '../data/packages';
import type {
  MenuViewMode,
  Filters,
  PlusDestinationOption,
  PlusMajorDestinationId,
  PlusStopoverDestinationId,
  ProgramPlusFilterValue,
} from '../types';
import { cn } from '../utils/cn';
import {
  defaultProgramPlusFilter,
  describeProgramPlusFilter,
  enableIntlCityTourFlightTypes,
  hasActiveNonSaudiPlusDestinations,
  isProgramPlusCustom,
  matchProgramPlus,
  normalizeFlightTypes,
  normalizeProgramPlusFilter,
} from '../utils/filters';
import { Checkbox, InfoPopover } from './ui';

interface DurationProgramFilterProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  menuView: MenuViewMode;
  onMenuViewChange: (mode: MenuViewMode) => void;
}

const SUB_TABS: { key: 'view' | 'program'; label: string; icon: typeof Eye }[] = [
  { key: 'view', label: 'Tampilan Menu', icon: Eye },
  { key: 'program', label: 'Program & Tur Plus', icon: Compass },
];

export function DurationProgramFilter({
  filters,
  onChange,
  menuView,
  onMenuViewChange,
}: DurationProgramFilterProps) {
  const pf = normalizeProgramPlusFilter(filters.programPlus);
  const ft = normalizeFlightTypes(filters.flightTypes);
  const [activeTab, setActiveTab] = useState<'view' | 'program'>('view');

  const [majorExpanded, setMajorExpanded] = useState(false);
  const [stopoverExpanded, setStopoverExpanded] = useState(false);
  const [search, setSearch] = useState('');
  const [minProgramWarn, setMinProgramWarn] = useState(false);
  const [autoTransitNotice, setAutoTransitNotice] = useState<string | null>(null);
  const [showAddonInfo, setShowAddonInfo] = useState(false);
  const [showTierInfo, setShowTierInfo] = useState(false);

  useEffect(() => {
    if (!minProgramWarn) return;
    const id = window.setTimeout(() => setMinProgramWarn(false), 2600);
    return () => window.clearTimeout(id);
  }, [minProgramWarn]);

  useEffect(() => {
    if (!autoTransitNotice) return;
    const id = window.setTimeout(() => setAutoTransitNotice(null), 5000);
    return () => window.clearTimeout(id);
  }, [autoTransitNotice]);

  const majorCatalog = useMemo(
    () => plusDestinations.filter((d) => d.tier === 'major'),
    [],
  );
  const stopoverCatalog = useMemo(
    () => plusDestinations.filter((d) => d.tier === 'stopover'),
    [],
  );

  const searchQuery = search.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return plusDestinations.filter((d) =>
      `${d.label} ${d.countryOrRegion} ${d.highlights} ${d.keywords}`
        .toLowerCase()
        .includes(searchQuery),
    );
  }, [searchQuery]);

  const applyProgramUpdate = (
    nextRaw: Partial<ProgramPlusFilterValue>,
    options?: { checkAutoTransit?: boolean; transitContextLabel?: string },
  ) => {
    const merged: ProgramPlusFilterValue = {
      ...pf,
      ...nextRaw,
    };

    const nextHasAny =
      merged.regular ||
      (merged.majorPlus && merged.majorDestinations.length > 0) ||
      (merged.stopoverPlus && merged.stopoverDestinations.length > 0);

    if (!nextHasAny) {
      setMinProgramWarn(true);
      return;
    }

    setMinProgramWarn(false);
    const normalized = normalizeProgramPlusFilter(merged);

    let nextFlightTypes = filters.flightTypes;
    if (options?.checkAutoTransit && hasActiveNonSaudiPlusDestinations(normalized)) {
      const { nextFlightTypes: enabledFt, autoActivated } = enableIntlCityTourFlightTypes(
        filters.flightTypes,
      );
      nextFlightTypes = enabledFt;
      if (autoActivated) {
        const suffix = options.transitContextLabel
          ? ` untuk rute ${options.transitContextLabel}`
          : ' untuk destinasi luar Arab Saudi';
        setAutoTransitNotice(
          `"Transit Internasional (City Tour)" otomatis diaktifkan${suffix}.`,
        );
      }
    }

    onChange({
      ...filters,
      programPlus: normalized,
      flightTypes: nextFlightTypes,
    });
  };


  const selectOnlyRegular = () => {
    setAutoTransitNotice(null);
    applyProgramUpdate({
      regular: true,
      majorPlus: false,
      stopoverPlus: false,
    });
  };

  const selectOnlyMajorAll = () => {
    setMajorExpanded(true);
    applyProgramUpdate(
      {
        regular: false,
        majorPlus: true,
        majorDestinations: [...ALL_MAJOR_PLUS_IDS],
        stopoverPlus: false,
      },
      { checkAutoTransit: true, transitContextLabel: 'Umroh Plus Utama' },
    );
  };

  const selectOnlyStopoverAll = () => {
    setStopoverExpanded(true);
    applyProgramUpdate(
      {
        regular: false,
        majorPlus: false,
        stopoverPlus: true,
        stopoverDestinations: [...ALL_STOPOVER_PLUS_IDS],
      },
      { checkAutoTransit: true, transitContextLabel: 'Plus Singgah / Sorotan' },
    );
  };

  const selectOnlyDestination = (dest: PlusDestinationOption) => {
    if (dest.tier === 'major') {
      setMajorExpanded(true);
      applyProgramUpdate(
        {
          regular: false,
          majorPlus: true,
          majorDestinations: [dest.id as PlusMajorDestinationId],
          stopoverPlus: false,
        },
        {
          checkAutoTransit: dest.requiresIntlTransitCityTour,
          transitContextLabel: dest.label,
        },
      );
    } else {
      setStopoverExpanded(true);
      applyProgramUpdate(
        {
          regular: false,
          majorPlus: false,
          stopoverPlus: true,
          stopoverDestinations: [dest.id as PlusStopoverDestinationId],
        },
        {
          checkAutoTransit: dest.requiresIntlTransitCityTour,
          transitContextLabel: dest.label,
        },
      );
    }
  };

  const toggleMajorDestination = (dest: PlusDestinationOption, checked: boolean) => {
    const id = dest.id as PlusMajorDestinationId;
    if (checked) {
      const nextList = pf.majorDestinations.includes(id)
        ? pf.majorDestinations
        : ([...pf.majorDestinations, id].sort(
            (a, b) => ALL_MAJOR_PLUS_IDS.indexOf(a) - ALL_MAJOR_PLUS_IDS.indexOf(b),
          ) as PlusMajorDestinationId[]);
      applyProgramUpdate(
        { majorPlus: true, majorDestinations: nextList },
        { checkAutoTransit: dest.requiresIntlTransitCityTour, transitContextLabel: dest.label },
      );
    } else {
      const nextList = pf.majorDestinations.filter((x) => x !== id);
      applyProgramUpdate({
        majorDestinations: nextList,
        majorPlus: nextList.length > 0 ? pf.majorPlus : false,
      });
    }
  };

  const toggleStopoverDestination = (dest: PlusDestinationOption, checked: boolean) => {
    const id = dest.id as PlusStopoverDestinationId;
    if (checked) {
      const nextList = pf.stopoverDestinations.includes(id)
        ? pf.stopoverDestinations
        : ([...pf.stopoverDestinations, id].sort(
            (a, b) => ALL_STOPOVER_PLUS_IDS.indexOf(a) - ALL_STOPOVER_PLUS_IDS.indexOf(b),
          ) as PlusStopoverDestinationId[]);
      applyProgramUpdate(
        { stopoverPlus: true, stopoverDestinations: nextList },
        { checkAutoTransit: dest.requiresIntlTransitCityTour, transitContextLabel: dest.label },
      );
    } else {
      const nextList = pf.stopoverDestinations.filter((x) => x !== id);
      applyProgramUpdate({
        stopoverDestinations: nextList,
        stopoverPlus: nextList.length > 0 ? pf.stopoverPlus : false,
      });
    }
  };

  const programCustom = isProgramPlusCustom(pf);
  const programSummary = useMemo(() => describeProgramPlusFilter(pf), [pf]);

  // Detect if user exclusively targets non-Saudi Plus destinations while Transit Internasional (City Tour) was manually turned off
  const needsIntlCityTourWarning =
    !pf.regular &&
    hasActiveNonSaudiPlusDestinations(pf) &&
    (!ft.transitInternational || !ft.transitInternationalCityTour);

  // Detect if user targets Plus tours that exist in unselected duration buckets (e.g. 15–16 hari Maroko / Turki)
  const missingDurationBuckets = useMemo(() => {
    if (pf.regular || filters.travelDays.length === 0) return [];
    const matchingPlusPkgs = allPackages.filter((p) => p.plusTour && matchProgramPlus(pf, p));
    if (matchingPlusPkgs.length === 0) return [];
    const missing = travelDaysOptions.filter(
      (opt) =>
        !filters.travelDays.includes(opt.value) &&
        matchingPlusPkgs.some((p) => p.travelDays >= opt.min && p.travelDays <= opt.max),
    );
    return missing;
  }, [pf, filters.travelDays]);

  const isOnlyRegular = pf.regular && !pf.majorPlus && !pf.stopoverPlus;
  const isOnlyMajorAll =
    !pf.regular &&
    pf.majorPlus &&
    pf.majorDestinations.length === ALL_MAJOR_PLUS_IDS.length &&
    !pf.stopoverPlus;
  const isOnlyStopoverAll =
    !pf.regular &&
    !pf.majorPlus &&
    pf.stopoverPlus &&
    pf.stopoverDestinations.length === ALL_STOPOVER_PLUS_IDS.length;

  return (
    <div className="space-y-3">
      {/* Sub-tabs: menu presentation or Plus program */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
        {SUB_TABS.map((t) => {
          const active = activeTab === t.key;
          const Icon = t.icon;
          const badgeCount = t.key === 'program' && programCustom ? programSummary.length : 0;
          const showDefaultTag = t.key === 'program' && !programCustom;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setActiveTab(t.key);
                if (t.key === 'program') {
                  onChange({ ...filters, programPlus: { ...pf, mode: 'program' } });
                }
              }}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                active
                  ? 'bg-white text-emerald-900 shadow-sm ring-1 ring-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900',
              )}
            >
              <Icon
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  active ? 'text-emerald-700' : 'text-stone-400',
                )}
              />
              <span className="truncate">{t.label}</span>
              {badgeCount > 0 && (
                <span
                  className={cn(
                    'inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold',
                    active ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800',
                  )}
                >
                  {badgeCount}
                </span>
              )}
              {showDefaultTag && (
                <span className="rounded-full bg-stone-200/80 px-1.5 py-0.5 text-[9.5px] font-medium text-stone-600">
                  Semua
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'view' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-600">Pilih tingkat detail filter yang ingin ditampilkan.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { value: 'simple' as const, label: 'Simpel', description: 'Ramah pemula' },
              { value: 'detail' as const, label: 'Detail', description: 'Penggiat Umroh' },
              { value: 'complete' as const, label: 'Lengkap', description: 'Perfeksionis' },
            ].map((option) => {
              const selected = menuView === option.value;
              return (
                <div
                  key={option.value}
                  className={cn(
                    'flex flex-col gap-1 rounded-xl border p-3 transition',
                    selected
                      ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 cursor-pointer items-start gap-2.5">
                      <input
                        type="radio"
                        name="menu-view-mode"
                        value={option.value}
                        checked={selected}
                        onChange={() => onMenuViewChange(option.value)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-700"
                      />
                      <span className="text-sm font-semibold text-slate-900">{option.label}</span>
                    </label>
                    {option.value === 'complete' && (
                      <InfoPopover
                        text="Peringatan: filter yang terlalu lengkap hingga hal terkecil bisa menyebabkan kekosongan pilihan paket. Gunakan filter lengkap dengan bijak."
                        ariaLabel="Peringatan filter Lengkap"
                        align="right"
                      />
                    )}
                  </div>
                  <p className="pl-[26px] text-[11px] leading-relaxed text-slate-600">
                    {option.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Program & Tur Plus (3-Hierarchy Architecture) */}
      {activeTab === 'program' && (
        <div className="space-y-2.5">
          {/* Quick Search Destinasi Plus */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kota/negara Plus (Turki, Aqsho, Dubai, Al-Ula)..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-7 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Hapus pencarian destinasi"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Search Results View */}
          {searchQuery ? (
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              {searchResults.length === 0 ? (
                <p className="py-2 text-center text-xs text-slate-500">
                  Destinasi tidak ditemukan. Ziarah lokal Saudi (Thoif, Jeddah, Khaybar) ada di{' '}
                  <strong>Harga Termasuk</strong>.
                </p>
              ) : (
                searchResults.map((dest) => {
                  const isMajor = dest.tier === 'major';
                  const checked = isMajor
                    ? pf.majorDestinations.includes(dest.id as PlusMajorDestinationId)
                    : pf.stopoverDestinations.includes(dest.id as PlusStopoverDestinationId);
                  const shadow = isMajor ? !pf.majorPlus : !pf.stopoverPlus;
                  return (
                    <div
                      key={dest.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <Checkbox
                          checked={checked}
                          shadow={shadow}
                          onChange={(v) =>
                            isMajor
                              ? toggleMajorDestination(dest, v)
                              : toggleStopoverDestination(dest, v)
                          }
                          label={dest.label}
                          description={`${isMajor ? 'Plus Utama' : 'Singgah/Sorotan'} · ${dest.highlights} (${dest.typicalDuration})`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => selectOnlyDestination(dest)}
                        className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        Hanya ini
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <>
              {/* Header + Info + Reset */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Hirarki Program
                    <span className="ml-0.5 font-bold text-rose-600">*</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTierInfo((v) => !v)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium transition',
                      showTierInfo
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                    )}
                  >
                    <Info className="h-3 w-3" />
                    <span>3 Tier Tur</span>
                  </button>
                </div>

                {programCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoTransitNotice(null);
                      onChange({
                        ...filters,
                        programPlus: { ...defaultProgramPlusFilter(), mode: 'program' },
                      });
                    }}
                    className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                  >
                    Reset Semua
                  </button>
                )}
              </div>

              {showTierInfo && (
                <div className="space-y-1 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-2.5 text-[11px] leading-relaxed text-slate-600">
                  <p>
                    <strong className="font-semibold text-slate-800">
                      1. Plus Utama (Multi-Hari):
                    </strong>{' '}
                    Fokus utama brosur (&gt; 1 hari / multi-malam, mis. Turki, Aqsho, Mesir).
                  </p>
                  <p>
                    <strong className="font-semibold text-slate-800">
                      2. Singgah Transit / Sorotan:
                    </strong>{' '}
                    City tour pengisi transit (beberapa jam s.d. 1 malam, mis. Dubai, Doha,
                    Singapura, Haikou) atau sorotan ikonik <strong>Al-Ula</strong>.
                  </p>
                  <p>
                    <strong className="font-semibold text-slate-800">3. Ziarah Lokal Saudi:</strong>{' '}
                    Tur Makkah–Madinah, Thoif, Jeddah &amp; Khaybar diatur di filter{' '}
                    <strong>Harga Termasuk</strong>.
                  </p>
                </div>
              )}

              {/* 1. Umroh Reguler */}
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <Checkbox
                    checked={pf.regular}
                    onChange={(v) =>
                      applyProgramUpdate(
                        { regular: v },
                        { checkAutoTransit: !v },
                      )
                    }
                    label="Umroh Reguler (Fokus Haramain)"
                    description="Tanpa tur negara/kota tambahan di luar ziarah lokal Saudi"
                    className="flex-1"
                  />
                  {!isOnlyRegular && (
                    <button
                      type="button"
                      onClick={selectOnlyRegular}
                      className="mt-0.5 shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      Hanya ini
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Tier 1 — Umroh Plus Utama (Multi-Hari) */}
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="flex items-start justify-between gap-1.5">
                  <Checkbox
                    checked={pf.majorPlus}
                    onChange={(v) => {
                      if (v) setMajorExpanded(true);
                      applyProgramUpdate(
                        v
                          ? {
                              majorPlus: true,
                              majorDestinations: [...ALL_MAJOR_PLUS_IDS],
                            }
                          : { majorPlus: false },
                        { checkAutoTransit: v, transitContextLabel: 'Umroh Plus Utama' },
                      );
                    }}
                    label={`Umroh Plus Utama · Multi-Hari (${pf.majorPlus ? pf.majorDestinations.length : 0}/${ALL_MAJOR_PLUS_IDS.length})`}
                    description="Turki, Aqsho, Mesir, Uzbekistan, Maroko (> 1 hari)"
                    className="flex-1"
                  />
                  <div className="mt-0.5 flex shrink-0 items-center gap-1">
                    {!isOnlyMajorAll && (
                      <button
                        type="button"
                        onClick={selectOnlyMajorAll}
                        className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        Hanya ini
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMajorExpanded((o) => !o)}
                      aria-expanded={majorExpanded}
                      aria-label="Pilih destinasi Umroh Plus Utama"
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <ChevronDown
                        className={cn(
                          'h-3.5 w-3.5 transition-transform duration-200',
                          majorExpanded && 'rotate-180',
                        )}
                      />
                    </button>
                  </div>
                </div>

                {majorExpanded && (
                  <div
                    className={cn(
                      'mt-2 ml-1.5 space-y-1.5 border-l-2 pl-3',
                      pf.majorPlus ? 'border-emerald-200' : 'border-slate-300',
                    )}
                  >
                    {majorCatalog.map((dest) => {
                      const checked = pf.majorDestinations.includes(
                        dest.id as PlusMajorDestinationId,
                      );
                      const isOnlyThis =
                        !pf.regular &&
                        pf.majorPlus &&
                        pf.majorDestinations.length === 1 &&
                        checked &&
                        !pf.stopoverPlus;
                      return (
                        <div
                          key={dest.id}
                          className="flex items-center justify-between gap-2 py-0.5"
                        >
                          <Checkbox
                            checked={checked}
                            shadow={!pf.majorPlus}
                            onChange={(v) => toggleMajorDestination(dest, v)}
                            label={`${dest.label} (${dest.typicalDuration})`}
                            description={dest.highlights}
                            className="min-w-0 flex-1"
                          />
                          {!isOnlyThis && (
                            <button
                              type="button"
                              onClick={() => selectOnlyDestination(dest)}
                              className="shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                            >
                              Hanya ini
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Tier 2 — Plus Singgah Transit / Sorotan */}
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="flex items-start justify-between gap-1.5">
                  <Checkbox
                    checked={pf.stopoverPlus}
                    onChange={(v) => {
                      if (v) setStopoverExpanded(true);
                      applyProgramUpdate(
                        v
                          ? {
                              stopoverPlus: true,
                              stopoverDestinations: [...ALL_STOPOVER_PLUS_IDS],
                            }
                          : { stopoverPlus: false },
                        { checkAutoTransit: v, transitContextLabel: 'Plus Singgah / Sorotan' },
                      );
                    }}
                    label={`Plus Singgah / Sorotan (${pf.stopoverPlus ? pf.stopoverDestinations.length : 0}/${ALL_STOPOVER_PLUS_IDS.length})`}
                    description="Al-Ula, Dubai, Doha, Singapura, Haikou, dll. (≤ 1 mlm)"
                    className="flex-1"
                  />
                  <div className="mt-0.5 flex shrink-0 items-center gap-1">
                    {!isOnlyStopoverAll && (
                      <button
                        type="button"
                        onClick={selectOnlyStopoverAll}
                        className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        Hanya ini
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setStopoverExpanded((o) => !o)}
                      aria-expanded={stopoverExpanded}
                      aria-label="Pilih destinasi Plus Singgah / Sorotan"
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <ChevronDown
                        className={cn(
                          'h-3.5 w-3.5 transition-transform duration-200',
                          stopoverExpanded && 'rotate-180',
                        )}
                      />
                    </button>
                  </div>
                </div>

                {stopoverExpanded && (
                  <div
                    className={cn(
                      'mt-2 ml-1.5 space-y-1.5 border-l-2 pl-3',
                      pf.stopoverPlus ? 'border-emerald-200' : 'border-slate-300',
                    )}
                  >
                    {stopoverCatalog.map((dest) => {
                      const checked = pf.stopoverDestinations.includes(
                        dest.id as PlusStopoverDestinationId,
                      );
                      const isOnlyThis =
                        !pf.regular &&
                        !pf.majorPlus &&
                        pf.stopoverPlus &&
                        pf.stopoverDestinations.length === 1 &&
                        checked;
                      const inSaudi = !dest.requiresIntlTransitCityTour;
                      return (
                        <div
                          key={dest.id}
                          className="flex items-center justify-between gap-2 py-0.5"
                        >
                          <div className="min-w-0 flex-1">
                            <Checkbox
                              checked={checked}
                              shadow={!pf.stopoverPlus}
                              onChange={(v) => toggleStopoverDestination(dest, v)}
                              label={
                                inSaudi
                                  ? `${dest.label} · Arab Saudi (${dest.typicalDuration})`
                                  : `${dest.label} (${dest.typicalDuration})`
                              }
                              description={dest.highlights}
                            />
                          </div>
                          {!isOnlyThis && (
                            <button
                              type="button"
                              onClick={() => selectOnlyDestination(dest)}
                              className="shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                            >
                              Hanya ini
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Add-on Sorotan (e.g. Al-Ula) switch when filtering without Umroh Reguler */}
          {!pf.regular && pf.stopoverPlus && (
            <div className="rounded-xl border border-stone-200/90 bg-stone-50/80 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span className="text-[11.5px] font-semibold text-stone-800">
                    Sertakan paket Reguler dgn Add-on Sorotan
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddonInfo((v) => !v)}
                    aria-label="Info add-on tur sorotan"
                    className="rounded-full p-0.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={pf.allowStopoverAddon}
                  onClick={() =>
                    applyProgramUpdate({ allowStopoverAddon: !pf.allowStopoverAddon })
                  }
                  className={cn(
                    'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
                    pf.allowStopoverAddon ? 'bg-emerald-700' : 'bg-stone-300',
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200',
                      pf.allowStopoverAddon ? 'translate-x-4' : 'translate-x-0',
                    )}
                  />
                </button>
              </div>

              {showAddonInfo && (
                <p className="mt-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] leading-relaxed text-amber-950">
                  Menyertakan paket Umroh Reguler yang menyediakan opsi ekskursi resmi berbayar ke
                  destinasi sorotan terpilih — misalnya <strong>Add-on Tur Al-Ula (+Rp/pax)</strong>{' '}
                  dari Madinah.
                </p>
              )}
            </div>
          )}

          {/* Min-1 program guard warning */}
          {minProgramWarn && (
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>Minimal satu kategori program harus dipilih.</span>
            </div>
          )}

          {/* Auto-activated Transit Internasional (City Tour) banner */}
          {autoTransitNotice && (
            <div
              role="status"
              className="flex items-start justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/90 px-2.5 py-2 text-[11px] text-emerald-950"
            >
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="leading-snug">{autoTransitNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setAutoTransitNotice(null)}
                aria-label="Tutup notifikasi"
                className="shrink-0 text-emerald-700 hover:text-emerald-950"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Warning if user later manually turned off Transit Internasional (City Tour) */}
          {needsIntlCityTourWarning && (
            <div
              role="status"
              className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50/90 px-2.5 py-2 text-[11px] text-amber-950"
            >
              <div className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <p className="leading-snug">
                  Destinasi Plus luar Arab Saudi membutuhkan penerbangan{' '}
                  <strong>Transit Internasional (City Tour)</strong> yang saat ini sedang nonaktif.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const { nextFlightTypes } = enableIntlCityTourFlightTypes(filters.flightTypes);
                  onChange({ ...filters, flightTypes: nextFlightTypes });
                }}
                className="ml-5 rounded border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                + Aktifkan &ldquo;Transit Internasional (City Tour)&rdquo;
              </button>
            </div>
          )}

          {/* Helpful 1-tap duration expansion if selected Plus tours exist in longer duration buckets */}
          {missingDurationBuckets.length > 0 && (
            <div className="space-y-1.5 rounded-lg border border-sky-200/90 bg-sky-50/70 px-2.5 py-2 text-[11px] text-sky-950">
              <div className="flex items-start gap-1.5">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                <p className="leading-snug">
                  Tersedia juga paket Plus pada durasi lebih panjang yang belum dicentang di tab{' '}
                  <strong>Durasi</strong>:
                </p>
              </div>
              <div className="ml-5 flex flex-wrap gap-1.5">
                {missingDurationBuckets.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        travelDays: [...filters.travelDays, b.value],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded border border-sky-300 bg-white px-2 py-0.5 text-[10.5px] font-semibold text-sky-900 transition hover:bg-sky-100"
                  >
                    <MapPin className="h-2.5 w-2.5" />
                    <span>+ {b.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
