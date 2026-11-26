# Implementation Plan & Acceptance Criteria

## Tahap 0 — Audit dan klarifikasi
- Baca seluruh dokumen.
- Periksa apakah repository sudah ada.
- Periksa versi Node, package manager, Expo SDK, dan struktur proyek.
- Catat pertanyaan terbuka tanpa mengarang jawaban.

**Selesai jika:** agent melaporkan kondisi proyek dan rencana teknis.

## Tahap 1 — Fondasi aplikasi
- Siapkan Expo + TypeScript.
- Konfigurasikan Expo Router.
- Buat theme/design tokens.
- Buat layout tab dan route dasar.

**Penerimaan:** aplikasi dapat dijalankan dan navigasi dasar berfungsi.

## Tahap 2 — Database
- Buat inisialisasi SQLite.
- Buat schema dan migration/versioning.
- Buat repository untuk knowledge base dan riwayat.
- Seed dimensi yang bersumber dari dokumen; pertanyaan/bobot tetap placeholder bila belum disahkan.

**Penerimaan:** database terinisialisasi tanpa membuat duplikasi tabel/data; query utama berhasil.

## Tahap 3 — Domain dan CF engine
- Definisikan tipe domain.
- Implementasikan CF tunggal dan kombinasi positif.
- Implementasikan validasi.
- Buat unit test dengan data sintetis berlabel DEMO.

**Penerimaan:** seluruh test formula lulus dan tidak ada dependensi UI/database di CF service.

## Tahap 4 — UI screening
- Buat beranda.
- Buat alur pertanyaan dan progres.
- Buat validasi jawaban.
- Buat halaman hasil.

**Penerimaan:** pengguna dapat menyelesaikan alur dengan dataset demo yang jelas ditandai.

## Tahap 5 — Riwayat dan informasi
- Simpan sesi, jawaban, hasil dalam satu transaksi.
- Buat daftar riwayat dan detail.
- Buat halaman tentang dan disclaimer.

**Penerimaan:** riwayat tetap tersedia setelah aplikasi dimulai ulang.

## Tahap 6 — Quality assurance
- Jalankan lint, typecheck, test, dan build/check Expo yang tersedia.
- Uji empty state, error state, dan input tidak lengkap.
- Uji offline.
- Periksa bahwa tidak ada request jaringan yang tidak diperlukan.

**Penerimaan:** tidak ada error kritis; hasil verifikasi dilaporkan secara jujur.

## Definition of Done
- Fitur MVP berjalan di emulator/perangkat.
- Data lokal tersimpan dan dapat dibaca kembali.
- CF engine memiliki unit test.
- Semua data demo ditandai.
- Disclaimer tersedia.
- Tidak ada klaim ilmiah/klinis yang tidak didukung.
- README proyek menjelaskan instalasi dan cara menjalankan aplikasi.
