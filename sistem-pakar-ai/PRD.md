# Product Requirements Document (PRD)

## 1. Informasi produk
- **Nama kerja:** AI Awareness — Sistem Pakar Identifikasi Dini Kecenderungan Kecanduan AI
- **Platform:** Android/iOS melalui React Native.
- **Pengguna sasaran:** Generasi Z.
- **Tujuan:** Memberikan sarana identifikasi dini kecenderungan penggunaan AI yang bermasalah dengan pendekatan sistem pakar Certainty Factor.
- **Mode operasi:** Offline-first, penyimpanan lokal.

## 2. Latar belakang
Penggunaan AI yang semakin mudah diakses dapat menjadi bagian dari aktivitas sehari-hari. Proyek ini berfokus pada identifikasi dini kecenderungan penggunaan AI yang bermasalah. Dokumen acuan menyebut AI Addiction Scale (AIAS-21) dan tujuh dimensi: compulsive use, craving, tolerance, withdrawal, preoccupation, continued use despite harm, dan functional impairment.

## 3. Masalah yang ingin dibantu
Pengguna membutuhkan cara yang terstruktur untuk merefleksikan pola penggunaan AI. Aplikasi menyajikan pertanyaan screening, mengolah jawaban dengan aturan CF yang disusun berdasarkan sumber dan penilaian pakar, lalu menyimpan hasil agar dapat ditinjau kembali.

## 4. Tujuan dan indikator keberhasilan
### Tujuan
- Pengguna dapat memahami tujuan dan batasan aplikasi.
- Pengguna dapat mengisi kuesioner.
- Sistem dapat menghitung CF berdasarkan knowledge base yang telah dikonfigurasi.
- Pengguna dapat melihat dan meninjau riwayat hasil.
- Fitur inti tetap berjalan tanpa internet.

### Indikator penerimaan produk
- Semua layar utama dapat diakses.
- Jawaban kuesioner tervalidasi.
- Perhitungan CF konsisten dengan unit test.
- Hasil dan jawaban tersimpan secara lokal.
- Riwayat tetap tersedia setelah aplikasi ditutup dan dibuka kembali.
- Disclaimer tampil sebelum/bersama penggunaan fitur screening.

## 5. Persona dan kebutuhan
### Pengguna aplikasi
Sebagai pengguna Generasi Z, saya ingin menjawab pertanyaan tentang pola penggunaan AI, melihat ringkasan hasil, dan membaca saran umum agar dapat merefleksikan kebiasaan saya.

### Pengelola knowledge base (dalam tahap pengembangan)
Sebagai pengembang/peneliti, saya ingin dapat memasukkan pertanyaan, dimensi, aturan, dan bobot pakar secara terstruktur tanpa mengubah mesin CF.

## 6. Ruang lingkup MVP
### Termasuk
- Beranda dan informasi aplikasi.
- Kuesioner screening.
- Pilihan jawaban dengan pemetaan nilai CF pengguna.
- Mesin perhitungan CF.
- Halaman hasil.
- Riwayat hasil dan detail.
- SQLite lokal.
- Halaman tentang, sumber instrumen, dan disclaimer.
- Pengujian unit CF dan pengujian penyimpanan utama.

### Tidak termasuk
- Backend dan REST API.
- Login/registrasi.
- Sinkronisasi lintas perangkat.
- Dashboard admin berbasis web.
- Konsultasi langsung dengan psikolog/konselor.
- Klaim diagnosis klinis.
- Klaim akurasi/validitas sebelum pengujian empiris.
- Pengiriman data pengguna ke server pihak ketiga.

## 7. Kebutuhan fungsional
| ID | Fitur | Kebutuhan |
|---|---|---|
| FR-01 | Beranda | Menampilkan deskripsi, tujuan, disclaimer ringkas, dan CTA mulai screening. |
| FR-02 | Kuesioner | Menampilkan pertanyaan dan pilihan jawaban yang telah dikonfigurasi. |
| FR-03 | Validasi | Mencegah penyelesaian jika jawaban wajib belum diisi. |
| FR-04 | CF Engine | Menghitung CF dari jawaban dan aturan yang aktif. |
| FR-05 | Hasil | Menampilkan persentase CF dan interpretasi yang telah ditetapkan. |
| FR-06 | Simpan hasil | Menyimpan tanggal, jawaban, dan nilai hasil ke SQLite. |
| FR-07 | Riwayat | Menampilkan daftar hasil terdahulu. |
| FR-08 | Detail riwayat | Menampilkan rincian jawaban dan hasil yang tersimpan. |
| FR-09 | Tentang | Menjelaskan tujuan, metode, sumber, dan batasan aplikasi. |
| FR-10 | Offline | Fitur inti tidak membutuhkan koneksi internet. |

## 8. Kebutuhan nonfungsional
- Antarmuka responsif untuk ukuran layar ponsel.
- Navigasi konsisten dan mudah dipahami.
- Penyimpanan lokal dengan query berparameter.
- Penanganan error dan empty state.
- Kode modular, typed, dan dapat diuji.
- Tidak mengumpulkan data identitas yang tidak dibutuhkan.
- Data tetap berada di perangkat kecuali pengguna secara sadar mengekspor atau membagikannya (fitur ekspor bukan MVP).

## 9. Alur pengguna
1. Pengguna membuka beranda.
2. Pengguna membaca ringkasan dan disclaimer.
3. Pengguna menekan mulai.
4. Pengguna menjawab seluruh pertanyaan.
5. Sistem memvalidasi jawaban.
6. Sistem mengambil aturan dan menghitung CF.
7. Sistem menyimpan hasil beserta jawaban.
8. Sistem menampilkan hasil.
9. Pengguna dapat membuka riwayat atau kembali ke beranda.

## 10. Aturan hasil
Nilai CF akhir dikonversi ke persentase. Label kategori seperti rendah/sedang/tinggi hanya boleh digunakan setelah ambang batas ditentukan dan disetujui oleh pihak yang berwenang/peneliti. Sebelum itu, tampilkan nilai numerik dengan keterangan bahwa interpretasi kategori belum dikonfigurasi.

## 11. Risiko dan mitigasi
- **Bobot/pertanyaan belum tersedia:** gunakan placeholder yang jelas, jangan mengarang.
- **Salah tafsir hasil sebagai diagnosis:** tampilkan disclaimer dengan bahasa sederhana.
- **Kehilangan data lokal:** jelaskan bahwa data tersimpan di perangkat; backup/ekspor dapat menjadi pengembangan berikutnya.
- **Perbedaan formula CF:** dokumentasikan asumsi dan uji dengan contoh hitung yang disepakati.
- **Privasi:** minimalkan data yang disimpan dan jangan mengirimkannya ke layanan eksternal.
