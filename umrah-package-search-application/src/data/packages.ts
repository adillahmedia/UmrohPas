import type {
  CurrencyCode,
  DomesticFeederStatus,
  FlightCategory,
  HotelInfo,
  IncludedLeafKey,
  Package,
  PackageCabinInfo,
  PackagePlusTour,
  PackagePlusUpgrade,
  PackageTokohEntry,
  RoomType,
  RepeatUmrahSupport,
  ProgramItineraryOrder,
  TransitType,
} from '../types';
import {
  PRICE_MIN,
  airlines,
  airports,
  convertToIdr,
  includedLeafLabels,
  madinahHotels,
  makkahHotels,
  plusDestinations,
  saudiRoutes,
} from './constants';
import { tokohCatalog, travelBrands } from './travelAgencies';

function categoryOfTransit(t: TransitType): FlightCategory {
  if (t === 'direct') return 'direct';
  if (t.startsWith('transit_domestic')) return 'hub_domestic';
  return 'transit_international';
}

function inferDomesticFeeder(transit: TransitType): DomesticFeederStatus {
  if (transit === 'direct') return 'none';
  if (transit === 'transit_domestic_overnight') return 'overnight';
  if (transit === 'transit_domestic_no_overnight') return 'no_overnight';
  // Legacy international-transit records did not describe whether a domestic feeder also occurred.
  return 'unknown';
}

function findHotel(list: HotelInfo[], name: string): HotelInfo {
  const hotel = list.find((h) => h.name === name);
  if (!hotel) throw new Error(`Hotel tidak ditemukan: ${name}`);
  return { ...hotel };
}

function roundStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function buildRoomPrices(
  baseAmount: number,
  currency: CurrencyCode,
  mk: HotelInfo,
  md: HotelInfo,
): Partial<Record<RoomType, number>> {
  const step = currency === 'IDR' ? 100_000 : currency === 'USD' ? 50 : 100;
  const maxOcc = Math.min(mk.maxOccupancy ?? 8, md.maxOccupancy ?? 8);
  const isBudgetDorm =
    maxOcc >= 5 &&
    (mk.stars === 'Apartemen' || mk.stars === '1' || md.stars === 'Apartemen' || md.stars === '1');

  // Anomaly type 1: Luxury max-Triple hotel (e.g. InterContinental Dar Al Tawheed -> no Quad / Quint+)
  if (maxOcc <= 3) {
    return {
      triple: baseAmount,
      double: roundStep(baseAmount * 1.12, step),
      single: roundStep(baseAmount * 1.35, step),
    };
  }

  const prices: Partial<Record<RoomType, number>> = {
    quad: baseAmount,
    triple: roundStep(baseAmount * 1.08, step),
    double: roundStep(baseAmount * 1.18, step),
    single: roundStep(baseAmount * 1.38, step),
  };

  // Anomaly type 2: 1★ / Apartemen (Dar) offering 5–8 beds/room (Quint+)
  if (isBudgetDorm) {
    const minNative = currency === 'IDR' ? PRICE_MIN : Math.ceil(PRICE_MIN / (currency === 'USD' ? 16_350 : 4_380));
    prices.quint_plus = Math.max(minNative, roundStep(baseAmount * 0.94, step));
  }

  return prices;
}

function buildIncludes(
  mk: HotelInfo,
  md: HotelInfo,
  includedKeys: IncludedLeafKey[],
  cabin: PackageCabinInfo,
  plusTour?: PackagePlusTour,
): string[] {
  const label = (h: HotelInfo) => (h.stars === 'Apartemen' ? 'apartemen' : `bintang ${h.stars}`);
  const ticketLabel =
    cabin.baseClass === 'first_jet'
      ? 'Tiket First Class / Private Jet PP'
      : cabin.baseClass === 'business'
        ? cabin.baseCoverage === 'partial_intl'
          ? 'Tiket pesawat PP (Business Class kombinasi)'
          : 'Tiket pesawat Business Class PP'
        : 'Tiket pesawat PP';
  const list: string[] = [
    ticketLabel,
    `Hotel Makkah ${label(mk)}`,
    `Hotel Madinah ${label(md)}`,
  ];
  if (plusTour) {
    list.push(`${plusTour.titleLabel} (${plusTour.citiesSummary})`);
  }
  for (const key of includedKeys) {
    list.push(includedLeafLabels[key]);
  }
  return list;
}

interface Spec {
  id: string;
  brand: number;
  date: string;
  days: number;
  transit: TransitType;
  /** Explicit domestic feeder leg; omitted legacy values are inferred only when unambiguous. */
  domesticFeeder?: DomesticFeederStatus;
  itineraryOrder?: ProgramItineraryOrder;
  via?: [string, string];
  airport: string;
  route: number;
  aircraft: string;
  cabin?: PackageCabinInfo;
  plusTour?: PackagePlusTour;
  plusUpgrades?: PackagePlusUpgrade[];
  mk: string;
  md: string;
  /** Base amount in `currency` (Quad by default, or Triple if hotel maxOccupancy <= 3) */
  price: number;
  currency?: CurrencyCode;
  included: IncludedLeafKey[];
  upgrades?: Partial<Record<IncludedLeafKey, number>>;
  /** Affiliated figures of this travel who ALSO physically accompany this departure */
  accompanyingTokohIds?: string[];
  /** 1-time guest / special figures accompanying this departure (counted under Ambasador) */
  guestTokohIds?: string[];
  /** Populate only from confirmed package-specific operational details. */
  repeatUmrahSupport?: RepeatUmrahSupport;
  rating: number;
  promo?: boolean;
}

function resolveTokoh(
  brand: (typeof travelBrands)[number],
  accompanyingIds: string[] = [],
  guestIds: string[] = [],
): PackageTokohEntry[] {
  const entries: PackageTokohEntry[] = [];
  const seen = new Set<string>();

  for (const aff of brand.affiliations ?? []) {
    const meta = tokohCatalog.find((t) => t.id === aff.tokohId);
    if (!meta) throw new Error(`Tokoh tidak ditemukan: ${aff.tokohId}`);
    seen.add(meta.id);
    entries.push({
      tokohId: meta.id,
      name: meta.name,
      mendampingi: accompanyingIds.includes(meta.id),
      afiliasi: aff.afiliasi,
    });
  }

  for (const guestId of guestIds) {
    if (seen.has(guestId)) continue;
    const meta = tokohCatalog.find((t) => t.id === guestId);
    if (!meta) throw new Error(`Tokoh tamu tidak ditemukan: ${guestId}`);
    seen.add(meta.id);
    entries.push({
      tokohId: meta.id,
      name: meta.name,
      mendampingi: true,
      afiliasi: 'ambasador',
    });
  }

  return entries;
}

function make(s: Spec): Package {
  const brand = travelBrands[s.brand];
  const airport = airports.find((a) => a.code === s.airport);
  if (!airport) throw new Error(`Bandara tidak ditemukan: ${s.airport}`);
  const airline = airlines.find((a) => a.name === s.aircraft);
  if (!airline) throw new Error(`Maskapai tidak ditemukan: ${s.aircraft}`);
  const category = categoryOfTransit(s.transit);
  if (!airport.flightCategories.includes(category)) {
    throw new Error(`Paket ${s.id}: Bandara ${s.airport} belum mendukung kategori ${category}`);
  }
  if (!airline.flightCategories.includes(category) || !airline.airportCodes.includes(s.airport)) {
    throw new Error(`Paket ${s.id}: Maskapai ${s.aircraft} tidak mendukung ${s.airport} / ${category}`);
  }
  const mk = findHotel(makkahHotels, s.mk);
  const md = findHotel(madinahHotels, s.md);
  const currency: CurrencyCode = s.currency ?? 'IDR';
  const roomPrices = buildRoomPrices(s.price, currency, mk, md);
  const baselineNative = roomPrices.quad ?? roomPrices.triple ?? roomPrices.quint_plus ?? s.price;
  const baselineIdr = convertToIdr(baselineNative, currency);
  if (baselineIdr < PRICE_MIN) {
    throw new Error(`Paket ${s.id}: Harga di bawah batas minimal Kemenhaj RI (${baselineIdr})`);
  }

  let upgradeableItems: Partial<Record<IncludedLeafKey, number>> | undefined;
  if (s.upgrades) {
    const cleaned: Partial<Record<IncludedLeafKey, number>> = {};
    for (const [k, v] of Object.entries(s.upgrades) as [IncludedLeafKey, number | undefined][]) {
      if (v !== undefined && !s.included.includes(k)) {
        cleaned[k] = v;
      }
    }
    if (Object.keys(cleaned).length > 0) upgradeableItems = cleaned;
  }

  const cabin: PackageCabinInfo = s.cabin ?? { baseClass: 'economy' };
  if (!airline.cabinClasses.includes(cabin.baseClass)) {
    throw new Error(`Paket ${s.id}: Maskapai ${s.aircraft} tidak menyediakan kelas dasar ${cabin.baseClass}`);
  }
  for (const upg of cabin.upgrades ?? []) {
    if (!airline.cabinClasses.includes(upg.cabinClass)) {
      throw new Error(`Paket ${s.id}: Maskapai ${s.aircraft} tidak menyediakan upgrade ${upg.cabinClass}`);
    }
  }

  if (s.plusTour) {
    const dest = plusDestinations.find((d) => d.id === s.plusTour!.destinationId);
    if (!dest) throw new Error(`Paket ${s.id}: Destinasi Plus tidak dikenal (${s.plusTour.destinationId})`);
    if (dest.tier !== s.plusTour.tier) {
      throw new Error(`Paket ${s.id}: Tier destinasi ${dest.id} harus ${dest.tier}`);
    }
    if (s.plusTour.saudiDays <= 0 || s.plusTour.saudiDays > s.days) {
      throw new Error(`Paket ${s.id}: saudiDays (${s.plusTour.saudiDays}) tidak valid terhadap days (${s.days})`);
    }
  } else if (s.transit === 'transit_international_city_tour') {
    throw new Error(`Paket ${s.id}: transit_international_city_tour wajib memiliki definisi plusTour`);
  }

  const tokoh = resolveTokoh(brand, s.accompanyingTokohIds, s.guestTokohIds);

  return {
    id: s.id,
    travelBrand: brand.name,
    contactPerson: brand.contact,
    contactPhone: brand.phone,
    departureDate: s.date,
    travelDays: s.days,
    transitType: s.transit,
    domesticFeeder: s.domesticFeeder ?? inferDomesticFeeder(s.transit),
    itineraryOrder: s.itineraryOrder ?? 'unknown',
    transitCity: s.via?.[0],
    transitCountry: s.via?.[1],
    airport: airport.name,
    airportCode: airport.code,
    saudiRoute: saudiRoutes[s.route],
    aircraft: s.aircraft,
    cabin,
    plusTour: s.plusTour,
    plusUpgrades: s.plusUpgrades,
    makkahHotel: mk,
    madinahHotel: md,
    price: baselineIdr,
    currency,
    roomPrices,
    includedKeys: s.included,
    upgradeableItems,
    repeatUmrahSupport: s.repeatUmrahSupport ?? {
      groupSchedule: 'unknown',
      miqatFacilitation: 'unknown',
      onRequest: 'unknown',
    },
    tokoh,
    includes: buildIncludes(mk, md, s.included, cabin, s.plusTour),
    rating: s.rating,
    promo: s.promo,
  };
}

const DOM_N: TransitType = 'transit_domestic_overnight';
const DOM_X: TransitType = 'transit_domestic_no_overnight';
const INT_C: TransitType = 'transit_international_city_tour';
const INT_X: TransitType = 'transit_international_no_city_tour';

const UMUM_FULL: IncludedLeafKey[] = [
  'visa',
  'siskopatuh',
  'zamzam_5l',
  'muthowwif',
  'tour_leader',
  'handling',
  'tur_makkah_madinah',
];
const EQUIP_FULL: IncludedLeafKey[] = ['koper_besar', 'koper_kabin', 'seragam_batik'];

export const allPackages: Package[] = [
  make({
    id: '1', brand: 0, date: '2026-03-15', days: 9, transit: 'direct', airport: 'CGK', route: 0,
    aircraft: 'Garuda Indonesia', mk: 'Pullman Zamzam Makkah', md: 'The Oberoi Madinah',
    price: 35_000_000, rating: 4.8, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'kereta_haramain', 'al_baik', 'bantal_leher', 'buku_tuntunan'],
    upgrades: { tur_thoif: 650_000, kuliner_arab: 350_000 },
    accompanyingTokohIds: ['khalid_basalamah'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 24_500_000,
          note: 'Full Internasional PP (CGK–JED & MED–CGK Business Class)',
        },
      ],
    },
  }),
  make({
    id: '2', brand: 1, date: '2026-03-22', days: 12, transit: INT_C, via: ['Dubai', 'Uni Emirat Arab'], airport: 'CGK', route: 0,
    aircraft: 'Emirates', mk: 'Fairmont Makkah Clock Royal Tower', md: 'The Ritz-Carlton Madinah',
    price: 3_600, currency: 'USD', rating: 4.9,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'kuliner_arab', 'bantal_leher', 'syal', 'tas_multifungsi', 'buku_tuntunan'],
    upgrades: { tur_jeddah_khaybar: 550_000 },
    plusTour: {
      destinationId: 'dubai',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Dubai',
      citiesSummary: 'Burj Khalifa, Museum of the Future & Dubai Creek',
      durationSummary: 'Transit 18 jam (1 malam istirahat di Dubai)',
      saudiDays: 10,
    },
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_850_000,
        note: 'Add-on Ekskursi Sehari Madain Saleh (Hegra) & Elephant Rock dari Madinah',
      },
    ],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 23_000_000,
          note: 'Full Internasional PP (CGK–DXB–JED & MED–DXB–CGK Business Class)',
        },
        {
          cabinClass: 'first_jet',
          coverage: 'full_intl',
          addonIdr: 49_000_000,
          note: 'Emirates First Class Suite Full Internasional PP',
        },
      ],
    },
  }),
  make({
    id: '3', brand: 2, date: '2026-03-28', days: 9, transit: 'direct', airport: 'SUB', route: 1,
    aircraft: 'Saudia Airlines', mk: 'Swissotel Makkah', md: 'Anwar Al Madinah Movenpick',
    price: 38_500_000, rating: 4.6,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'kereta_haramain', 'tur_thoif', 'tas_sandal', 'buku_tuntunan'],
    upgrades: { al_baik: 150_000, kuliner_arab: 350_000 },
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 21_500_000,
          note: 'Full Internasional PP (SUB–MED & JED–SUB Business Class)',
        },
      ],
    },
  }),
  make({
    id: '4', brand: 3, date: '2026-04-05', days: 10, transit: DOM_N, via: ['Jakarta', 'Indonesia'], airport: 'KNO', route: 0,
    aircraft: 'Garuda Indonesia', mk: 'Hilton Suites Makkah', md: 'Pullman Zamzam Madinah',
    price: 46_000_000, rating: 4.5, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'al_baik', 'kuliner_arab', 'bantal_leher', 'tas_multifungsi'],
    upgrades: { kereta_haramain: 950_000, tur_thoif: 650_000 },
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 24_000_000,
          note: 'Full Internasional PP (CGK–JED–MED–CGK Business · Feeder domestik KNO–CGK Economy)',
        },
      ],
    },
  }),
  make({
    id: '5', brand: 4, date: '2026-04-12', days: 12, transit: INT_X, via: ['Doha', 'Qatar'], airport: 'UPG', route: 0,
    aircraft: 'Qatar Airways', mk: 'Anjum Hotel Makkah', md: 'Dar Al Hijra InterContinental',
    price: 8_500, currency: 'SAR', rating: 4.4,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'tur_thoif', 'al_baik', 'syal', 'tas_multifungsi', 'mukena_akhwat'],
    upgrades: { kereta_haramain: 950_000, tur_jeddah_khaybar: 550_000 },
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_900_000,
        note: 'Add-on Ekskursi Sehari Madain Saleh (Hegra) dari Madinah',
      },
    ],
    accompanyingTokohIds: ['dasad_latif'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'partial_intl',
          addonIdr: 13_500_000,
          note: 'Sebagian Rute: Kepulangan MED–DOH–UPG Business Class (Keberangkatan Economy)',
        },
      ],
    },
  }),
  make({
    id: '6', brand: 5, date: '2026-04-19', days: 9, transit: 'direct', airport: 'CGK', route: 2,
    aircraft: 'Saudia Airlines', mk: 'Raffles Makkah Palace', md: 'Shaza Al Madina',
    price: 3_200, currency: 'USD', rating: 4.9,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_jeddah_khaybar', 'kuliner_arab', 'bantal_leher', 'tas_sandal', 'buku_tuntunan'],
    upgrades: { tur_thoif: 650_000 },
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_800_000,
        note: 'Add-on Ekskursi Sehari Al-Ula & Elephant Rock dari Madinah',
      },
    ],
    accompanyingTokohIds: ['hanan_attaki'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 22_000_000,
          note: 'Full Internasional PP (CGK–JED–CGK Business Class)',
        },
      ],
    },
  }),
  make({
    id: '7', brand: 6, date: '2026-04-26', days: 15, transit: INT_C, via: ['Istanbul', 'Turki'], airport: 'CGK', route: 0,
    aircraft: 'Turkish Airlines', mk: 'Jabal Omar Hyatt Regency', md: 'Crowne Plaza Madinah',
    price: 47_500_000, rating: 4.7,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'tur_jeddah_khaybar', 'syal', 'tas_multifungsi', 'buku_tuntunan', 'mukena_akhwat'],
    upgrades: { kuliner_arab: 350_000 },
    plusTour: {
      destinationId: 'turki',
      tier: 'major',
      titleLabel: 'Umroh Plus Turki',
      citiesSummary: 'Istanbul, Bursa & Cappadocia',
      durationSummary: '4 malam di Turki',
      saudiDays: 10,
    },
    guestTokohIds: ['komika_indonesia'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'partial_intl',
          addonIdr: 15_500_000,
          note: 'Sebagian Rute: CGK–Istanbul PP Business Lie-Flat · Istanbul–Arab Saudi Economy',
        },
      ],
    },
  }),
  make({
    id: '8', brand: 7, date: '2026-05-03', days: 8, transit: 'direct', airport: 'CGK', route: 0,
    aircraft: 'Lion Air', mk: 'Elaf Kinda Hotel', md: 'Madinah Hilton',
    price: 28_900_000, rating: 4.2, promo: true,
    included: ['visa', 'siskopatuh', 'zamzam_5l', 'muthowwif', 'handling', 'tur_makkah_madinah', 'koper_besar', 'seragam_gamis', 'makan_full_board', 'al_baik', 'tas_multifungsi', 'buku_tuntunan'],
    upgrades: { koper_kabin: 350_000, kereta_haramain: 950_000, tur_thoif: 600_000 },
  }),
  make({
    id: '9', brand: 8, date: '2026-05-10', days: 12, transit: DOM_X, via: ['Jakarta', 'Indonesia'], airport: 'SOC', route: 1,
    aircraft: 'Batik Air', mk: 'Al Marwa Rayhaan by Rotana', md: 'Frontel Al Harithia',
    price: 31_800_000, rating: 4.3,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'tur_thoif', 'al_baik', 'bantal_leher', 'ransel_premium'],
    upgrades: { kereta_haramain: 950_000, kuliner_arab: 300_000 },
  }),
  make({
    id: '10', brand: 9, date: '2026-05-17', days: 16, transit: INT_X, via: ['Abu Dhabi', 'Uni Emirat Arab'], airport: 'SUB', route: 0,
    aircraft: 'Etihad Airways', mk: 'Voco Makkah', md: 'Elaf Taiba Hotel',
    price: 39_900_000, rating: 4.5,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'kuliner_arab', 'syal', 'tas_multifungsi', 'mukena_akhwat'],
    upgrades: { tur_thoif: 650_000, tur_jeddah_khaybar: 550_000 },
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_850_000,
        note: 'Add-on Ekskursi Sehari Al-Ula dari Madinah',
      },
    ],
    accompanyingTokohIds: ['habib_jafar'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 21_000_000,
          note: 'Full Internasional PP (SUB–AUH–JED & MED–AUH–SUB Business Studio)',
        },
      ],
    },
  }),
  make({
    id: '11', brand: 10, date: '2026-05-24', days: 9, transit: 'direct', airport: 'KJT', route: 0,
    aircraft: 'Garuda Indonesia', mk: 'Makkah Millennium Hotel', md: 'Millennium Taiba',
    price: 33_700_000, rating: 4.4,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'tur_thoif', 'bantal_leher', 'tas_sandal'],
    upgrades: { kereta_haramain: 950_000, al_baik: 150_000 },
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 23_500_000,
          note: 'Full Internasional PP (KJT–JED & MED–KJT Business Class)',
        },
      ],
    },
  }),
  make({
    id: '12', brand: 11, date: '2026-06-02', days: 14, transit: DOM_N, via: ['Jakarta', 'Indonesia'], airport: 'PKU', route: 1,
    aircraft: 'Citilink', mk: 'Al Kiswah Towers', md: 'Dallah Taibah Hotel',
    price: 26_500_000, rating: 4.0,
    included: ['visa', 'siskopatuh', 'zamzam_5l', 'muthowwif', 'handling', 'tur_makkah_madinah', 'koper_kabin', 'seragam_rompi', 'makan_full_board', 'al_baik', 'buku_tuntunan', 'tas_multifungsi'],
    upgrades: { koper_besar: 650_000, tur_thoif: 600_000 },
  }),
  make({
    id: '13', brand: 12, date: '2026-06-09', days: 20, transit: INT_C, via: ['Muscat', 'Oman'], airport: 'BTH', route: 0,
    aircraft: 'Oman Air', mk: 'Dar Al Eiman Royal', md: 'Al Eiman Taibah',
    price: 34_200_000, rating: 4.3,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'tur_thoif', 'kuliner_arab', 'bantal_leher', 'syal', 'ransel_premium', 'buku_tuntunan'],
    upgrades: { kereta_haramain: 950_000, tur_jeddah_khaybar: 550_000 },
    plusTour: {
      destinationId: 'muscat',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Muscat',
      citiesSummary: 'Masjid Agung Sultan Qaboos & Muttrah Souq',
      durationSummary: 'City tour transit 12 jam di Muscat',
      saudiDays: 19,
    },
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_900_000,
        note: 'Add-on Ekskursi Sehari Madain Saleh (Al-Ula) dari Madinah',
      },
    ],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'partial_intl',
          addonIdr: 12_500_000,
          note: 'Sebagian Rute: Kepulangan MED–Muscat–BTH Business Class (Keberangkatan Economy)',
        },
      ],
    },
  }),
  make({
    id: '14', brand: 13, date: '2026-06-16', days: 9, transit: 'direct', airport: 'CGK', route: 0,
    aircraft: 'Lion Air', mk: 'Emaar Al Khalil Hotel', md: 'Nozol Royal Inn',
    price: 24_800_000, rating: 3.9, promo: true,
    included: ['visa', 'siskopatuh', 'muthowwif', 'handling', 'tur_makkah_madinah', 'makan_spesifik'],
    upgrades: { koper_besar: 650_000, koper_kabin: 350_000, seragam_gamis: 250_000, makan_full_board: 1_350_000, tur_thoif: 600_000, bantal_leher: 150_000, tas_multifungsi: 200_000, buku_tuntunan: 100_000 },
  }),
  make({
    id: '15', brand: 14, date: '2026-06-23', days: 25, transit: DOM_X, via: ['Jakarta', 'Indonesia'], airport: 'PLM', route: 4,
    aircraft: 'Citilink', mk: 'Grand Makkah Hotel', md: 'Mawaddah Al Madinah',
    price: 29_500_000, rating: 4.1,
    included: ['visa', 'siskopatuh', 'zamzam_5l', 'muthowwif', 'tour_leader', 'handling', 'tur_makkah_madinah', ...EQUIP_FULL, 'makan_spesifik', 'al_baik', 'bantal_leher', 'tas_multifungsi'],
    upgrades: { makan_full_board: 1_800_000, tur_thoif: 600_000 },
  }),
  make({
    id: '16', brand: 15, date: '2026-07-01', days: 12, transit: DOM_N, via: ['Surabaya', 'Indonesia'], airport: 'DPS', route: 0,
    aircraft: 'Lion Air', mk: 'Al Ghufran Safwa', md: 'Rawdat Al Aqeeq',
    price: 27_900_000, rating: 3.8,
    included: ['visa', 'siskopatuh', 'zamzam_5l', 'muthowwif', 'handling', 'tur_makkah_madinah', 'koper_besar', 'seragam_jaket', 'makan_full_board', 'bantal_leher', 'tas_sandal'],
    upgrades: { koper_kabin: 350_000, kereta_haramain: 950_000 },
  }),
  make({
    id: '17', brand: 16, date: '2026-07-08', days: 35, transit: INT_X, via: ['Doha', 'Qatar'], airport: 'CGK', route: 5,
    aircraft: 'Qatar Airways', mk: 'Al Shohada Hotel', md: 'Sultan Inn Madinah',
    price: 7_600, currency: 'SAR', rating: 4.0,
    included: ['visa', 'siskopatuh', 'zamzam_5l', 'muthowwif', 'tour_leader', 'handling', 'koper_besar', 'koper_kabin', 'makan_spesifik'],
    upgrades: { seragam_rompi: 250_000, makan_full_board: 2_200_000, tur_thoif: 650_000, syal: 120_000, ransel_premium: 450_000 },
  }),
  make({
    id: '18', brand: 17, date: '2026-07-15', days: 9, transit: 'direct', airport: 'HLP', route: 0,
    aircraft: 'Saudia Airlines', mk: 'Kudai Apartment Makkah', md: 'Taiba Furnished Apartments',
    price: 22_500_000, rating: 3.7, promo: true,
    included: ['visa', 'siskopatuh', 'muthowwif', 'handling'],
    upgrades: { koper_besar: 650_000, koper_kabin: 350_000, seragam_jaket: 250_000, makan_spesifik: 850_000, makan_full_board: 1_500_000, bantal_leher: 150_000, tas_multifungsi: 180_000, mukena_akhwat: 220_000 },
  }),
  make({
    id: '19', brand: 18, date: '2026-07-22', days: 11, transit: INT_C, via: ['Dubai', 'Uni Emirat Arab'], airport: 'KNO', route: 1,
    aircraft: 'Emirates', mk: 'Conrad Makkah', md: 'Saja Al Madinah',
    price: 44_800_000, rating: 4.6,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'kuliner_arab', 'syal', 'tas_multifungsi', 'buku_tuntunan'],
    upgrades: { tur_thoif: 650_000, tur_jeddah_khaybar: 550_000 },
    plusTour: {
      destinationId: 'dubai',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Dubai',
      citiesSummary: 'Burj Khalifa, Dubai Frame & Bastakiya',
      durationSummary: 'City tour transit 14 jam di Dubai',
      saudiDays: 10,
    },
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_850_000,
        note: 'Add-on Ekskursi Sehari Al-Ula dari Madinah',
      },
    ],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 22_500_000,
          note: 'Full Internasional PP (KNO–DXB–MED & JED–DXB–KNO Business Class)',
        },
        {
          cabinClass: 'first_jet',
          coverage: 'partial_intl',
          addonIdr: 38_000_000,
          note: 'Sebagian Rute: DXB–MED & JED–DXB Emirates First Class · KNO–DXB Business Class',
        },
      ],
    },
  }),
  make({
    id: '20', brand: 19, date: '2026-08-05', days: 17, transit: DOM_X, via: ['Jakarta', 'Indonesia'], airport: 'BPN', route: 3,
    aircraft: 'Garuda Indonesia', mk: 'Wadi Al Safa Hotel', md: 'Quba Budget Hotel',
    price: 23_900_000, rating: 3.6,
    included: ['visa', 'siskopatuh', 'muthowwif', 'handling', 'makan_spesifik'],
    upgrades: { koper_besar: 650_000, koper_kabin: 350_000, seragam_batik: 250_000, makan_full_board: 1_650_000, bantal_leher: 150_000, tas_multifungsi: 200_000, buku_tuntunan: 100_000, syal: 120_000 },
  }),
  make({
    id: '21', brand: 0, date: '2026-04-10', days: 9, transit: 'direct', airport: 'CGK', route: 0,
    aircraft: 'Saudia Airlines', mk: 'InterContinental Dar Al Tawheed', md: 'The Oberoi Madinah',
    price: 4_200, currency: 'USD', rating: 5.0,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'tur_jeddah_khaybar', 'kuliner_arab', 'bantal_leher', 'buku_tuntunan', 'tas_sandal'],
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_850_000,
        note: 'Add-on Private Tour Sehari Madain Saleh (Hegra) & Maraya',
      },
    ],
    guestTokohIds: ['syafiq_basalamah'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 22_500_000,
          note: 'Full Internasional PP (CGK–JED & MED–CGK Business Class)',
        },
      ],
    },
  }),
  make({
    id: '22', brand: 5, date: '2026-05-02', days: 12, transit: 'direct', airport: 'CGK', route: 1,
    aircraft: 'Saudia Airlines', mk: 'InterContinental Dar Al Tawheed', md: 'The Ritz-Carlton Madinah',
    price: 6_800, currency: 'USD', rating: 5.0,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'tur_jeddah_khaybar', 'kuliner_arab', 'syal', 'tas_multifungsi', 'mukena_akhwat'],
    plusTour: {
      destinationId: 'al_ula',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Al-Ula',
      citiesSummary: 'Madain Saleh (Hegra), Maraya & Elephant Rock',
      durationSummary: '1 malam resort di Al-Ula',
      saudiDays: 12,
    },
    accompanyingTokohIds: ['felix_siauw', 'hanan_attaki'],
    cabin: {
      baseClass: 'business',
      baseCoverage: 'full_intl',
      baseCoverageNote: 'Termasuk Business Class Full Internasional PP (CGK–MED & JED–CGK)',
      upgrades: [
        {
          cabinClass: 'first_jet',
          coverage: 'full_intl',
          addonIdr: 62_000_000,
          note: 'Upgrade Saudia First Class Suite Full Internasional PP',
        },
      ],
    },
  }),
  make({
    id: '23', brand: 3, date: '2026-04-15', days: 9, transit: 'direct', airport: 'CGK', route: 0,
    aircraft: 'Garuda Indonesia', mk: 'Raffles Makkah Palace', md: 'The Oberoi Madinah',
    price: 68_500_000, rating: 4.9,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'tur_jeddah_khaybar', 'kuliner_arab', 'bantal_leher', 'tas_multifungsi'],
    plusUpgrades: [
      {
        destinationId: 'al_ula',
        addonIdr: 2_850_000,
        note: 'Add-on Ekskursi Sehari Al-Ula & Elephant Rock',
      },
    ],
    cabin: {
      baseClass: 'business',
      baseCoverage: 'full_intl',
      baseCoverageNote: 'Termasuk Business Class Full Internasional PP (CGK–JED & MED–CGK)',
    },
  }),
  make({
    id: '24', brand: 6, date: '2026-05-08', days: 12, transit: INT_C, via: ['Istanbul', 'Turki'], airport: 'CGK', route: 0,
    aircraft: 'Turkish Airlines', mk: 'Swissotel Makkah', md: 'Pullman Zamzam Madinah',
    price: 54_500_000, rating: 4.7, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'syal', 'ransel_premium', 'buku_tuntunan'],
    plusTour: {
      destinationId: 'turki',
      tier: 'major',
      titleLabel: 'Umroh Plus Turki',
      citiesSummary: 'Istanbul & Bursa (Hagia Sophia, Blue Mosque & Uludag)',
      durationSummary: '3 malam di Turki',
      saudiDays: 8,
    },
    cabin: {
      baseClass: 'business',
      baseCoverage: 'partial_intl',
      baseCoverageNote: 'Sebagian Rute: CGK–Istanbul PP Business Lie-Flat · Istanbul–Arab Saudi Economy',
    },
  }),
  make({
    id: '25', brand: 3, date: '2026-05-20', days: 10, transit: 'direct', airport: 'HLP', route: 0,
    aircraft: 'Saudia Airlines', mk: 'Raffles Makkah Palace', md: 'The Ritz-Carlton Madinah',
    price: 9_600, currency: 'USD', rating: 5.0,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'tur_jeddah_khaybar', 'kuliner_arab', 'tas_sandal', 'mukena_akhwat'],
    plusTour: {
      destinationId: 'al_ula',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Al-Ula VIP',
      citiesSummary: 'Private Hegra Tour & Banyan Tree Al-Ula',
      durationSummary: '1 malam resort VVIP di Al-Ula',
      saudiDays: 10,
    },
    cabin: {
      baseClass: 'first_jet',
      baseCoverage: 'full_intl',
      baseCoverageNote: 'Charter Private Jet VVIP (Saudia Private Aviation) HLP–JED & MED–HLP',
    },
  }),
  make({
    id: '26', brand: 4, date: '2026-04-18', days: 14, transit: INT_C, via: ['Doha', 'Qatar'], airport: 'CGK', route: 1,
    aircraft: 'Qatar Airways', mk: 'Swissotel Makkah', md: 'Anwar Al Madinah Movenpick',
    price: 52_900_000, rating: 4.8,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'bantal_leher', 'syal', 'tas_multifungsi'],
    plusTour: {
      destinationId: 'aqsho',
      tier: 'major',
      titleLabel: 'Umroh Plus Aqsho & Petra',
      citiesSummary: 'Masjidil Aqsho (Yerusalem), Amman, Laut Mati & Petra',
      durationSummary: '4 malam Yordania & Baitul Maqdis',
      saudiDays: 9,
    },
    accompanyingTokohIds: ['dasad_latif'],
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 25_000_000,
          note: 'Full Internasional PP (Qatar Airways Qsuite Business Class)',
        },
      ],
    },
  }),
  make({
    id: '27', brand: 9, date: '2026-05-06', days: 12, transit: INT_C, via: ['Abu Dhabi', 'Uni Emirat Arab'], airport: 'CGK', route: 0,
    aircraft: 'Etihad Airways', mk: 'Pullman Zamzam Makkah', md: 'Crowne Plaza Madinah',
    price: 43_500_000, rating: 4.7, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'kuliner_arab', 'tas_multifungsi', 'buku_tuntunan'],
    plusTour: {
      destinationId: 'mesir',
      tier: 'major',
      titleLabel: 'Umroh Plus Mesir',
      citiesSummary: 'Kairo, Piramida Giza, Masjid Al-Azhar & Alexandria',
      durationSummary: '3 malam di Mesir',
      saudiDays: 8,
    },
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 22_000_000,
          note: 'Full Internasional PP (Etihad Business Studio)',
        },
      ],
    },
  }),
  make({
    id: '28', brand: 6, date: '2026-05-22', days: 12, transit: INT_C, via: ['Istanbul', 'Turki'], airport: 'SUB', route: 1,
    aircraft: 'Turkish Airlines', mk: 'Makkah Millennium Hotel', md: 'Pullman Zamzam Madinah',
    price: 44_900_000, rating: 4.6,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'tur_thoif', 'bantal_leher', 'tas_multifungsi', 'mukena_akhwat'],
    plusTour: {
      destinationId: 'uzbekistan',
      tier: 'major',
      titleLabel: 'Umroh Plus Uzbekistan',
      citiesSummary: 'Tashkent, Samarkand & Makam Imam Bukhari',
      durationSummary: '3 malam di Uzbekistan',
      saudiDays: 8,
    },
  }),
  make({
    id: '29', brand: 1, date: '2026-06-11', days: 16, transit: INT_C, via: ['Dubai', 'Uni Emirat Arab'], airport: 'CGK', route: 0,
    aircraft: 'Emirates', mk: 'Fairmont Makkah Clock Royal Tower', md: 'Shaza Al Madina',
    price: 62_500_000, rating: 4.9,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'tur_thoif', 'kuliner_arab', 'syal', 'tas_sandal'],
    plusTour: {
      destinationId: 'maroko_spanyol',
      tier: 'major',
      titleLabel: 'Umroh Plus Maroko & Andalusia',
      citiesSummary: 'Casablanca, Cordoba & Istana Alhambra Granada',
      durationSummary: '5 malam Maroko & Spanyol',
      saudiDays: 9,
    },
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 28_000_000,
          note: 'Full Internasional PP (Emirates Business Class)',
        },
      ],
    },
  }),
  make({
    id: '30', brand: 2, date: '2026-04-08', days: 10, transit: 'direct', airport: 'CGK', route: 1,
    aircraft: 'Saudia Airlines', mk: 'Hilton Suites Makkah', md: 'Anwar Al Madinah Movenpick',
    price: 39_800_000, rating: 4.7, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'kereta_haramain', 'tur_thoif', 'tur_jeddah_khaybar', 'bantal_leher', 'buku_tuntunan', 'tas_multifungsi'],
    plusTour: {
      destinationId: 'al_ula',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Al-Ula',
      citiesSummary: 'Madain Saleh (Hegra), Jabal Ikmah & Elephant Rock',
      durationSummary: 'Ekskursi penuh 1 hari dari Madinah',
      saudiDays: 10,
    },
    cabin: {
      baseClass: 'economy',
      upgrades: [
        {
          cabinClass: 'business',
          coverage: 'full_intl',
          addonIdr: 21_500_000,
          note: 'Full Internasional PP (Saudia Business Class)',
        },
      ],
    },
  }),
  make({
    id: '31', brand: 16, date: '2026-04-29', days: 10, transit: INT_C, via: ['Doha', 'Qatar'], airport: 'CGK', route: 0,
    aircraft: 'Qatar Airways', mk: 'Anjum Hotel Makkah', md: 'Millennium Taiba',
    price: 36_400_000, rating: 4.5,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'al_baik', 'syal', 'ransel_premium'],
    plusTour: {
      destinationId: 'doha',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Doha',
      citiesSummary: 'Souq Waqif, Katara Cultural Village & Museum of Islamic Art',
      durationSummary: 'City tour transit 12 jam di Doha',
      saudiDays: 9,
    },
  }),
  make({
    id: '32', brand: 8, date: '2026-05-14', days: 10, transit: INT_C, via: ['Singapura', 'Singapura'], airport: 'SUB', route: 0,
    aircraft: 'Batik Air', mk: 'Al Marwa Rayhaan by Rotana', md: 'Frontel Al Harithia',
    price: 33_900_000, rating: 4.4, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'al_baik', 'kuliner_arab', 'bantal_leher', 'tas_multifungsi', 'buku_tuntunan'],
    upgrades: { kereta_haramain: 950_000, tur_thoif: 600_000 },
    plusTour: {
      destinationId: 'singapura',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Singapura',
      citiesSummary: 'Jewel Changi, Masjid Sultan Kampong Glam & Merlion Park',
      durationSummary: 'City tour transit 10 jam di Singapura',
      saudiDays: 9,
    },
  }),
  make({
    id: '33', brand: 14, date: '2026-06-04', days: 11, transit: INT_C, via: ['Haikou', 'Tiongkok'], airport: 'CGK', route: 0,
    aircraft: 'Batik Air', mk: 'Elaf Kinda Hotel', md: 'Dallah Taibah Hotel',
    price: 29_900_000, rating: 4.3, promo: true,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'al_baik', 'tas_sandal', 'mukena_akhwat'],
    upgrades: { kereta_haramain: 950_000, tur_thoif: 600_000 },
    plusTour: {
      destinationId: 'haikou',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Haikou',
      citiesSummary: 'Kota Tua Qilou Arcade & Masjid Hainan',
      durationSummary: 'Transit 16 jam (1 malam hotel istirahat di Haikou)',
      saudiDays: 9,
    },
  }),
  make({
    id: '34', brand: 9, date: '2026-06-18', days: 10, transit: INT_C, via: ['Abu Dhabi', 'Uni Emirat Arab'], airport: 'CGK', route: 1,
    aircraft: 'Etihad Airways', mk: 'Voco Makkah', md: 'Saja Al Madinah',
    price: 36_800_000, rating: 4.5,
    included: [...UMUM_FULL, ...EQUIP_FULL, 'makan_full_board', 'fuel_surcharge', 'kereta_haramain', 'bantal_leher', 'syal', 'tas_multifungsi', 'buku_tuntunan'],
    plusTour: {
      destinationId: 'abu_dhabi',
      tier: 'stopover',
      titleLabel: 'Umroh Plus Abu Dhabi',
      citiesSummary: 'Masjid Raya Sheikh Zayed, Louvre Photo Stop & Corniche',
      durationSummary: 'City tour transit 12 jam di Abu Dhabi',
      saudiDays: 9,
    },
  }),
];

export const EARLIEST_DEPARTURE = allPackages.reduce(
  (min, p) => (p.departureDate < min ? p.departureDate : min),
  allPackages[0].departureDate,
);
