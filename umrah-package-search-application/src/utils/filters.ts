import {
  ALL_MAJOR_PLUS_IDS,
  ALL_STOPOVER_PLUS_IDS,
  DISTANCE_MAX,
  DISTANCE_MIN,
  PRICE_MIN,
  PRICE_NO_LIMIT,
  cabinClassOptions,
  cabinCoverageLabels,
  convertToIdr,
  includedFlatItems,
  includedLeafLabels,
  madinahHotels,
  makkahHotels,
  plusDestinations,
  roomTypeOptions,
  travelDaysOptions,
} from '../data/constants';
import { allPackages } from '../data/packages';
import { tokohCatalog, travelBrands } from '../data/travelAgencies';
import type {
  CabinCoverage,
  CabinFilterValue,
  DomesticFeederFilterValue,
  Filters,
  FlightTypes,
  HotelFilterValue,
  HotelInfo,
  IncludedFilterValue,
  IncludedFlatKey,
  IncludedLeafKey,
  IncludedSegment,
  IncludedTriState,
  Package,
  PackageCabinUpgrade,
  PackagePlusUpgrade,
  PackageTokohEntry,
  PlusDestinationId,
  PlusMajorDestinationId,
  PlusStopoverDestinationId,
  PriceFilterValue,
  ProgramPlusFilterValue,
  RoomType,
  SaudiRoutesFilter,
  SortKey,
  TokohFilterValue,
  TransitType,
} from '../types';
import {
  formatStarLabel,
  getActiveAirlines,
  getActiveHotelNames,
  inHotelDistanceRange,
  isHotelDistanceActive,
  isHotelStarsActive,
  sortStars,
} from './compatibility';
import { formatDate, formatDistanceRange, formatJuta } from './format';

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

export const defaultDomesticFeederFilter = (): DomesticFeederFilterValue => ({
  state: 'neutral',
});

type LegacyDomesticFeederFilterValue = {
  withFeeder?: boolean;
  withoutFeeder?: boolean;
  overnight?: boolean;
  noOvernight?: boolean;
};

export function normalizeDomesticFeederFilter(
  raw?: Partial<DomesticFeederFilterValue> | LegacyDomesticFeederFilterValue,
): DomesticFeederFilterValue {
  if (raw && 'state' in raw && (raw.state === 'include' || raw.state === 'exclude' || raw.state === 'neutral')) {
    return { state: raw.state };
  }

  if (raw && ('withFeeder' in raw || 'withoutFeeder' in raw)) {
    const withFeeder = Boolean(raw.withFeeder);
    const withoutFeeder = Boolean(raw.withoutFeeder);
    if (withFeeder !== withoutFeeder) {
      return { state: withFeeder ? 'include' : 'exclude' };
    }
  }

  return defaultDomesticFeederFilter();
}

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

export const defaultPriceFilter = (): PriceFilterValue => ({
  mode: 'rooms',
  roomTypes: ['quad'],
  min: PRICE_MIN,
  max: PRICE_NO_LIMIT,
});

export function normalizePriceFilter(raw?: Partial<PriceFilterValue>): PriceFilterValue {
  const def = defaultPriceFilter();
  if (!raw) return def;
  const roomTypes =
    Array.isArray(raw.roomTypes) && raw.roomTypes.length > 0 ? raw.roomTypes : def.roomTypes;
  return {
    mode: raw.mode ?? def.mode,
    roomTypes,
    min: raw.min ?? def.min,
    max: raw.max ?? def.max,
  };
}

const UMUM_FLAT_SET = new Set<IncludedFlatKey>(
  includedFlatItems.filter((i) => i.segment === 'umum').map((i) => i.key),
);

function coerceTriState(v: unknown, fallback: IncludedTriState): IncludedTriState {
  if (v === 'include' || v === 'exclude' || v === 'neutral') return v;
  if (v === true) return 'include';
  if (v === false) return 'neutral';
  return fallback;
}

export const defaultIncludedFilter = (): IncludedFilterValue => ({
  mode: 'umum',
  items: [],
  excludedItems: [],
  allowUpgrade: false,
  perlengkapan: false,
  koperBesar: 'include',
  koperKabin: 'include',
  seragam: false,
  seragamBatik: 'include',
  seragamGamis: 'include',
  seragamRompi: 'include',
  seragamJaket: 'include',
  utilitasLain: false,
  bantalLeher: 'include',
  syal: 'include',
  tasPortabel: false,
  tasMultifungsi: 'include',
  tasSandal: 'include',
  ranselPremium: 'include',
  bukuTuntunan: 'include',
  mukenaAkhwat: 'include',
  makan: false,
  makanFullBoard: 'include',
  makanSpesifik: 'include',
});

export function normalizeIncludedFilter(raw?: Partial<IncludedFilterValue>): IncludedFilterValue {
  const def = defaultIncludedFilter();
  if (!raw) return def;

  const items = Array.isArray(raw.items) ? raw.items : def.items;
  const rawExcluded = Array.isArray(raw.excludedItems) ? raw.excludedItems : def.excludedItems;
  // Exclude ('Tanpa') applies only to Khusus & Trending (never Umum), and never overlaps with items
  const excludedItems = rawExcluded.filter(
    (k) => !UMUM_FLAT_SET.has(k) && !items.includes(k),
  );

  let koperBesar = coerceTriState(raw.koperBesar, def.koperBesar);
  let koperKabin = coerceTriState(raw.koperKabin, def.koperKabin);
  let seragamBatik = coerceTriState(raw.seragamBatik, def.seragamBatik);
  let seragamGamis = coerceTriState(raw.seragamGamis, def.seragamGamis);
  let seragamRompi = coerceTriState(raw.seragamRompi, def.seragamRompi);
  let seragamJaket = coerceTriState(raw.seragamJaket, def.seragamJaket);
  const hasActiveSeragamChild =
    seragamBatik !== 'neutral' ||
    seragamGamis !== 'neutral' ||
    seragamRompi !== 'neutral' ||
    seragamJaket !== 'neutral';
  const seragam = hasActiveSeragamChild ? Boolean(raw.seragam) : false;
  if (!seragam && !hasActiveSeragamChild) {
    seragamBatik = 'include';
    seragamGamis = 'include';
    seragamRompi = 'include';
    seragamJaket = 'include';
  }

  let bantalLeher = coerceTriState(raw.bantalLeher, def.bantalLeher);
  let syal = coerceTriState(raw.syal, def.syal);
  let tasMultifungsi = coerceTriState(raw.tasMultifungsi, def.tasMultifungsi);
  let tasSandal = coerceTriState(raw.tasSandal, def.tasSandal);
  let ranselPremium = coerceTriState(raw.ranselPremium, def.ranselPremium);
  let bukuTuntunan = coerceTriState(raw.bukuTuntunan, def.bukuTuntunan);
  let mukenaAkhwat = coerceTriState(raw.mukenaAkhwat, def.mukenaAkhwat);
  const hasActiveTasChild =
    tasMultifungsi !== 'neutral' ||
    tasSandal !== 'neutral' ||
    ranselPremium !== 'neutral';
  const tasPortabel = hasActiveTasChild ? Boolean(raw.tasPortabel) : false;
  if (!tasPortabel && !hasActiveTasChild) {
    tasMultifungsi = 'include';
    tasSandal = 'include';
    ranselPremium = 'include';
  }
  const hasActiveUtilitasChild =
    bantalLeher !== 'neutral' ||
    syal !== 'neutral' ||
    hasActiveTasChild ||
    bukuTuntunan !== 'neutral' ||
    mukenaAkhwat !== 'neutral';
  const utilitasLain = hasActiveUtilitasChild ? Boolean(raw.utilitasLain) : false;
  if (!utilitasLain && !hasActiveUtilitasChild) {
    bantalLeher = 'include';
    syal = 'include';
    bukuTuntunan = 'include';
    mukenaAkhwat = 'include';
  }

  const hasActiveEquipChild =
    koperBesar !== 'neutral' ||
    koperKabin !== 'neutral' ||
    hasActiveSeragamChild ||
    hasActiveUtilitasChild;
  const perlengkapan = hasActiveEquipChild ? Boolean(raw.perlengkapan) : false;
  if (!perlengkapan && !hasActiveEquipChild) {
    koperBesar = 'include';
    koperKabin = 'include';
  }

  let makanFullBoard = coerceTriState(raw.makanFullBoard, def.makanFullBoard);
  let makanSpesifik = coerceTriState(raw.makanSpesifik, def.makanSpesifik);
  const hasActiveMealChild = makanFullBoard !== 'neutral' || makanSpesifik !== 'neutral';
  const makan = hasActiveMealChild ? Boolean(raw.makan) : false;
  if (!makan && !hasActiveMealChild) {
    makanFullBoard = 'include';
    makanSpesifik = 'include';
  }

  return {
    mode: raw.mode ?? def.mode,
    items,
    excludedItems,
    allowUpgrade: Boolean(raw.allowUpgrade),
    perlengkapan,
    koperBesar,
    koperKabin,
    seragam,
    seragamBatik,
    seragamGamis,
    seragamRompi,
    seragamJaket,
    utilitasLain,
    bantalLeher,
    syal,
    tasPortabel,
    tasMultifungsi,
    tasSandal,
    ranselPremium,
    bukuTuntunan,
    mukenaAkhwat,
    makan,
    makanFullBoard,
    makanSpesifik,
  };
}

function groupTriState(
  active: boolean,
  children: IncludedTriState[],
): IncludedTriState {
  if (!active) return 'neutral';
  const hasInc = children.some((s) => s === 'include');
  const hasExc = children.some((s) => s === 'exclude');
  if (!hasInc && !hasExc) return 'neutral';
  if (!hasInc && hasExc) return 'exclude';
  return 'include';
}

export function seragamGroupState(inc: IncludedFilterValue): IncludedTriState {
  return groupTriState(inc.seragam, [
    inc.seragamBatik,
    inc.seragamGamis,
    inc.seragamRompi,
    inc.seragamJaket,
  ]);
}

export function tasPortabelGroupState(inc: IncludedFilterValue): IncludedTriState {
  return groupTriState(inc.tasPortabel, [
    inc.tasMultifungsi,
    inc.tasSandal,
    inc.ranselPremium,
  ]);
}

export function utilitasLainGroupState(inc: IncludedFilterValue): IncludedTriState {
  return groupTriState(inc.utilitasLain, [
    inc.bantalLeher,
    inc.syal,
    tasPortabelGroupState(inc),
    inc.bukuTuntunan,
    inc.mukenaAkhwat,
  ]);
}

export function perlengkapanGroupState(inc: IncludedFilterValue): IncludedTriState {
  return groupTriState(inc.perlengkapan, [
    inc.koperBesar,
    inc.koperKabin,
    seragamGroupState(inc),
    utilitasLainGroupState(inc),
  ]);
}

export const defaultTokohFilter = (): TokohFilterValue => ({
  mode: 'travel',
  tokohIds: [],
  mendampingi: 'neutral',
});

type RawTokohFilterValue = Partial<Omit<TokohFilterValue, 'mendampingi'>> & {
  mendampingi?: IncludedTriState | boolean;
  /** Legacy fields are intentionally ignored: selecting a tokoh now applies the tokoh filter itself. */
  afiliasi?: boolean;
  pemilik?: boolean;
  ambasador?: boolean;
};

export function normalizeTokohFilter(raw?: RawTokohFilterValue): TokohFilterValue {
  const def = defaultTokohFilter();
  if (!raw) return def;
  const rawMendampingi = raw.mendampingi;
  const mendampingi: IncludedTriState =
    rawMendampingi === 'include' || rawMendampingi === 'exclude' || rawMendampingi === 'neutral'
      ? rawMendampingi
      // Older false meant "not filtering by accompaniment", not an explicit exclusion.
      : rawMendampingi === true
        ? 'include'
        : 'neutral';

  return {
    mode: raw.mode ?? def.mode,
    tokohIds: Array.isArray(raw.tokohIds) ? raw.tokohIds : def.tokohIds,
    mendampingi,
  };
}

export const defaultCabinFilter = (): CabinFilterValue => ({
  mode: 'airline',
  classes: ['economy'],
  allowUpgrade: false,
  fullIntl: true,
  partialIntl: true,
});

export function normalizeCabinFilter(raw?: Partial<CabinFilterValue>): CabinFilterValue {
  const def = defaultCabinFilter();
  if (!raw) return def;
  const classes =
    Array.isArray(raw.classes) && raw.classes.length > 0 ? raw.classes : def.classes;
  const rawFull = raw.fullIntl ?? def.fullIntl;
  const rawPartial = raw.partialIntl ?? def.partialIntl;
  const bothOff = !rawFull && !rawPartial;

  return {
    mode: raw.mode ?? def.mode,
    classes,
    allowUpgrade: Boolean(raw.allowUpgrade),
    fullIntl: bothOff ? true : rawFull,
    partialIntl: bothOff ? true : rawPartial,
  };
}

export const defaultProgramPlusFilter = (): ProgramPlusFilterValue => ({
  mode: 'program',
  regular: true,
  majorPlus: true,
  majorDestinations: [...ALL_MAJOR_PLUS_IDS],
  stopoverPlus: true,
  stopoverDestinations: [...ALL_STOPOVER_PLUS_IDS],
  allowStopoverAddon: false,
});

export function normalizeProgramPlusFilter(
  raw?: Partial<ProgramPlusFilterValue>,
): ProgramPlusFilterValue {
  const def = defaultProgramPlusFilter();
  if (!raw) return def;

  const majorDestinations = Array.isArray(raw.majorDestinations)
    ? raw.majorDestinations.filter((id): id is PlusMajorDestinationId =>
        ALL_MAJOR_PLUS_IDS.includes(id),
      )
    : def.majorDestinations;

  const stopoverDestinations = Array.isArray(raw.stopoverDestinations)
    ? raw.stopoverDestinations.filter((id): id is PlusStopoverDestinationId =>
        ALL_STOPOVER_PLUS_IDS.includes(id),
      )
    : def.stopoverDestinations;

  const majorPlus = Boolean(raw.majorPlus ?? def.majorPlus);
  const stopoverPlus = Boolean(raw.stopoverPlus ?? def.stopoverPlus);
  const regular = Boolean(raw.regular ?? def.regular);

  return {
    mode: raw.mode ?? def.mode,
    regular,
    majorPlus,
    majorDestinations,
    stopoverPlus,
    stopoverDestinations,
    allowStopoverAddon: Boolean(raw.allowStopoverAddon),
  };
}

export const createEmptyFilters = (): Filters => ({
  menuView: 'simple',
  departureDateStart: '',
  departureDateEnd: '',
  travelDays: [],
  programPlus: defaultProgramPlusFilter(),
  flightTypes: defaultFlightTypes(),
  majorPlusFeeder: defaultDomesticFeederFilter(),
  transitTourFeeder: defaultDomesticFeederFilter(),
  airports: [],
  saudiRoutes: defaultSaudiRoutes(),
  aircrafts: [],
  cabin: defaultCabinFilter(),
  travelBrands: [],
  tokoh: defaultTokohFilter(),
  makkahHotel: defaultHotel(),
  madinahHotel: defaultHotel(),
  price: defaultPriceFilter(),
  included: defaultIncludedFilter(),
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
    // Reguler international transit is intentionally the no-city-tour option only.
    allowed.push('transit_international_no_city_tour');
  }
  return allowed;
}

export function hotelFilterCount(h: HotelFilterValue, catalogHotels: HotelInfo[]): number {
  let count = 0;
  if (isHotelStarsActive(h)) count += 1;
  if (isHotelDistanceActive(h)) count += 1;
  if (getActiveHotelNames(h, catalogHotels).length > 0) count += 1;
  return count;
}

export function hotelFilterActive(h: HotelFilterValue, catalogHotels: HotelInfo[] = []): boolean {
  return hotelFilterCount(h, catalogHotels) > 0;
}

function matchHotel(
  h: HotelFilterValue,
  hotel: Package['makkahHotel'],
  catalogHotels: HotelInfo[],
): boolean {
  const starsActive = isHotelStarsActive(h);
  const distanceActive = isHotelDistanceActive(h);
  const activeNames = getActiveHotelNames(h, catalogHotels);

  if (starsActive && !h.stars.includes(hotel.stars)) return false;
  if (distanceActive && !inHotelDistanceRange(hotel.distance, h)) return false;
  if (activeNames.length > 0 && !activeNames.includes(hotel.name)) return false;
  return true;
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
    if (sr.otherLandingMakkahFirst) allowed.push('Landing lainnya (Makkah Dulu)');
    if (sr.otherLandingMadinahFirst) allowed.push('Landing lainnya (Madinah Dulu)');
  }
  return allowed;
}

export function isPriceRoomsActive(raw?: Partial<PriceFilterValue>): boolean {
  const pf = normalizePriceFilter(raw);
  return pf.roomTypes.length > 0;
}

export function isPriceRoomsCustom(raw?: Partial<PriceFilterValue>): boolean {
  const pf = normalizePriceFilter(raw);
  return !(pf.roomTypes.length === 1 && pf.roomTypes[0] === 'quad');
}

export function isPriceRangeActive(raw?: Partial<PriceFilterValue>): boolean {
  const pf = normalizePriceFilter(raw);
  return pf.min > PRICE_MIN || pf.max < PRICE_NO_LIMIT;
}

export function isPriceCustom(raw?: Partial<PriceFilterValue>): boolean {
  return isPriceRoomsCustom(raw) || isPriceRangeActive(raw);
}

export function priceFilterCount(raw?: Partial<PriceFilterValue>): number {
  let count = 0;
  if (isPriceRoomsActive(raw)) count += 1;
  if (isPriceRangeActive(raw)) count += 1;
  return count;
}

function inPriceRange(idrAmount: number, pf: PriceFilterValue): boolean {
  if (idrAmount < pf.min) return false;
  if (pf.max < PRICE_NO_LIMIT && idrAmount > pf.max) return false;
  return true;
}

const ROOM_ORDER: RoomType[] = ['quint_plus', 'quad', 'triple', 'double', 'single'];

export interface EffectivePackagePricing {
  roomType: RoomType;
  roomLabel: string;
  nativeAmount: number;
  idrAmount: number;
  isAnomalyNoQuad: boolean;
}

export function getEffectivePackagePricing(
  pkg: Package,
  rawPf?: Partial<PriceFilterValue>,
): EffectivePackagePricing | null {
  const pf = normalizePriceFilter(rawPf);
  const isAnomalyNoQuad = pkg.roomPrices.quad === undefined;

  if (pf.roomTypes.length > 0) {
    const matching = ROOM_ORDER.filter((r) => pf.roomTypes.includes(r))
      .map((r) => {
        const native = pkg.roomPrices[r];
        if (native === undefined) return null;
        const idr = convertToIdr(native, pkg.currency);
        if (!inPriceRange(idr, pf)) return null;
        const meta = roomTypeOptions.find((o) => o.value === r);
        return {
          roomType: r,
          roomLabel: meta?.shortLabel ?? r,
          nativeAmount: native,
          idrAmount: idr,
          isAnomalyNoQuad,
        };
      })
      .filter((x): x is EffectivePackagePricing => x !== null)
      .sort((a, b) => a.idrAmount - b.idrAmount);

    return matching[0] ?? null;
  }

  // Default benchmark when no Tipe Kamar filter is active:
  // Use Quad if available; otherwise fallback to lowest standard available room (e.g. Triple on Dar Al Tawheed)
  const defaultRoom: RoomType =
    pkg.roomPrices.quad !== undefined
      ? 'quad'
      : (ROOM_ORDER.find((r) => pkg.roomPrices[r] !== undefined) ?? 'quad');
  const native = pkg.roomPrices[defaultRoom] ?? pkg.price;
  const idr = pkg.roomPrices[defaultRoom] !== undefined ? convertToIdr(native, pkg.currency) : pkg.price;
  if (!inPriceRange(idr, pf)) return null;
  const meta = roomTypeOptions.find((o) => o.value === defaultRoom);
  return {
    roomType: defaultRoom,
    roomLabel: meta?.shortLabel ?? defaultRoom,
    nativeAmount: native,
    idrAmount: idr,
    isAnomalyNoQuad,
  };
}

export function hasNonUmumInclude(raw?: Partial<IncludedFilterValue>): boolean {
  const inc = normalizeIncludedFilter(raw);
  if (
    inc.items.some((k) => !UMUM_FLAT_SET.has(k) && k !== 'umroh_more_than_once')
  ) return true;
  if (inc.perlengkapan && perlengkapanGroupState(inc) === 'include') {
    return true;
  }
  if (
    inc.makan &&
    (inc.makanFullBoard === 'include' || inc.makanSpesifik === 'include')
  ) {
    return true;
  }
  return false;
}

export function describeIncludedFilter(raw?: Partial<IncludedFilterValue>): string[] {
  const inc = normalizeIncludedFilter(raw);
  const out: string[] = [];

  for (const item of includedFlatItems) {
    if (inc.items.includes(item.key)) {
      out.push(item.label);
    }
  }

  if (inc.perlengkapan) {
    const seragamInc = [
      inc.seragamBatik === 'include' && 'Batik',
      inc.seragamGamis === 'include' && 'Gamis',
      inc.seragamRompi === 'include' && 'Rompi',
      inc.seragamJaket === 'include' && 'Jaket',
    ].filter(Boolean) as string[];
    const tasInc = [
      inc.tasMultifungsi === 'include' && 'Multifungsi',
      inc.tasSandal === 'include' && 'Sandal',
      inc.ranselPremium === 'include' && 'Ransel Premium',
    ].filter(Boolean) as string[];
    const utilitasInc = [
      inc.bantalLeher === 'include' && 'Bantal Leher',
      inc.syal === 'include' && 'Syal',
      tasInc.length > 0 &&
        (tasInc.length === 3 ? 'Tas Portabel' : `Tas Portabel (${tasInc.join(', ')})`),
      inc.bukuTuntunan === 'include' && 'Buku Tuntunan',
      inc.mukenaAkhwat === 'include' && 'Mukenah (Akhwat)',
    ].filter(Boolean) as string[];
    const incSubs = [
      inc.koperBesar === 'include' && 'Koper Besar',
      inc.koperKabin === 'include' && 'Koper Kabin',
      seragamInc.length > 0 &&
        (seragamInc.length === 4 ? 'Seragam' : `Seragam (${seragamInc.join(', ')})`),
      utilitasInc.length > 0 &&
        (utilitasInc.length === 5 ? 'Utilitas Lain' : `Utilitas Lain (${utilitasInc.join(', ')})`),
    ].filter(Boolean) as string[];
    if (incSubs.length > 0) {
      out.push(incSubs.length === 4 ? 'Perlengkapan' : `Perlengkapan (${incSubs.join(', ')})`);
    }
  }

  if (inc.makan) {
    const incSubs = [
      inc.makanFullBoard === 'include' && 'Full Board',
      inc.makanSpesifik === 'include' && 'Spesifik',
    ].filter(Boolean) as string[];
    if (incSubs.length > 0) {
      out.push(incSubs.length === 2 ? 'Makan' : `Makan (${incSubs.join(', ')})`);
    }
  }

  for (const item of includedFlatItems) {
    if (inc.excludedItems.includes(item.key)) {
      out.push(`Tanpa ${item.label}`);
    }
  }

  if (inc.perlengkapan) {
    const seragamExc = [
      inc.seragamBatik === 'exclude' && 'Batik',
      inc.seragamGamis === 'exclude' && 'Gamis',
      inc.seragamRompi === 'exclude' && 'Rompi',
      inc.seragamJaket === 'exclude' && 'Jaket',
    ].filter(Boolean) as string[];
    const tasExc = [
      inc.tasMultifungsi === 'exclude' && 'Multifungsi',
      inc.tasSandal === 'exclude' && 'Sandal',
      inc.ranselPremium === 'exclude' && 'Ransel Premium',
    ].filter(Boolean) as string[];
    const utilitasExc = [
      inc.bantalLeher === 'exclude' && 'Bantal Leher',
      inc.syal === 'exclude' && 'Syal',
      tasExc.length > 0 &&
        (tasExc.length === 3 ? 'Tas Portabel' : `Tas Portabel (${tasExc.join(', ')})`),
      inc.bukuTuntunan === 'exclude' && 'Buku Tuntunan',
      inc.mukenaAkhwat === 'exclude' && 'Mukenah (Akhwat)',
    ].filter(Boolean) as string[];
    const excSubs = [
      inc.koperBesar === 'exclude' && 'Koper Besar',
      inc.koperKabin === 'exclude' && 'Koper Kabin',
      seragamExc.length > 0 &&
        (seragamExc.length === 4 ? 'Seragam' : `Seragam (${seragamExc.join(', ')})`),
      utilitasExc.length > 0 &&
        (utilitasExc.length === 5 ? 'Utilitas Lain' : `Utilitas Lain (${utilitasExc.join(', ')})`),
    ].filter(Boolean) as string[];
    if (excSubs.length > 0) {
      out.push(
        excSubs.length === 4
          ? 'Tanpa Perlengkapan'
          : `Tanpa ${excSubs.join(', ')}`,
      );
    }
  }

  if (inc.makan) {
    const excSubs = [
      inc.makanFullBoard === 'exclude' && 'Full Board',
      inc.makanSpesifik === 'exclude' && 'Makan Spesifik',
    ].filter(Boolean) as string[];
    if (excSubs.length > 0) {
      out.push(
        excSubs.length === 2
          ? 'Tanpa Makan'
          : `Tanpa ${excSubs.join(', ')}`,
      );
    }
  }

  if (inc.allowUpgrade && hasNonUmumInclude(inc)) {
    out.push('+ Opsi Upgrade');
  }

  return out;
}

export function includedFilterCount(raw?: Partial<IncludedFilterValue>): number {
  const inc = normalizeIncludedFilter(raw);
  // Count distinct active criteria (excluding the '+ Opsi Upgrade' modifier suffix)
  let count = inc.items.length + inc.excludedItems.length;
  if (inc.perlengkapan) {
    const grp = perlengkapanGroupState(inc);
    if (grp === 'include') count += 1;
    if (grp === 'exclude') count += 1;
  }
  if (inc.makan) {
    if (inc.makanFullBoard === 'include' || inc.makanSpesifik === 'include') count += 1;
    if (inc.makanFullBoard === 'exclude' || inc.makanSpesifik === 'exclude') count += 1;
  }
  return count;
}

export function includedSegmentState(
  raw: Partial<IncludedFilterValue> | undefined,
  segment: IncludedSegment,
): { hasInclude: boolean; hasExclude: boolean } {
  const inc = normalizeIncludedFilter(raw);
  if (segment === 'umum') {
    return {
      hasInclude: includedFlatItems.some((i) => i.segment === 'umum' && inc.items.includes(i.key)),
      hasExclude: false,
    };
  }
  if (segment === 'khusus') {
    const hasInclude =
      includedFlatItems.some((i) => i.segment === 'khusus' && inc.items.includes(i.key)) ||
      (inc.perlengkapan && perlengkapanGroupState(inc) === 'include') ||
      (inc.makan &&
        (inc.makanFullBoard === 'include' || inc.makanSpesifik === 'include'));
    const hasExclude =
      includedFlatItems.some((i) => i.segment === 'khusus' && inc.excludedItems.includes(i.key)) ||
      (inc.perlengkapan && perlengkapanGroupState(inc) === 'exclude') ||
      (inc.makan &&
        (inc.makanFullBoard === 'exclude' || inc.makanSpesifik === 'exclude'));
    return { hasInclude, hasExclude };
  }
  return {
    hasInclude: includedFlatItems.some((i) => i.segment === 'trending' && inc.items.includes(i.key)),
    hasExclude: includedFlatItems.some(
      (i) => i.segment === 'trending' && inc.excludedItems.includes(i.key),
    ),
  };
}

export function includedSegmentActive(
  raw: Partial<IncludedFilterValue> | undefined,
  segment: IncludedSegment,
): boolean {
  const st = includedSegmentState(raw, segment);
  return st.hasInclude || st.hasExclude;
}

export function getActiveIncludedLeafKeys(raw?: Partial<IncludedFilterValue>): IncludedLeafKey[] {
  const inc = normalizeIncludedFilter(raw);
  // Repeat-Umroh support is a package policy tag, not a physical/package inclusion.
  const keys: IncludedLeafKey[] = inc.items.filter((key) => key !== 'umroh_more_than_once');
  if (inc.perlengkapan) {
    if (inc.koperBesar === 'include') keys.push('koper_besar');
    if (inc.koperKabin === 'include') keys.push('koper_kabin');
    if (inc.seragam) {
      if (inc.seragamBatik === 'include') keys.push('seragam_batik');
      if (inc.seragamGamis === 'include') keys.push('seragam_gamis');
      if (inc.seragamRompi === 'include') keys.push('seragam_rompi');
      if (inc.seragamJaket === 'include') keys.push('seragam_jaket');
    }
    if (inc.utilitasLain) {
      if (inc.bantalLeher === 'include') keys.push('bantal_leher');
      if (inc.syal === 'include') keys.push('syal');
      if (inc.tasPortabel) {
        if (inc.tasMultifungsi === 'include') keys.push('tas_multifungsi');
        if (inc.tasSandal === 'include') keys.push('tas_sandal');
        if (inc.ranselPremium === 'include') keys.push('ransel_premium');
      }
      if (inc.bukuTuntunan === 'include') keys.push('buku_tuntunan');
      if (inc.mukenaAkhwat === 'include') keys.push('mukena_akhwat');
    }
  }
  if (inc.makan) {
    if (inc.makanFullBoard === 'include') keys.push('makan_full_board');
    if (inc.makanSpesifik === 'include') keys.push('makan_spesifik');
  }
  return keys;
}

export interface PackageIncludedMatchBreakdown {
  baseIncludedKeys: IncludedLeafKey[];
  upgradeMatchedItems: { key: IncludedLeafKey; label: string; addonIdr: number }[];
  excludedLabels: string[];
}

// Al-Ula is represented as a base Plus tour or a separately priced Plus add-on,
// not just an includedKeys entry.
function isPackageItemIncludedInBase(pkg: Package, key: IncludedLeafKey): boolean {
  return (
    pkg.includedKeys.includes(key) ||
    (key === 'al_ula' && pkg.plusTour?.destinationId === 'al_ula')
  );
}

function getIncludedItemUpgradePrice(pkg: Package, key: IncludedLeafKey): number | undefined {
  if (key === 'al_ula') {
    return pkg.plusUpgrades?.find((upgrade) => upgrade.destinationId === 'al_ula')?.addonIdr;
  }
  return pkg.upgradeableItems?.[key];
}

export function getPackageIncludedMatches(
  raw: Partial<IncludedFilterValue> | undefined,
  pkg: Package,
): PackageIncludedMatchBreakdown {
  const inc = normalizeIncludedFilter(raw);
  const activeIncludeKeys = getActiveIncludedLeafKeys(inc);
  const baseIncludedKeys: IncludedLeafKey[] = [];
  const upgradeMatchedItems: { key: IncludedLeafKey; label: string; addonIdr: number }[] = [];

  // Note on Makan / Seragam / Tas Portabel (OR groups): if multiple variants are 'include'
  // and package already has one in base, don't also surface the others as required upgrade badges!
  const makanSatisfiedInBase =
    inc.makan &&
    ((inc.makanFullBoard === 'include' && pkg.includedKeys.includes('makan_full_board')) ||
      (inc.makanSpesifik === 'include' && pkg.includedKeys.includes('makan_spesifik')));
  const seragamSatisfiedInBase =
    inc.perlengkapan &&
    inc.seragam &&
    ((inc.seragamBatik === 'include' && pkg.includedKeys.includes('seragam_batik')) ||
      (inc.seragamGamis === 'include' && pkg.includedKeys.includes('seragam_gamis')) ||
      (inc.seragamRompi === 'include' && pkg.includedKeys.includes('seragam_rompi')) ||
      (inc.seragamJaket === 'include' && pkg.includedKeys.includes('seragam_jaket')));
  const tasSatisfiedInBase =
    inc.perlengkapan &&
    inc.utilitasLain &&
    inc.tasPortabel &&
    ((inc.tasMultifungsi === 'include' && pkg.includedKeys.includes('tas_multifungsi')) ||
      (inc.tasSandal === 'include' && pkg.includedKeys.includes('tas_sandal')) ||
      (inc.ranselPremium === 'include' && pkg.includedKeys.includes('ransel_premium')));

  for (const key of activeIncludeKeys) {
    if (isPackageItemIncludedInBase(pkg, key)) {
      baseIncludedKeys.push(key);
    } else if (inc.allowUpgrade && !UMUM_FLAT_SET.has(key as IncludedFlatKey)) {
      const addonIdr = getIncludedItemUpgradePrice(pkg, key);
      if (addonIdr === undefined) continue;
      const isMealKey = key === 'makan_full_board' || key === 'makan_spesifik';
      if (isMealKey && makanSatisfiedInBase) continue;
      const isSeragamKey =
        key === 'seragam_batik' ||
        key === 'seragam_gamis' ||
        key === 'seragam_rompi' ||
        key === 'seragam_jaket';
      if (isSeragamKey && seragamSatisfiedInBase) continue;
      const isTasKey =
        key === 'tas_multifungsi' ||
        key === 'tas_sandal' ||
        key === 'ransel_premium';
      if (isTasKey && tasSatisfiedInBase) continue;
      upgradeMatchedItems.push({
        key,
        label: includedLeafLabels[key],
        addonIdr,
      });
    }
  }

  const excludedLabels: string[] = [];
  for (const item of includedFlatItems) {
    if (!inc.excludedItems.includes(item.key)) continue;
    if (item.key === 'umroh_more_than_once') {
      if (explicitlyDoesNotSupportRepeatUmrah(pkg)) excludedLabels.push(`Tanpa ${item.label}`);
      continue;
    }
    if (!isPackageItemIncludedInBase(pkg, item.key)) excludedLabels.push(`Tanpa ${item.label}`);
  }
  if (inc.perlengkapan) {
    const excLabels: string[] = [];
    if (inc.koperBesar === 'exclude' && !pkg.includedKeys.includes('koper_besar')) {
      excLabels.push('Koper Besar');
    }
    if (inc.koperKabin === 'exclude' && !pkg.includedKeys.includes('koper_kabin')) {
      excLabels.push('Koper Kabin');
    }
    if (inc.seragam) {
      if (inc.seragamBatik === 'exclude' && !pkg.includedKeys.includes('seragam_batik')) {
        excLabels.push('Seragam Batik');
      }
      if (inc.seragamGamis === 'exclude' && !pkg.includedKeys.includes('seragam_gamis')) {
        excLabels.push('Seragam Gamis');
      }
      if (inc.seragamRompi === 'exclude' && !pkg.includedKeys.includes('seragam_rompi')) {
        excLabels.push('Seragam Rompi');
      }
      if (inc.seragamJaket === 'exclude' && !pkg.includedKeys.includes('seragam_jaket')) {
        excLabels.push('Seragam Jaket');
      }
    }
    if (inc.utilitasLain) {
      if (inc.bantalLeher === 'exclude' && !pkg.includedKeys.includes('bantal_leher')) {
        excLabels.push('Bantal Leher');
      }
      if (inc.syal === 'exclude' && !pkg.includedKeys.includes('syal')) {
        excLabels.push('Syal');
      }
      if (inc.tasPortabel) {
        if (inc.tasMultifungsi === 'exclude' && !pkg.includedKeys.includes('tas_multifungsi')) {
          excLabels.push('Tas Multifungsi');
        }
        if (inc.tasSandal === 'exclude' && !pkg.includedKeys.includes('tas_sandal')) {
          excLabels.push('Tas Sandal');
        }
        if (inc.ranselPremium === 'exclude' && !pkg.includedKeys.includes('ransel_premium')) {
          excLabels.push('Ransel Premium');
        }
      }
      if (inc.bukuTuntunan === 'exclude' && !pkg.includedKeys.includes('buku_tuntunan')) {
        excLabels.push('Buku Tuntunan Umroh');
      }
      if (inc.mukenaAkhwat === 'exclude' && !pkg.includedKeys.includes('mukena_akhwat')) {
        excLabels.push('Mukenah (Akhwat)');
      }
    }
    if (excLabels.length > 0) {
      const allExcluded =
        inc.koperBesar === 'exclude' &&
        inc.koperKabin === 'exclude' &&
        inc.seragam &&
        inc.seragamBatik === 'exclude' &&
        inc.seragamGamis === 'exclude' &&
        inc.seragamRompi === 'exclude' &&
        inc.seragamJaket === 'exclude' &&
        inc.utilitasLain &&
        inc.bantalLeher === 'exclude' &&
        inc.syal === 'exclude' &&
        inc.tasPortabel &&
        inc.tasMultifungsi === 'exclude' &&
        inc.tasSandal === 'exclude' &&
        inc.ranselPremium === 'exclude' &&
        inc.bukuTuntunan === 'exclude' &&
        inc.mukenaAkhwat === 'exclude';
      excludedLabels.push(allExcluded ? 'Tanpa Perlengkapan' : `Tanpa ${excLabels.join(', ')}`);
    }
  }
  if (inc.makan) {
    const excMeals = [
      inc.makanFullBoard === 'exclude' && !pkg.includedKeys.includes('makan_full_board') && 'Full Board',
      inc.makanSpesifik === 'exclude' && !pkg.includedKeys.includes('makan_spesifik') && 'Makan Spesifik',
    ].filter(Boolean) as string[];
    if (excMeals.length === 2) excludedLabels.push('Tanpa Makan');
    else if (excMeals.length > 0) excludedLabels.push(`Tanpa ${excMeals.join(', ')}`);
  }

  return { baseIncludedKeys, upgradeMatchedItems, excludedLabels };
}

function supportsRepeatUmrah(pkg: Package): boolean {
  const support = pkg.repeatUmrahSupport;
  return (
    support.groupSchedule === 'included' ||
    support.groupSchedule === 'optional' ||
    support.miqatFacilitation === 'included' ||
    support.miqatFacilitation === 'optional' ||
    support.onRequest === 'accepted' ||
    support.onRequest === 'case_by_case'
  );
}

function explicitlyDoesNotSupportRepeatUmrah(pkg: Package): boolean {
  const support = pkg.repeatUmrahSupport;
  return (
    support.groupSchedule === 'not_offered' &&
    support.miqatFacilitation === 'not_offered' &&
    support.onRequest === 'declined'
  );
}

function satisfiesLeafInclude(
  pkg: Package,
  key: IncludedLeafKey,
  allowUpgrade: boolean,
): boolean {
  if (key === 'umroh_more_than_once') return supportsRepeatUmrah(pkg);
  if (isPackageItemIncludedInBase(pkg, key)) return true;
  if (allowUpgrade && !UMUM_FLAT_SET.has(key as IncludedFlatKey)) {
    return getIncludedItemUpgradePrice(pkg, key) !== undefined;
  }
  return false;
}

function matchIncluded(raw: Partial<IncludedFilterValue> | undefined, pkg: Package): boolean {
  const inc = normalizeIncludedFilter(raw);

  // 1. Flat ✓ Wajib Termasuk items
  for (const key of inc.items) {
    if (!satisfiesLeafInclude(pkg, key, inc.allowUpgrade)) return false;
  }

  // 2. Flat ✕ Tanpa items (must NOT be baked into base price)
  for (const key of inc.excludedItems) {
    if (key === 'umroh_more_than_once') {
      if (!explicitlyDoesNotSupportRepeatUmrah(pkg)) return false;
    } else if (isPackageItemIncludedInBase(pkg, key)) {
      return false;
    }
  }

  // 3. Perlengkapan (AND across direct children; Seragam & Tas Portabel use OR for includes)
  if (inc.perlengkapan) {
    if (inc.koperBesar === 'include' && !satisfiesLeafInclude(pkg, 'koper_besar', inc.allowUpgrade)) {
      return false;
    }
    if (inc.koperBesar === 'exclude' && pkg.includedKeys.includes('koper_besar')) return false;
    if (inc.koperKabin === 'include' && !satisfiesLeafInclude(pkg, 'koper_kabin', inc.allowUpgrade)) {
      return false;
    }
    if (inc.koperKabin === 'exclude' && pkg.includedKeys.includes('koper_kabin')) return false;

    // Seragam group: OR across included variants; AND across excluded variants
    if (inc.seragam) {
      const seragamIncKeys: IncludedLeafKey[] = [];
      if (inc.seragamBatik === 'include') seragamIncKeys.push('seragam_batik');
      if (inc.seragamGamis === 'include') seragamIncKeys.push('seragam_gamis');
      if (inc.seragamRompi === 'include') seragamIncKeys.push('seragam_rompi');
      if (inc.seragamJaket === 'include') seragamIncKeys.push('seragam_jaket');
      if (
        seragamIncKeys.length > 0 &&
        !seragamIncKeys.some((k) => satisfiesLeafInclude(pkg, k, inc.allowUpgrade))
      ) {
        return false;
      }
      if (inc.seragamBatik === 'exclude' && pkg.includedKeys.includes('seragam_batik')) return false;
      if (inc.seragamGamis === 'exclude' && pkg.includedKeys.includes('seragam_gamis')) return false;
      if (inc.seragamRompi === 'exclude' && pkg.includedKeys.includes('seragam_rompi')) return false;
      if (inc.seragamJaket === 'exclude' && pkg.includedKeys.includes('seragam_jaket')) return false;
    }

    // Utilitas Lain group: AND across included items; AND across excluded items
    if (inc.utilitasLain) {
      if (inc.bantalLeher === 'include' && !satisfiesLeafInclude(pkg, 'bantal_leher', inc.allowUpgrade)) {
        return false;
      }
      if (inc.bantalLeher === 'exclude' && pkg.includedKeys.includes('bantal_leher')) return false;
      if (inc.syal === 'include' && !satisfiesLeafInclude(pkg, 'syal', inc.allowUpgrade)) return false;
      if (inc.syal === 'exclude' && pkg.includedKeys.includes('syal')) return false;
      if (inc.bukuTuntunan === 'include' && !satisfiesLeafInclude(pkg, 'buku_tuntunan', inc.allowUpgrade)) {
        return false;
      }
      if (inc.bukuTuntunan === 'exclude' && pkg.includedKeys.includes('buku_tuntunan')) return false;
      if (inc.mukenaAkhwat === 'include' && !satisfiesLeafInclude(pkg, 'mukena_akhwat', inc.allowUpgrade)) {
        return false;
      }
      if (inc.mukenaAkhwat === 'exclude' && pkg.includedKeys.includes('mukena_akhwat')) return false;

      // Tas Portabel subgroup: OR across included variants; AND across excluded variants
      if (inc.tasPortabel) {
        const tasIncKeys: IncludedLeafKey[] = [];
        if (inc.tasMultifungsi === 'include') tasIncKeys.push('tas_multifungsi');
        if (inc.tasSandal === 'include') tasIncKeys.push('tas_sandal');
        if (inc.ranselPremium === 'include') tasIncKeys.push('ransel_premium');
        if (
          tasIncKeys.length > 0 &&
          !tasIncKeys.some((k) => satisfiesLeafInclude(pkg, k, inc.allowUpgrade))
        ) {
          return false;
        }
        if (inc.tasMultifungsi === 'exclude' && pkg.includedKeys.includes('tas_multifungsi')) return false;
        if (inc.tasSandal === 'exclude' && pkg.includedKeys.includes('tas_sandal')) return false;
        if (inc.ranselPremium === 'exclude' && pkg.includedKeys.includes('ransel_premium')) return false;
      }
    }
  }

  // 4. Makan (OR across included meal tiers; AND across excluded meal tiers)
  if (inc.makan) {
    const includedMeals: IncludedLeafKey[] = [];
    if (inc.makanFullBoard === 'include') includedMeals.push('makan_full_board');
    if (inc.makanSpesifik === 'include') includedMeals.push('makan_spesifik');
    if (
      includedMeals.length > 0 &&
      !includedMeals.some((k) => satisfiesLeafInclude(pkg, k, inc.allowUpgrade))
    ) {
      return false;
    }

    if (inc.makanFullBoard === 'exclude' && pkg.includedKeys.includes('makan_full_board')) {
      return false;
    }
    if (inc.makanSpesifik === 'exclude' && pkg.includedKeys.includes('makan_spesifik')) {
      return false;
    }
  }

  return true;
}

export function isTokohRoleFilterActive(raw?: Partial<TokohFilterValue>): boolean {
  return normalizeTokohFilter(raw).mendampingi !== 'neutral';
}

export function tokohEntryMatchesRole(
  entry: PackageTokohEntry,
  raw?: Partial<TokohFilterValue>,
): boolean {
  const { mendampingi } = normalizeTokohFilter(raw);
  if (mendampingi === 'neutral') return true;
  if (mendampingi === 'include') return entry.mendampingi;
  return !entry.mendampingi;
}

export function getTokohCatalogStats(tokohId: string, packages: Package[] = allPackages) {
  const entries = packages.flatMap((p) => p.tokoh.filter((t) => t.tokohId === tokohId));
  const mendampingiCount = entries.filter((e) => e.mendampingi).length;
  const hasPemilik = entries.some((e) => e.afiliasi === 'pemilik');
  const hasAmbasador = entries.some((e) => e.afiliasi === 'ambasador');

  const affiliations = travelBrands.flatMap((brand) =>
    (brand.affiliations ?? [])
      .filter((affiliation) => affiliation.tokohId === tokohId)
      .map((affiliation) => ({
        brandName: brand.name,
        role: affiliation.afiliasi === 'pemilik' ? 'Pemilik' : 'Ambasador',
      })),
  );
  const affiliationSummaries = [...new Set(
    affiliations.map(({ role, brandName }) => `${role} di ${brandName}`),
  )];

  const parts = [...affiliationSummaries];
  if (mendampingiCount > 0) parts.push(`Mendampingi ${mendampingiCount} jadwal`);

  return {
    mendampingiCount,
    hasPemilik,
    hasAmbasador,
    affiliationSummaries,
    searchAliases: [...new Set([
      ...affiliationSummaries,
      ...affiliations.map((affiliation) => affiliation.brandName),
    ])],
    summary: parts.join(' · '),
  };
}

export function evaluateTokohCompatibility(
  tokohId: string,
  raw?: Partial<TokohFilterValue>,
  packages: Package[] = allPackages,
): { unlocked: boolean; reason?: string } {
  const tf = normalizeTokohFilter(raw);
  if (tf.mendampingi === 'neutral') return { unlocked: true };

  const entries = packages.flatMap((pkg) => pkg.tokoh.filter((entry) => entry.tokohId === tokohId));
  if (entries.some((entry) => tokohEntryMatchesRole(entry, tf))) {
    return { unlocked: true };
  }

  return {
    unlocked: false,
    reason:
      tf.mendampingi === 'include'
        ? 'Tidak tercatat mendampingi paket'
        : 'Tidak tercatat tanpa mendampingi pada paket',
  };
}

export function getActiveTokohIds(
  raw?: Partial<TokohFilterValue>,
  packages: Package[] = allPackages,
): string[] {
  const tf = normalizeTokohFilter(raw);
  return tf.tokohIds.filter((id) => evaluateTokohCompatibility(id, tf, packages).unlocked);
}

export function describeTokohRoles(raw?: Partial<TokohFilterValue>): string[] {
  const { mendampingi } = normalizeTokohFilter(raw);
  if (mendampingi === 'include') return ['Mendampingi: Wajib ada'];
  if (mendampingi === 'exclude') return ['Mendampingi: Dilarang ada'];
  return [];
}

export function describeTokohFilter(
  raw?: Partial<TokohFilterValue>,
  packages: Package[] = allPackages,
): string[] {
  const tf = normalizeTokohFilter(raw);
  const activeIds = getActiveTokohIds(tf, packages);
  const names = activeIds.map(
    (id) => tokohCatalog.find((t) => t.id === id)?.name ?? id,
  );
  const roles = describeTokohRoles(tf);
  const parts: string[] = [];
  if (names.length > 0) {
    parts.push(names.length > 2 ? `${names.length} tokoh` : names.join(', '));
  }
  if (roles.length > 0) {
    parts.push(roles.join(' + '));
  }
  return parts;
}

export function isTokohFilterActive(
  raw?: Partial<TokohFilterValue>,
  packages: Package[] = allPackages,
): boolean {
  return describeTokohFilter(raw, packages).length > 0;
}

export function travelTokohCount(
  filters: Pick<Filters, 'travelBrands' | 'tokoh'>,
  packages: Package[] = allPackages,
): number {
  const activeTokoh = getActiveTokohIds(filters.tokoh, packages).length;
  const roleCount = describeTokohRoles(filters.tokoh).length > 0 ? 1 : 0;
  return filters.travelBrands.length + activeTokoh + (activeTokoh === 0 ? roleCount : 0);
}

function matchTokoh(raw: Partial<TokohFilterValue> | undefined, pkg: Package): boolean {
  const tf = normalizeTokohFilter(raw);
  const selectedIds = getActiveTokohIds(tf);
  const hasSelectedTokoh = tf.tokohIds.length > 0;

  // Do not turn an all-locked explicit selection into an unscoped role-only search.
  if (hasSelectedTokoh && selectedIds.length === 0) return false;
  if (!hasSelectedTokoh && tf.mendampingi === 'neutral') return true;

  const candidates = pkg.tokoh.filter(
    (entry) => !hasSelectedTokoh || selectedIds.includes(entry.tokohId),
  );
  if (candidates.length === 0) return false;
  if (tf.mendampingi === 'neutral') return true;
  if (tf.mendampingi === 'include') return candidates.some((entry) => entry.mendampingi);

  // Exclusion is package-level: none of the selected tokoh may accompany this package.
  return candidates.every((entry) => !entry.mendampingi);
}

export function hasPremiumCabinSelected(raw?: Partial<CabinFilterValue>): boolean {
  const cf = normalizeCabinFilter(raw);
  return cf.classes.some((c) => c !== 'economy');
}

export function isCabinCustom(raw?: Partial<CabinFilterValue>): boolean {
  const cf = normalizeCabinFilter(raw);
  return !(cf.classes.length === 1 && cf.classes[0] === 'economy');
}

export function describeCabinFilter(raw?: Partial<CabinFilterValue>): string[] {
  const cf = normalizeCabinFilter(raw);
  if (!isCabinCustom(cf)) return [];
  const parts: string[] = [
    cf.classes
      .map((c) => cabinClassOptions.find((o) => o.value === c)?.shortLabel ?? c)
      .join(', '),
  ];
  if (hasPremiumCabinSelected(cf)) {
    if (cf.fullIntl && !cf.partialIntl) parts.push('Full Intl PP');
    else if (!cf.fullIntl && cf.partialIntl) parts.push('Sebagian Rute');
    if (cf.allowUpgrade) parts.push('+ Opsi Upgrade');
  }
  return parts;
}

export function airlineCabinCount(filters: Pick<Filters, 'aircrafts' | 'cabin'>): number {
  const activeAirlinesCount = filters.aircrafts.length;
  const cabinActiveCount = isCabinCustom(filters.cabin) ? 1 : 0;
  return activeAirlinesCount + cabinActiveCount;
}

function cabinCoverageAllowed(cov: CabinCoverage, cf: CabinFilterValue): boolean {
  return cov === 'full_intl' ? cf.fullIntl : cf.partialIntl;
}

export function matchCabin(raw: Partial<CabinFilterValue> | undefined, pkg: Package): boolean {
  const cf = normalizeCabinFilter(raw);

  return cf.classes.some((cls) => {
    if (cls === 'economy') {
      return pkg.cabin.baseClass === 'economy';
    }
    if (
      pkg.cabin.baseClass === cls &&
      cabinCoverageAllowed(pkg.cabin.baseCoverage ?? 'full_intl', cf)
    ) {
      return true;
    }
    if (cf.allowUpgrade) {
      return (pkg.cabin.upgrades ?? []).some(
        (u) => u.cabinClass === cls && cabinCoverageAllowed(u.coverage, cf),
      );
    }
    return false;
  });
}

export interface PackageCabinCardBadge {
  kind: 'base_premium' | 'upgrade_match';
  label: string;
  coverageLabel: string;
  addonIdr?: number;
  note?: string;
}

export function getPackageCabinBadges(
  raw: Partial<CabinFilterValue> | undefined,
  pkg: Package,
): PackageCabinCardBadge[] {
  const cf = normalizeCabinFilter(raw);
  const badges: PackageCabinCardBadge[] = [];

  if (pkg.cabin.baseClass !== 'economy') {
    const meta = cabinClassOptions.find((o) => o.value === pkg.cabin.baseClass);
    const cov = pkg.cabin.baseCoverage ?? 'full_intl';
    badges.push({
      kind: 'base_premium',
      label: meta?.label ?? pkg.cabin.baseClass,
      coverageLabel: cabinCoverageLabels[cov],
      note: pkg.cabin.baseCoverageNote,
    });
  }

  if (cf.allowUpgrade && hasPremiumCabinSelected(cf)) {
    const matchedUpgrades = (pkg.cabin.upgrades ?? []).filter(
      (u: PackageCabinUpgrade) =>
        cf.classes.includes(u.cabinClass) && cabinCoverageAllowed(u.coverage, cf),
    );
    for (const u of matchedUpgrades) {
      const meta = cabinClassOptions.find((o) => o.value === u.cabinClass);
      badges.push({
        kind: 'upgrade_match',
        label: meta?.label ?? u.cabinClass,
        coverageLabel: cabinCoverageLabels[u.coverage],
        addonIdr: u.addonIdr,
        note: u.note,
      });
    }
  }

  return badges;
}

export function getActivePlusDestinationIds(
  raw?: Partial<ProgramPlusFilterValue>,
): PlusDestinationId[] {
  const pf = normalizeProgramPlusFilter(raw);
  const active: PlusDestinationId[] = [];
  if (pf.majorPlus) active.push(...pf.majorDestinations);
  if (pf.stopoverPlus) active.push(...pf.stopoverDestinations);
  return active;
}

export function isProgramPlusCustom(raw?: Partial<ProgramPlusFilterValue>): boolean {
  const pf = normalizeProgramPlusFilter(raw);
  const allMajor =
    pf.majorPlus && pf.majorDestinations.length === ALL_MAJOR_PLUS_IDS.length;
  const allStopover =
    pf.stopoverPlus && pf.stopoverDestinations.length === ALL_STOPOVER_PLUS_IDS.length;
  return !(pf.regular && allMajor && allStopover);
}

export function plusDestRequiresIntlCityTour(id: PlusDestinationId): boolean {
  return plusDestinations.find((d) => d.id === id)?.requiresIntlTransitCityTour ?? false;
}

export function hasActiveNonSaudiPlusDestinations(
  raw?: Partial<ProgramPlusFilterValue>,
): boolean {
  return getActivePlusDestinationIds(raw).some((id) => plusDestRequiresIntlCityTour(id));
}

export function enableIntlCityTourFlightTypes(rawFt: FlightTypes): {
  nextFlightTypes: FlightTypes;
  autoActivated: boolean;
} {
  const ft = normalizeFlightTypes(rawFt);
  const alreadyActive = ft.transitInternational && ft.transitInternationalCityTour;
  if (alreadyActive) {
    return { nextFlightTypes: ft, autoActivated: false };
  }
  return {
    nextFlightTypes: {
      ...ft,
      transitInternational: true,
      transitInternationalCityTour: true,
    },
    autoActivated: true,
  };
}

export function describeProgramPlusFilter(raw?: Partial<ProgramPlusFilterValue>): string[] {
  const pf = normalizeProgramPlusFilter(raw);
  if (!isProgramPlusCustom(pf)) return [];

  const labelOf = (id: PlusDestinationId) =>
    plusDestinations.find((d) => d.id === id)?.label ?? id;

  if (pf.regular && !pf.majorPlus && !pf.stopoverPlus) {
    return ['Umroh Reguler Saja'];
  }

  const parts: string[] = [];
  if (pf.regular) parts.push('Reguler');

  if (pf.majorPlus) {
    if (pf.majorDestinations.length === ALL_MAJOR_PLUS_IDS.length) {
      parts.push('Plus Utama (Multi-Hari)');
    } else if (pf.majorDestinations.length <= 2) {
      parts.push(`Plus ${pf.majorDestinations.map(labelOf).join(', ')}`);
    } else {
      parts.push(`Plus Utama (${pf.majorDestinations.length} kota)`);
    }
  }

  if (pf.stopoverPlus) {
    if (pf.stopoverDestinations.length === ALL_STOPOVER_PLUS_IDS.length) {
      parts.push('Singgah/Sorotan');
    } else if (pf.stopoverDestinations.length <= 2) {
      parts.push(`Plus ${pf.stopoverDestinations.map(labelOf).join(', ')}`);
    } else {
      parts.push(`Singgah/Sorotan (${pf.stopoverDestinations.length} kota)`);
    }
    if (!pf.regular && pf.allowStopoverAddon) {
      parts.push('+ Add-on');
    }
  }

  return parts;
}

export function matchProgramPlus(
  raw: Partial<ProgramPlusFilterValue> | undefined,
  pkg: Package,
): boolean {
  const pf = normalizeProgramPlusFilter(raw);

  if (!pkg.plusTour) {
    if (pf.regular) return true;
    if (pf.stopoverPlus && pf.allowStopoverAddon) {
      return (pkg.plusUpgrades ?? []).some((u) =>
        pf.stopoverDestinations.includes(u.destinationId),
      );
    }
    return false;
  }

  if (pkg.plusTour.tier === 'major') {
    return (
      pf.majorPlus &&
      pf.majorDestinations.includes(pkg.plusTour.destinationId as PlusMajorDestinationId)
    );
  }

  return (
    pf.stopoverPlus &&
    pf.stopoverDestinations.includes(pkg.plusTour.destinationId as PlusStopoverDestinationId)
  );
}

export function getPackagePlusAddonBadges(
  raw: Partial<ProgramPlusFilterValue> | undefined,
  pkg: Package,
): { label: string; addonIdr: number; note: string }[] {
  const pf = normalizeProgramPlusFilter(raw);
  if (pkg.plusTour || !pf.stopoverPlus || !pf.allowStopoverAddon) return [];
  return (pkg.plusUpgrades ?? [])
    .filter((u: PackagePlusUpgrade) => pf.stopoverDestinations.includes(u.destinationId))
    .map((u) => ({
      label: plusDestinations.find((d) => d.id === u.destinationId)?.label ?? u.destinationId,
      addonIdr: u.addonIdr,
      note: u.note,
    }));
}

function matchesDomesticFeederFilter(
  raw: DomesticFeederFilterValue | undefined,
  pkg: Package,
): boolean {
  const { state } = normalizeDomesticFeederFilter(raw);
  if (state === 'neutral') return true;
  if (pkg.domesticFeeder === 'unknown') return false;
  if (state === 'include') return pkg.domesticFeeder !== 'none';
  return pkg.domesticFeeder === 'none';
}

function matchesProgramFlightRoute(filters: Filters, pkg: Package): boolean {
  if (!pkg.plusTour) {
    const regularTransitAllowed = allowedTransitTypes(filters.flightTypes);
    return !regularTransitAllowed || regularTransitAllowed.includes(pkg.transitType);
  }

  const feederFilter =
    pkg.plusTour.tier === 'major' ? filters.majorPlusFeeder : filters.transitTourFeeder;
  return matchesDomesticFeederFilter(feederFilter, pkg);
}

export function filterPackages(filters: Filters, packages: Package[]): Package[] {
  const routeAllowed = allowedSaudiRoutes(filters.saudiRoutes);
  const activeAirlines = getActiveAirlines(filters);
  const hasTravelPreference = filters.travelBrands.length > 0;
  const tokohFilter = normalizeTokohFilter(filters.tokoh);
  const hasTokohPreference =
    tokohFilter.tokohIds.length > 0 || tokohFilter.mendampingi !== 'neutral';

  return packages.filter((pkg) => {
    if (filters.airports.length === 0 || !filters.airports.includes(pkg.airportCode)) return false;
    if (!routeAllowed.includes(pkg.saudiRoute)) return false;
    if (filters.departureDateStart || filters.departureDateEnd) {
      const departureStart = filters.departureDateStart || filters.departureDateEnd;
      const departureEnd = filters.departureDateEnd || filters.departureDateStart;
      if (pkg.departureDate < departureStart || pkg.departureDate > departureEnd) return false;
    }
    if (filters.travelDays.length > 0) {
      const match = filters.travelDays.some((value) => {
        const range = travelDaysOptions.find((o) => o.value === value);
        return range ? pkg.travelDays >= range.min && pkg.travelDays <= range.max : false;
      });
      if (!match) return false;
    }
    if (!matchProgramPlus(filters.programPlus, pkg)) return false;
    if (!matchesProgramFlightRoute(filters, pkg)) return false;
    if (activeAirlines.length > 0 && !activeAirlines.includes(pkg.aircraft)) return false;
    if (!matchCabin(filters.cabin, pkg)) return false;

    // Travel and Tokoh are additive alternatives, not a required Travel ∩ Tokoh pairing.
    // Other active filters still intersect with this combined organizer preference.
    if (hasTravelPreference || hasTokohPreference) {
      const matchesTravel = hasTravelPreference && filters.travelBrands.includes(pkg.travelBrand);
      const matchesTokoh = hasTokohPreference && matchTokoh(tokohFilter, pkg);
      if (!matchesTravel && !matchesTokoh) return false;
    }

    if (!matchHotel(filters.makkahHotel, pkg.makkahHotel, makkahHotels)) return false;
    if (!matchHotel(filters.madinahHotel, pkg.madinahHotel, madinahHotels)) return false;
    if (!getEffectivePackagePricing(pkg, filters.price)) return false;
    if (!matchIncluded(filters.included, pkg)) return false;
    return true;
  });
}

export function sortPackages(
  list: Package[],
  sortBy: SortKey,
  priceFilter?: Partial<PriceFilterValue>,
): Package[] {
  const effectiveIdr = (p: Package) => getEffectivePackagePricing(p, priceFilter)?.idrAmount ?? p.price;
  switch (sortBy) {
    case 'price-asc':
      return [...list].sort((a, b) => effectiveIdr(a) - effectiveIdr(b));
    case 'price-desc':
      return [...list].sort((a, b) => effectiveIdr(b) - effectiveIdr(a));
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
          ? 'Feeder Domestik'
          : `Feeder Domestik · ${domSub.join(', ')}`,
      );
    }
  }
  if (ft.transitInternational) out.push('Transit Internasional');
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
        ? 'Landing lainnya'
        : sub.length === 1
          ? `Landing lainnya (${sub[0]})`
          : 'Landing lainnya (Tanpa opsi)';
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
  catalogHotels: HotelInfo[],
): ActiveChip | null {
  const parts: string[] = [];
  if (isHotelStarsActive(h)) {
    parts.push(sortStars(h.stars).map(formatStarLabel).join(', '));
  }
  if (isHotelDistanceActive(h)) {
    parts.push(formatDistanceRange(h.distanceMin, h.distanceMax));
  }
  const activeNames = getActiveHotelNames(h, catalogHotels);
  if (activeNames.length > 0) {
    parts.push(activeNames.length > 2 ? `${activeNames.length} hotel` : activeNames.join(', '));
  }
  if (parts.length === 0) return null;
  return {
    id: key,
    label,
    value: parts.join(' · '),
    clear: (f) => ({ ...f, [key]: { ...defaultHotel(), mode: f[key].mode } }),
  };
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
  const programDesc = describeProgramPlusFilter(filters.programPlus);
  if (programDesc.length > 0) {
    chips.push({
      id: 'programPlus',
      label: 'Program',
      value: programDesc.join(' · '),
      clear: (f) => ({
        ...f,
        programPlus: {
          ...defaultProgramPlusFilter(),
          mode: normalizeProgramPlusFilter(f.programPlus).mode,
        },
      }),
    });
  }
  if (filters.departureDateStart || filters.departureDateEnd) {
    const departureStart = filters.departureDateStart || filters.departureDateEnd;
    const departureEnd = filters.departureDateEnd || filters.departureDateStart;
    chips.push({
      id: 'date',
      label: 'Berangkat',
      value:
        departureStart === departureEnd
          ? formatDate(departureStart)
          : `${formatDate(departureStart, false)} – ${formatDate(departureEnd)}`,
      clear: (f) => ({ ...f, departureDateStart: '', departureDateEnd: '' }),
    });
  }
  const ft = filters.programPlus.regular ? describeFlightTypes(filters.flightTypes) : [];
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
  const cabinDesc = describeCabinFilter(filters.cabin);
  if (cabinDesc.length > 0) {
    chips.push({
      id: 'cabin',
      label: 'Kelas Kabin',
      value: cabinDesc.join(' · '),
      clear: (f) => ({
        ...f,
        cabin: { ...defaultCabinFilter(), mode: normalizeCabinFilter(f.cabin).mode },
      }),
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
  const tokohDesc = describeTokohFilter(filters.tokoh);
  if (tokohDesc.length > 0) {
    chips.push({
      id: 'tokoh',
      label: 'Tokoh',
      value: tokohDesc.join(' · '),
      clear: (f) => ({
        ...f,
        tokoh: { ...defaultTokohFilter(), mode: normalizeTokohFilter(f.tokoh).mode },
      }),
    });
  }
  const mk = hotelChip('makkahHotel', 'Hotel Makkah', filters.makkahHotel, makkahHotels);
  const md = hotelChip('madinahHotel', 'Hotel Madinah', filters.madinahHotel, madinahHotels);
  if (mk) chips.push(mk);
  if (md) chips.push(md);

  const pf = normalizePriceFilter(filters.price);
  if (isPriceCustom(pf)) {
    const priceParts: string[] = [];
    if (isPriceRoomsCustom(pf)) {
      priceParts.push(
        pf.roomTypes
          .map((r) => roomTypeOptions.find((o) => o.value === r)?.shortLabel ?? r)
          .join(', '),
      );
    }
    if (isPriceRangeActive(pf)) {
      priceParts.push(`${formatJuta(pf.min)} – ${formatJuta(pf.max)}`);
    }
    chips.push({
      id: 'price',
      label: 'Harga',
      value: priceParts.join(' · '),
      clear: (f) => ({
        ...f,
        price: { ...defaultPriceFilter(), mode: normalizePriceFilter(f.price).mode },
      }),
    });
  }

  const incDesc = describeIncludedFilter(filters.included);
  if (incDesc.length > 0) {
    chips.push({
      id: 'included',
      label: 'Harga Termasuk',
      value: incDesc.length > 2 ? `${incDesc.length} komponen` : incDesc.join(', '),
      clear: (f) => ({
        ...f,
        included: { ...defaultIncludedFilter(), mode: normalizeIncludedFilter(f.included).mode },
      }),
    });
  }

  return chips;
}
