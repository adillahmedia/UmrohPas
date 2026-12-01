# UmrohPas
## Menata pencarian paket umroh agar lebih jelas, relevan, dan terasa sesuai dengan perjalanan jamaah

**White paper konsep produk · Draft 0.1 · 29 November 2026**
**Status:** MVP/prototipe dalam pengembangan
**Disiapkan untuk:** calon pengguna, mitra perjalanan, dan calon investor

> **Catatan ruang lingkup dan bukti.** Dokumen ini menjelaskan arah produk dan keputusan desain UmrohPas berdasarkan rancangan pemilik proyek serta bukti implementasi yang tersedia di repositori. Ini bukan riset pasar independen, proyeksi keuangan, nasihat hukum, atau jaminan ketersediaan paket. Belum ada angka traksi, wawancara eksternal, atau model pendapatan tervalidasi yang dapat diklaim. Pembaruan terbaru masih berada di branch pengembangan dan belum seluruhnya diterbitkan ke situs publik.

## Ringkasan eksekutif

Memilih paket umroh sering berarti menyaring banyak pertimbangan sekaligus: jadwal, lama perjalanan, rute dan transit, bandara keberangkatan, hotel, jarak ke masjid, maskapai dan kelas kabin, biaya, perlengkapan, serta peran tokoh yang dikaitkan dengan travel atau keberangkatan. UmrohPas dirancang sebagai platform pencarian dan perbandingan yang menyatukan pertimbangan tersebut dalam satu pengalaman.

Gagasan utamanya bukan sekadar menambah sebanyak mungkin filter. UmrohPas berupaya memberi nama, hubungan, dan perilaku filter yang sesuai dengan cara paket umroh dijelaskan dan dibandingkan. Pengguna yang baru belajar dapat memilih tampilan **Simpel**, sedangkan pengguna berpengalaman dapat membuka **Lengkap**. Pada kalender, kedua batas yang dipilih adalah rentang tanggal keberangkatan; perkiraan tanggal pulang dihitung dari durasi paket, bukan dipilih sebagai tanggal pulang terpisah.

Prototipe telah memiliki struktur filter yang luas, model data paket, logika pencocokan, kartu dan detail paket, serta deployment dasar GitHub Pages. Sebagian penyempurnaan paling baru masih dikembangkan dan diuji di branch kerja. Karena belum ada bukti wawancara eksternal, metrik penggunaan, pasokan mitra yang terverifikasi, atau pendapatan, peluang bisnis dan dampak pengguna dalam dokumen ini diposisikan sebagai hipotesis yang perlu diuji bersama pengguna, travel, dan calon mitra.

## 1. Konteks dan tantangan pengguna

Pencarian paket umroh berpotensi terasa berat karena beberapa atribut saling memengaruhi. Bandara keberangkatan dapat membatasi maskapai dan pola transit; rute di Arab Saudi menentukan kota pendaratan dan urutan perjalanan; pilihan hotel bukan hanya nama dan bintang tetapi juga jarak ke Masjidil Haram atau Masjid Nabawi; sementara biaya dapat bergantung pada mata uang, konfigurasi kamar, dan pilihan layanan.

Di samping itu, beberapa istilah perjalanan umum tidak selalu menjelaskan proses berpikir pengguna umroh dengan baik. Pemilik produk, misalnya, membedakan tanggal keberangkatan dari tanggal pulang: durasi paketlah yang menjadi dasar untuk memperkirakan tanggal pulang. Demikian pula, “Umroh Plus”, singgah transit, dan ziarah lokal Saudi tidak diperlakukan sebagai satu jenis tur.

Hal-hal ini adalah **premis desain yang disampaikan pemilik proyek**, bukan kesimpulan survei yang mewakili seluruh jamaah atau operator. Karena itu, langkah berikutnya adalah menguji bahasa, prioritas, dan asumsi tersebut bersama pengguna pemula, pengguna berpengalaman, dan travel.

## 2. Pengguna yang ingin dilayani

### Pengguna pemula

Pengguna yang belum pernah umroh atau belum banyak memahami industri umroh mungkin lebih terbantu oleh pilihan inti dan tampilan yang tidak terlalu padat. Mode **Simpel** menjadi default dan menyembunyikan beberapa filter lanjutan tanpa membuat halaman atau produk yang terpisah.

### Pengguna berpengalaman

Pengguna yang telah beberapa kali umroh atau cukup memahami variasi paket dapat mengaktifkan mode **Lengkap** untuk melihat filter rute Saudi, pilihan kelas kabin lanjutan, cakupan rute non-Economy, dan Harga Termasuk secara penuh.

### Travel dan mitra potensial

Struktur yang lebih rinci berpotensi membantu penyajian dan penemuan paket berdasarkan atribut yang dapat dibandingkan. Namun, manfaat bagi mitra—termasuk kualitas prospek, beban pengelolaan data, dan potensi kanal distribusi—masih perlu divalidasi. UmrohPas tidak mengklaim telah memiliki integrasi langsung, kontrak mitra, atau pasokan paket real-time.

## 3. Prinsip rancangan produk

1. **Satu produk, kedalaman bertahap.** Pemula dan pengguna berpengalaman dilayani melalui progressive disclosure dalam aplikasi yang sama.
2. **Istilah mengikuti konteks paket umroh.** Logika tanggal, tur, rute dan afiliasi tokoh tidak diambil mentah-mentah dari pola OTA umum bila tidak cocok dengan keputusan pemilik produk.
3. **Hubungan filter harus dapat dipahami.** Filter yang saling bergantung sebaiknya menjelaskan mengapa suatu opsi terkunci atau menghasilkan peringatan.
4. **Data paket harus dapat dijelaskan.** Hasil pencarian perlu menampilkan alasan relevan—misalnya rute, akomodasi, inclusions, atau kemungkinan upgrade—bukan hanya skor atau label promosi.
5. **Validasi lebih penting daripada klaim.** Asumsi harga, ketersediaan, jarak, jadwal dan kebijakan harus diberi sumber dan tanggal sebelum disajikan sebagai fakta pasar.

## 4. Cara kerja pengalaman pencarian

### 4.1 Pengalaman Umroh: Simpel atau Lengkap

Di menu **Pengalaman Umroh**, pengguna memilih satu mode tampilan. **Simpel** dipilih secara default. **Lengkap** menampilkan keseluruhan filter. Pada implementasi saat ini, filter yang disembunyikan tetap mempertahankan nilai dan dapat tetap memengaruhi hasil. Ini menjaga pilihan yang sudah dibuat, tetapi dapat mengejutkan pengguna jika nilai lanjutan diubah sebelumnya; indikator halus tentang filter tersembunyi yang masih aktif layak dipertimbangkan.

### 4.2 Jadwal Berangkat: durasi, rentang keberangkatan, dan perkiraan pulang

Menu **Jadwal Berangkat** memuat sub-menu **Durasi** dan **Tanggal**. Pilihan durasi bersifat multi-select. Di kalender, klik pertama memilih tanggal keberangkatan; klik kedua membentuk batas lain dari **rentang keberangkatan**. Urutan tidak mengubah makna: bila tanggal kedua lebih awal, kalender mengurutkan kedua tanggal menjadi batas awal dan akhir, bukan menghapus pilihan pertama.

Tanggal pulang tidak dipilih sebagai batas kedua. Perkiraan pulang dihitung dari durasi terpendek pada pilihan dan tanggal keberangkatan paling awal hingga durasi terpanjang dan tanggal keberangkatan paling akhir. Dengan hitungan inklusif, paket berdurasi N hari diproyeksikan pulang pada tanggal keberangkatan + N − 1 hari. Rentang ini ditampilkan di kalender serta di bawah kontrol hapus tanggal.

### 4.3 Destinasi tur berlapis

Rancangan membedakan tiga tingkat:
- **Plus Utama:** destinasi multi-hari yang menjadi fokus utama perjalanan atau brosur, misalnya Turki, Aqsho, dan Mesir.
- **Singgah Transit / Sorotan:** kunjungan singkat atau destinasi ikonik yang biasanya berdurasi jam hingga sekitar satu malam, termasuk contoh seperti Dubai dan Al-Ula.
- **Ziarah lokal Saudi:** kunjungan lokal seperti Thoif, Jeddah, Khaybar, Makkah, dan Madinah yang ditangani pada filter Harga Termasuk.

Memilih destinasi Plus non-Saudi dapat mengaktifkan kategori transit internasional city tour dan memberi pemberitahuan. Al-Ula diperlakukan sebagai sorotan Tier 2, bukan sebagai persyaratan transit internasional.

### 4.4 Bandara, rute Saudi, penerbangan, dan kabin

Bandara keberangkatan dan rute di Arab Saudi diberi penanda wajib. Pola penerbangan, bandara, dan maskapai memiliki aturan kompatibilitas; opsi yang tidak sesuai perlu menjelaskan alasan, bukan menghilang tanpa konteks. Filter kabin membedakan Economy, Business, dan First/Private Jet, serta—pada mode Lengkap—cakupan rute untuk kabin non-Economy.

### 4.5 Hotel dan kedekatan ke masjid

Pencarian hotel dirancang agar filter bintang, jarak, dan nama dapat digunakan secara independen, dengan hubungan prasyarat satu arah untuk pencarian nama. Pengukuran jarak mempunyai rentang hingga **2 km+**. Nilai jarak dan nama hotel dalam prototipe harus diverifikasi terhadap sumber dan definisi pengukuran yang konsisten sebelum menjadi klaim publik atau dasar rekomendasi final.

### 4.6 Harga, kamar, dan mata uang

Harga dirancang dengan batas awal, rentang bertingkat, pemilihan tipe kamar, dan dukungan mata uang USD/SAR terhadap IDR. Rancangan proyek mencatat penggunaan konteks harga Kemenhaj RI dan kurs BSI, tetapi nilai dan sumber resmi berubah dari waktu ke waktu. Setiap angka yang dipublikasikan perlu menyertakan sumber bertanggal. Harga aktual juga dapat bergantung pada kapasitas kamar serta kategori bayi, anak, dan kebutuhan khusus; rincian Part 1C masih menjadi pekerjaan lanjutan.

### 4.7 Harga Termasuk dan perlengkapan

Filter Harga Termasuk membedakan kategori Umum, Khusus, dan Trending, dengan perilaku include/exclude serta penanda kemungkinan upgrade/add-on. Perlengkapan menggunakan hirarki, antara lain variasi Seragam (Batik, Gamis, Rompi, Jaket) dan Utilitas Lain (Bantal Leher, Syal, Tas Multifungsi, Tas Sandal, Ransel Premium, Buku Tuntunan Umroh, Mukenah (Akhwat)). Untuk variasi yang saling menggantikan, pencocokan include dirancang sebagai OR; exclusion dan kategori lain mengikuti aturan hirarki yang telah ditentukan.

### 4.8 Tokoh: pendampingan berbeda dari afiliasi

Menu Tokoh membedakan **Mendampingi** dari **Pemilik & Afiliasi**. Sebuah tokoh bisa dikaitkan dengan travel tanpa mendampingi keberangkatan tertentu. Afiliasi mencakup relasi internal maupun eksternal sesuai pemodelan produk. Penjelasan ini ditujukan untuk menghindari kesan bahwa setiap nama yang tampil pasti ikut berangkat.

## 5. Model pencocokan dan prinsip data

Filter tidak hanya menampilkan kontrol visual; implementasi juga memakai tipe terstruktur dan fungsi pencocokan paket. Beberapa contoh prinsipnya:
- pilihan durasi memfilter `travelDays` paket;
- tanggal keberangkatan membatasi tanggal paket, sementara proyeksi pulang dihitung terpisah;
- kompatibilitas bandara, tipe penerbangan, maskapai dan kabin dapat menghasilkan opsi terkunci beserta alasan;
- status include, neutral, dan exclude diterapkan sesuai makna grup, termasuk OR untuk variasi tertentu;
- data paket harus memiliki key yang cocok dengan label filter agar hasil tidak kosong karena ketidaksesuaian taksonomi.

Risiko utama bergeser dari antarmuka ke kualitas data: jadwal yang kedaluwarsa, biaya yang tidak mencakup komponen tertentu, atribut hotel yang tidak konsisten, atau relasi tokoh yang tidak akurat dapat membuat pencocokan tampak presisi padahal input-nya salah. Pembaruan data, sumber, timestamp, dan mekanisme koreksi mitra perlu dirancang sebelum skala katalog diperbesar.

## 6. Tahap produk dan bukti yang tersedia

UmrohPas telah memiliki prototipe Vite dengan beragam modul filter, data contoh paket, kartu dan modal hasil, serta deployment dasar GitHub Pages. Situs publik berada di **https://adillahmedia.github.io/UmrohPas/**. Perubahan terbaru—termasuk mode Simpel/Lengkap, semantik kalender terbaru, pembaruan taksonomi perlengkapan, dan penyatuan afiliasi tokoh—masih berada di branch pengembangan saat penyusunan dokumen ini dan belum dipublikasikan ke situs tersebut.

Pengujian teknis yang tercatat meliputi pemeriksaan TypeScript, production build, dan sejumlah smoke test fungsi/SSR. Ini menunjukkan kode dapat dibangun dan aturan tertentu diuji; **ini bukan** bukti bahwa pengalaman telah lolos uji kegunaan, pasar, keamanan, atau validasi operasional.

Belum ada catatan terverifikasi mengenai jumlah pengguna, retensi, transaksi, konversi, pendapatan, biaya akuisisi, kontrak mitra, atau hasil wawancara eksternal. Angka-angka tersebut sengaja tidak dicantumkan.

## 7. Peluang kemitraan dan hipotesis bisnis

Jika kebutuhan pengguna dan mitra tervalidasi, UmrohPas berpotensi menjadi lapisan discovery dan perbandingan paket dengan struktur yang lebih konsisten. Pihak yang dapat diajak berkolaborasi antara lain calon jamaah pemula dan berpengalaman, travel penyedia paket, pengelola data perjalanan, serta pihak yang dapat membantu validasi informasi hotel, harga, jadwal, dan kebijakan.

Model pendapatan belum diputuskan atau divalidasi. Opsi seperti rujukan prospek, penempatan berbayar yang diberi label jelas, atau perangkat pengelolaan katalog hanya hipotesis diskusi—bukan fitur atau kontrak yang sudah berjalan. Setiap opsi perlu diuji terhadap transparansi rekomendasi, kualitas lead, beban operasional travel, dan independensi pengalaman pencarian.

## 8. Risiko, mitigasi, dan pertanyaan yang perlu dijawab

| Risiko | Dampak bila diabaikan | Arah mitigasi |
|---|---|---|
| Jadwal atau harga kedaluwarsa | Pengguna mengambil keputusan dari informasi yang sudah berubah | Sumber, timestamp, masa berlaku, dan proses koreksi yang jelas |
| Definisi jarak hotel tidak seragam | Perbandingan jarak tampak presisi tetapi tidak sebanding | Tetapkan titik ukur, metode, sumber, dan tanggal validasi |
| Filter tersembunyi tetap aktif di mode Simpel | Pengguna bingung melihat hasil sedikit atau kosong | Indikator ringkas filter lanjutan aktif; uji apakah nilai perlu dipertahankan/reset |
| Taksonomi dan package keys berbeda | Filter menghilangkan paket yang seharusnya cocok | Validasi schema, integritas data, dan pengujian untuk setiap leaf |
| Peran afiliasi disalahartikan sebagai pendamping | Ekspektasi keliru terhadap kehadiran tokoh | Pertahankan label dan penjelasan peran yang eksplisit |
| Asumsi produk dianggap sebagai fakta industri universal | Klaim publik berlebihan dan hilangnya kepercayaan | Atribusi kepada owner; lakukan riset pengguna/mitra dan sitasi sumber |
| Monetisasi ditetapkan sebelum kebutuhan terbukti | Konflik kepentingan atau model pendapatan tidak sesuai | Validasi kebutuhan dan transparansi sebelum memilih model |

Pertanyaan utama MVP adalah: apakah mode bertahap membuat pencarian lebih mudah tanpa menyembunyikan informasi penting; apakah taksonomi rute/tur/perlengkapan dipahami pengguna; apakah mitra bersedia memperbarui data; dan apakah pengguna mempercayai proyeksi tanggal pulang serta informasi harga/hotel.

## 9. Rencana validasi dan tahapan berikutnya

1. **Uji pemahaman istilah:** minta pengguna menjelaskan ulang perbedaan Durasi, rentang tanggal keberangkatan, dan perkiraan pulang.
2. **Uji Simpel/Lengkap:** amati keberhasilan tugas pencarian pengguna pemula dan ahli; catat kebingungan, waktu, dan titik keluar.
3. **Wawancara mitra travel:** cek sumber kebenaran jadwal, harga, hotel, included items, masa berlaku, dan cara koreksi data.
4. **Validasi data otoritatif:** simpan link dan tanggal untuk kurs BSI, referensi harga Kemenhaj, jarak hotel, serta kebijakan terkait.
5. **Selesaikan Part 1C:** bayi/infant/anak, batas usia, dan nuansa harga kebutuhan khusus setelah aturan dihimpun dan disepakati.
6. **Uji logika end-to-end:** kombinasi filter, kasus nol hasil, kompatibilitas terkunci, penghitungan harga, pemilihan tanggal dua arah, dan return window.
7. **Pilih model bisnis setelah discovery:** ukur kebutuhan pengguna dan beban mitra sebelum mengunci monetisasi.

Metrik yang dapat dipertimbangkan—belum memiliki baseline—meliputi tingkat penyelesaian pencarian, proporsi pencarian tanpa hasil, waktu menuju shortlist, penggunaan mode Lengkap, klik kontak travel, koreksi data, serta keberhasilan mitra menjaga kesegaran informasi. Definisi dan instrumen pengukuran perlu disepakati sebelum menjadikan angka sebagai bukti.

## Penutup

UmrohPas dibangun dari keyakinan bahwa pencarian paket umroh perlu dipahami dari konteks perjalanan jamaah, bukan sekadar disalin dari pola kategori generik. Rancangan ini mencoba menyeimbangkan kedalaman filter dengan kemudahan penggunaan: cukup sederhana untuk memulai, cukup terstruktur untuk membandingkan detail, dan cukup transparan untuk menjelaskan asumsi serta keterbatasan.

Tahap berikutnya bukan hanya menambah fitur, melainkan menguji apakah struktur tersebut benar-benar membantu pengguna dan travel. Masukan dari calon jamaah, pelaku travel, dan mitra data sangat dibutuhkan agar prototipe berkembang menjadi layanan yang akurat, berguna, dan dapat dipercaya.

**Tautan prototipe publik:** https://adillahmedia.github.io/UmrohPas/
**Catatan status:** prototipe publik dan branch pengembangan dapat memuat versi fitur yang berbeda.

---

*Dokumen konsep MVP. Revisi dan fakta industri harus diperbarui bersama bukti dan tanggal sumber sebelum digunakan sebagai materi keputusan investasi atau komunikasi publik.*
