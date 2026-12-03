import type {
  Airline,
  Airport,
  CabinClass,
  CabinCoverage,
  CurrencyCode,
  FlightCategory,
  HotelInfo,
  IncludedFlatKey,
  IncludedLeafKey,
  IncludedSegment,
  PlusDestinationOption,
  PlusMajorDestinationId,
  PlusStopoverDestinationId,
  RoomType,
} from '../types';

export const ALL_FLIGHT_CATEGORIES: FlightCategory[] = [
  'direct',
  'hub_domestic',
  'transit_international',
];

export const flightCategoryLabels: Record<FlightCategory, string> = {
  direct: 'Langsung',
  hub_domestic: 'Feeder Domestik',
  transit_international: 'Transit Internasional',
};

/**
 * Admin-overviewable Airport configuration:
 * `flightCategories` controls which Tipe Penerbangan each departure airport supports.
 * Updating an airport's `flightCategories` automatically updates all filter availability & warnings.
 */
export const airports: Airport[] = [
  { code: 'CGK', name: 'Soekarno-Hatta', city: 'Jakarta', searchAliases: ['Sukarno Hatta', 'Cengkareng'], flightCategories: ['direct', 'transit_international'] },
  { code: 'SUB', name: 'Juanda', city: 'Surabaya', searchAliases: ['Djuanda'], flightCategories: ['direct', 'hub_domestic', 'transit_international'] },
  { code: 'KNO', name: 'Kualanamu', city: 'Medan', searchAliases: ['Kuala Namu'], flightCategories: ['direct', 'hub_domestic', 'transit_international'] },
  { code: 'UPG', name: 'Sultan Hasanuddin', city: 'Makassar', searchAliases: ['Sultan Hasanudin'], flightCategories: ['direct', 'hub_domestic', 'transit_international'] },
  { code: 'KJT', name: 'Kertajati', city: 'Majalengka', flightCategories: ['direct', 'transit_international'] },
  { code: 'SRG', name: 'Ahmad Yani', city: 'Semarang', searchAliases: ['Achmad Yani'], flightCategories: ['hub_domestic'] },
  { code: 'YIA', name: 'Yogyakarta International', city: 'Yogyakarta', searchAliases: ['Jogja', 'Yogya', 'Jogjakarta', 'Djokjakarta'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'SOC', name: 'Adi Soemarmo', city: 'Solo', searchAliases: ['Adi Sumarmo', 'Adisumarmo', 'Surakarta'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BTH', name: 'Hang Nadim', city: 'Batam', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'PLM', name: 'Sultan Mahmud Badaruddin II', city: 'Palembang', searchAliases: ['Sultan Mahmud Badarudin II'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'PKU', name: 'Sultan Syarif Kasim II', city: 'Pekanbaru', searchAliases: ['Sultan Syarif Qasim II'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'PDG', name: 'Minangkabau', city: 'Padang', searchAliases: ['Minang Kabau'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BPN', name: 'Sultan Aji Muhammad Sulaiman', city: 'Balikpapan', searchAliases: ['Sepinggan', 'Sultan Aji Mohammad Sulaiman'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BDJ', name: 'Syamsudin Noor', city: 'Banjarmasin', searchAliases: ['Syamsuddin Noor'], flightCategories: ['hub_domestic'] },
  { code: 'LOP', name: 'Lombok International', city: 'Lombok', searchAliases: ['Zainuddin Abdul Madjid'], flightCategories: ['hub_domestic'] },
  { code: 'DPS', name: 'Ngurah Rai', city: 'Denpasar', searchAliases: ['I Gusti Ngurah Rai'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BTJ', name: 'Sultan Iskandar Muda', city: 'Banda Aceh', searchAliases: ['Kutaraja'], flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'HLP', name: 'Halim Perdanakusuma', city: 'Jakarta', searchAliases: ['Halim'], flightCategories: ['direct', 'hub_domestic'] },
  { code: 'MDC', name: 'Sam Ratulangi', city: 'Manado', searchAliases: ['Samratulangi'], flightCategories: ['hub_domestic'] },
  { code: 'BDO', name: 'Husein Sastranegara', city: 'Bandung', searchAliases: ['Husin Sastranegara'], flightCategories: ['hub_domestic'] },
];

/**
 * Admin-overviewable Airline configuration:
 * - `flightCategories`: which Tipe Penerbangan this airline operates on.
 * - `airportCodes`: which Bandara Keberangkatan this airline serves.
 */
export const cabinClassOptions: {
  value: CabinClass;
  label: string;
  shortLabel: string;
  subtitle: string;
}[] = [
  {
    value: 'economy',
    label: 'Economy',
    shortLabel: 'Economy',
    subtitle: 'Standar komersial',
  },
  {
    value: 'business',
    label: 'Business Class',
    shortLabel: 'Business',
    subtitle: 'Rebahan & lounge',
  },
  {
    value: 'first_jet',
    label: 'First / Private Jet',
    shortLabel: 'First / Private Jet',
    subtitle: 'Suite VVIP & charter',
  },
];

export const cabinCoverageLabels: Record<CabinCoverage, string> = {
  full_intl: 'Full Internasional PP',
  partial_intl: 'Sebagian Rute / Kombinasi',
};

export const airlines: Airline[] = [
  {
    name: 'Saudia Airlines',
    iata: 'SV',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'KJT', 'HLP'],
    cabinClasses: ['economy', 'business', 'first_jet'],
  },
  {
    name: 'Garuda Indonesia',
    iata: 'GA',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'KJT', 'SRG', 'YIA', 'SOC', 'PLM', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'BTJ', 'MDC'],
    cabinClasses: ['economy', 'business'],
  },
  {
    name: 'Lion Air',
    iata: 'JT',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'KJT', 'SRG', 'YIA', 'SOC', 'BTH', 'PLM', 'PKU', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'BTJ', 'MDC'],
    cabinClasses: ['economy'],
  },
  {
    name: 'Batik Air',
    iata: 'ID',
    flightCategories: ['hub_domestic', 'transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'SRG', 'YIA', 'SOC', 'BTH', 'PLM', 'PKU', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'HLP'],
    cabinClasses: ['economy', 'business'],
  },
  {
    name: 'Citilink',
    iata: 'QG',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'SRG', 'YIA', 'SOC', 'BTH', 'PLM', 'PKU', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'HLP', 'BDO'],
    cabinClasses: ['economy'],
  },
  {
    name: 'Emirates',
    iata: 'EK',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'DPS'],
    cabinClasses: ['economy', 'business', 'first_jet'],
  },
  {
    name: 'Qatar Airways',
    iata: 'QR',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'YIA', 'DPS'],
    cabinClasses: ['economy', 'business', 'first_jet'],
  },
  {
    name: 'Etihad Airways',
    iata: 'EY',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'DPS'],
    cabinClasses: ['economy', 'business', 'first_jet'],
  },
  {
    name: 'Turkish Airlines',
    iata: 'TK',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'DPS'],
    cabinClasses: ['economy', 'business'],
  },
  {
    name: 'Oman Air',
    iata: 'WY',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'BTH', 'PLM', 'PKU', 'PDG', 'BTJ'],
    cabinClasses: ['economy', 'business'],
  },
];

export const saudiRoutes: string[] = [
  'JED - MED (Makkah Dulu)',
  'MED - JED (Madinah Dulu)',
  'JED - JED (Makkah Dulu)',
  'JED - JED (Madinah Dulu)',
  'Landing lainnya (Makkah Dulu)',
  'Landing lainnya (Madinah Dulu)',
];

export const travelDaysOptions = [
  { value: '3-8', label: '3–8 hari', min: 3, max: 8 },
  { value: '9-11', label: '9–11 hari', min: 9, max: 11 },
  { value: '12-14', label: '12–14 hari', min: 12, max: 14 },
  { value: '15-16', label: '15–16 hari', min: 15, max: 16 },
  { value: '17-30', label: '17–30 hari', min: 17, max: 30 },
  { value: '31-45', label: '31–45 hari', min: 31, max: 45 },
];

export const starOptions = ['5', '4', '3', '2', '1', 'Apartemen'];

export const makkahHotels: HotelInfo[] = [
  { name: 'InterContinental Dar Al Tawheed', stars: '5', distance: 40, maxOccupancy: 3 },
  { name: 'Pullman Zamzam Makkah', stars: '5', distance: 80 },
  { name: 'Fairmont Makkah Clock Royal Tower', stars: '5', distance: 50 },
  { name: 'Swissotel Makkah', stars: '5', distance: 100 },
  { name: 'Raffles Makkah Palace', stars: '5', distance: 150 },
  { name: 'Hilton Suites Makkah', stars: '5', distance: 120 },
  { name: 'Jabal Omar Hyatt Regency', stars: '5', distance: 400 },
  { name: 'Conrad Makkah', stars: '5', distance: 700 },
  { name: 'Anjum Hotel Makkah', stars: '4', distance: 450 },
  { name: 'Elaf Kinda Hotel', stars: '4', distance: 250 },
  { name: 'Al Marwa Rayhaan by Rotana', stars: '4', distance: 100 },
  { name: 'Voco Makkah', stars: '4', distance: 600 },
  { name: 'Makkah Millennium Hotel', stars: '4', distance: 300 },
  { name: 'Ajyad Makkah Hotel', stars: '4', distance: 350 },
  { name: 'Al Kiswah Towers', stars: '3', distance: 500 },
  {
    name: 'Dar Al Eiman Royal',
    stars: '3',
    distance: 650,
    searchAliases: ['Darul Iman Royal', 'Dar Al-Eiman Royal', 'Dar Al Eiman'],
  },
  { name: 'Emaar Al Khalil Hotel', stars: '3', distance: 800 },
  { name: 'Grand Makkah Hotel', stars: '3', distance: 900 },
  { name: 'Al Ghufran Safwa', stars: '3', distance: 950 },
  { name: 'Al Shohada Hotel', stars: '2', distance: 1100 },
  { name: 'Taiba Makkah Hotel', stars: '2', distance: 1300 },
  { name: 'Wadi Al Safa Hotel', stars: '1', distance: 1700 },
  { name: 'Aziziyah Budget Inn', stars: '1', distance: 2000 },
  { name: 'Kudai Apartment Makkah', stars: 'Apartemen', distance: 2400 },
  { name: 'Al Aziziyah Residence', stars: 'Apartemen', distance: 2800 },
  { name: 'Shisha Apartment Makkah', stars: 'Apartemen', distance: 3200 },
];

export const madinahHotels: HotelInfo[] = [
  { name: 'The Oberoi Madinah', stars: '5', distance: 60 },
  { name: 'The Ritz-Carlton Madinah', stars: '5', distance: 80 },
  { name: 'Anwar Al Madinah Movenpick', stars: '5', distance: 50 },
  { name: 'Pullman Zamzam Madinah', stars: '5', distance: 30 },
  { name: 'Dar Al Hijra InterContinental', stars: '5', distance: 100 },
  { name: 'Shaza Al Madina', stars: '5', distance: 120 },
  { name: 'Crowne Plaza Madinah', stars: '5', distance: 150 },
  { name: 'Madinah Hilton', stars: '4', distance: 200 },
  { name: 'Frontel Al Harithia', stars: '4', distance: 150 },
  { name: 'Elaf Taiba Hotel', stars: '4', distance: 250 },
  { name: 'Millennium Taiba', stars: '4', distance: 180 },
  { name: 'Saja Al Madinah', stars: '4', distance: 300 },
  { name: 'Al Aqeeq Hotel', stars: '4', distance: 350 },
  { name: 'Dallah Taibah Hotel', stars: '3', distance: 400 },
  {
    name: 'Al Eiman Taibah',
    stars: '3',
    distance: 450,
    searchAliases: ['Al Iman Taibah', 'Al Eman Taibah', 'Al Imaan Taibah'],
  },
  { name: 'Nozol Royal Inn', stars: '3', distance: 500 },
  { name: 'Rawdat Al Aqeeq', stars: '3', distance: 600 },
  { name: 'Mawaddah Al Madinah', stars: '3', distance: 700 },
  { name: 'Sultan Inn Madinah', stars: '2', distance: 900 },
  { name: 'Al Hayah Taiba', stars: '2', distance: 1000 },
  { name: 'Quba Budget Hotel', stars: '1', distance: 1600 },
  { name: 'Al Salam Madinah Inn', stars: '1', distance: 1900 },
  { name: 'Al Rawda Suites Apartment', stars: 'Apartemen', distance: 800 },
  { name: 'Taiba Furnished Apartments', stars: 'Apartemen', distance: 1100 },
  { name: 'Quba Residence Apartment', stars: 'Apartemen', distance: 2300 },
];

export const DISTANCE_MIN = 0;
export const DISTANCE_CAP = 2000;
/** Rightmost slider stop representing "2 km+" (open-ended, includes hotels > 2 km) */
export const DISTANCE_NO_LIMIT = 2200;
export const DISTANCE_MAX = DISTANCE_NO_LIMIT;

/**
 * Piecewise non-linear distance slider stops:
 * - 0–1000 m: 50 m steps (20 intervals)
 * - 1000–2000 m: 200 m steps (5 intervals)
 * - 2 km+: rightmost open-ended stop (DISTANCE_NO_LIMIT)
 */
export const DISTANCE_STOPS: number[] = [
  ...Array.from({ length: 21 }, (_, i) => i * 50),
  1200,
  1400,
  1600,
  1800,
  DISTANCE_CAP,
  DISTANCE_NO_LIMIT,
];

export const DISTANCE_TICKS: { value: number; label?: string; emphasize?: boolean }[] = [
  { value: 0, label: '0 m', emphasize: true },
  { value: 250, label: '250 m' },
  { value: 500, label: '500 m', emphasize: true },
  { value: 750, label: '750 m' },
  { value: 1000, label: '1 km', emphasize: true },
  { value: DISTANCE_CAP, emphasize: true },
  { value: DISTANCE_NO_LIMIT, label: '2 km+', emphasize: true },
];

/**
 * Admin-overviewable BSI Daily Exchange Rate Anchor (`Kurs Jual BSI`).
 * UmrohPas converts all USD and SAR package prices exclusively using this BSI anchor.
 * Any travel-specific internal exchange rate is confirmed directly with the Travel CP.
 */
export const bsiExchangeRates: {
  USD: number;
  SAR: number;
  sourceLabel: string;
} = {
  USD: 16_350,
  SAR: 4_380,
  sourceLabel: 'Kurs Jual BSI',
};

export function convertToIdr(amount: number, currency: CurrencyCode): number {
  if (currency === 'IDR') return amount;
  if (currency === 'USD') return Math.round(amount * bsiExchangeRates.USD);
  return Math.round(amount * bsiExchangeRates.SAR);
}

export const roomTypeOptions: {
  value: RoomType;
  label: string;
  shortLabel: string;
  occupancy: string;
}[] = [
  { value: 'quint_plus', label: 'Quint+ (5–8)', shortLabel: 'Quint+', occupancy: '5–8/kamar' },
  { value: 'quad', label: 'Quad (4)', shortLabel: 'Quad', occupancy: '4/kamar · Standar' },
  { value: 'triple', label: 'Triple (3)', shortLabel: 'Triple', occupancy: '3/kamar' },
  { value: 'double', label: 'Double (2)', shortLabel: 'Double', occupancy: '2/kamar' },
  { value: 'single', label: 'Single (1)', shortLabel: 'Single', occupancy: '1/kamar' },
];

/** Kemenhaj RI official minimum legal Umrah package price (Rp 21 Juta) */
export const PRICE_MIN = 21_000_000;
export const PRICE_CAP = 100_000_000;
/** Rightmost sentinel stop representing "Rp 100 Jt+" (no upper cap) */
export const PRICE_NO_LIMIT = 105_000_000;

/**
 * 4-part price stops:
 * 1) 21–25 Jt: 1 Jt steps
 * 2) 25–50 Jt: 500k steps
 * 3) 50–100 Jt: 5 Jt steps
 * 4) 100 Jt+: rightmost overflow stop (`PRICE_NO_LIMIT`)
 */
export const PRICE_STOPS: number[] = [
  21_000_000,
  22_000_000,
  23_000_000,
  24_000_000,
  ...Array.from({ length: 51 }, (_, i) => 25_000_000 + i * 500_000),
  55_000_000,
  60_000_000,
  65_000_000,
  70_000_000,
  75_000_000,
  80_000_000,
  85_000_000,
  90_000_000,
  95_000_000,
  100_000_000,
  PRICE_NO_LIMIT,
];

/**
 * Balanced visual track distribution across the 4 price brackets:
 * - 21–25 Jt -> 0%..12%
 * - 25–50 Jt -> 12%..70% (58% width for the main 500k-step zone)
 * - 50–100 Jt -> 70%..92%
 * - 100 Jt..100 Jt+ -> 92%..100% (clear 8% overflow notch)
 */
export const PRICE_SEGMENTS: { from: number; to: number; startPct: number; endPct: number }[] = [
  { from: 21_000_000, to: 25_000_000, startPct: 0, endPct: 12 },
  { from: 25_000_000, to: 50_000_000, startPct: 12, endPct: 70 },
  { from: 50_000_000, to: 100_000_000, startPct: 70, endPct: 92 },
  { from: 100_000_000, to: PRICE_NO_LIMIT, startPct: 92, endPct: 100 },
];

export const PRICE_TICKS: { value: number; label: string; emphasize?: boolean }[] = [
  { value: 21_000_000, label: '21 Jt' },
  { value: 25_000_000, label: '25 Jt', emphasize: true },
  { value: 37_500_000, label: '37,5 Jt' },
  { value: 50_000_000, label: '50 Jt', emphasize: true },
  { value: 100_000_000, label: '', emphasize: true },
  { value: PRICE_NO_LIMIT, label: '100 Jt+' },
];

export interface IncludedFlatOption {
  key: IncludedFlatKey;
  label: string;
  segment: IncludedSegment;
  keywords: string;
}

export const includedFlatItems: IncludedFlatOption[] = [
  // I. Umum
  { key: 'visa', label: 'Visa', segment: 'umum', keywords: 'visa umroh resmi' },
  { key: 'siskopatuh', label: 'Siskopatuh', segment: 'umum', keywords: 'siskopatuh kemenhaj kemenag' },
  { key: 'zamzam_5l', label: 'Zam-Zam 5L', segment: 'umum', keywords: 'air zamzam zam-zam 5 liter 5l' },
  { key: 'muthowwif', label: 'Muthowwif', segment: 'umum', keywords: 'muthowwif muthawwif pembimbing ibadah' },
  { key: 'tour_leader', label: 'Tour Leader', segment: 'umum', keywords: 'tour leader tl pendamping' },
  { key: 'handling', label: 'Handling', segment: 'umum', keywords: 'handling bandara bagasi airport' },
  { key: 'tur_makkah_madinah', label: 'Tur Makkah & Madinah', segment: 'umum', keywords: 'city tour ziarah tur makkah madinah' },
  // II. Khusus (flat item alongside hierarchical Perlengkapan & Makan)
  { key: 'fuel_surcharge', label: 'Fuel Surcharge', segment: 'khusus', keywords: 'fuel surcharge pajak bahan bakar maskapai' },
  // III. Trending
  { key: 'kereta_haramain', label: 'Kereta Haramain', segment: 'trending', keywords: 'kereta cepat haramain high speed train' },
  { key: 'tur_thoif', label: 'Tur Thoif', segment: 'trending', keywords: 'tur thoif thaif kereta gantung' },
  { key: 'tur_jeddah_khaybar', label: 'Tur Jeddah & Khaybar', segment: 'trending', keywords: 'tur jeddah khaybar khaibar balad corniche' },
  {
    key: 'al_ula',
    label: 'Al-Ula',
    segment: 'trending',
    keywords: 'al ula al-ula alula hegra madain saleh elephant rock maraya ekskursi tur sorotan arab saudi',
  },
  { key: 'al_baik', label: 'Al-Baik', segment: 'trending', keywords: 'ayam al baik al-baik kuliner' },
  { key: 'kuliner_arab', label: 'Kuliner Arab', segment: 'trending', keywords: 'kuliner arab nasi mandhi kebuli kabsah' },
  {
    key: 'umroh_more_than_once',
    label: 'Umroh > 1x',
    segment: 'trending',
    keywords: 'umroh lebih dari satu kali pernah umroh repeat pilgrim jamaah umroh kedua kali',
  },
];

export const includedLeafLabels: Record<IncludedLeafKey, string> = {
  visa: 'Visa Umroh',
  siskopatuh: 'Siskopatuh',
  zamzam_5l: 'Zam-Zam 5L',
  muthowwif: 'Muthowwif',
  tour_leader: 'Tour Leader',
  handling: 'Handling Bandara',
  tur_makkah_madinah: 'Tur Makkah & Madinah',
  koper_besar: 'Koper Besar Bagasi',
  koper_kabin: 'Koper Kecil Kabin',
  seragam_batik: 'Seragam Batik',
  seragam_gamis: 'Seragam Gamis',
  seragam_rompi: 'Seragam Rompi',
  seragam_jaket: 'Seragam Jaket',
  bantal_leher: 'Bantal Leher',
  syal: 'Syal',
  tas_multifungsi: 'Tas Multifungsi',
  tas_sandal: 'Tas Sandal',
  ransel_premium: 'Ransel Premium',
  buku_tuntunan: 'Buku Tuntunan Umroh',
  mukena_akhwat: 'Mukenah (Akhwat)',
  makan_full_board: 'Makan Full Board',
  makan_spesifik: 'Makan Spesifik',
  fuel_surcharge: 'Fuel Surcharge',
  kereta_haramain: 'Kereta Cepat Haramain',
  tur_thoif: 'Tur Thoif',
  tur_jeddah_khaybar: 'Tur Jeddah & Khaybar',
  al_ula: 'Al-Ula',
  al_baik: 'Ayam Al-Baik',
  kuliner_arab: 'Kuliner Arab',
  umroh_more_than_once: 'Umroh > 1x',
};

/**
 * 3-Hierarchy City Tour Architecture:
 * - Tier 1 (`major`): Brochure Vocal Point (> 1 day / multi-night destination, not mere transit filler)
 * - Tier 2 (`stopover`): Additional Selling Point (hours up to 1 night filling transit, OR iconic Saudi highlight like Al-Ula)
 * - Tier 3 (in `includedFlatItems` above): Local Saudi excursions in inclusion list (`Tur Makkah & Madinah`, `Tur Thoif`, `Tur Jeddah & Khaybar`)
 */
export const plusDestinations: PlusDestinationOption[] = [
  // Tier 1 — Destinasi Utama (Multi-Hari / Vocal Point)
  {
    id: 'turki',
    tier: 'major',
    label: 'Turki',
    countryOrRegion: 'Turki',
    highlights: 'Istanbul, Bursa & Cappadocia',
    typicalDuration: '2–4 malam',
    requiresIntlTransitCityTour: true,
    keywords: 'turki turkey istanbul bursa cappadocia hagia sophia bosphorus',
  },
  {
    id: 'aqsho',
    tier: 'major',
    label: 'Aqsho & Petra',
    countryOrRegion: 'Palestina & Yordania',
    highlights: 'Masjidil Aqsho, Amman & Petra',
    typicalDuration: '3–4 malam',
    requiresIntlTransitCityTour: true,
    keywords: 'aqsho aqsa al-aqsa yerusalem jerusalem amman yordania jordan petra',
  },
  {
    id: 'mesir',
    tier: 'major',
    label: 'Mesir',
    countryOrRegion: 'Mesir',
    highlights: 'Kairo, Piramida Giza & Alexandria',
    typicalDuration: '2–3 malam',
    requiresIntlTransitCityTour: true,
    keywords: 'mesir egypt kairo cairo giza piramida al azhar alexandria',
  },
  {
    id: 'uzbekistan',
    tier: 'major',
    label: 'Uzbekistan',
    countryOrRegion: 'Uzbekistan',
    highlights: 'Tashkent & Samarkand (Imam Bukhari)',
    typicalDuration: '2–3 malam',
    requiresIntlTransitCityTour: true,
    keywords: 'uzbekistan tashkent samarkand bukhara imam bukhari',
  },
  {
    id: 'maroko_spanyol',
    tier: 'major',
    label: 'Maroko & Andalusia',
    countryOrRegion: 'Maroko & Spanyol',
    highlights: 'Casablanca, Cordoba & Granada',
    typicalDuration: '4–5 malam',
    requiresIntlTransitCityTour: true,
    keywords: 'maroko morocco spanyol spain andalusia cordoba granada madrid casablanca',
  },

  // Tier 2 — Singgah Transit & Sorotan Tambahan (Several hours up to 1 night / Saudi Highlight)
  {
    id: 'al_ula',
    tier: 'stopover',
    label: 'Al-Ula',
    countryOrRegion: 'Arab Saudi',
    highlights: 'Madain Saleh (Hegra) & Elephant Rock',
    typicalDuration: 'Full-day / 1 malam',
    requiresIntlTransitCityTour: false,
    keywords: 'al ula al-ula alula hegra madain saleh elephant rock maraya saudi',
  },
  {
    id: 'dubai',
    tier: 'stopover',
    label: 'Dubai',
    countryOrRegion: 'Uni Emirat Arab',
    highlights: 'Burj Khalifa, Museum of the Future & Creek',
    typicalDuration: 'Transit 10–20 jam / 1 mlm',
    requiresIntlTransitCityTour: true,
    keywords: 'dubai uea uae burj khalifa desert safari emirates',
  },
  {
    id: 'doha',
    tier: 'stopover',
    label: 'Doha',
    countryOrRegion: 'Qatar',
    highlights: 'Souq Waqif, Katara & Museum of Islamic Art',
    typicalDuration: 'Transit 8–16 jam',
    requiresIntlTransitCityTour: true,
    keywords: 'doha qatar souq waqif katara lusail qatar airways',
  },
  {
    id: 'abu_dhabi',
    tier: 'stopover',
    label: 'Abu Dhabi',
    countryOrRegion: 'Uni Emirat Arab',
    highlights: 'Masjid Raya Sheikh Zayed & Corniche',
    typicalDuration: 'Transit 8–18 jam',
    requiresIntlTransitCityTour: true,
    keywords: 'abu dhabi uea uae sheikh zayed grand mosque etihad',
  },
  {
    id: 'singapura',
    tier: 'stopover',
    label: 'Singapura',
    countryOrRegion: 'Singapura',
    highlights: 'Jewel Changi, Masjid Sultan & Merlion',
    typicalDuration: 'Transit 8–14 jam',
    requiresIntlTransitCityTour: true,
    keywords: 'singapura singapore jewel changi kampong glam merlion',
  },
  {
    id: 'haikou',
    tier: 'stopover',
    label: 'Haikou',
    countryOrRegion: 'Tiongkok (Hainan)',
    highlights: 'Kota Tua Qilou & Masjid Hainan',
    typicalDuration: 'Transit 12–20 jam / 1 mlm',
    requiresIntlTransitCityTour: true,
    keywords: 'haikou hainan china tiongkok qilou transit',
  },
  {
    id: 'muscat',
    tier: 'stopover',
    label: 'Muscat',
    countryOrRegion: 'Oman',
    highlights: 'Masjid Agung Sultan Qaboos & Muttrah Souq',
    typicalDuration: 'Transit 8–14 jam',
    requiresIntlTransitCityTour: true,
    keywords: 'muscat oman sultan qaboos muttrah oman air',
  },
];

export const ALL_MAJOR_PLUS_IDS: PlusMajorDestinationId[] = plusDestinations
  .filter((d): d is PlusDestinationOption & { id: PlusMajorDestinationId } => d.tier === 'major')
  .map((d) => d.id);

export const ALL_STOPOVER_PLUS_IDS: PlusStopoverDestinationId[] = plusDestinations
  .filter((d): d is PlusDestinationOption & { id: PlusStopoverDestinationId } => d.tier === 'stopover')
  .map((d) => d.id);


