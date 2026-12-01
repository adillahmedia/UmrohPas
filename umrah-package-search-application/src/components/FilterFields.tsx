import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CalendarDays,
  Hotel,
  ListChecks,
  Plane,
  PlaneTakeoff,
  Sparkles,
  Users,
} from 'lucide-react';
import { airports, madinahHotels, makkahHotels } from '../data/constants';
import { EARLIEST_DEPARTURE } from '../data/packages';
import type { Filters } from '../types';
import { cn } from '../utils/cn';
import {
  enableFlightCategories,
  getActiveAirlines,
  getAirportFlightWarnings,
} from '../utils/compatibility';
import {
  describeFlightTypes,
  describeSaudiRoutes,
  defaultSaudiRoutes,
  hotelFilterCount,
  includedFilterCount,
  isCabinCustom,
  isPriceCustom,
  isProgramPlusCustom,
  normalizeIncludedFilter,
  normalizePriceFilter,
  normalizeTokohFilter,
  priceFilterCount,
  travelTokohCount,
} from '../utils/filters';
import { AirlineCabinFilter } from './AirlineCabinFilter';
import { DurationProgramFilter } from './DurationProgramFilter';
import { DepartureDateFilter } from './DepartureDateFilter';
import { FilterSection } from './FilterSection';
import { FlightTypeSelector } from './FlightTypeSelector';
import { HotelFilter, HotelFilterBody, HotelModeTabs } from './HotelFilter';
import { IncludedFilter, IncludedFilterBody, IncludedModeTabs } from './IncludedFilter';
import { MultiSelect, type Option } from './MultiSelect';
import { PriceFilter, PriceFilterBody, PriceModeTabs } from './PriceFilter';
import { SaudiRouteSelector } from './SaudiRouteSelector';
import { TravelTokohFilter } from './TravelTokohFilter';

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

  const airportWarnings = useMemo(() => getAirportFlightWarnings(filters), [filters]);
  const activeAirlines = useMemo(() => getActiveAirlines(filters), [filters]);
  const airlineAndCabinCount = activeAirlines.length + (isCabinCustom(filters.cabin) ? 1 : 0);

  const open = (count: number, core = false) => !sidebar || core || count > 0;

  const dateCount = (filters.departureDateStart || filters.departureDateEnd ? 1 : 0) + filters.travelDays.length;
  const flightCount = describeFlightTypes(filters.flightTypes).length;
  const routeCount = describeSaudiRoutes(filters.saudiRoutes).length;
  const airportCount = filters.airports.length + (filters.menuView === 'complete' ? routeCount : 0);
  const travelAndTokohCount = travelTokohCount(filters);
  const makkahCount = hotelFilterCount(filters.makkahHotel, makkahHotels);
  const madinahCount = hotelFilterCount(filters.madinahHotel, madinahHotels);
  const priceValue = normalizePriceFilter(filters.price);
  const includedValue = normalizeIncludedFilter(filters.included);
  const priceCount = priceFilterCount(priceValue);
  const includedCount = includedFilterCount(includedValue);

  const [makkahExpanded, setMakkahExpanded] = useState(() => makkahCount > 0);
  const [madinahExpanded, setMadinahExpanded] = useState(() => madinahCount > 0);
  const [priceExpanded, setPriceExpanded] = useState(() => isPriceCustom(priceValue));
  const [includedExpanded, setIncludedExpanded] = useState(() => includedCount > 0);

  const handleSubTabSelect = <M extends string, V extends { mode: M }>(
    current: V,
    expanded: boolean,
    setExpanded: (next: boolean) => void,
    update: (next: V) => void,
    mode: M,
  ) => {
    if (!expanded) {
      update({ ...current, mode });
      setExpanded(true);
    } else if (current.mode === mode) {
      setExpanded(false);
    } else {
      update({ ...current, mode });
    }
  };

  const airportError =
    (showValidation || sidebar) && filters.airports.length === 0
      ? 'Pilih minimal satu bandara keberangkatan'
      : undefined;
  const routeEmpty = routeCount === 0;
  const experienceCount = isProgramPlusCustom(filters.programPlus) ? 1 : 0;

  const icon = 'h-4 w-4';

  return (
    <div className={cn(sidebar ? '' : 'grid gap-4 md:grid-cols-2')}>
      <FilterSection
        icon={<Sparkles className={icon} />}
        label="Pengalaman Umroh"
        count={experienceCount}
        defaultOpen={open(experienceCount, true)}
        variant={sectionVariant}
      >
        <DurationProgramFilter
          filters={filters}
          onChange={onChange}
          menuView={filters.menuView}
          onMenuViewChange={(menuView) =>
            set({
              menuView,
              ...(menuView !== 'complete' && routeCount === 0
                ? { saudiRoutes: defaultSaudiRoutes() }
                : {}),
            })
          }
        />
      </FilterSection>

      <FilterSection
        icon={<CalendarDays className={icon} />}
        label="Jadwal Berangkat"
        count={dateCount}
        defaultOpen={open(dateCount, true)}
        variant={sectionVariant}
      >
        <DepartureDateFilter
          filters={filters}
          travelDays={filters.travelDays}
          onChangeTravelDays={(travelDays) => set({ travelDays })}
          start={filters.departureDateStart}
          end={filters.departureDateEnd}
          onChangeDates={(departureDateStart, departureDateEnd) =>
            set({ departureDateStart, departureDateEnd })
          }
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
        forceOpen={Boolean(airportError) || (filters.menuView === 'complete' && showValidation && routeEmpty)}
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
        {filters.menuView === 'complete' && (
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-500">
              Rute di Arab Saudi<span className="ml-0.5 text-red-500" aria-hidden="true">*</span>
            </p>
            <SaudiRouteSelector
              value={filters.saudiRoutes}
              onChange={(saudiRoutes) => set({ saudiRoutes })}
            />
          </div>
        )}
      </FilterSection>

      <FilterSection
        icon={<Plane className={cn(icon, '-rotate-45')} />}
        label="Maskapai & Kelas Kabin"
        count={airlineAndCabinCount}
        defaultOpen={open(filters.aircrafts.length + (isCabinCustom(filters.cabin) ? 1 : 0))}
        variant={sectionVariant}
      >
        <AirlineCabinFilter
          filters={filters}
          onChange={onChange}
          simpleMode={filters.menuView !== 'complete'}
        />
      </FilterSection>

      <FilterSection
        icon={<Users className={icon} />}
        label="Travel & Tokoh"
        count={travelAndTokohCount}
        defaultOpen={open(travelAndTokohCount)}
        variant={sectionVariant}
      >
        <TravelTokohFilter
          selectedTravels={filters.travelBrands}
          onChangeTravels={(travelBrandsSel) => set({ travelBrands: travelBrandsSel })}
          tokoh={normalizeTokohFilter(filters.tokoh)}
          onChangeTokoh={(tokoh) => set({ tokoh })}
        />
      </FilterSection>

      {sidebar ? (
        <>
          <FilterSection
            icon={<Building2 className={icon} />}
            label="Hotel Makkah"
            count={makkahCount}
            defaultOpen={open(makkahCount)}
            variant={sectionVariant}
          >
            <HotelFilter
              hotels={makkahHotels}
              value={filters.makkahHotel}
              onChange={(makkahHotel) => set({ makkahHotel })}
              cityLabel="Makkah"
              mosqueName="Masjidil Haram"
            />
          </FilterSection>

          <FilterSection
            icon={<Hotel className={icon} />}
            label="Hotel Madinah"
            count={madinahCount}
            defaultOpen={open(madinahCount)}
            variant={sectionVariant}
          >
            <HotelFilter
              hotels={madinahHotels}
              value={filters.madinahHotel}
              onChange={(madinahHotel) => set({ madinahHotel })}
              cityLabel="Madinah"
              mosqueName="Masjid Nabawi"
            />
          </FilterSection>

          <FilterSection
            icon={<Banknote className={icon} />}
            label="Harga"
            count={priceCount}
            defaultOpen={open(priceCount)}
            variant={sectionVariant}
          >
            <PriceFilter value={priceValue} onChange={(price) => set({ price })} />
          </FilterSection>

          {filters.menuView === 'complete' && (
            <FilterSection
              icon={<ListChecks className={icon} />}
              label="Harga Termasuk"
              count={includedCount}
              defaultOpen={open(includedCount)}
              variant={sectionVariant}
            >
              <IncludedFilter value={includedValue} onChange={(included) => set({ included })} />
            </FilterSection>
          )}
        </>
      ) : (
        <>
          <FilterSection
            icon={<Building2 className={icon} />}
            label="Hotel Makkah"
            count={makkahCount}
            open={makkahExpanded}
            onOpenChange={setMakkahExpanded}
            variant={sectionVariant}
            preview={
              <HotelModeTabs
                value={filters.makkahHotel}
                hotels={makkahHotels}
                expanded={makkahExpanded}
                onSelectMode={(mode) =>
                  handleSubTabSelect(
                    filters.makkahHotel,
                    makkahExpanded,
                    setMakkahExpanded,
                    (makkahHotel) => set({ makkahHotel }),
                    mode,
                  )
                }
              />
            }
          >
            <HotelFilterBody
              hotels={makkahHotels}
              value={filters.makkahHotel}
              onChange={(makkahHotel) => set({ makkahHotel })}
              cityLabel="Makkah"
              mosqueName="Masjidil Haram"
            />
          </FilterSection>

          <FilterSection
            icon={<Hotel className={icon} />}
            label="Hotel Madinah"
            count={madinahCount}
            open={madinahExpanded}
            onOpenChange={setMadinahExpanded}
            variant={sectionVariant}
            preview={
              <HotelModeTabs
                value={filters.madinahHotel}
                hotels={madinahHotels}
                expanded={madinahExpanded}
                onSelectMode={(mode) =>
                  handleSubTabSelect(
                    filters.madinahHotel,
                    madinahExpanded,
                    setMadinahExpanded,
                    (madinahHotel) => set({ madinahHotel }),
                    mode,
                  )
                }
              />
            }
          >
            <HotelFilterBody
              hotels={madinahHotels}
              value={filters.madinahHotel}
              onChange={(madinahHotel) => set({ madinahHotel })}
              cityLabel="Madinah"
              mosqueName="Masjid Nabawi"
            />
          </FilterSection>

          <FilterSection
            icon={<Banknote className={icon} />}
            label="Harga"
            count={priceCount}
            open={priceExpanded}
            onOpenChange={setPriceExpanded}
            variant={sectionVariant}
            preview={
              <PriceModeTabs
                value={priceValue}
                expanded={priceExpanded}
                onSelectMode={(mode) =>
                  handleSubTabSelect(
                    priceValue,
                    priceExpanded,
                    setPriceExpanded,
                    (price) => set({ price }),
                    mode,
                  )
                }
              />
            }
          >
            <PriceFilterBody value={priceValue} onChange={(price) => set({ price })} />
          </FilterSection>

          {filters.menuView === 'complete' && (
            <FilterSection
              icon={<ListChecks className={icon} />}
              label="Harga Termasuk"
              count={includedCount}
              open={includedExpanded}
              onOpenChange={setIncludedExpanded}
              variant={sectionVariant}
              preview={
                <IncludedModeTabs
                  value={includedValue}
                  expanded={includedExpanded}
                  onSelectMode={(mode) =>
                    handleSubTabSelect(
                      includedValue,
                      includedExpanded,
                      setIncludedExpanded,
                      (included) => set({ included }),
                      mode,
                    )
                  }
                />
              }
            >
              <IncludedFilterBody value={includedValue} onChange={(included) => set({ included })} />
            </FilterSection>
          )}
        </>
      )}
    </div>
  );
}

