import { DISTANCE_MAX, DISTANCE_MIN, travelDaysOptions } from '../data/constants';
import type {
  Filters,
  FlightTypes,
  HotelFilterValue,
  Package,
  SaudiRoutesFilter,
  SortKey,
  TransitType,
} from '../types';
import { getActiveAirlines } from './compatibility';
import { formatDate } from './format';

export const defaultHotel = (): HotelFilterValue => ({
  mode: 'stars',
  stars: [],
  distanceMin: DISTANCE_MIN,
  distanceMax: DISTANCE_MAX,
  names: [],
});

export const defaultFlightTypes = (): FlightTypes => ({
  direct: false,
  transitDomestic: false,
  transitDomesticOvernight: true,
  transitDomesticNoOvernight: true,
  transitInternational: false,
  transitInternationalCityTour: true,
  transitInternationalNoCityTour: true,
});

export function normalizeFlightTypes(ft?: Partial<FlightTypes> & { transit?: boolean }): FlightTypes {
  const def = defaultFlightTypes();
  if (!ft) return def;
  const legacyInactive = 'transit' in ft && ft.transit === false;
  const transitDomesticOvernight = ft.transitDomesticOvernight ?? def.transitDomesticOvernight;
  const transitDomesticNoOvernight = ft.transitDomesticNoOvernight ?? def.transitDomesticNoOvernight;
  const transitInternationalCityTour = ft.transitInternationalCityTour ?? def.transitInternationalCityTour;
  const transitInternationalNoCityTour = ft.transitInternationalNoCityTour ?? def.transitInternationalNoCityTour;

  const transitDomestic =
    !legacyInactive && (transitDomesticOvernight || transitDomesticNoOvernight)
      ? (ft.transitDomestic ?? def.transitDomestic)
      : false;
  const transitInternational =
    !legacyInactive && (transitInternationalCityTour || transitInternationalNoCityTour)
      ? (ft.transitInternational ?? def.transitInternational)
      : false;

  return {
    direct: ft.direct ?? def.direct,
    transitDomestic,
    transitDomesticOvernight,
    transitDomesticNoOvernight,
    transitInternational,
    transitInternationalCityTour,
    transitInternationalNoCityTour,
  };
}

export const defaultSaudiRoutes = (): SaudiRoutesFilter => ({
  jedMed: true,
  medJed: true,
  jedJed: true,
  jedJedMakkahFirst: true,
  jedJedMadinahFirst: true,
  otherLanding: true,
  otherLandingMakkahFirst: true,
  otherLandingMadinahFirst: true,
});

export function normalizeSaudiRoutes(sr?: Partial<SaudiRoutesFilter> | string[]): SaudiRoutesFilter {
  const def = defaultSaudiRoutes();
  if (!sr || Array.isArray(sr)) return def;
  const jedJedMakkahFirst = sr.jedJedMakkahFirst ?? def.jedJedMakkahFirst;
  const jedJedMadinahFirst = sr.jedJedMadinahFirst ?? def.jedJedMadinahFirst;
  const otherLandingMakkahFirst = sr.otherLandingMakkahFirst ?? def.otherLandingMakkahFirst;
  const otherLandingMadinahFirst = sr.otherLandingMadinahFirst ?? def.otherLandingMadinahFirst;
  return {
    jedMed: sr.jedMed ?? def.jedMed,
    medJed: sr.medJed ?? def.medJed,
    jedJed: jedJedMakkahFirst || jedJedMadinahFirst ? (sr.jedJed ?? def.jedJed) : false,
    jedJedMakkahFirst,
    jedJedMadinahFirst,
    otherLanding: otherLandingMakkahFirst || otherLandingMadinahFirst ? (sr.otherLanding ?? def.otherLanding) : false,
    otherLandingMakkahFirst,
    otherLandingMadinahFirst,
  };
}

export const createEmptyFilters = (): Filters => ({
  departureDateStart: '',
  departureDateEnd: '',
  travelDays: [],
  flightTypes: defaultFlightTypes(),
  airports: [],
  saudiRoutes: defaultSaudiRoutes(),
  aircrafts: [],
  travelBrands: [],
  makkahHotel: defaultHotel(),
  madinahHotel: defaultHotel(),
});

export const createDefaultFilters = (): Filters => ({
  ...createEmptyFilters(),
  travelDays: ['9-11', '12-14'],
});

function allowedTransitTypes(rawFt: FlightTypes): TransitType[] | null {
  const ft = normalizeFlightTypes(rawFt);
  if (!ft.direct && !ft.transitDomestic && !ft.transitInternational) return null;
  const allowed: TransitType[] = [];
  if (ft.direct) allowed.push('direct');
  if (ft.transitDomestic) {
    if (ft.transitDomesticOvernight) allowed.push('transit_domestic_overnight');
    if (ft.transitDomesticNoOvernight) allowed.push('transit_domestic_no_overnight');
  }
  if (ft.transitInternational) {
    if (ft.transitInternationalCityTour) allowed.push('transit_international_city_tour');
    if (ft.transitInternationalNoCityTour) allowed.push('transit_international_no_city_tour');
  }
  return allowed;
}

export function hotelFilterActive(h: HotelFilterValue): boolean {
  switch (h.mode) {
    case 'stars':
      return h.stars.length > 0;
    case 'distance':
      return h.distanceMin > DISTANCE_MIN || h.distanceMax < DISTANCE_MAX;
    case 'name':
      return h.names.length > 0;
  }
}

function matchHotel(h: HotelFilterValue, hotel: Package['makkahHotel']): boolean {
  if (!hotelFilterActive(h)) return true;
  switch (h.mode) {
    case 'stars':
      return h.stars.includes(hotel.stars);
    case 'distance':
      return hotel.distance >= h.distanceMin && hotel.distance <= h.distanceMax;
    case 'name':
      return h.names.includes(hotel.name);
  }
}

function allowedSaudiRoutes(rawSr: SaudiRoutesFilter): string[] {
  const sr = normalizeSaudiRoutes(rawSr);
  const allowed: string[] = [];
  if (sr.jedMed) allowed.push('JED - MED (Makkah Dulu)');
  if (sr.medJed) allowed.push('MED - JED (Madinah Dulu)');
  if (sr.jedJed) {
    if (sr.jedJedMakkahFirst) allowed.push('JED - JED (Makkah Dulu)');
    if (sr.jedJedMadinahFirst) allowed.push('JED - JED (Madinah Dulu)');
  }
  if (sr.otherLanding) {
    if (sr.otherLandingMakkahFirst) allowed.push('Landing selain JED/MED (Makkah Dulu)');
    if (sr.otherLandingMadinahFirst) allowed.push('Landing selain JED/MED (Madinah Dulu)');
  }
  return allowed;
}

export function filterPackages(filters: Filters, packages: Package[]): Package[] {
  const transitAllowed = allowedTransitTypes(filters.flightTypes);
  const routeAllowed = allowedSaudiRoutes(filters.saudiRoutes);
  const activeAirlines = getActiveAirlines(filters);
  return packages.filter((pkg) => {
    if (filters.airports.length === 0 || !filters.airports.includes(pkg.airportCode)) return false;
    if (!routeAllowed.includes(pkg.saudiRoute)) return false;
    if (filters.departureDateStart && filters.departureDateEnd) {
      if (pkg.departureDate < filters.departureDateStart || pkg.departureDate > filters.departureDateEnd) {
        return false;
      }
    }
    if (filters.travelDays.length > 0) {
      const match = filters.travelDays.some((value) => {
        const range = travelDaysOptions.find((o) => o.value === value);
        return range ? pkg.travelDays >= range.min && pkg.travelDays <= range.max : false;
      });
      if (!match) return false;
    }
    if (transitAllowed && !transitAllowed.includes(pkg.transitType)) return false;
    if (activeAirlines.length > 0 && !activeAirlines.includes(pkg.aircraft)) return false;
    if (filters.travelBrands.length > 0 && !filters.travelBrands.includes(pkg.travelBrand)) return false;
    if (!matchHotel(filters.makkahHotel, pkg.makkahHotel)) return false;
    if (!matchHotel(filters.madinahHotel, pkg.madinahHotel)) return false;
    return true;
  });
}

export function sortPackages(list: Package[], sortBy: SortKey): Package[] {
  switch (sortBy) {
    case 'price-asc':
      return [...list].sort((a, b) => a.price - b.price);
    case 'price-desc':
      return [...list].sort((a, b) => b.price - a.price);
    case 'rating':
      return [...list].sort((a, b) => b.rating - a.rating);
    case 'days':
      return [...list].sort((a, b) => a.travelDays - b.travelDays);
    default:
      return list;
  }
}

export function describeFlightTypes(rawFt: FlightTypes): string[] {
  const ft = normalizeFlightTypes(rawFt);
  const out: string[] = [];
  if (ft.direct) out.push('Langsung');
  if (ft.transitDomestic) {
    const domSub = [
      ft.transitDomesticOvernight && 'Menginap',
      ft.transitDomesticNoOvernight && 'Tidak Menginap',
    ].filter(Boolean);
    if (domSub.length) {
      out.push(
        domSub.length === 2
          ? 'Langsung (Hub Domestik)'
          : `Langsung (Hub Domestik · ${domSub.join(', ')})`,
      );
    }
  }
  if (ft.transitInternational) {
    const intSub = [
      ft.transitInternationalCityTour && 'City Tour',
      ft.transitInternationalNoCityTour && 'Tanpa City Tour',
    ].filter(Boolean);
    if (intSub.length) {
      out.push(
        intSub.length === 2
          ? 'Transit Internasional'
          : `Transit Internasional (${intSub.join(', ')})`,
      );
    }
  }
  return out;
}

export interface SaudiRouteChipItem {
  key: 'jedMed' | 'medJed' | 'jedJed' | 'otherLanding';
  label: string;
}

export function describeSaudiRoutes(rawSr: SaudiRoutesFilter): SaudiRouteChipItem[] {
  const sr = normalizeSaudiRoutes(rawSr);
  const out: SaudiRouteChipItem[] = [];
  if (sr.jedMed) out.push({ key: 'jedMed', label: 'JED - MED (Makkah Dulu)' });
  if (sr.medJed) out.push({ key: 'medJed', label: 'MED - JED (Madinah Dulu)' });
  if (sr.jedJed) {
    const sub = [sr.jedJedMakkahFirst && 'Makkah Dulu', sr.jedJedMadinahFirst && 'Madinah Dulu'].filter(Boolean);
    const label = sub.length === 2 ? 'JED - JED' : sub.length === 1 ? `JED - JED (${sub[0]})` : 'JED - JED (Tanpa opsi)';
    out.push({ key: 'jedJed', label });
  }
  if (sr.otherLanding) {
    const sub = [sr.otherLandingMakkahFirst && 'Makkah Dulu', sr.otherLandingMadinahFirst && 'Madinah Dulu'].filter(Boolean);
    const label =
      sub.length === 2
        ? 'Landing selain JED/MED'
        : sub.length === 1
          ? `Landing selain JED/MED (${sub[0]})`
          : 'Landing selain JED/MED (Tanpa opsi)';
    out.push({ key: 'otherLanding', label });
  }
  return out;
}

export interface ActiveChip {
  id: string;
  label: string;
  value: string;
  clear: (f: Filters) => Filters;
}

function hotelChip(
  key: 'makkahHotel' | 'madinahHotel',
  label: string,
  h: HotelFilterValue,
): ActiveChip | null {
  if (!hotelFilterActive(h)) return null;
  let value = '';
  if (h.mode === 'stars') value = h.stars.map((s) => (s === 'Apartemen' ? 'Apartemen' : `${s}★`)).join(', ');
  if (h.mode === 'distance') value = `${h.distanceMin}–${h.distanceMax} m`;
  if (h.mode === 'name') value = h.names.length > 2 ? `${h.names.length} hotel` : h.names.join(', ');
  return { id: key, label, value, clear: (f) => ({ ...f, [key]: defaultHotel() }) };
}

export function getActiveChips(filters: Filters, lookup: { airport: (c: string) => string }): ActiveChip[] {
  const chips: ActiveChip[] = [];
  if (filters.travelDays.length) {
    chips.push({
      id: 'days',
      label: 'Durasi',
      value: filters.travelDays.map((d) => d.replace('-', '–')).join(', ') + ' hari',
      clear: (f) => ({ ...f, travelDays: [] }),
    });
  }
  if (filters.departureDateStart && filters.departureDateEnd) {
    chips.push({
      id: 'date',
      label: 'Tanggal',
      value: `${formatDate(filters.departureDateStart, false)} – ${formatDate(filters.departureDateEnd)}`,
      clear: (f) => ({ ...f, departureDateStart: '', departureDateEnd: '' }),
    });
  }
  const ft = describeFlightTypes(filters.flightTypes);
  if (ft.length) {
    chips.push({
      id: 'flight',
      label: 'Penerbangan',
      value: ft.join(', '),
      clear: (f) => ({
        ...f,
        flightTypes: {
          ...normalizeFlightTypes(f.flightTypes),
          direct: false,
          transitDomestic: false,
          transitInternational: false,
        },
      }),
    });
  }
  if (filters.airports.length) {
    chips.push({
      id: 'airports',
      label: 'Bandara',
      value: filters.airports.length > 3 ? `${filters.airports.length} bandara` : filters.airports.map(lookup.airport).join(', '),
      clear: (f) => ({ ...f, airports: [] }),
    });
  }
  const sr = describeSaudiRoutes(filters.saudiRoutes);
  const allRoutesSelected = allowedSaudiRoutes(filters.saudiRoutes).length === 6;
  if (sr.length && !allRoutesSelected) {
    chips.push({
      id: 'routes',
      label: 'Rute Saudi',
      value: sr.length > 2 ? `${sr.length} rute` : sr.map((r) => r.label).join(', '),
      clear: (f) => ({
        ...f,
        saudiRoutes: defaultSaudiRoutes(),
      }),
    });
  }
  const activeAirlines = getActiveAirlines(filters);
  if (activeAirlines.length) {
    chips.push({
      id: 'aircrafts',
      label: 'Maskapai',
      value: activeAirlines.length > 2 ? `${activeAirlines.length} maskapai` : activeAirlines.join(', '),
      clear: (f) => ({ ...f, aircrafts: [] }),
    });
  }
  if (filters.travelBrands.length) {
    chips.push({
      id: 'travel',
      label: 'Travel',
      value: filters.travelBrands.length > 2 ? `${filters.travelBrands.length} travel` : filters.travelBrands.join(', '),
      clear: (f) => ({ ...f, travelBrands: [] }),
    });
  }
  const mk = hotelChip('makkahHotel', 'Hotel Makkah', filters.makkahHotel);
  const md = hotelChip('madinahHotel', 'Hotel Madinah', filters.madinahHotel);
  if (mk) chips.push(mk);
  if (md) chips.push(md);
  return chips;
}
