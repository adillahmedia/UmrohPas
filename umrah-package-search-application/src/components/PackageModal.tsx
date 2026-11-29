import { useEffect } from 'react';
import { Check, MapPin, MessageCircle, Phone, Plane, Star, User, X } from 'lucide-react';
import type { Package } from '../types';
import { addDays, flightDetail, formatDate, formatRupiah, whatsappLink } from '../utils/format';
import { Stars } from './PackageCard';

interface Props {
  pkg: Package;
  onClose: () => void;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-900">{value}</span>
    </div>
  );
}

export function PackageModal({ pkg, onClose }: Props) {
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
              <Row label="Tipe penerbangan" value={flightDetail(pkg)} />
              <Row label="Rute Saudi" value={pkg.saudiRoute} />
            </div>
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
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Fasilitas Termasuk</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {pkg.includes.map((i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {i}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">Kontak Travel</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" /> {pkg.contactPerson}
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" /> {pkg.contactPhone}
              </span>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-slate-500">Harga / pax</p>
            <p className="text-xl font-bold text-slate-900">{formatRupiah(pkg.price)}</p>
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
