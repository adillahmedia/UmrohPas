import { useMemo } from 'react';
import { Building2, CalendarDays, Clock, Hotel, Plane, PlaneTakeoff, Users } from 'lucide-react';
import { airlines, airports, madinahHotels, makkahHotels, saudiRoutes, travelDaysOptions } from '../data/constants';
import { travelBrands } from '../data/travelAgencies';
import { EARLIEST_DEPARTURE } from '../data/packages';
import type { Filters } from '../types';
import { cn } from '../utils/cn';
import { describeFlightTypes, hotelFilterActive } from '../utils/filters';
import { DateRangePicker } from './DateRangePicker';
import { FilterSection } from './FilterSection';
import { FlightTypeSelector } from './FlightTypeSelector';
import { HotelFilter } from './HotelFilter';
import { MultiSelect } from './MultiSelect';

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  variant: 'landing' | 'sidebar';
}

export function FilterFields({ filters, onChange, variant }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const sidebar = variant === 'sidebar';
  const sectionVariant = sidebar ? 'plain' : 'card';

  const airportOptions = useMemo(
    () => airports.map((a) => ({ value: a.code, label: `${a.city} (${a.code})`, sublabel: a.name })),
    [],
  );
  const routeOptions = useMemo(() => saudiRoutes.map((r) => ({ value: r, label: r })), []);
  const airlineOptions = useMemo(
    () => airlines.map((a) => ({ value: a.name, label: a.name, sublabel: `Kode IATA: ${a.iata}` })),
    [],
  );
  const travelOptions = useMemo(
    () => travelBrands.map((t) => ({ value: t.name, label: t.name, sublabel: `CP: ${t.contact}` })),
    [],
  );

  const open = (count: number, core = false) => !sidebar || core || count > 0;

  const dateCount = filters.departureDateStart || filters.departureDateEnd ? 1 : 0;
  const flightCount = describeFlightTypes(filters.flightTypes).length;
  const airportCount = filters.airports.length + filters.saudiRoutes.length;
  const makkahCount = hotelFilterActive(filters.makkahHotel) ? 1 : 0;
  const madinahCount = hotelFilterActive(filters.madinahHotel) ? 1 : 0;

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

      <FilterSection icon={<PlaneTakeoff className={icon} />} label="Bandara & Rute Saudi" count={airportCount} defaultOpen={open(airportCount, true)} variant={sectionVariant}>
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-500">Bandara keberangkatan</p>
          <MultiSelect
            options={airportOptions}
            selected={filters.airports}
            onChange={(airportsSel) => set({ airports: airportsSel })}
            placeholder="Pilih bandara"
            searchPlaceholder="Cari kota atau bandara..."
            chipLabel={(code) => {
              const a = airports.find((x) => x.code === code);
              return a ? `${a.city} (${a.code})` : code;
            }}
          />
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-500">Rute di Arab Saudi</p>
          <MultiSelect
            options={routeOptions}
            selected={filters.saudiRoutes}
            onChange={(r) => set({ saudiRoutes: r })}
            placeholder="Pilih rute"
            searchable={false}
          />
        </div>
      </FilterSection>

      <FilterSection icon={<Plane className={cn(icon, '-rotate-45')} />} label="Maskapai Penerbangan" count={filters.aircrafts.length} defaultOpen={open(filters.aircrafts.length)} variant={sectionVariant}>
        <MultiSelect
          options={airlineOptions}
          selected={filters.aircrafts}
          onChange={(aircrafts) => set({ aircrafts })}
          placeholder="Pilih maskapai"
          searchPlaceholder="Cari maskapai..."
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

