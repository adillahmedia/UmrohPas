import type { FlightCategory, HotelInfo, Package, TransitType } from '../types';
import { airlines, airports, madinahHotels, makkahHotels, saudiRoutes } from './constants';
import { travelBrands } from './travelAgencies';

function categoryOfTransit(t: TransitType): FlightCategory {
  if (t === 'direct') return 'direct';
  if (t.startsWith('transit_domestic')) return 'hub_domestic';
  return 'transit_international';
}

function findHotel(list: HotelInfo[], name: string): HotelInfo {
  const hotel = list.find((h) => h.name === name);
  if (!hotel) throw new Error(`Hotel tidak ditemukan: ${name}`);
  return { ...hotel };
}

function buildIncludes(mk: HotelInfo, md: HotelInfo, days: number, transit: TransitType): string[] {
  const label = (h: HotelInfo) => (h.stars === 'Apartemen' ? 'apartemen' : `bintang ${h.stars}`);
  const list = [
    'Tiket pesawat PP',
    'Visa umroh',
    `Hotel Makkah ${label(mk)}`,
    `Hotel Madinah ${label(md)}`,
    'Makan 3x sehari',
    'Transportasi AC selama di Saudi',
    'Muthawwif berpengalaman',
    'Perlengkapan umroh',
    'Asuransi perjalanan',
  ];
  if (transit === 'transit_international_city_tour') list.push('City tour kota transit');
  if (days >= 15) list.push('Ziarah kota-kota bersejarah');
  if (mk.stars === '5') list.push('Air zamzam 5 liter');
  return list;
}

interface Spec {
  id: string;
  brand: number;
  date: string;
  days: number;
  transit: TransitType;
  via?: [string, string];
  airport: string;
  route: number;
  aircraft: string;
  mk: string;
  md: string;
  price: number;
  rating: number;
  promo?: boolean;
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
  return {
    id: s.id,
    travelBrand: brand.name,
    contactPerson: brand.contact,
    contactPhone: brand.phone,
    departureDate: s.date,
    travelDays: s.days,
    transitType: s.transit,
    transitCity: s.via?.[0],
    transitCountry: s.via?.[1],
    airport: airport.name,
    airportCode: airport.code,
    saudiRoute: saudiRoutes[s.route],
    aircraft: s.aircraft,
    makkahHotel: mk,
    madinahHotel: md,
    price: s.price,
    includes: buildIncludes(mk, md, s.days, s.transit),
    rating: s.rating,
    promo: s.promo,
  };
}

const DOM_N: TransitType = 'transit_domestic_overnight';
const DOM_X: TransitType = 'transit_domestic_no_overnight';
const INT_C: TransitType = 'transit_international_city_tour';
const INT_X: TransitType = 'transit_international_no_city_tour';

export const allPackages: Package[] = [
  make({ id: '1', brand: 0, date: '2026-03-15', days: 9, transit: 'direct', airport: 'CGK', route: 0, aircraft: 'Garuda Indonesia', mk: 'Pullman Zamzam Makkah', md: 'The Oberoi Madinah', price: 35000000, rating: 4.8, promo: true }),
  make({ id: '2', brand: 1, date: '2026-03-22', days: 12, transit: INT_C, via: ['Dubai', 'Uni Emirat Arab'], airport: 'CGK', route: 0, aircraft: 'Emirates', mk: 'Fairmont Makkah Clock Royal Tower', md: 'The Ritz-Carlton Madinah', price: 58500000, rating: 4.9 }),
  make({ id: '3', brand: 2, date: '2026-03-28', days: 9, transit: 'direct', airport: 'SUB', route: 1, aircraft: 'Saudia Airlines', mk: 'Swissotel Makkah', md: 'Anwar Al Madinah Movenpick', price: 38500000, rating: 4.6 }),
  make({ id: '4', brand: 3, date: '2026-04-05', days: 10, transit: DOM_N, via: ['Jakarta', 'Indonesia'], airport: 'KNO', route: 0, aircraft: 'Garuda Indonesia', mk: 'Hilton Suites Makkah', md: 'Pullman Zamzam Madinah', price: 46000000, rating: 4.5, promo: true }),
  make({ id: '5', brand: 4, date: '2026-04-12', days: 12, transit: INT_X, via: ['Doha', 'Qatar'], airport: 'UPG', route: 0, aircraft: 'Qatar Airways', mk: 'Anjum Hotel Makkah', md: 'Dar Al Hijra InterContinental', price: 36900000, rating: 4.4 }),
  make({ id: '6', brand: 5, date: '2026-04-19', days: 9, transit: 'direct', airport: 'CGK', route: 2, aircraft: 'Saudia Airlines', mk: 'Raffles Makkah Palace', md: 'Shaza Al Madina', price: 52000000, rating: 4.9 }),
  make({ id: '7', brand: 6, date: '2026-04-26', days: 15, transit: INT_C, via: ['Istanbul', 'Turki'], airport: 'CGK', route: 0, aircraft: 'Turkish Airlines', mk: 'Jabal Omar Hyatt Regency', md: 'Crowne Plaza Madinah', price: 47500000, rating: 4.7 }),
  make({ id: '8', brand: 7, date: '2026-05-03', days: 8, transit: 'direct', airport: 'CGK', route: 0, aircraft: 'Lion Air', mk: 'Elaf Kinda Hotel', md: 'Madinah Hilton', price: 28900000, rating: 4.2, promo: true }),
  make({ id: '9', brand: 8, date: '2026-05-10', days: 12, transit: DOM_X, via: ['Jakarta', 'Indonesia'], airport: 'SOC', route: 1, aircraft: 'Batik Air', mk: 'Al Marwa Rayhaan by Rotana', md: 'Frontel Al Harithia', price: 31800000, rating: 4.3 }),
  make({ id: '10', brand: 9, date: '2026-05-17', days: 16, transit: INT_X, via: ['Abu Dhabi', 'Uni Emirat Arab'], airport: 'SUB', route: 0, aircraft: 'Etihad Airways', mk: 'Voco Makkah', md: 'Elaf Taiba Hotel', price: 39900000, rating: 4.5 }),
  make({ id: '11', brand: 10, date: '2026-05-24', days: 9, transit: 'direct', airport: 'KJT', route: 0, aircraft: 'Garuda Indonesia', mk: 'Makkah Millennium Hotel', md: 'Millennium Taiba', price: 33700000, rating: 4.4 }),
  make({ id: '12', brand: 11, date: '2026-06-02', days: 14, transit: DOM_N, via: ['Jakarta', 'Indonesia'], airport: 'PKU', route: 1, aircraft: 'Citilink', mk: 'Al Kiswah Towers', md: 'Dallah Taibah Hotel', price: 26500000, rating: 4.0 }),
  make({ id: '13', brand: 12, date: '2026-06-09', days: 20, transit: INT_C, via: ['Muscat', 'Oman'], airport: 'BTH', route: 0, aircraft: 'Oman Air', mk: 'Dar Al Eiman Royal', md: 'Al Eiman Taibah', price: 34200000, rating: 4.3 }),
  make({ id: '14', brand: 13, date: '2026-06-16', days: 9, transit: 'direct', airport: 'CGK', route: 0, aircraft: 'Lion Air', mk: 'Emaar Al Khalil Hotel', md: 'Nozol Royal Inn', price: 24800000, rating: 3.9, promo: true }),
  make({ id: '15', brand: 14, date: '2026-06-23', days: 25, transit: DOM_X, via: ['Jakarta', 'Indonesia'], airport: 'PLM', route: 4, aircraft: 'Citilink', mk: 'Grand Makkah Hotel', md: 'Mawaddah Al Madinah', price: 29500000, rating: 4.1 }),
  make({ id: '16', brand: 15, date: '2026-07-01', days: 12, transit: DOM_N, via: ['Surabaya', 'Indonesia'], airport: 'DPS', route: 0, aircraft: 'Lion Air', mk: 'Al Ghufran Safwa', md: 'Rawdat Al Aqeeq', price: 27900000, rating: 3.8 }),
  make({ id: '17', brand: 16, date: '2026-07-08', days: 35, transit: INT_X, via: ['Doha', 'Qatar'], airport: 'CGK', route: 5, aircraft: 'Qatar Airways', mk: 'Al Shohada Hotel', md: 'Sultan Inn Madinah', price: 33000000, rating: 4.0 }),
  make({ id: '18', brand: 17, date: '2026-07-15', days: 9, transit: 'direct', airport: 'HLP', route: 0, aircraft: 'Saudia Airlines', mk: 'Kudai Apartment Makkah', md: 'Taiba Furnished Apartments', price: 22500000, rating: 3.7, promo: true }),
  make({ id: '19', brand: 18, date: '2026-07-22', days: 11, transit: INT_C, via: ['Dubai', 'Uni Emirat Arab'], airport: 'KNO', route: 1, aircraft: 'Emirates', mk: 'Conrad Makkah', md: 'Saja Al Madinah', price: 44800000, rating: 4.6 }),
  make({ id: '20', brand: 19, date: '2026-08-05', days: 17, transit: DOM_X, via: ['Jakarta', 'Indonesia'], airport: 'BPN', route: 3, aircraft: 'Garuda Indonesia', mk: 'Wadi Al Safa Hotel', md: 'Quba Budget Hotel', price: 23900000, rating: 3.6 }),
];

export const EARLIEST_DEPARTURE = allPackages.reduce(
  (min, p) => (p.departureDate < min ? p.departureDate : min),
  allPackages[0].departureDate,
);
