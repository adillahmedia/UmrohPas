import { useMemo, useState } from 'react';
import { AlertCircle, RotateCcw, Search, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { FilterFields } from '../components/FilterFields';
import { Logo } from '../components/Logo';
import { allPackages } from '../data/packages';
import { travelBrands } from '../data/travelAgencies';
import type { Filters } from '../types';
import { createDefaultFilters, describeSaudiRoutes, filterPackages } from '../utils/filters';

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  onSearch: () => void;
}

const features = [
  { icon: Wallet, title: 'Bandingkan harga', text: 'Lihat harga dari puluhan travel dalam satu tempat, tanpa buka banyak tab.' },
  { icon: ShieldCheck, title: 'Travel terpercaya', text: 'Hubungi langsung penyelenggara dan tanyakan detail paket sebelum memutuskan.' },
  { icon: Sparkles, title: 'Filter lengkap', text: 'Atur tanggal, hotel, jarak ke masjid, maskapai, hingga tipe transit sesuai kebutuhan.' },
];

export function Landing({ filters, onChange, onSearch }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const matchingPackageCount = useMemo(
    () => filterPackages(filters, allPackages).length,
    [filters],
  );

  const errors: string[] = [];
  if (filters.airports.length === 0) {
    errors.push('Bandara Keberangkatan wajib diisi terlebih dahulu.');
  }
  if (describeSaudiRoutes(filters.saudiRoutes).length === 0) {
    errors.push('Rute di Arab Saudi wajib diisi terlebih dahulu (pilih minimal satu opsi).');
  }

  const submit = () => {
    if (errors.length > 0) {
      setSubmitted(true);
      return;
    }
    setSubmitted(false);
    onSearch();
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <span className="hidden text-sm text-slate-500 sm:block">{allPackages.length} paket · {travelBrands.length} travel</span>
      </header>

      <section
        className="relative border-b border-slate-200 bg-slate-50"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(226 232 240 / 0.6) 1px, transparent 1px), linear-gradient(to bottom, rgb(226 232 240 / 0.6) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 md:pt-16">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Pencarian paket umroh
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Temukan paket umroh <span className="text-emerald-600">terbaik</span> untuk Anda
            </h1>
            <p className="mt-4 text-base text-slate-600">
              Bandingkan jadwal, hotel, maskapai, dan harga dari berbagai travel — cepat, jelas, dan transparan.
            </p>
          </div>

          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50/80 p-3 shadow-sm backdrop-blur sm:p-4">
            <FilterFields filters={filters} onChange={onChange} variant="landing" showValidation={submitted} />

            {submitted && errors.length > 0 && (
              <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1">
                  {errors.map((err) => (
                    <p key={err}>{err}</p>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={submit}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <Search className="h-5 w-5" />
                <span>Cari Paket Umroh</span>
                <span
                  aria-live="polite"
                  aria-label={`${matchingPackageCount} paket cocok dengan filter aktif`}
                  className="rounded-full bg-white/20 px-2.5 py-0.5 text-sm tabular-nums"
                >
                  {matchingPackageCount.toLocaleString('id-ID')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  onChange(createDefaultFilters());
                }}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        © 2026 UmrohPas · Data paket bersifat contoh untuk demonstrasi.
      </footer>
    </div>
  );
}
