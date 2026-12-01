export type HotelMode = 'stars' | 'distance' | 'name';

export interface HotelFilterValue {
  mode: HotelMode;
  stars: string[];
  distanceMin: number;
  distanceMax: number;
  names: string[];
}

export interface FlightTypes {
  direct: boolean;
  transitDomestic: boolean;
  transitDomesticOvernight: boolean;
  transitDomesticNoOvernight: boolean;
  transitInternational: boolean;
  transitInternationalCityTour: boolean;
  transitInternationalNoCityTour: boolean;
}

export interface SaudiRoutesFilter {
  jedMed: boolean;
  medJed: boolean;
  jedJed: boolean;
  jedJedMakkahFirst: boolean;
  jedJedMadinahFirst: boolean;
  otherLanding: boolean;
  otherLandingMakkahFirst: boolean;
  otherLandingMadinahFirst: boolean;
}

export type CurrencyCode = 'IDR' | 'USD' | 'SAR';

export type RoomType = 'quint_plus' | 'quad' | 'triple' | 'double' | 'single';

export type PriceSubMode = 'rooms' | 'range';

export interface PriceFilterValue {
  mode: PriceSubMode;
  roomTypes: RoomType[];
  min: number;
  max: number;
}

export type IncludedSegment = 'umum' | 'khusus' | 'trending';

export type IncludedFlatKey =
  | 'visa'
  | 'siskopatuh'
  | 'zamzam_5l'
  | 'muthowwif'
  | 'tour_leader'
  | 'handling'
  | 'tur_makkah_madinah'
  | 'fuel_surcharge'
  | 'kereta_haramain'
  | 'tur_thoif'
  | 'tur_jeddah_khaybar'
  | 'al_baik'
  | 'kuliner_arab';

export type IncludedLeafKey =
  | IncludedFlatKey
  | 'koper_besar'
  | 'koper_kabin'
  | 'seragam_batik'
  | 'seragam_gamis'
  | 'seragam_rompi'
  | 'seragam_jaket'
  | 'bantal_leher'
  | 'syal'
  | 'tas_multifungsi'
  | 'tas_sandal'
  | 'ransel_premium'
  | 'buku_tuntunan'
  | 'mukena_akhwat'
  | 'makan_full_board'
  | 'makan_spesifik';

export type IncludedTriState = 'neutral' | 'include' | 'exclude';

export interface IncludedFilterValue {
  mode: IncludedSegment;
  /** Flat items marked ✓ Wajib Termasuk (Umum, Khusus, Trending) */
  items: IncludedFlatKey[];
  /** Flat items marked ✕ Tanpa di harga dasar (Khusus & Trending only) */
  excludedItems: IncludedFlatKey[];
  /** Include packages where ✓ Khusus/Trending items are available as paid Upgrade / Add-on */
  allowUpgrade: boolean;
  perlengkapan: boolean;
  koperBesar: IncludedTriState;
  koperKabin: IncludedTriState;
  /** Seragam group active flag (children are tri-state variants, OR semantics) */
  seragam: boolean;
  seragamBatik: IncludedTriState;
  seragamGamis: IncludedTriState;
  seragamRompi: IncludedTriState;
  seragamJaket: IncludedTriState;
  /** Utilitas Lain group active flag (children are tri-state, AND semantics) */
  utilitasLain: boolean;
  bantalLeher: IncludedTriState;
  syal: IncludedTriState;
  /** Tas Portabel group active flag (children are tri-state variants, OR semantics) */
  tasPortabel: boolean;
  tasMultifungsi: IncludedTriState;
  tasSandal: IncludedTriState;
  ranselPremium: IncludedTriState;
  bukuTuntunan: IncludedTriState;
  mukenaAkhwat: IncludedTriState;
  makan: boolean;
  makanFullBoard: IncludedTriState;
  makanSpesifik: IncludedTriState;
}

export type AfiliasiType = 'pemilik' | 'ambasador';

export interface TokohCatalogItem {
  id: string;
  name: string;
  descriptor: string;
}

export interface TravelTokohAffiliation {
  tokohId: string;
  afiliasi: AfiliasiType;
}

export interface PackageTokohEntry {
  tokohId: string;
  name: string;
  descriptor: string;
  /** Physically flies & accompanies jamaah on this exact departure date */
  mendampingi: boolean;
  /** 'pemilik' if travel owner; 'ambasador' for everything else (BA, advisor, influencer, 1x guest) */
  afiliasi: AfiliasiType;
}

export type TravelTokohSubMode = 'travel' | 'tokoh';

export interface TokohFilterValue {
  mode: TravelTokohSubMode;
  tokohIds: string[];
  mendampingi: boolean;
  afiliasi: boolean;
  pemilik: boolean;
  ambasador: boolean;
}

export type CabinClass = 'economy' | 'business' | 'first_jet';

export type CabinCoverage = 'full_intl' | 'partial_intl';

export type AirlineCabinSubMode = 'airline' | 'cabin';

export interface CabinFilterValue {
  mode: AirlineCabinSubMode;
  /** Selected cabin tiers; must have >= 1 selected, defaults to ['economy'] */
  classes: CabinClass[];
  /** Include packages where selected non-Economy tier is available as paid Upgrade */
  allowUpgrade: boolean;
  /** Coverage scope for non-Economy flights */
  fullIntl: boolean;
  partialIntl: boolean;
}

export interface PackageCabinUpgrade {
  cabinClass: 'business' | 'first_jet';
  coverage: CabinCoverage;
  addonIdr: number;
  note: string;
}

export interface PackageCabinInfo {
  baseClass: CabinClass;
  baseCoverage?: CabinCoverage;
  baseCoverageNote?: string;
  upgrades?: PackageCabinUpgrade[];
}

export type MenuViewMode = 'simple' | 'detail' | 'complete';

export type PlusTier = 'major' | 'stopover';

export type PlusMajorDestinationId =
  | 'turki'
  | 'aqsho'
  | 'mesir'
  | 'uzbekistan'
  | 'maroko_spanyol';

export type PlusStopoverDestinationId =
  | 'al_ula'
  | 'dubai'
  | 'doha'
  | 'abu_dhabi'
  | 'singapura'
  | 'haikou'
  | 'muscat';

export type PlusDestinationId = PlusMajorDestinationId | PlusStopoverDestinationId;

export interface PlusDestinationOption {
  id: PlusDestinationId;
  tier: PlusTier;
  label: string;
  countryOrRegion: string;
  highlights: string;
  typicalDuration: string;
  /** True when outside Saudi Arabia (requires Transit Internasional -> City Tour) */
  requiresIntlTransitCityTour: boolean;
  keywords: string;
}

export interface ProgramPlusFilterValue {
  mode: 'program';
  /** Umroh Reguler (without Tier 1 or Tier 2 Plus destination) */
  regular: boolean;
  /** Tier 1 parent: Umroh Plus Utama (Multi-Hari > 1 day) */
  majorPlus: boolean;
  /** Selected Tier 1 child destination IDs (follows 3-state shadow-check rules) */
  majorDestinations: PlusMajorDestinationId[];
  /** Tier 2 parent: Plus Singgah Transit / Sorotan (hours up to 1 night / Saudi highlight) */
  stopoverPlus: boolean;
  /** Selected Tier 2 child destination IDs (follows 3-state shadow-check rules) */
  stopoverDestinations: PlusStopoverDestinationId[];
  /** Include Regular packages that offer selected Tier 2 tour (e.g. Al-Ula) as paid Add-on */
  allowStopoverAddon: boolean;
}

export interface PackagePlusTour {
  destinationId: PlusDestinationId;
  tier: PlusTier;
  /** Brochure title badge, e.g. "Umroh Plus Turki" or "Umroh Plus Dubai" */
  titleLabel: string;
  /** Highlighted cities/sites, e.g. "Istanbul & Bursa" */
  citiesSummary: string;
  /** Duration detail, e.g. "3 malam di Turki" or "Transit 12 jam" */
  durationSummary: string;
  /** Days spent in Saudi Arabia out of total travelDays */
  saudiDays: number;
}

export interface PackagePlusUpgrade {
  destinationId: PlusStopoverDestinationId;
  addonIdr: number;
  note: string;
}

export interface Filters {
  menuView: MenuViewMode;
  departureDateStart: string;
  departureDateEnd: string;
  travelDays: string[];
  programPlus: ProgramPlusFilterValue;
  flightTypes: FlightTypes;
  airports: string[];
  saudiRoutes: SaudiRoutesFilter;
  aircrafts: string[];
  cabin: CabinFilterValue;
  travelBrands: string[];
  tokoh: TokohFilterValue;
  makkahHotel: HotelFilterValue;
  madinahHotel: HotelFilterValue;
  price: PriceFilterValue;
  included: IncludedFilterValue;
}

export type TransitType =
  | 'direct'
  | 'transit_domestic_overnight'
  | 'transit_domestic_no_overnight'
  | 'transit_international_city_tour'
  | 'transit_international_no_city_tour';

export interface HotelInfo {
  name: string;
  stars: string;
  distance: number;
  maxOccupancy?: number;
}

export interface Package {
  id: string;
  travelBrand: string;
  contactPerson: string;
  contactPhone: string;
  departureDate: string;
  travelDays: number;
  transitType: TransitType;
  transitCity?: string;
  transitCountry?: string;
  airport: string;
  airportCode: string;
  saudiRoute: string;
  aircraft: string;
  cabin: PackageCabinInfo;
  plusTour?: PackagePlusTour;
  plusUpgrades?: PackagePlusUpgrade[];
  makkahHotel: HotelInfo;
  madinahHotel: HotelInfo;
  /** Baseline per-pax price converted to IDR via Kurs Jual BSI */
  price: number;
  currency: CurrencyCode;
  /** Native per-pax prices by room setup (in `currency`) */
  roomPrices: Partial<Record<RoomType, number>>;
  includedKeys: IncludedLeafKey[];
  /** Optional paid add-ons / upgrades (not in base price), mapped to estimated IDR per pax */
  upgradeableItems?: Partial<Record<IncludedLeafKey, number>>;
  /** Figures associated with this package (travel affiliations + departure accompaniment) */
  tokoh: PackageTokohEntry[];
  includes: string[];
  rating: number;
  promo?: boolean;
}

export type FlightCategory = 'direct' | 'hub_domestic' | 'transit_international';

export interface Airport {
  code: string;
  name: string;
  city: string;
  flightCategories: FlightCategory[];
}

export interface Airline {
  name: string;
  iata: string;
  flightCategories: FlightCategory[];
  airportCodes: string[];
  cabinClasses: CabinClass[];
}

export interface TravelAgency {
  name: string;
  contact: string;
  phone: string;
  affiliations?: TravelTokohAffiliation[];
}

export type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'days';
