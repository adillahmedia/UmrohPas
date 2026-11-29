import { DISTANCE_MAX, DISTANCE_MIN, travelDaysOptions } from '../data/constants';
import type {
  Filters,
  FlightTypes,
  HotelFilterValue,
  Package,
  SortKey,
  TransitType,
} from '../types';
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
  transit: false,
  transitDomestic: false,
  transitDomesticOvernight: false,
  transitDomesticNoOvernight: false,
  transitInternational: false,
  transitInternationalCityTour: false,
  transitInternationalNoCityTour: false,
});

export const createDefaultFilters = (): Filters => ({
  departureDateStart: '',
  departureDateEnd: '',
  travelDays: [],
  flightTypes: defaultFlightTypes(),
  airports: [],
  saudiRoutes: [],
  aircrafts: [],
  travelBrands: [],
  makkahHotel: defaultHotel(),
  madinahHotel: defaultHotel(),
});

function allowedTransitTypes(ft: FlightTypes): TransitType[] | null {
  const allowed: TransitType[] = [];
  if (!ft.direct && !ft.transit) return null;
  if (ft.direct) allowed.push('direct');
  if (ft.transit) {
    const domSub = ft.transitDomesticOvernight || ft.transitDomesticNoOvernight;
    const intSub = ft.transitInternationalCityTour || ft.transitInternationalNoCityTour;
    const domOn = ft.transitDomestic || domSub;
    const intOn = ft.transitInternational || intSub;
    if (!domOn && !intOn) {
      allowed.push(
        'transit_domestic_overnight',
        'transit_domestic_no_overnight',
        'transit_international_city_tour',
        'transit_international_no_city_tour',
      );
    } else {
      if (domOn) {
        if (!domSub || ft.transitDomesticOvernight) allowed.push('transit_domestic_overnight');
        if (!domSub || ft.transitDomesticNoOvernight) allowed.push('transit_domestic_no_overnight');
      }
      if (intOn) {
        if (!intSub || ft.transitInternationalCityTour) allowed.push('transit_international_city_tour');
        if (!intSub || ft.transitInternationalNoCityTour) allowed.push('transit_international_no_city_tour');
      }
    }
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

export function filterPackages(filters: Filters, packages: Package[]): Package[] {
  const transitAllowed = allowedTransitTypes(filters.flightTypes);
  return packages.filter((pkg) => {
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
    if (filters.airports.length > 0 && !filters.airports.includes(pkg.airportCode)) return false;
    if (filters.saudiRoutes.length > 0 && !filters.saudiRoutes.includes(pkg.saudiRoute)) return false;
    if (filters.aircrafts.length > 0 && !filters.aircrafts.includes(pkg.aircraft)) return false;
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

export function describeFlightTypes(ft: FlightTypes): string[] {
  const out: string[] = [];
  if (ft.direct) out.push('Langsung');
  if (ft.transit) {
    const domSub = [
      ft.transitDomesticOvernight && 'Menginap',
      ft.transitDomesticNoOvernight && 'Tanpa Menginap',
    ].filter(Boolean);
    const intSub = [
      ft.transitInternationalCityTour && 'City Tour',
      ft.transitInternationalNoCityTour && 'Tanpa City Tour',
    ].filter(Boolean);
    if (!ft.transitDomestic && !ft.transitInternational && !domSub.length && !intSub.length) {
      out.push('Transit');
    }
    if (ft.transitDomestic || domSub.length) {
      out.push(`Transit Domestik${domSub.length ? ` (${domSub.join(', ')})` : ''}`);
    }
    if (ft.transitInternational || intSub.length) {
      out.push(`Transit Internasional${intSub.length ? ` (${intSub.join(', ')})` : ''}`);
    }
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
  if (filters.departureDateStart && filters.departureDateEnd) {
    chips.push({
      id: 'date',
      label: 'Tanggal',
      value: `${formatDate(filters.departureDateStart, false)} – ${formatDate(filters.departureDateEnd)}`,
      clear: (f) => ({ ...f, departureDateStart: '', departureDateEnd: '' }),
    });
  }
  if (filters.travelDays.length) {
    chips.push({
      id: 'days',
      label: 'Durasi',
      value: filters.travelDays.map((d) => d.replace('-', '–')).join(', ') + ' hari',
      clear: (f) => ({ ...f, travelDays: [] }),
    });
  }
  const ft = describeFlightTypes(filters.flightTypes);
  if (ft.length) {
    chips.push({
      id: 'flight',
      label: 'Penerbangan',
      value: ft.join(', '),
      clear: (f) => ({ ...f, flightTypes: defaultFlightTypes() }),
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
  if (filters.saudiRoutes.length) {
    chips.push({
      id: 'routes',
      label: 'Rute Saudi',
      value: `${filters.saudiRoutes.length} rute`,
      clear: (f) => ({ ...f, saudiRoutes: [] }),
    });
  }
  if (filters.aircrafts.length) {
    chips.push({
      id: 'aircrafts',
      label: 'Maskapai',
      value: filters.aircrafts.length > 2 ? `${filters.aircrafts.length} maskapai` : filters.aircrafts.join(', '),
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
