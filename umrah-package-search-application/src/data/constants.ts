import type { Airline, Airport, FlightCategory, HotelInfo } from '../types';

export const ALL_FLIGHT_CATEGORIES: FlightCategory[] = [
  'direct',
  'hub_domestic',
  'transit_international',
];

export const flightCategoryLabels: Record<FlightCategory, string> = {
  direct: 'Langsung',
  hub_domestic: 'Langsung (Hub Domestik)',
  transit_international: 'Transit Internasional',
};

/**
 * Admin-overviewable Airport configuration:
 * `flightCategories` controls which Tipe Penerbangan each departure airport supports.
 * Updating an airport's `flightCategories` automatically updates all filter availability & warnings.
 */
export const airports: Airport[] = [
  { code: 'CGK', name: 'Soekarno-Hatta', city: 'Jakarta', flightCategories: ['direct', 'transit_international'] },
  { code: 'SUB', name: 'Juanda', city: 'Surabaya', flightCategories: ['direct', 'hub_domestic', 'transit_international'] },
  { code: 'KNO', name: 'Kualanamu', city: 'Medan', flightCategories: ['direct', 'hub_domestic', 'transit_international'] },
  { code: 'UPG', name: 'Sultan Hasanuddin', city: 'Makassar', flightCategories: ['direct', 'hub_domestic', 'transit_international'] },
  { code: 'KJT', name: 'Kertajati', city: 'Majalengka', flightCategories: ['direct', 'transit_international'] },
  { code: 'SRG', name: 'Ahmad Yani', city: 'Semarang', flightCategories: ['hub_domestic'] },
  { code: 'YIA', name: 'Yogyakarta International', city: 'Yogyakarta', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'SOC', name: 'Adi Soemarmo', city: 'Solo', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BTH', name: 'Hang Nadim', city: 'Batam', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'PLM', name: 'Sultan Mahmud Badaruddin II', city: 'Palembang', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'PKU', name: 'Sultan Syarif Kasim II', city: 'Pekanbaru', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'PDG', name: 'Minangkabau', city: 'Padang', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BPN', name: 'Sultan Aji Muhammad Sulaiman', city: 'Balikpapan', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BDJ', name: 'Syamsudin Noor', city: 'Banjarmasin', flightCategories: ['hub_domestic'] },
  { code: 'LOP', name: 'Lombok International', city: 'Lombok', flightCategories: ['hub_domestic'] },
  { code: 'DPS', name: 'Ngurah Rai', city: 'Denpasar', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'BTJ', name: 'Sultan Iskandar Muda', city: 'Banda Aceh', flightCategories: ['hub_domestic', 'transit_international'] },
  { code: 'HLP', name: 'Halim Perdanakusuma', city: 'Jakarta', flightCategories: ['direct', 'hub_domestic'] },
  { code: 'MDC', name: 'Sam Ratulangi', city: 'Manado', flightCategories: ['hub_domestic'] },
  { code: 'BDO', name: 'Husein Sastranegara', city: 'Bandung', flightCategories: ['hub_domestic'] },
];

/**
 * Admin-overviewable Airline configuration:
 * - `flightCategories`: which Tipe Penerbangan this airline operates on.
 * - `airportCodes`: which Bandara Keberangkatan this airline serves.
 */
export const airlines: Airline[] = [
  {
    name: 'Saudia Airlines',
    iata: 'SV',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'KJT', 'HLP'],
  },
  {
    name: 'Garuda Indonesia',
    iata: 'GA',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'KJT', 'SRG', 'YIA', 'SOC', 'PLM', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'BTJ', 'MDC'],
  },
  {
    name: 'Lion Air',
    iata: 'JT',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'KJT', 'SRG', 'YIA', 'SOC', 'BTH', 'PLM', 'PKU', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'BTJ', 'MDC'],
  },
  {
    name: 'Batik Air',
    iata: 'ID',
    flightCategories: ['hub_domestic', 'transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'SRG', 'YIA', 'SOC', 'BTH', 'PLM', 'PKU', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'HLP'],
  },
  {
    name: 'Citilink',
    iata: 'QG',
    flightCategories: ['direct', 'hub_domestic'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'SRG', 'YIA', 'SOC', 'BTH', 'PLM', 'PKU', 'PDG', 'BPN', 'BDJ', 'LOP', 'DPS', 'HLP', 'BDO'],
  },
  {
    name: 'Emirates',
    iata: 'EK',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'DPS'],
  },
  {
    name: 'Qatar Airways',
    iata: 'QR',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'UPG', 'YIA', 'DPS'],
  },
  {
    name: 'Etihad Airways',
    iata: 'EY',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'DPS'],
  },
  {
    name: 'Turkish Airlines',
    iata: 'TK',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'DPS'],
  },
  {
    name: 'Oman Air',
    iata: 'WY',
    flightCategories: ['transit_international'],
    airportCodes: ['CGK', 'SUB', 'KNO', 'BTH', 'PLM', 'PKU', 'PDG', 'BTJ'],
  },
];

export const saudiRoutes: string[] = [
  'JED - MED (Makkah Dulu)',
  'MED - JED (Madinah Dulu)',
  'JED - JED (Makkah Dulu)',
  'JED - JED (Madinah Dulu)',
  'Landing selain JED/MED (Makkah Dulu)',
  'Landing selain JED/MED (Madinah Dulu)',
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
  { name: 'Dar Al Eiman Royal', stars: '3', distance: 650 },
  { name: 'Emaar Al Khalil Hotel', stars: '3', distance: 800 },
  { name: 'Grand Makkah Hotel', stars: '3', distance: 900 },
  { name: 'Al Ghufran Safwa', stars: '3', distance: 950 },
  { name: 'Al Shohada Hotel', stars: '2', distance: 1100 },
  { name: 'Taiba Makkah Hotel', stars: '2', distance: 1300 },
  { name: 'Wadi Al Safa Hotel', stars: '1', distance: 1700 },
  { name: 'Aziziyah Budget Inn', stars: '1', distance: 2000 },
  { name: 'Kudai Apartment Makkah', stars: 'Apartemen', distance: 1200 },
  { name: 'Al Aziziyah Residence', stars: 'Apartemen', distance: 1500 },
  { name: 'Shisha Apartment Makkah', stars: 'Apartemen', distance: 1800 },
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
  { name: 'Al Eiman Taibah', stars: '3', distance: 450 },
  { name: 'Nozol Royal Inn', stars: '3', distance: 500 },
  { name: 'Rawdat Al Aqeeq', stars: '3', distance: 600 },
  { name: 'Mawaddah Al Madinah', stars: '3', distance: 700 },
  { name: 'Sultan Inn Madinah', stars: '2', distance: 900 },
  { name: 'Al Hayah Taiba', stars: '2', distance: 1000 },
  { name: 'Quba Budget Hotel', stars: '1', distance: 1600 },
  { name: 'Al Salam Madinah Inn', stars: '1', distance: 1900 },
  { name: 'Al Rawda Suites Apartment', stars: 'Apartemen', distance: 800 },
  { name: 'Taiba Furnished Apartments', stars: 'Apartemen', distance: 1100 },
  { name: 'Quba Residence Apartment', stars: 'Apartemen', distance: 1400 },
];

export const DISTANCE_MIN = 0;
export const DISTANCE_MAX = 2000;
