import type { TokohCatalogItem, TravelAgency } from '../types';

export const tokohCatalog: TokohCatalogItem[] = [
  { id: 'khalid_basalamah', name: 'Ust. Khalid Basalamah', descriptor: 'Ustadz & Pendakwah' },
  { id: 'oki_setiana_dewi', name: 'Ustzh. Oki Setiana Dewi', descriptor: 'Pendakwah & Publik Figur' },
  { id: 'komika_indonesia', name: 'Komika Indonesia (Abdur & Mamat)', descriptor: 'Komika & Kreator' },
  { id: 'syafiq_basalamah', name: 'Ust. Syafiq Riza Basalamah', descriptor: 'Ustadz & Pendakwah' },
  { id: 'adi_hidayat', name: 'Ust. Adi Hidayat', descriptor: 'Ulama & Cendekiawan' },
  { id: 'felix_siauw', name: 'Ust. Felix Siauw', descriptor: 'Pendakwah & Penulis' },
  { id: 'hanan_attaki', name: 'Ust. Hanan Attaki', descriptor: 'Pendakwah Muda' },
  { id: 'habib_jafar', name: 'Habib Jafar Al-Hadar', descriptor: 'Pendakwah & Kreator' },
  { id: 'dasad_latif', name: "Ust. Das'ad Latif", descriptor: 'Pendakwah & Akademisi' },
];

export const travelBrands: TravelAgency[] = [
  {
    name: 'Uhud Tour',
    contact: 'Budi Santoso',
    phone: '0812-3456-7890',
    affiliations: [{ tokohId: 'khalid_basalamah', afiliasi: 'pemilik' }],
  },
  { name: 'Arminareka Perdana', contact: 'Siti Rahmawati', phone: '0813-2211-4455' },
  {
    name: 'Persada Travel',
    contact: 'Ahmad Fauzi',
    phone: '0821-7788-1020',
    affiliations: [{ tokohId: 'oki_setiana_dewi', afiliasi: 'ambasador' }],
  },
  { name: 'Maktour Travel', contact: 'Dewi Lestari', phone: '0857-1234-9087' },
  {
    name: 'Al Amin Wisata',
    contact: 'Hendra Wijaya',
    phone: '0811-4455-6677',
    affiliations: [{ tokohId: 'dasad_latif', afiliasi: 'ambasador' }],
  },
  {
    name: 'Rihlah Haji Umroh',
    contact: 'Nurul Hidayah',
    phone: '0878-9012-3344',
    affiliations: [
      { tokohId: 'felix_siauw', afiliasi: 'pemilik' },
      { tokohId: 'hanan_attaki', afiliasi: 'pemilik' },
    ],
  },
  { name: 'Zam Zam Tour', contact: 'Rizky Pratama', phone: '0819-5566-7788' },
  { name: 'Kaisar Tour', contact: 'Agus Salim', phone: '0822-3344-5566' },
  { name: 'Wisata Suci Nusantara', contact: 'Fitriani', phone: '0852-6677-8899' },
  {
    name: 'Baitul Haramain Tour',
    contact: 'Yusuf Hakim',
    phone: '0896-1122-3344',
    affiliations: [{ tokohId: 'habib_jafar', afiliasi: 'ambasador' }],
  },
  {
    name: 'Alhijrah Indowisata',
    contact: 'Lukman Hakim',
    phone: '0815-9988-7766',
    affiliations: [
      { tokohId: 'adi_hidayat', afiliasi: 'pemilik' },
      { tokohId: 'habib_jafar', afiliasi: 'ambasador' },
    ],
  },
  { name: 'Nur Hidayah Travel', contact: 'Rina Marlina', phone: '0856-4433-2211' },
  { name: 'Dua Kota Suci Tour', contact: 'Teguh Prasetyo', phone: '0838-1020-3040' },
  { name: 'Safa Marwah Wisata', contact: 'Annisa Putri', phone: '0877-5050-6060' },
  { name: 'Amanah Barokah Travel', contact: 'Irwan Setiawan', phone: '0813-7070-8080' },
  { name: 'Madani Umroh Haji', contact: 'Salma Azzahra', phone: '0821-9090-1010' },
  { name: 'Sahabat Ummat Tour', contact: 'Dedi Kurniawan', phone: '0812-1313-2424' },
  { name: 'Tabarak Tour & Travel', contact: 'Mega Sari', phone: '0858-3535-4646' },
  { name: 'Haramain Express', contact: 'Fajar Nugroho', phone: '0819-6868-7979' },
  { name: 'Ihram Prima Wisata', contact: 'Laila Fauziah', phone: '0831-2468-1357' },
];
