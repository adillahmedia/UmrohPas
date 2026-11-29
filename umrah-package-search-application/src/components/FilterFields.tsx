import { useMemo } from 'react';
import { AlertTriangle, Building2, CalendarDays, Clock, Hotel, Plane, PlaneTakeoff, Users } from 'lucide-react';
import { airlines, airports, madinahHotels, makkahHotels, travelDaysOptions } from '../data/constants';
import { travelBrands } from '../data/travelAgencies';
import { EARLIEST_DEPARTURE } from '../data/packages';
import type { Filters } from '../types';
import { cn } from '../utils/cn';
import {
  enableFlightCategories,
  evaluateAirlineCompatibility,
  getActiveAirlines,
  getAirportFlightWarnings,
} from '../utils/compatibility';
import { describeFlightTypes, describeSaudiRoutes, hotelFilterActive } from '../utils/filters';
import { DateRangePicker } from './DateRangePicker';
import { FilterSection } from './FilterSection';
import { FlightTypeSelector } from './FlightTypeSelector';
import { HotelFilter } from './HotelFilter';
import { MultiSelect, type Option } from './MultiSelect';
import { SaudiRouteSelector } from './SaudiRouteSelector';

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  variant: 'landing' | 'sidebar';
  showValidation?: boolean;
}

export function FilterFields({ filters, onChange, variant, showValidation = false }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const sidebar = variant === 'sidebar';
  const sectionVariant = sidebar ? 'plain' : 'card';

  const airportOptions = useMemo<Option[]>(
    () =>
      airports.map((a) => ({
        value: a.code,
        label: `${a.city} (${a.code})`,
        sublabel: a.name,
        searchTerms: `${a.code} ${a.city} ${a.name}`,
      })),
    [],
  );

  const airlineOptions = useMemo<Option[]>(
    () =>
      airlines.map((a) => {
        const compat = evaluateAirlineCompatibility(a, filters);
        return {
          value: a.name,
          label: a.name,
          sublabel: `Kode IATA: ${a.iata}`,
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

  const travelOptions = useMemo<Option[]>(
    () =>
      travelBrands.map((t) => ({
        value: t.name,
        label: t.name,
        sublabel: `CP: ${t.contact}`,
        searchTerms: `${t.name} ${t.contact}`,
      })),
    [],
  );

  const airportWarnings = useMemo(() => getAirportFlightWarnings(filters), [filters]);
  const activeAirlines = useMemo(() => getActiveAirlines(filters), [filters]);

  const open = (count: number, core = false) => !sidebar || core || count > 0;

  const dateCount = filters.departureDateStart || filters.departureDateEnd ? 1 : 0;
  const flightCount = describeFlightTypes(filters.flightTypes).length;
  const routeCount = describeSaudiRoutes(filters.saudiRoutes).length;
  const airportCount = filters.airports.length + routeCount;
  const makkahCount = hotelFilterActive(filters.makkahHotel) ? 1 : 0;
  const madinahCount = hotelFilterActive(filters.madinahHotel) ? 1 : 0;

  const airportError =
    (showValidation || sidebar) && filters.airports.length === 0
      ? 'Pilih minimal satu bandara keberangkatan'
      : undefined;
  const routeEmpty = routeCount === 0;

  const toggleDays = (v: string) =>
    set({ travelDays: filters.travelDays.includes(v) ? filters.travelDays.filter((d) => d !== v) : [...filters.travelDays, v] });

  const icon = 'h-4 w-4';

  return (
    <div className={cn(sidebar ? '' : 'grid items-start gap-4 md:grid-cols-2')}>
      <FilterSection icon={<Clock className={icon} />} label="Durasi Perjalanan" count={filters.travelDays.length} defaultOpen={open(filters.travelDays.length, true)} variant={sectionVariant}>
        <div className="grid grid-cols-2 gap-2">
          {travelDaysOptions.map((o) => {
            const on = filters.travelDays.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDays(o.value)}
                className={cn(
                  'rounded-md border px-3 py-2 text-sm font-medium transition',
                  on
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection icon={<CalendarDays className={icon} />} label="Tanggal Keberangkatan" count={dateCount} defaultOpen={open(dateCount, true)} variant={sectionVariant}>
        <DateRangePicker
          start={filters.departureDateStart}
          end={filters.departureDateEnd}
          onChange={(s, e) => set({ departureDateStart: s, departureDateEnd: e })}
          defaultMonth={EARLIEST_DEPARTURE}
          compact={sidebar}
        />
      </FilterSection>

      <FilterSection icon={<Plane className={icon} />} label="Tipe Penerbangan" count={flightCount} defaultOpen={open(flightCount, true)} variant={sectionVariant}>
        <FlightTypeSelector value={filters.flightTypes} onChange={(flightTypes) => set({ flightTypes })} />
      </FilterSection>

      <FilterSection
        icon={<PlaneTakeoff className={icon} />}
        label="Bandara & Rute Saudi"
        count={airportCount}
        defaultOpen={open(airportCount, true)}
        forceOpen={Boolean(airportError) || (showValidation && routeEmpty)}
        variant={sectionVariant}
      >
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-500">
            Bandara Keberangkatan<span className="ml-0.5 text-red-500" aria-hidden="true">*</span>
          </p>
          <MultiSelect
            options={airportOptions}
            selected={filters.airports}
            onChange={(airportsSel) => set({ airports: airportsSel })}
            placeholder="Pilih bandara"
            searchPlaceholder="Cari kota atau kode IATA bandara..."
            errorMessage={airportError}
            chipLabel={(code) => {
              const a = airports.find((x) => x.code === code);
              return a ? `${a.city} (${a.code})` : code;
            }}
          />
          {airportWarnings.length > 0 && (
            <div className="mt-2 space-y-2">
              {airportWarnings.map((w) => (
                <div
                  key={w.airportCode}
                  role="status"
                  className="rounded-md border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900"
                >
                  <div className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <p className="leading-relaxed">{w.message}</p>
                  </div>
                  {w.availableCategories.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 pl-5">
                      {w.availableCategories.map((cat) => (
                        <button
                          key={cat.category}
                          type="button"
                          onClick={() =>
                            set({
                              flightTypes: enableFlightCategories(filters.flightTypes, [cat.category]),
                            })
                          }
                          className="rounded border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
                        >
                          + Aktifkan &ldquo;{cat.label}&rdquo;
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-500">
            Rute di Arab Saudi<span className="ml-0.5 text-red-500" aria-hidden="true">*</span>
          </p>
          <SaudiRouteSelector
            value={filters.saudiRoutes}
            onChange={(saudiRoutes) => set({ saudiRoutes })}
          />
        </div>
      </FilterSection>

      <FilterSection
        icon={<Plane className={cn(icon, '-rotate-45')} />}
        label="Maskapai Penerbangan"
        count={activeAirlines.length}
        defaultOpen={open(filters.aircrafts.length)}
        variant={sectionVariant}
      >
        <MultiSelect
          options={airlineOptions}
          selected={filters.aircrafts}
          onChange={(aircrafts) => set({ aircrafts })}
          placeholder="Pilih maskapai"
          searchPlaceholder="Cari maskapai atau kode IATA (SV, GA, EK)..."
        />
      </FilterSection>

      <FilterSection icon={<Users className={icon} />} label="Nama Travel" count={filters.travelBrands.length} defaultOpen={open(filters.travelBrands.length)} variant={sectionVariant}>
        <MultiSelect
          options={travelOptions}
          selected={filters.travelBrands}
          onChange={(travelBrandsSel) => set({ travelBrands: travelBrandsSel })}
          placeholder="Pilih travel agency"
          searchPlaceholder="Cari nama travel..."
        />
      </FilterSection>

      <FilterSection icon={<Building2 className={icon} />} label="Hotel Makkah" count={makkahCount} defaultOpen={open(makkahCount)} variant={sectionVariant}>
        <HotelFilter hotels={makkahHotels} value={filters.makkahHotel} onChange={(makkahHotel) => set({ makkahHotel })} cityLabel="Makkah" />
      </FilterSection>

      <FilterSection icon={<Hotel className={icon} />} label="Hotel Madinah" count={madinahCount} defaultOpen={open(madinahCount)} variant={sectionVariant}>
        <HotelFilter hotels={madinahHotels} value={filters.madinahHotel} onChange={(madinahHotel) => set({ madinahHotel })} cityLabel="Madinah" />
      </FilterSection>
    </div>
  );
}

