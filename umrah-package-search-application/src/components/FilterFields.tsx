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
  normalizeCabinFilter,
  normalizeProgramPlusFilter,
  normalizeIncludedFilter,
  normalizePriceFilter,
  normalizeTokohFilter,
  priceFilterCount,
  travelTokohCount,
} from '../utils/filters';
import { AirlineCabinFilter, AirlineCabinModeTabs } from './AirlineCabinFilter';
import { DurationProgramFilter } from './DurationProgramFilter';
import { DepartureDateFilter } from './DepartureDateFilter';
import { FilterSection } from './FilterSection';
import { FlightTypeSelector } from './FlightTypeSelector';
import { DomesticFeederFilter } from './DomesticFeederFilter';
import { HotelFilter, HotelFilterBody, HotelModeTabs } from './HotelFilter';
import { IncludedFilter, IncludedFilterBody, IncludedModeTabs } from './IncludedFilter';
import { MultiSelect, type Option } from './MultiSelect';
import { PriceFilter, PriceFilterBody, PriceModeTabs } from './PriceFilter';
import { SaudiRouteSelector } from './SaudiRouteSelector';
import { TravelTokohFilterBody, TravelTokohModeTabs } from './TravelTokohFilter';

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  variant: 'landing' | 'sidebar';
  showValidation?: boolean;
}

function ProgramActivationControl({
  title,
  description,
  active,
  onChange,
}: {
  title: string;
  description: string;
  active: boolean;
  onChange: (active: boolean) => void;
}) {
  return (
    <div className={cn(
      'flex flex-col gap-3 rounded-xl border-2 p-3 sm:flex-row sm:items-center sm:justify-between',
      active ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-300 bg-rose-50/70',
    )}>
      <div>
        <p className="text-sm font-bold text-slate-900">{title}</p>
        <p className="text-[11px] text-slate-600">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label={`Status ${title}`}
        onClick={() => onChange(!active)}
        className={cn(
          'flex min-h-12 min-w-36 shrink-0 items-center justify-between gap-3 rounded-full border-2 px-4 py-2 text-sm font-bold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          active
            ? 'border-emerald-700 bg-emerald-700 text-white focus-visible:ring-emerald-400'
            : 'border-rose-800 bg-rose-100 text-rose-900 focus-visible:ring-rose-400',
        )}
      >
        <span>{active ? 'Aktif' : 'Non-Aktif'}</span>
        <span className={cn(
          'relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors',
          active ? 'bg-emerald-950/40' : 'bg-rose-300',
        )}>
          <span className={cn(
            'h-5 w-5 rounded-full bg-white shadow transition-transform',
            active ? 'translate-x-5' : 'translate-x-0',
          )} />
        </span>
      </button>
    </div>
  );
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
        searchAliases: [a.name, ...(a.searchAliases ?? [])],
      })),
    [],
  );

  const airportWarnings = useMemo(() => getAirportFlightWarnings(filters), [filters]);
  const activeAirlines = useMemo(() => getActiveAirlines(filters), [filters]);
  const cabinValue = normalizeCabinFilter(filters.cabin);
  const tokohValue = normalizeTokohFilter(filters.tokoh);
  const airlineAndCabinCount = activeAirlines.length + (isCabinCustom(cabinValue) ? 1 : 0);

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
  const programValue = normalizeProgramPlusFilter(filters.programPlus);
  const priceCount = priceFilterCount(priceValue);
  const includedCount = includedFilterCount(includedValue);

  const [makkahExpanded, setMakkahExpanded] = useState(() => makkahCount > 0);
  const [madinahExpanded, setMadinahExpanded] = useState(() => madinahCount > 0);
  const [priceExpanded, setPriceExpanded] = useState(() => isPriceCustom(priceValue));
  const [includedExpanded, setIncludedExpanded] = useState(() => includedCount > 0);
  const [programTab, setProgramTab] = useState<'regular' | 'plus' | 'transit'>('regular');
  const [programExpanded, setProgramExpanded] = useState(() => open(flightCount, true));
  const [airlineCabinExpanded, setAirlineCabinExpanded] = useState(() =>
    open(filters.aircrafts.length + (isCabinCustom(cabinValue) ? 1 : 0)),
  );
  const [travelTokohExpanded, setTravelTokohExpanded] = useState(() => open(travelAndTokohCount));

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

  const handleProgramTabSelect = (nextTab: typeof programTab) => {
    if (!programExpanded) {
      setProgramTab(nextTab);
      setProgramExpanded(true);
    } else if (programTab === nextTab) {
      setProgramExpanded(false);
    } else {
      setProgramTab(nextTab);
    }
  };

  const airportError =
    (showValidation || sidebar) && filters.airports.length === 0
      ? 'Pilih minimal satu bandara keberangkatan'
      : undefined;
  const routeEmpty = routeCount === 0;
  const menuViewCount = filters.menuView !== 'simple' ? 1 : 0;
  const programCount =
    (programValue.regular ? flightCount : 0) + (isProgramPlusCustom(programValue) ? 1 : 0);

  const icon = 'h-4 w-4';

  return (
    <div className={cn(sidebar ? '' : 'grid gap-4 md:grid-cols-2')}>
      <FilterSection
        icon={<Sparkles className={icon} />}
        label="Tampilan Menu"
        count={menuViewCount}
        defaultOpen={open(menuViewCount, true)}
        variant={sectionVariant}
      >
        <DurationProgramFilter
          filters={filters}
          onChange={onChange}
          panel="experience"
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

      <FilterSection
        icon={<Plane className={icon} />}
        label="Program Umroh"
        count={programCount}
        open={programExpanded}
        onOpenChange={setProgramExpanded}
        variant={sectionVariant}
        preview={
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Program Umroh">
            {[
              { id: 'regular' as const, label: 'Reguler', active: programValue.regular },
              { id: 'plus' as const, label: 'Umroh Plus', active: programValue.majorPlus },
              { id: 'transit' as const, label: 'Tur Transit', active: programValue.stopoverPlus },
            ].map((tab) => {
              const isHighlighted = programExpanded && programTab === tab.id;
              const isSavedCollapsed = !programExpanded && tab.active;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isHighlighted}
                  onClick={() => handleProgramTabSelect(tab.id)}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition',
                    !tab.active
                      ? 'bg-rose-50/80 text-rose-900 line-through decoration-rose-800 hover:bg-rose-100 hover:text-rose-950'
                      : isHighlighted
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : isSavedCollapsed
                          ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                          : 'text-slate-600 hover:bg-white/70 hover:text-slate-900',
                  )}
                >
                  <span>{tab.label}</span>
                  {tab.active && (
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        }
      >
        <div className="space-y-3">
          {programTab === 'regular' ? (
            <div className="space-y-3">
              <ProgramActivationControl
                title="Umroh Reguler"
                description="Fokus Umroh tanpa destinasi di luar Arab Saudi"
                active={programValue.regular}
                onChange={(regular) =>
                  set({ programPlus: normalizeProgramPlusFilter({ ...programValue, regular }) })
                }
              />
              <fieldset
                disabled={!programValue.regular}
                className={cn('min-w-0 space-y-3', !programValue.regular && 'pointer-events-none opacity-50')}
              >
                <FlightTypeSelector value={filters.flightTypes} onChange={(flightTypes) => set({ flightTypes })} />
              </fieldset>
            </div>
          ) : programTab === 'plus' ? (
            <div className="space-y-3">
              <ProgramActivationControl
                title="Umroh Plus | Multi-Hari"
                description="Destinasi istimewa di luar Arab Saudi"
                active={programValue.majorPlus}
                onChange={(majorPlus) =>
                  set({ programPlus: normalizeProgramPlusFilter({ ...programValue, majorPlus }) })
                }
              />
              <fieldset
                disabled={!programValue.majorPlus}
                className={cn('min-w-0 space-y-3', !programValue.majorPlus && 'pointer-events-none opacity-50')}
              >
                <DurationProgramFilter
                  filters={filters}
                  onChange={onChange}
                  panel="plus"
                  menuView={filters.menuView}
                  onMenuViewChange={(menuView) => set({ menuView })}
                />
                <DomesticFeederFilter
                  value={filters.majorPlusFeeder}
                  onChange={(majorPlusFeeder) => set({ majorPlusFeeder })}
                />
              </fieldset>
            </div>
          ) : (
            <div className="space-y-3">
              <ProgramActivationControl
                title="Tur Singkat Kota Transit"
                description="Wisata Halal di negeri transit maskapai"
                active={programValue.stopoverPlus}
                onChange={(stopoverPlus) =>
                  set({ programPlus: normalizeProgramPlusFilter({ ...programValue, stopoverPlus }) })
                }
              />
              <fieldset
                disabled={!programValue.stopoverPlus}
                className={cn('min-w-0 space-y-3', !programValue.stopoverPlus && 'pointer-events-none opacity-50')}
              >
                <DurationProgramFilter
                  filters={filters}
                  onChange={onChange}
                  panel="transit"
                  menuView={filters.menuView}
                  onMenuViewChange={(menuView) => set({ menuView })}
                />
                <DomesticFeederFilter
                  value={filters.transitTourFeeder}
                  onChange={(transitTourFeeder) => set({ transitTourFeeder })}
                />
              </fieldset>
            </div>
          )}
        </div>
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
            searchPlaceholder="Cari kota, nama, atau kode IATA bandara..."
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
        label="Penerbangan"
        count={airlineAndCabinCount}
        open={airlineCabinExpanded}
        onOpenChange={setAirlineCabinExpanded}
        variant={sectionVariant}
        preview={
          <AirlineCabinModeTabs
            filters={filters}
            expanded={airlineCabinExpanded}
            onSelectMode={(mode) =>
              handleSubTabSelect(
                cabinValue,
                airlineCabinExpanded,
                setAirlineCabinExpanded,
                (cabin) => set({ cabin }),
                mode,
              )
            }
          />
        }
      >
        <AirlineCabinFilter
          filters={filters}
          onChange={onChange}
          simpleMode={filters.menuView !== 'complete'}
        />
      </FilterSection>

      <FilterSection
        icon={<Users className={icon} />}
        label="Penyelenggara"
        count={travelAndTokohCount}
        open={travelTokohExpanded}
        onOpenChange={setTravelTokohExpanded}
        variant={sectionVariant}
        preview={
          <TravelTokohModeTabs
            selectedTravels={filters.travelBrands}
            tokoh={tokohValue}
            expanded={travelTokohExpanded}
            onSelectMode={(mode) =>
              handleSubTabSelect(
                tokohValue,
                travelTokohExpanded,
                setTravelTokohExpanded,
                (tokoh) => set({ tokoh }),
                mode,
              )
            }
          />
        }
      >
        <TravelTokohFilterBody
          selectedTravels={filters.travelBrands}
          onChangeTravels={(travelBrandsSel) => set({ travelBrands: travelBrandsSel })}
          tokoh={tokohValue}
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

