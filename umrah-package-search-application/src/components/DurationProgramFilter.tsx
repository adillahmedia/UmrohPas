import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Info,
  MapPin,
  Sparkles,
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
  PlusMajorDestinationId,
  PlusStopoverDestinationId,
  ProgramPlusFilterValue,
} from '../types';
import { cn } from '../utils/cn';
import {
  defaultProgramPlusFilter,
  isProgramPlusCustom,
  matchProgramPlus,
  normalizeProgramPlusFilter,
} from '../utils/filters';
import { InfoPopover } from './ui';
import { MultiSelect, type Option } from './MultiSelect';

interface DurationProgramFilterProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  panel: 'experience' | 'plus' | 'transit';
  menuView: MenuViewMode;
  onMenuViewChange: (mode: MenuViewMode) => void;
}

export function DurationProgramFilter({
  filters,
  onChange,
  panel,
  menuView,
  onMenuViewChange,
}: DurationProgramFilterProps) {
  const pf = normalizeProgramPlusFilter(filters.programPlus);
  const [showAddonInfo, setShowAddonInfo] = useState(false);

  const destinationCatalog = useMemo(
    () =>
      plusDestinations.filter((destination) =>
        panel === 'plus'
          ? destination.tier === 'major'
          : panel === 'transit' &&
            destination.tier === 'stopover' &&
            destination.id !== 'al_ula',
      ),
    [panel],
  );
  const familyActive = panel === 'plus' ? pf.majorPlus : panel === 'transit' && pf.stopoverPlus;
  const selectedDestinations =
    panel === 'plus'
      ? pf.majorDestinations
      : panel === 'transit'
        ? pf.stopoverDestinations.filter((destinationId) => destinationId !== 'al_ula')
        : [];
  const destinationOptions = useMemo<Option[]>(
    () =>
      destinationCatalog.map((destination) => ({
        value: destination.id,
        label: destination.label,
        sublabel: `${destination.countryOrRegion} · ${destination.typicalDuration} · ${destination.highlights}`,
        searchTerms: `${destination.label} ${destination.countryOrRegion} ${destination.highlights} ${destination.typicalDuration} ${destination.keywords}`,
        searchAliases: destination.keywords.split(/\s+/),
        locked: !familyActive,
        lockReason: familyActive ? undefined : 'Aktifkan sub-menu ini untuk mengubah pilihan',
      })),
    [destinationCatalog, familyActive],
  );

  const applyProgramUpdate = (nextRaw: Partial<ProgramPlusFilterValue>) => {
    onChange({
      ...filters,
      programPlus: normalizeProgramPlusFilter({ ...pf, ...nextRaw }),
    });
  };

  const updateDestinations = (values: string[]) => {
    if (panel === 'plus') {
      const nextList = values as PlusMajorDestinationId[];
      applyProgramUpdate({
        majorDestinations: [...nextList].sort(
          (a, b) => ALL_MAJOR_PLUS_IDS.indexOf(a) - ALL_MAJOR_PLUS_IDS.indexOf(b),
        ),
      });
    } else if (panel === 'transit') {
      const nextList = values as PlusStopoverDestinationId[];
      applyProgramUpdate({
        stopoverDestinations: [...nextList].sort(
          (a, b) => ALL_STOPOVER_PLUS_IDS.indexOf(a) - ALL_STOPOVER_PLUS_IDS.indexOf(b),
        ),
      });
    }
  };

  const programCustom = isProgramPlusCustom(pf);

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

  return (
    <div className="space-y-3">
      {panel === 'experience' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-600">Pilih tingkat detail filter yang ingin ditampilkan.</p>
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Tampilan Menu">
            {[
              { value: 'simple' as const, label: 'Simpel', description: 'Ramah pemula' },
              { value: 'detail' as const, label: 'Detail', description: 'Penggiat Umroh' },
              { value: 'complete' as const, label: 'Lengkap', description: 'Perfeksionis' },
            ].map((option) => {
              const selected = menuView === option.value;
              const isComplete = option.value === 'complete';
              return (
                <div key={option.value} className="relative">
                  <label
                    className={cn(
                      'flex min-h-20 w-full cursor-pointer flex-col gap-1 rounded-xl border p-3 transition focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-400',
                      isComplete && 'pr-9',
                      selected
                        ? isComplete
                          ? 'border-rose-800/80 bg-rose-50/70 ring-1 ring-rose-800/25'
                          : 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="menu-view-mode"
                        value={option.value}
                        checked={selected}
                        onChange={() => onMenuViewChange(option.value)}
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isComplete ? 'accent-rose-800' : 'accent-emerald-700',
                        )}
                      />
                      <span
                        className={cn(
                          'text-sm font-semibold',
                          selected
                            ? isComplete
                              ? 'text-rose-950'
                              : 'text-emerald-950'
                            : 'text-slate-900',
                        )}
                      >
                        {option.label}
                      </span>
                    </span>
                    <span className="pl-[26px] text-left text-[11px] leading-relaxed text-slate-600">
                      {option.description}
                    </span>
                  </label>
                  {isComplete && (
                    <span className="absolute top-3 right-3 z-10">
                      <InfoPopover
                        text="Peringatan: filter yang terlalu lengkap hingga hal terkecil bisa menyebabkan kekosongan pilihan paket. Gunakan filter lengkap dengan bijak."
                        ariaLabel="Peringatan filter Lengkap"
                        align="right"
                        buttonClassName="h-9 w-9 bg-rose-100 text-rose-900 hover:bg-rose-200 hover:text-rose-950 focus-visible:ring-rose-400"
                        iconClassName="h-5 w-5"
                      />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Destination controls shown inside the matching Program Umroh sub-menu. */}
      {panel !== 'experience' && (
        <div className="space-y-2.5">
          <MultiSelect
            options={destinationOptions}
            selected={selectedDestinations}
            onChange={updateDestinations}
            placeholder={panel === 'plus' ? 'Pilih destinasi Umroh Plus' : 'Pilih destinasi transit / sorotan'}
            searchPlaceholder={panel === 'plus' ? 'Cari negara atau kota...' : 'Cari negara, kota, atau sorotan...'}
          />

          {programCustom && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    programPlus: { ...defaultProgramPlusFilter(), mode: 'program' },
                  })
                }
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Reset Semua
              </button>
            </div>
          )}

          {/* Add-on Sorotan switch when filtering without Umroh Reguler */}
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
                  destinasi sorotan yang dipilih.
                </p>
              )}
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
