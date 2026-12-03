import {
  ALL_FLIGHT_CATEGORIES,
  DISTANCE_CAP,
  DISTANCE_MAX,
  DISTANCE_MIN,
  DISTANCE_NO_LIMIT,
  DISTANCE_STOPS,
  airlines,
  airports,
  cabinClassOptions,
  flightCategoryLabels,
} from '../data/constants';
import type {
  Airline,
  CabinClass,
  CabinFilterValue,
  Filters,
  FlightCategory,
  FlightTypes,
  HotelFilterValue,
  HotelInfo,
  TransitType,
} from '../types';
import { normalizeCabinFilter, normalizeFlightTypes } from './filters';
import { formatDistanceRange } from './format';

export function formatIndonesianList(items: string[], conjunction: 'dan' | 'atau' = 'dan'): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, ${conjunction} ${items[items.length - 1]}`;
}

export function transitTypeToCategory(t: TransitType): FlightCategory {
  if (t === 'direct') return 'direct';
  if (t.startsWith('transit_domestic')) return 'hub_domestic';
  return 'transit_international';
}

export function getSelectedFlightCategories(rawFt: FlightTypes): FlightCategory[] {
  const ft = normalizeFlightTypes(rawFt);
  const out: FlightCategory[] = [];
  if (ft.direct) out.push('direct');
  if (ft.transitDomestic) out.push('hub_domestic');
  if (ft.transitInternational) out.push('transit_international');
  return out;
}

export function getEffectiveFlightCategories(rawFt: FlightTypes): FlightCategory[] {
  const selected = getSelectedFlightCategories(rawFt);
  return selected.length > 0 ? selected : ALL_FLIGHT_CATEGORIES;
}

export function enableFlightCategories(rawFt: FlightTypes, categories: FlightCategory[]): FlightTypes {
  const next = { ...normalizeFlightTypes(rawFt) };
  for (const cat of categories) {
    if (cat === 'direct') {
      next.direct = true;
    } else if (cat === 'hub_domestic') {
      if (!next.transitDomestic) {
        next.transitDomestic = true;
        next.transitDomesticOvernight = true;
        next.transitDomesticNoOvernight = true;
      }
    } else if (cat === 'transit_international') {
      if (!next.transitInternational) {
        next.transitInternational = true;
        next.transitInternationalCityTour = true;
        next.transitInternationalNoCityTour = true;
      }
    }
  }
  return next;
}

export interface AirportFlightWarning {
  airportCode: string;
  city: string;
  message: string;
  availableCategories: {
    category: FlightCategory;
    label: string;
  }[];
}

/**
 * Dynamically generates warnings when a selected Bandara Keberangkatan does not
 * provide any of the explicitly checked Tipe Penerbangan options.
 * Driven purely by `airport.flightCategories` in `constants.ts` (zero hardcoded text).
 */
export function getAirportFlightWarnings(filters: Filters): AirportFlightWarning[] {
  if (!filters.programPlus.regular) return [];
  const selectedCats = getSelectedFlightCategories(filters.flightTypes);
  if (selectedCats.length === 0 || filters.airports.length === 0) return [];

  const warnings: AirportFlightWarning[] = [];

  for (const code of filters.airports) {
    const airport = airports.find((a) => a.code === code);
    if (!airport) continue;

    const supportedSelected = selectedCats.filter((c) => airport.flightCategories.includes(c));
    if (supportedSelected.length > 0) continue;

    const unsupportedLabels = selectedCats.map((c) => `"${flightCategoryLabels[c]}"`);
    const availableLabels = airport.flightCategories.map((c) => `"${flightCategoryLabels[c]}"`);

    const message =
      airport.flightCategories.length > 0
        ? `Bandara ${airport.city} (${airport.code}) tidak menyediakan rute Umroh Reguler ${formatIndonesianList(unsupportedLabels, 'dan')}, tetapi menyediakan ${formatIndonesianList(availableLabels, 'dan')}.`
        : `Bandara ${airport.city} (${airport.code}) saat ini belum menyediakan rute Umroh Reguler ${formatIndonesianList(unsupportedLabels, 'dan')}.`;

    warnings.push({
      airportCode: airport.code,
      city: airport.city,
      message,
      availableCategories: airport.flightCategories.map((category) => ({
        category,
        label: flightCategoryLabels[category],
      })),
    });
  }

  return warnings;
}

export interface UnlockChoice {
  label: string;
  apply: (current: Filters) => Filters;
}

export interface AirlineCompatibility {
  unlocked: boolean;
  reason?: string;
  unlockPrompt?: string;
  unlockChoices?: UnlockChoice[];
}

function formatAirportPreview(codes: string[], max = 3): string {
  if (codes.length <= max) return codes.join(', ');
  return `${codes.slice(0, max).join(', ')}, +${codes.length - max}`;
}

/**
 * Evaluates whether an airline is unlocked for the current Bandara Keberangkatan
 * and Tipe Penerbangan selections, and dynamically computes:
 * - Individual 1-line lock reason (Line 2 sublabel)
 * - Mode B One-Tap Unlock choices (additive multi-select)
 */
export function evaluateAirlineCompatibility(airline: Airline, filters: Filters): AirlineCompatibility {
  const hasPlusFamily = filters.programPlus.majorPlus || filters.programPlus.stopoverPlus;
  const effectiveCats = getEffectiveFlightCategories(filters.flightTypes);
  const cf = normalizeCabinFilter(filters.cabin);
  const selectedAirportObjs = filters.airports
    .map((code) => airports.find((a) => a.code === code))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const matchesFlightType =
    hasPlusFamily || airline.flightCategories.some((c) => effectiveCats.includes(c));
  const matchesAirport =
    selectedAirportObjs.length === 0 ||
    selectedAirportObjs.some((a) => airline.airportCodes.includes(a.code));
  const matchesCabin = airline.cabinClasses.some((c) => cf.classes.includes(c));

  const hasFeasiblePair = hasPlusFamily
    ? matchesAirport
    : selectedAirportObjs.length === 0
      ? matchesFlightType
      : selectedAirportObjs.some(
          (a) =>
            airline.airportCodes.includes(a.code) &&
            effectiveCats.some((c) => airline.flightCategories.includes(c) && a.flightCategories.includes(c)),
        );

  if (hasFeasiblePair && matchesCabin) {
    return { unlocked: true };
  }

  const cabinLabel = (c: CabinClass) => cabinClassOptions.find((o) => o.value === c)?.label ?? c;
  const preferredCabin: CabinClass = airline.cabinClasses[airline.cabinClasses.length - 1] ?? 'economy';

  const ensureAirlineSelected = (f: Filters): string[] =>
    f.aircrafts.includes(airline.name) ? f.aircrafts : [...f.aircrafts, airline.name];

  const ensureCabinCompatible = (f: Filters, targetClass: CabinClass = preferredCabin): CabinFilterValue => {
    const cur = normalizeCabinFilter(f.cabin);
    if (airline.cabinClasses.some((c) => cur.classes.includes(c))) return cur;
    return {
      ...cur,
      classes: [...cur.classes, targetClass],
    };
  };

  // Case 0: Airport & Tipe Penerbangan match, locked solely because of Kelas Kabin
  if (hasFeasiblePair && !matchesCabin) {
    const supportedOrdered = [...airline.cabinClasses].reverse();
    const supportedText = formatIndonesianList(
      airline.cabinClasses.map((c) => cabinLabel(c)),
      'atau',
    );
    return {
      unlocked: false,
      reason: `Hanya melayani kelas ${supportedText}`,
      unlockPrompt: `Aktifkan Kelas Kabin untuk ${airline.name}:`,
      unlockChoices: supportedOrdered.map((cls) => ({
        label: `+ ${cabinLabel(cls)}`,
        apply: (f) => ({
          ...f,
          cabin: ensureCabinCompatible(f, cls),
          aircrafts: ensureAirlineSelected(f),
        }),
      })),
    };
  }

  const cabinSuffix = !matchesCabin ? ` · Kabin: ${cabinLabel(preferredCabin)}` : '';
  const cabinChoiceSuffix = !matchesCabin ? ` & ${cabinLabel(preferredCabin)}` : '';

  // Case 1: Airport matches (or none chosen yet), locked because of Tipe Penerbangan
  if (matchesAirport) {
    const feasibleCatsAtAirports =
      selectedAirportObjs.length === 0
        ? airline.flightCategories
        : airline.flightCategories.filter((c) =>
            selectedAirportObjs.some((a) => airline.airportCodes.includes(a.code) && a.flightCategories.includes(c)),
          );

    const targetCats = feasibleCatsAtAirports.length > 0 ? feasibleCatsAtAirports : airline.flightCategories;
    const catLabels = targetCats.map((c) => `"${flightCategoryLabels[c]}"`);
    const formattedCats = formatIndonesianList(catLabels, 'atau');

    const airportPrefix =
      selectedAirportObjs.length > 0 && feasibleCatsAtAirports.length < airline.flightCategories.length
        ? `Dari ${selectedAirportObjs.filter((a) => airline.airportCodes.includes(a.code)).map((a) => a.code).join(', ')} hanya tersedia di `
        : 'Hanya tersedia di ';

    return {
      unlocked: false,
      reason: `${airportPrefix}${formattedCats}${cabinSuffix}`,
      unlockPrompt: `Aktifkan opsi rute Umroh Reguler untuk ${airline.name}:`,
      unlockChoices: targetCats.map((cat) => ({
        label: `+ ${flightCategoryLabels[cat]}${cabinChoiceSuffix}`,
        apply: (f) => ({
          ...f,
          flightTypes: enableFlightCategories(f.flightTypes, [cat]),
          cabin: ensureCabinCompatible(f),
          aircrafts: ensureAirlineSelected(f),
        }),
      })),
    };
  }

  // Case 2: Tipe Penerbangan matches, locked because selected Bandara doesn't have this airline
  if (matchesFlightType) {
    const compatibleAirports = airports.filter(
      (a) =>
        airline.airportCodes.includes(a.code) &&
        a.flightCategories.some((c) => airline.flightCategories.includes(c) && effectiveCats.includes(c)),
    );
    const candidateAirports =
      compatibleAirports.length > 0
        ? compatibleAirports
        : airports.filter((a) => airline.airportCodes.includes(a.code));

    const preview = formatAirportPreview(candidateAirports.map((a) => a.code));

    return {
      unlocked: false,
      reason: `Tidak tersedia dari ${filters.airports.join(', ')} · Tersedia: ${preview}${cabinSuffix}`,
      unlockPrompt: `Tambahkan bandara keberangkatan untuk ${airline.name}:`,
      unlockChoices: candidateAirports.slice(0, 3).map((a) => ({
        label: `+ ${a.city} (${a.code})${cabinChoiceSuffix}`,
        apply: (f) => ({
          ...f,
          airports: f.airports.includes(a.code) ? f.airports : [...f.airports, a.code],
          cabin: ensureCabinCompatible(f),
          aircrafts: ensureAirlineSelected(f),
        }),
      })),
    };
  }

  // Case 3: Locked by BOTH Tipe Penerbangan and Bandara Keberangkatan
  const catLabels = airline.flightCategories.map((c) => `"${flightCategoryLabels[c]}"`);
  const candidateAirports = airports.filter(
    (a) =>
      airline.airportCodes.includes(a.code) &&
      a.flightCategories.some((c) => airline.flightCategories.includes(c)),
  );
  const preview = formatAirportPreview(candidateAirports.map((a) => a.code));
  const primaryCat = airline.flightCategories[0];

  return {
    unlocked: false,
    reason: `Khusus ${formatIndonesianList(catLabels, 'atau')} · Bandara: ${preview}${cabinSuffix}`,
    unlockPrompt: `Aktifkan ${flightCategoryLabels[primaryCat]} & tambah bandara:`,
    unlockChoices: candidateAirports.slice(0, 2).map((a) => ({
      label: `+ ${flightCategoryLabels[primaryCat]} & ${a.code}${cabinChoiceSuffix}`,
      apply: (f) => ({
        ...f,
        airports: f.airports.includes(a.code) ? f.airports : [...f.airports, a.code],
        flightTypes: enableFlightCategories(f.flightTypes, [primaryCat]),
        cabin: ensureCabinCompatible(f),
        aircrafts: ensureAirlineSelected(f),
      }),
    })),
  };
}

/**
 * Returns only the currently unlocked (Green-Checked) airlines.
 * Locked airlines in `filters.aircrafts` remain stored as Gray Shadow-Checks
 * and reactivate automatically whenever their prerequisite option is re-checked.
 */
export function getActiveAirlines(filters: Filters): string[] {
  if (filters.aircrafts.length === 0) return [];
  return filters.aircrafts.filter((name) => {
    const airline = airlines.find((a) => a.name === name);
    if (!airline) return true;
    return evaluateAirlineCompatibility(airline, filters).unlocked;
  });
}

export function formatStarLabel(star: string): string {
  return star === 'Apartemen' ? 'Apartemen' : `${star}★`;
}

export function sortStars(stars: string[]): string[] {
  return [...stars].sort((a, b) => {
    if (a === 'Apartemen') return 1;
    if (b === 'Apartemen') return -1;
    return Number(a) - Number(b);
  });
}

export function isHotelStarsActive(filter: HotelFilterValue): boolean {
  return filter.stars.length > 0;
}

export function isHotelDistanceActive(filter: HotelFilterValue): boolean {
  return filter.distanceMin > DISTANCE_MIN || filter.distanceMax < DISTANCE_MAX;
}

export function inHotelDistanceRange(distance: number, filter: HotelFilterValue): boolean {
  const effectiveMin = filter.distanceMin >= DISTANCE_NO_LIMIT ? DISTANCE_CAP : filter.distanceMin;
  if (distance < effectiveMin) return false;
  if (filter.distanceMax < DISTANCE_NO_LIMIT && distance > filter.distanceMax) return false;
  return true;
}

export function describeHotelPrerequisites(filter: HotelFilterValue): string[] {
  const parts: string[] = [];
  if (isHotelStarsActive(filter)) {
    parts.push(`Bintang ${sortStars(filter.stars).map(formatStarLabel).join(', ')}`);
  }
  if (isHotelDistanceActive(filter)) {
    parts.push(`Jarak ${formatDistanceRange(filter.distanceMin, filter.distanceMax)}`);
  }
  return parts;
}

export interface HotelUnlockChoice {
  label: string;
  apply: (current: HotelFilterValue) => HotelFilterValue;
}

export interface HotelCompatibility {
  unlocked: boolean;
  reason?: string;
  unlockPrompt?: string;
  unlockChoices?: HotelUnlockChoice[];
}

function floorDistanceStop(v: number): number {
  const bounded = Math.min(v, DISTANCE_CAP);
  let result = DISTANCE_STOPS[0];
  for (const s of DISTANCE_STOPS) {
    if (s <= bounded) result = s;
    else break;
  }
  return result;
}

function ceilDistanceStop(v: number): number {
  if (v > DISTANCE_CAP) return DISTANCE_NO_LIMIT;
  for (const s of DISTANCE_STOPS) {
    if (s >= v) return s;
  }
  return DISTANCE_NO_LIMIT;
}

/**
 * Pure one-way dependency: sub-menu "Nama" adapts to pre-requisites set in
 * sub-menus "Bintang" and "Jarak" ("Bintang" and "Jarak" remain independent).
 */
export function evaluateHotelCompatibility(
  hotel: HotelInfo,
  filter: HotelFilterValue,
): HotelCompatibility {
  const starsActive = isHotelStarsActive(filter);
  const distanceActive = isHotelDistanceActive(filter);

  const matchesStars = !starsActive || filter.stars.includes(hotel.stars);
  const matchesDistance = !distanceActive || inHotelDistanceRange(hotel.distance, filter);

  if (matchesStars && matchesDistance) {
    return { unlocked: true };
  }

  const hotelMeta = `${formatStarLabel(hotel.stars)} · ${hotel.distance} m`;
  const allowedStarsText = sortStars(filter.stars).map(formatStarLabel).join(', ');
  const allowedDistanceText = formatDistanceRange(filter.distanceMin, filter.distanceMax);

  const ensureHotelSelected = (names: string[]): string[] =>
    names.includes(hotel.name) ? names : [...names, hotel.name];

  const expandedMin = Math.min(filter.distanceMin, floorDistanceStop(hotel.distance));
  const expandedMax = Math.max(filter.distanceMax, ceilDistanceStop(hotel.distance));
  const expandedDistanceText = formatDistanceRange(expandedMin, expandedMax);

  // Locked ONLY by Bintang prerequisite
  if (!matchesStars && matchesDistance) {
    return {
      unlocked: false,
      reason: `${hotelMeta} · Di luar Bintang (${allowedStarsText})`,
      unlockPrompt: `Sesuaikan prasyarat Bintang untuk ${hotel.name}:`,
      unlockChoices: [
        {
          label: `+ Tambahkan ${formatStarLabel(hotel.stars)}`,
          apply: (h) => ({
            ...h,
            stars: h.stars.includes(hotel.stars) ? h.stars : [...h.stars, hotel.stars],
            names: ensureHotelSelected(h.names),
          }),
        },
      ],
    };
  }

  // Locked ONLY by Jarak prerequisite
  if (matchesStars && !matchesDistance) {
    return {
      unlocked: false,
      reason: `${hotelMeta} · Di luar Jarak (${allowedDistanceText})`,
      unlockPrompt: `Sesuaikan prasyarat Jarak untuk ${hotel.name}:`,
      unlockChoices: [
        {
          label: `+ Perluas Jarak ke ${expandedDistanceText}`,
          apply: (h) => ({
            ...h,
            distanceMin: expandedMin,
            distanceMax: expandedMax,
            names: ensureHotelSelected(h.names),
          }),
        },
      ],
    };
  }

  // Locked by BOTH Bintang and Jarak prerequisites
  return {
    unlocked: false,
    reason: `${hotelMeta} · Di luar Bintang (${allowedStarsText}) & Jarak (${allowedDistanceText})`,
    unlockPrompt: `Sesuaikan prasyarat Bintang & Jarak untuk ${hotel.name}:`,
    unlockChoices: [
      {
        label: `+ ${formatStarLabel(hotel.stars)} & Jarak ${expandedDistanceText}`,
        apply: (h) => ({
          ...h,
          stars: h.stars.includes(hotel.stars) ? h.stars : [...h.stars, hotel.stars],
          distanceMin: expandedMin,
          distanceMax: expandedMax,
          names: ensureHotelSelected(h.names),
        }),
      },
    ],
  };
}

/**
 * Returns only the selected hotel names that currently satisfy the active
 * "Bintang" and "Jarak" prerequisites. Locked selections remain stored as
 * Gray Shadow-Checks (`Tersimpan`) in `filter.names`.
 */
export function getActiveHotelNames(filter: HotelFilterValue, hotels: HotelInfo[]): string[] {
  if (filter.names.length === 0) return [];
  return filter.names.filter((name) => {
    const hotel = hotels.find((h) => h.name === name);
    if (!hotel) return true;
    return evaluateHotelCompatibility(hotel, filter).unlocked;
  });
}

