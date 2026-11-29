import { ALL_FLIGHT_CATEGORIES, airlines, airports, flightCategoryLabels } from '../data/constants';
import type { Airline, Filters, FlightCategory, FlightTypes, TransitType } from '../types';
import { normalizeFlightTypes } from './filters';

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
        ? `Bandara ${airport.city} (${airport.code}) tidak menyediakan Tipe Penerbangan: ${formatIndonesianList(unsupportedLabels, 'dan')}, tapi tersedia di Tipe Penerbangan ${formatIndonesianList(availableLabels, 'dan')}.`
        : `Bandara ${airport.city} (${airport.code}) saat ini belum menyediakan Tipe Penerbangan: ${formatIndonesianList(unsupportedLabels, 'dan')}.`;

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
  const effectiveCats = getEffectiveFlightCategories(filters.flightTypes);
  const selectedAirportObjs = filters.airports
    .map((code) => airports.find((a) => a.code === code))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const matchesFlightType = airline.flightCategories.some((c) => effectiveCats.includes(c));
  const matchesAirport =
    selectedAirportObjs.length === 0 ||
    selectedAirportObjs.some((a) => airline.airportCodes.includes(a.code));

  const hasFeasiblePair =
    selectedAirportObjs.length === 0
      ? matchesFlightType
      : selectedAirportObjs.some(
          (a) =>
            airline.airportCodes.includes(a.code) &&
            effectiveCats.some((c) => airline.flightCategories.includes(c) && a.flightCategories.includes(c)),
        );

  if (hasFeasiblePair) {
    return { unlocked: true };
  }

  const ensureAirlineSelected = (f: Filters): string[] =>
    f.aircrafts.includes(airline.name) ? f.aircrafts : [...f.aircrafts, airline.name];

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
      reason: `${airportPrefix}${formattedCats}`,
      unlockPrompt: `Aktifkan Tipe Penerbangan untuk ${airline.name}:`,
      unlockChoices: targetCats.map((cat) => ({
        label: `+ ${flightCategoryLabels[cat]}`,
        apply: (f) => ({
          ...f,
          flightTypes: enableFlightCategories(f.flightTypes, [cat]),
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
      reason: `Tidak tersedia dari ${filters.airports.join(', ')} · Tersedia: ${preview}`,
      unlockPrompt: `Tambahkan bandara keberangkatan untuk ${airline.name}:`,
      unlockChoices: candidateAirports.slice(0, 3).map((a) => ({
        label: `+ ${a.city} (${a.code})`,
        apply: (f) => ({
          ...f,
          airports: f.airports.includes(a.code) ? f.airports : [...f.airports, a.code],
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
    reason: `Khusus ${formatIndonesianList(catLabels, 'atau')} · Bandara: ${preview}`,
    unlockPrompt: `Aktifkan ${flightCategoryLabels[primaryCat]} & tambah bandara:`,
    unlockChoices: candidateAirports.slice(0, 2).map((a) => ({
      label: `+ ${flightCategoryLabels[primaryCat]} & ${a.code}`,
      apply: (f) => ({
        ...f,
        airports: f.airports.includes(a.code) ? f.airports : [...f.airports, a.code],
        flightTypes: enableFlightCategories(f.flightTypes, [primaryCat]),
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
