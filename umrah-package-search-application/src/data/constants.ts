import type { Airline, Airport, HotelInfo } from '../types';

export const airports: Airport[] = [
  { code: 'CGK', name: 'Soekarno-Hatta', city: 'Jakarta' },
  { code: 'SUB', name: 'Juanda', city: 'Surabaya' },
  { code: 'KNO', name: 'Kualanamu', city: 'Medan' },
  { code: 'UPG', name: 'Sultan Hasanuddin', city: 'Makassar' },
  { code: 'KJT', name: 'Kertajati', city: 'Majalengka' },
  { code: 'SRG', name: 'Ahmad Yani', city: 'Semarang' },
  { code: 'YIA', name: 'Yogyakarta International', city: 'Yogyakarta' },
  { code: 'SOC', name: 'Adi Soemarmo', city: 'Solo' },
  { code: 'BTH', name: 'Hang Nadim', city: 'Batam' },
  { code: 'PLM', name: 'Sultan Mahmud Badaruddin II', city: 'Palembang' },
  { code: 'PKU', name: 'Sultan Syarif Kasim II', city: 'Pekanbaru' },
  { code: 'PDG', name: 'Minangkabau', city: 'Padang' },
  { code: 'BPN', name: 'Sultan Aji Muhammad Sulaiman', city: 'Balikpapan' },
  { code: 'BDJ', name: 'Syamsudin Noor', city: 'Banjarmasin' },
  { code: 'LOP', name: 'Lombok International', city: 'Lombok' },
  { code: 'DPS', name: 'Ngurah Rai', city: 'Denpasar' },
  { code: 'BTJ', name: 'Sultan Iskandar Muda', city: 'Banda Aceh' },
  { code: 'HLP', name: 'Halim Perdanakusuma', city: 'Jakarta' },
  { code: 'MDC', name: 'Sam Ratulangi', city: 'Manado' },
  { code: 'BDO', name: 'Husein Sastranegara', city: 'Bandung' },
];

export const airlines: Airline[] = [
  { name: 'Saudia Airlines', iata: 'SV' },
  { name: 'Garuda Indonesia', iata: 'GA' },
  { name: 'Lion Air', iata: 'JT' },
  { name: 'Batik Air', iata: 'ID' },
  { name: 'Citilink', iata: 'QG' },
  { name: 'Emirates', iata: 'EK' },
  { name: 'Qatar Airways', iata: 'QR' },
  { name: 'Etihad Airways', iata: 'EY' },
  { name: 'Turkish Airlines', iata: 'TK' },
  { name: 'Oman Air', iata: 'WY' },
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
