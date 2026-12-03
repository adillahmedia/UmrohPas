import { DISTANCE_CAP, DISTANCE_NO_LIMIT, PRICE_NO_LIMIT } from '../data/constants';
import type { CurrencyCode, Package, TransitType } from '../types';

export const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatRupiah(value: number): string {
  return 'Rp ' + value.toLocaleString('id-ID');
}

export function formatDistance(value: number): string {
  if (value >= DISTANCE_NO_LIMIT) return '2 km+';
  if (value >= 1000) {
    return `${(value / 1000).toString().replace('.', ',')} km`;
  }
  return `${value} m`;
}

export function formatDistanceRange(min: number, max: number): string {
  if (min >= DISTANCE_CAP && max >= DISTANCE_NO_LIMIT) {
    return '2 km+';
  }
  return `${formatDistance(min)} – ${formatDistance(max)}`;
}

export function formatJuta(value: number): string {
  if (value >= PRICE_NO_LIMIT) return 'Rp 100 Jt+';
  const millions = value / 1_000_000;
  const formatted = Number.isInteger(millions)
    ? String(millions)
    : millions.toFixed(1).replace('.', ',');
  return `Rp ${formatted} Jt`;
}

export function formatNativeCurrency(amount: number, currency: CurrencyCode): string {
  if (currency === 'IDR') return formatRupiah(amount);
  return `${currency} ${amount.toLocaleString('id-ID')}`;
}

export function formatAddonIdr(value: number): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const formatted = Number.isInteger(millions)
      ? String(millions)
      : Number((millions).toFixed(2)).toString().replace('.', ',');
    return `+Rp ${formatted} Jt`;
  }
  const thousands = Math.round(value / 1_000);
  return `+Rp ${thousands.toLocaleString('id-ID')} rb`;
}

export function toIso(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function parseIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m: m - 1, d };
}

export function formatDate(iso: string, withYear = true): string {
  if (!iso) return '';
  const { y, m, d } = parseIso(iso);
  return `${d} ${MONTHS_SHORT[m]}${withYear ? ' ' + y : ''}`;
}

export function addDays(iso: string, days: number): string {
  const { y, m, d } = parseIso(iso);
  const date = new Date(y, m, d + days);
  return toIso(date.getFullYear(), date.getMonth(), date.getDate());
}

export function diffDays(a: string, b: string): number {
  const pa = parseIso(a);
  const pb = parseIso(b);
  const ta = Date.UTC(pa.y, pa.m, pa.d);
  const tb = Date.UTC(pb.y, pb.m, pb.d);
  return Math.round((tb - ta) / 86400000);
}

export const transitLabels: Record<TransitType, string> = {
  direct: 'Langsung',
  transit_domestic_overnight: 'Feeder Domestik · Menginap',
  transit_domestic_no_overnight: 'Feeder Domestik · Tidak Menginap',
  transit_international_city_tour: 'Transit Internasional (City Tour)',
  transit_international_no_city_tour: 'Transit Internasional (Tanpa City Tour)',
};

function plusFeederLabel(pkg: Package): string {
  if (pkg.domesticFeeder === 'none') return 'Tanpa Feeder Domestik';
  if (pkg.domesticFeeder === 'overnight') return 'Feeder Domestik · Menginap';
  if (pkg.domesticFeeder === 'no_overnight') return 'Feeder Domestik · Tidak Menginap';
  return 'Feeder Domestik · Belum diketahui';
}

export function flightSummary(pkg: Package): string {
  if (pkg.plusTour) return plusFeederLabel(pkg);
  if (pkg.domesticFeeder === 'overnight') return 'Feeder Domestik · Menginap';
  if (pkg.domesticFeeder === 'no_overnight') return 'Feeder Domestik · Tidak Menginap';
  if (pkg.domesticFeeder === 'none' || pkg.transitType === 'direct') return 'Langsung';
  if (pkg.transitType.startsWith('transit_domestic')) return 'Feeder Domestik';
  return 'Transit Internasional';
}

export function flightDetail(pkg: Package): string {
  if (pkg.plusTour) return `Program Umroh Plus · ${plusFeederLabel(pkg)}`;
  if (pkg.transitType === 'direct') return 'Penerbangan langsung tanpa transit';
  return `${transitLabels[pkg.transitType]}${pkg.transitCity ? ` · ${pkg.transitCity}, ${pkg.transitCountry}` : ''}`;
}

export function whatsappLink(phone: string, travel: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  const text = encodeURIComponent(`Assalamualaikum, saya tertarik dengan paket umroh dari ${travel}.`);
  return `https://wa.me/${digits}?text=${text}`;
}
