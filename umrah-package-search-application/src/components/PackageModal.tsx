import { useEffect } from 'react';
import {
  ArrowUpRight,
  Banknote,
  Check,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Sparkles,
  Star,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  bsiExchangeRates,
  cabinClassOptions,
  cabinCoverageLabels,
  convertToIdr,
  includedLeafLabels,
  plusDestinations,
  roomTypeOptions,
} from '../data/constants';
import type { IncludedLeafKey, Package, PriceFilterValue } from '../types';
import { cn } from '../utils/cn';
import { getEffectivePackagePricing } from '../utils/filters';
import { addDays, flightDetail, formatDate, formatNativeCurrency, formatRupiah, whatsappLink } from '../utils/format';
import { Stars } from './PackageCard';

interface Props {
  pkg: Package;
  onClose: () => void;
  priceFilter?: PriceFilterValue;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-900">{value}</span>
    </div>
  );
}

export function PackageModal({ pkg, onClose, priceFilter }: Props) {
  const pricing = getEffectivePackagePricing(pkg, priceFilter);
  const displayIdr = pricing?.idrAmount ?? pkg.price;
  const displayRoom = pricing?.roomType;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail paket ${pkg.travelBrand}`}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-xl">
        <div className="flex items-start justify-between gap-4 bg-slate-900 px-6 py-4 text-white">
          <div>
            <p className="text-xs text-slate-400">Detail Paket Umroh</p>
            <h2 className="text-lg font-semibold">{pkg.travelBrand}</h2>
            <div className="mt-1 flex items-center gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {pkg.rating.toFixed(1)}
              </span>
              {pkg.promo && <span className="rounded bg-emerald-500 px-2 py-0.5 font-semibold text-white">Promo</span>}
            </div>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-6">
          {pkg.plusTour && (
            <section>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                {pkg.plusTour.tier === 'major' ? (
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                ) : (
                  <Compass className="h-4 w-4 text-sky-600" />
                )}
                <span>
                  {pkg.plusTour.tier === 'major'
                    ? 'Program Utama: Umroh Plus (Multi-Hari)'
                    : 'Program Sorotan: Tur Singgah / Ekskursi Plus'}
                </span>
              </h3>
              <div
                className={cn(
                  'rounded-lg border p-4 text-sm',
                  pkg.plusTour.tier === 'major'
                    ? 'border-indigo-200 bg-indigo-50/60'
                    : 'border-sky-200 bg-sky-50/60',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-slate-900">{pkg.plusTour.titleLabel}</p>
                  <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                    {pkg.plusTour.durationSummary}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{pkg.plusTour.citiesSummary}</p>
                <p className="mt-1.5 text-xs font-medium text-emerald-800">
                  Alokasi ibadah di Arab Saudi: {pkg.plusTour.saudiDays} hari dari total{' '}
                  {pkg.travelDays} hari perjalanan
                </p>
              </div>
            </section>
          )}

          <section>
            <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Plane className="h-4 w-4 text-emerald-600" /> Jadwal & Penerbangan
            </h3>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 px-4">
              <Row label="Berangkat" value={formatDate(pkg.departureDate)} />
              <Row label="Estimasi pulang" value={formatDate(addDays(pkg.departureDate, pkg.travelDays - 1))} />
              <Row label="Durasi" value={`${pkg.travelDays} hari`} />
              <Row label="Bandara" value={`${pkg.airport} (${pkg.airportCode})`} />
              <Row label="Maskapai" value={pkg.aircraft} />
              <Row
                label="Kelas kabin dasar"
                value={
                  pkg.cabin.baseClass === 'economy'
                    ? 'Economy'
                    : `${cabinClassOptions.find((o) => o.value === pkg.cabin.baseClass)?.label ?? pkg.cabin.baseClass} (${cabinCoverageLabels[pkg.cabin.baseCoverage ?? 'full_intl']})`
                }
              />
              {pkg.cabin.baseCoverageNote && (
                <Row label="Cakupan kabin" value={pkg.cabin.baseCoverageNote} />
              )}
              <Row label="Tipe penerbangan" value={flightDetail(pkg)} />
              <Row label="Rute Saudi" value={pkg.saudiRoute} />
            </div>

            {pkg.cabin.upgrades && pkg.cabin.upgrades.length > 0 && (
              <div className="mt-2.5 space-y-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50/55 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-950">
                  <ArrowUpRight className="h-3.5 w-3.5 text-amber-600" />
                  <span>Opsi Upgrade Kelas Kabin Pesawat</span>
                </p>
                <div className="space-y-1.5">
                  {pkg.cabin.upgrades.map((u, idx) => {
                    const meta = cabinClassOptions.find((o) => o.value === u.cabinClass);
                    return (
                      <div
                        key={`${u.cabinClass}-${u.coverage}-${idx}`}
                        className="flex flex-col justify-between gap-1 rounded-md border border-amber-200/80 bg-white px-3 py-2 text-xs sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-slate-900">
                              {meta?.label ?? u.cabinClass}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700">
                              {cabinCoverageLabels[u.coverage]}
                            </span>
                          </div>
                          {u.note && <p className="mt-0.5 text-[11px] text-slate-600">{u.note}</p>}
                        </div>
                        <span className="shrink-0 font-semibold text-amber-800">
                          + {formatRupiah(u.addonIdr)} / pax
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MapPin className="h-4 w-4 text-emerald-600" /> Akomodasi
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { city: 'Makkah', h: pkg.makkahHotel },
                { city: 'Madinah', h: pkg.madinahHotel },
              ].map(({ city, h }) => (
                <div key={city} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Hotel {city}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{h.name}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
                    <Stars stars={h.stars} />
                    <span>· {h.distance} m dari Masjid</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Banknote className="h-4 w-4 text-emerald-600" /> Pilihan Kamar &amp; Harga per Pax
            </h3>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 px-4">
              {roomTypeOptions.map((opt) => {
                const native = pkg.roomPrices[opt.value];
                if (native === undefined) return null;
                const idr = convertToIdr(native, pkg.currency);
                const highlighted = displayRoom === opt.value;
                return (
                  <div
                    key={opt.value}
                    className={cn(
                      'flex items-center justify-between gap-4 py-2 text-sm',
                      highlighted && 'font-semibold text-emerald-800',
                    )}
                  >
                    <span>
                      {opt.label}{' '}
                      <span className="text-xs font-normal text-slate-400">· {opt.occupancy}</span>
                    </span>
                    <span className="text-right">
                      <span className="block font-semibold text-slate-900">{formatRupiah(idr)}</span>
                      {pkg.currency !== 'IDR' && (
                        <span className="block text-[11px] font-normal text-slate-500">
                          {formatNativeCurrency(native, pkg.currency)} ({bsiExchangeRates.sourceLabel})
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Harga Termasuk</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {pkg.includes.map((i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {i}
                </li>
              ))}
            </ul>
          </section>

          {((pkg.upgradeableItems && Object.keys(pkg.upgradeableItems).length > 0) ||
            (pkg.plusUpgrades && pkg.plusUpgrades.length > 0)) && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <ArrowUpRight className="h-4 w-4 text-amber-600" /> Opsi Upgrade / Add-on (Biaya Tambahan)
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {(pkg.plusUpgrades ?? []).map((pu) => {
                  const destLabel =
                    plusDestinations.find((d) => d.id === pu.destinationId)?.label ??
                    pu.destinationId;
                  return (
                    <li
                      key={`plus-upg-${pu.destinationId}`}
                      className="flex flex-col justify-between gap-1 rounded-md border border-dashed border-amber-400 bg-amber-50/75 px-3 py-2 text-xs text-slate-800 sm:col-span-2 sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">
                          Ekskursi Plus {destLabel}
                        </span>
                        <span className="block text-[11px] text-slate-600">{pu.note}</span>
                      </div>
                      <span className="shrink-0 font-semibold text-amber-800">
                        + {formatRupiah(pu.addonIdr)} / pax
                      </span>
                    </li>
                  );
                })}
                {(Object.entries(pkg.upgradeableItems ?? {}) as [IncludedLeafKey, number][]).map(
                  ([key, addonIdr]) => (
                    <li
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-md border border-dashed border-amber-300 bg-amber-50/60 px-3 py-1.5 text-xs text-slate-800"
                    >
                      <span className="font-medium">{includedLeafLabels[key]}</span>
                      <span className="shrink-0 font-semibold text-amber-800">
                        + {formatRupiah(addonIdr)} / pax
                      </span>
                    </li>
                  ),
                )}
              </ul>
            </section>
          )}

          {pkg.tokoh.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Users className="h-4 w-4 text-emerald-600" /> Tokoh &amp; Peran
              </h3>
              <div className="space-y-2">
                {pkg.tokoh.map((t) => (
                  <div
                    key={t.tokohId}
                    className={cn(
                      'flex flex-col gap-2 rounded-lg border p-3.5 sm:flex-row sm:items-center sm:justify-between',
                      t.mendampingi
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-slate-200 bg-slate-50',
                    )}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.descriptor}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {t.mendampingi ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
                          <UserCheck className="h-3.5 w-3.5" /> Mendampingi Jadwal Ini
                        </span>
                      ) : (
                        <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500">
                          Tidak mendampingi jadwal ini
                        </span>
                      )}
                      <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                        Afiliasi: {t.afiliasi === 'pemilik' ? 'Pemilik' : 'Ambasador'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Kontak Travel (Admin CP)</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" /> Admin: {pkg.contactPerson}
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" /> {pkg.contactPhone}
              </span>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-slate-500">
              Harga / pax {pricing ? `(${pricing.roomLabel})` : ''}
            </p>
            <p className="text-xl font-bold text-slate-900">{formatRupiah(displayIdr)}</p>
            {pkg.currency !== 'IDR' && pricing && (
              <p className="text-[11px] font-medium text-emerald-700">
                {formatNativeCurrency(pricing.nativeAmount, pkg.currency)} · {bsiExchangeRates.sourceLabel}
              </p>
            )}
          </div>
          <a
            href={whatsappLink(pkg.contactPhone, pkg.travelBrand)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> Hubungi Travel
          </a>
        </div>
      </div>
    </div>
  );
}
