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

export interface Filters {
  departureDateStart: string;
  departureDateEnd: string;
  travelDays: string[];
  flightTypes: FlightTypes;
  airports: string[];
  saudiRoutes: SaudiRoutesFilter;
  aircrafts: string[];
  travelBrands: string[];
  makkahHotel: HotelFilterValue;
  madinahHotel: HotelFilterValue;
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
  makkahHotel: HotelInfo;
  madinahHotel: HotelInfo;
  price: number;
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
}

export interface TravelAgency {
  name: string;
  contact: string;
  phone: string;
}

export type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'days';
