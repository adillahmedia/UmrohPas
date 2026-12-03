import {
  Armchair,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  Compass,
  Crown,
  MapPin,
  MessageCircle,
  Plane,
  PlaneTakeoff,
  Sparkles,
  Star,
  Tag,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { bsiExchangeRates, cabinClassOptions, includedLeafLabels } from '../data/constants';
import type {
  CabinFilterValue,
  HotelInfo,
  IncludedFilterValue,
  Package,
  PriceFilterValue,
  ProgramPlusFilterValue,
} from '../types';
import { cn } from '../utils/cn';
import {
  getEffectivePackagePricing,
  getPackageCabinBadges,
  getPackageIncludedMatches,
  getPackagePlusAddonBadges,
} from '../utils/filters';
import {
  flightSummary,
  formatAddonIdr,
  formatDate,
  formatNativeCurrency,
  formatRupiah,
  whatsappLink,
} from '../utils/format';

interface Props {
  pkg: Package;
  onDetail: (pkg: Package) => void;
  priceFilter?: PriceFilterValue;
  includedFilter?: IncludedFilterValue;
  cabinFilter?: CabinFilterValue;
  programPlusFilter?: ProgramPlusFilterValue;
}

export function Stars({ stars }: { stars: string }) {
  if (stars === 'Apartemen') {
    return <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">Apartemen</span>;
  }
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: Number(stars) }).map((_, i) => (
        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
      ))}
    </span>
  );
}

function HotelRow({ city, hotel }: { city: string; hotel: HotelInfo }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Hotel {city}</p>
      <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{hotel.name}</p>
      <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
        <Stars stars={hotel.stars} />
        <span className="text-slate-300">|</span>
        <span>{hotel.distance} m dari Masjid</span>
      </div>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-emerald-600">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500">{label}</p>
        <p className="truncate text-sm font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

export function PackageCard({
  pkg,
  onDetail,
  priceFilter,
  includedFilter,
  cabinFilter,
  programPlusFilter,
}: Props) {
  const pricing = getEffectivePackagePricing(pkg, priceFilter);
  const displayIdr = pricing?.idrAmount ?? pkg.price;
  const roomBadge = pricing
    ? pricing.isAnomalyNoQuad && pricing.roomType === 'triple'
      ? 'Mulai Triple (Maks. 3/kamar)'
      : `Kamar ${pricing.roomLabel}`
    : 'Kamar Quad';

  const baseCabinMeta = cabinClassOptions.find((o) => o.value === pkg.cabin.baseClass);
  const cabinBadges = getPackageCabinBadges(cabinFilter, pkg);
  const plusAddonBadges = getPackagePlusAddonBadges(programPlusFilter, pkg);
  const durationDisplay =
    pkg.plusTour && pkg.plusTour.saudiDays < pkg.travelDays
      ? `${pkg.travelDays} hari (${pkg.plusTour.saudiDays} hr Saudi)`
      : `${pkg.travelDays} hari`;

  const matchBreakdown = getPackageIncludedMatches(includedFilter, pkg);
  const activeLeafLabels = new Set(
    matchBreakdown.baseIncludedKeys.map((k) => includedLeafLabels[k]),
  );
  const plusTour = pkg.plusTour;
  if (
    matchBreakdown.baseIncludedKeys.includes('al_ula') &&
    plusTour?.destinationId === 'al_ula'
  ) {
    const plusTourIncludedLabel = pkg.includes.find((label) => label.startsWith(plusTour.titleLabel));
    if (plusTourIncludedLabel) activeLeafLabels.add(plusTourIncludedLabel);
  }
  const sortedIncludes = [
    ...pkg.includes.filter((i) => activeLeafLabels.has(i)),
    ...pkg.includes.filter((i) => !activeLeafLabels.has(i)),
  ];
  const extraMatchedBadgesCount =
    matchBreakdown.upgradeMatchedItems.length + matchBreakdown.excludedLabels.length;
  const maxBasePills = Math.max(2, 5 - extraMatchedBadgesCount);

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-5 py-3.5 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-sm font-bold">
            {pkg.travelBrand.charAt(0)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold">{pkg.travelBrand}</h3>
              {pkg.plusTour?.tier === 'major' && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/40">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  {pkg.plusTour.titleLabel}
                </span>
              )}
              {pkg.plusTour?.tier === 'stopover' && (
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-400/20 px-2 py-0.5 text-[11px] font-semibold text-sky-200 ring-1 ring-sky-300/35">
                  <Compass className="h-3 w-3 text-sky-300" />
                  {pkg.plusTour.titleLabel}
                </span>
              )}
            </div>
            <p className="truncate text-xs text-slate-400">
              {pkg.aircraft} · {baseCabinMeta?.label ?? 'Economy'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {pkg.promo && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white">
              <Tag className="h-3 w-3" /> Promo
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {pkg.rating.toFixed(1)}
          </span>
        </div>
      </header>

      <div className="space-y-4 p-5">
        {/* Tier 1 Vocal Point Banner (Multi-Day Umroh Plus) */}
        {pkg.plusTour?.tier === 'major' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-gradient-to-r from-indigo-50/90 via-sky-50/70 to-emerald-50/60 px-3.5 py-2.5 text-xs">
            <div className="flex min-w-0 items-start gap-2">
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-indigo-950">{pkg.plusTour.titleLabel}</span>
                  <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-indigo-900">
                    {pkg.plusTour.durationSummary}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-slate-700">{pkg.plusTour.citiesSummary}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-md bg-white/90 px-2 py-1 text-[11px] font-semibold text-emerald-900 ring-1 ring-slate-200/80">
              {pkg.plusTour.saudiDays} hari di Haramain
            </span>
          </div>
        )}
        {pkg.tokoh.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {pkg.tokoh.map((t) =>
              t.mendampingi ? (
                <span
                  key={t.tokohId}
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                >
                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    Mendampingi: {t.name}
                    {t.afiliasi === 'pemilik' ? ' (Pemilik)' : ''}
                  </span>
                </span>
              ) : (
                <span
                  key={t.tokohId}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600"
                >
                  <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>
                    {t.afiliasi === 'pemilik' ? 'Pemilik Travel' : 'Ambasador Travel'}:{' '}
                    <strong className="font-semibold text-slate-800">{t.name}</strong>
                  </span>
                </span>
              ),
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Info icon={<CalendarDays className="h-4 w-4" />} label="Berangkat" value={formatDate(pkg.departureDate)} />
          <Info icon={<Clock className="h-4 w-4" />} label="Durasi" value={durationDisplay} />
          <Info icon={<Plane className="h-4 w-4" />} label="Penerbangan" value={flightSummary(pkg)} />
          <Info icon={<PlaneTakeoff className="h-4 w-4" />} label="Bandara" value={`${pkg.airportCode} · ${pkg.airport}`} />
        </div>

        {/* Tier 2 Additional Selling Point Strip (Stopover Transit / Saudi Highlight) */}
        {pkg.plusTour?.tier === 'stopover' && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-sky-200 bg-sky-50/75 px-3 py-2 text-xs text-sky-950">
            <span className="inline-flex items-center gap-1.5 font-semibold text-sky-900">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-600" />
              <span>{pkg.plusTour.titleLabel}</span>
              <span className="rounded bg-white/90 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700 ring-1 ring-sky-200/80">
                {pkg.plusTour.durationSummary}
              </span>
            </span>
            <span className="text-[11.5px] text-slate-600">· {pkg.plusTour.citiesSummary}</span>
          </div>
        )}

        {/* Matched Paid Add-on Sorotan (e.g. Al-Ula Add-on on Regular package) */}
        {plusAddonBadges.length > 0 && (
          <div className="space-y-1.5">
            {plusAddonBadges.map((b, idx) => (
              <div
                key={`plus-addon-${idx}`}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-dashed border-amber-400 bg-amber-50/75 px-3 py-1.5 text-xs text-amber-950"
              >
                <span className="inline-flex items-center gap-1 font-semibold">
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>
                    Add-on Plus {b.label} ({formatAddonIdr(b.addonIdr)})
                  </span>
                </span>
                <span className="text-[11px] text-amber-900/85">· {b.note}</span>
              </div>
            ))}
          </div>
        )}

        {cabinBadges.length > 0 && (
          <div className="space-y-1.5">
            {cabinBadges.map((b, idx) => {
              const isLuxury = b.label.includes('First');
              if (b.kind === 'base_premium') {
                return (
                  <div
                    key={`cabin-base-${idx}`}
                    className={cn(
                      'flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border px-3 py-1.5 text-xs',
                      isLuxury
                        ? 'border-amber-300 bg-amber-50/80 text-amber-950'
                        : 'border-emerald-300 bg-emerald-50/80 text-emerald-950',
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      {isLuxury ? (
                        <Crown className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      ) : (
                        <Armchair className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      )}
                      <span>Kabin {b.label}</span>
                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200/80">
                        {b.coverageLabel}
                      </span>
                    </span>
                    {b.note && <span className="text-[11px] text-slate-600">· {b.note}</span>}
                  </div>
                );
              }
              return (
                <div
                  key={`cabin-upg-${idx}`}
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-dashed border-amber-400 bg-amber-50/75 px-3 py-1.5 text-xs text-amber-950"
                >
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      Upgrade {b.label} ({b.addonIdr ? formatAddonIdr(b.addonIdr) : 'Tersedia'})
                    </span>
                    <span className="rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-amber-300/70">
                      {b.coverageLabel}
                    </span>
                  </span>
                  {b.note && <span className="text-[11px] text-amber-900/80">· {b.note}</span>}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <HotelRow city="Makkah" hotel={pkg.makkahHotel} />
          <HotelRow city="Madinah" hotel={pkg.madinahHotel} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {matchBreakdown.upgradeMatchedItems.map((u) => (
            <span
              key={`upg-${u.key}`}
              className="inline-flex items-center gap-1 rounded-md border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900"
            >
              <ArrowUpRight className="h-3 w-3 shrink-0 text-amber-600" />
              <span>
                Upgrade: {u.label} ({formatAddonIdr(u.addonIdr)})
              </span>
            </span>
          ))}
          {matchBreakdown.excludedLabels.map((excLabel) => (
            <span
              key={`exc-${excLabel}`}
              className="inline-flex items-center gap-1 rounded-md border border-[#cfa0ad] bg-[#faf2f4] px-2.5 py-1 text-xs font-medium text-[#63182b]"
            >
              <X className="h-3 w-3 shrink-0 text-[#962642]" />
              <span>{excLabel}</span>
            </span>
          ))}
          {sortedIncludes.slice(0, maxBasePills).map((i) => {
            const matched = activeLeafLabels.has(i);
            return (
              <span
                key={i}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs',
                  matched
                    ? 'border-emerald-200 bg-emerald-50 font-medium text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600',
                )}
              >
                {matched && <Check className="h-3 w-3 shrink-0 text-emerald-600" />}
                <span>{i}</span>
              </span>
            );
          })}
          {sortedIncludes.length > maxBasePills && (
            <span className="rounded-md px-2 py-1 text-xs font-medium text-slate-500">
              +{sortedIncludes.length - maxBasePills} lainnya
            </span>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <span>Harga / pax</span>
              <span className="text-slate-300">·</span>
              <span
                className={cn(
                  'rounded px-1.5 py-0.5 text-[11px] font-semibold',
                  pricing?.isAnomalyNoQuad && pricing.roomType === 'triple'
                    ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                    : 'bg-slate-100 text-slate-700',
                )}
              >
                {roomBadge}
              </span>
            </div>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">{formatRupiah(displayIdr)}</p>
            {pkg.currency !== 'IDR' && pricing && (
              <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                {formatNativeCurrency(pricing.nativeAmount, pkg.currency)} · {bsiExchangeRates.sourceLabel}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onDetail(pkg)}
              className="flex-1 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none"
            >
              Detail Paket
            </button>
            <a
              href={whatsappLink(pkg.contactPhone, pkg.travelBrand)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 sm:flex-none"
            >
              <MessageCircle className="h-4 w-4" /> Hubungi Travel
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
