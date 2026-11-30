import { useMemo, useState } from 'react';
import { ArrowLeft, PackageSearch, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { FilterFields } from '../components/FilterFields';
import { Logo } from '../components/Logo';
import { PackageCard } from '../components/PackageCard';
import { PackageModal } from '../components/PackageModal';
import { QuickFilter } from '../components/QuickFilter';
import { airports } from '../data/constants';
import { allPackages } from '../data/packages';
import type { Filters, Package, SortKey } from '../types';
import { cn } from '../utils/cn';
import { createDefaultFilters, createEmptyFilters, filterPackages, getActiveChips, sortPackages } from '../utils/filters';

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  onBack: () => void;
  loading: boolean;
}

const sorts: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Rekomendasi' },
  { key: 'price-asc', label: 'Harga Terendah' },
  { key: 'price-desc', label: 'Harga Tertinggi' },
  { key: 'rating', label: 'Rating' },
  { key: 'days', label: 'Durasi Terpendek' },
];

function Skeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="h-16 bg-slate-800" />
      <div className="space-y-4 p-5">
        <div className="grid grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-9 rounded bg-slate-100" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-16 rounded bg-slate-100" />
          <div className="h-16 rounded bg-slate-100" />
        </div>
        <div className="h-10 w-1/2 rounded bg-slate-100" />
      </div>
    </div>
  );
}

export function Results({ filters, onChange, onBack, loading }: Props) {
  const [sortBy, setSortBy] = useState<SortKey>('recommended');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selected, setSelected] = useState<Package | null>(null);

  const results = useMemo(
    () => sortPackages(filterPackages(filters, allPackages), sortBy, filters.price),
    [filters, sortBy],
  );

  const chips = useMemo(
    () =>
      getActiveChips(filters, {
        airport: (code) => airports.find((a) => a.code === code)?.city ?? code,
      }),
    [filters],
  );

  const reset = () => onChange({ ...createDefaultFilters(), airports: filters.airports });
  const clearAll = () => onChange({ ...createEmptyFilters(), airports: filters.airports });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo onClick={onBack} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-md border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filter
              {chips.length > 0 && (
                <span className="rounded-full bg-emerald-600 px-1.5 text-[11px] text-white">{chips.length}</span>
              )}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="hidden items-center gap-2 rounded-md border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" /> Ubah Pencarian
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-80 shrink-0 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <h2 className="text-lg font-semibold text-slate-900">Filter</h2>
              {chips.length > 0 && (
                <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800">
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>
            <FilterFields filters={filters} onChange={onChange} variant="sidebar" />
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Paket Umroh</h1>
              <p className="text-sm text-slate-600" aria-live="polite">
                {loading ? 'Mencari paket terbaik...' : `${results.length} paket ditemukan`}
              </p>
            </div>
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:pb-0" role="tablist" aria-label="Urutkan">
              {sorts.map((s) => (
                <button
                  key={s.key}
                  role="tab"
                  aria-selected={sortBy === s.key}
                  onClick={() => setSortBy(s.key)}
                  className={cn(
                    'shrink-0 rounded-md border px-3 py-1.5 text-xs font-semibold transition',
                    sortBy === s.key
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <QuickFilter key={c.id} label={c.label} value={c.value} onRemove={() => onChange(c.clear(filters))} />
              ))}
              <button type="button" onClick={clearAll} className="px-1 text-xs font-semibold text-slate-500 underline hover:text-slate-800">
                Hapus semua
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <Skeleton />
              <Skeleton />
              <Skeleton />
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <PackageSearch className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">Tidak ada paket yang cocok</h2>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
                Coba longgarkan filter, perluas rentang tanggal, atau hapus beberapa pilihan.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <RotateCcw className="h-4 w-4" /> Reset Filter
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((p) => (
                <PackageCard
                  key={p.id}
                  pkg={p}
                  onDetail={setSelected}
                  priceFilter={filters.price}
                  includedFilter={filters.included}
                  cabinFilter={filters.cabin}
                  programPlusFilter={filters.programPlus}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-white lg:hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
            <h2 className="text-lg font-semibold text-slate-900">Filter</h2>
            <div className="flex items-center gap-3">
              {chips.length > 0 && (
                <button type="button" onClick={reset} className="text-sm font-semibold text-emerald-700">
                  Reset
                </button>
              )}
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Tutup filter" className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <FilterFields filters={filters} onChange={onChange} variant="sidebar" />
          </div>
          <div className="border-t border-slate-200 p-4">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="w-full rounded-md bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Lihat {results.length} paket
            </button>
          </div>
        </div>
      )}

      {selected && (
        <PackageModal
          pkg={selected}
          priceFilter={filters.price}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
