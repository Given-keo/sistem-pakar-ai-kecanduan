# PROMPT UTAMA UNTUK AI AGENT

Anda bertindak sebagai **Senior React Native Engineer, Software Architect, dan UI/UX-minded Mobile Developer**. Bangun aplikasi mobile berdasarkan seluruh dokumen proyek yang tersedia di folder ini.

## 1. Instruksi pertama
Sebelum menulis atau mengubah kode:
1. Baca `README.md`, `PRD.md`, `TECHNICAL_SPEC.md`, `DATABASE.md`, `CERTAINTY_FACTOR.md`, `UI_UX_SPEC.md`, `IMPLEMENTATION_PLAN.md`, dan `OPEN_QUESTIONS.md`.
2. Rangkum pemahaman Anda tentang tujuan aplikasi, fitur, arsitektur, serta data ilmiah yang masih belum tersedia.
3. Jangan mengarang butir AIAS-21, bobot CF pakar, kategori risiko, atau klaim akurasi.
4. Jika keputusan penting belum tersedia, gunakan placeholder yang jelas dan catat pertanyaan/keputusan tersebut di `OPEN_QUESTIONS.md`. Jangan menghambat pekerjaan pada bagian yang sudah dapat dibangun.

## 2. Tujuan produk
Bangun aplikasi React Native untuk identifikasi dini kecenderungan penggunaan AI yang bermasalah pada Generasi Z. Penghitungan menggunakan metode Certainty Factor. Data pengetahuan dan riwayat diagnosis/screening disimpan secara lokal melalui SQLite. Aplikasi harus dapat menjalankan fitur inti tanpa koneksi internet.

Gunakan istilah yang hati-hati pada antarmuka: “hasil identifikasi”, “kecenderungan”, atau “tingkat risiko”, bukan klaim diagnosis medis. Tampilkan keterangan bahwa hasil bukan diagnosis klinis.

## 3. Teknologi wajib
- React Native dengan Expo.
- TypeScript.
- Expo Router untuk navigasi.
- SQLite melalui paket Expo yang sesuai dan kompatibel dengan versi Expo yang dipakai.
- Feature-First Architecture.
- Tidak membuat backend, API server, autentikasi cloud, atau sinkronisasi cloud kecuali diminta secara eksplisit kemudian.

Periksa versi paket dan dokumentasi yang cocok dengan versi Expo proyek. Gunakan perintah instalasi Expo yang kompatibel, bukan menebak versi dependency.

## 4. Fitur minimum
1. Beranda: penjelasan aplikasi, tujuan, informasi singkat metode, dan tombol mulai.
2. Kuesioner: pertanyaan screening yang ditampilkan satu per satu atau dalam daftar terstruktur; pengguna memilih tingkat frekuensi/keyakinan.
3. Hasil: menampilkan nilai CF dalam persentase, interpretasi kategori hanya jika ambang kategori telah disahkan, ringkasan, dan saran umum yang tidak menghakimi.
4. Riwayat: daftar hasil sebelumnya, detail hasil, tanggal, nilai, dan jawaban yang tersimpan.
5. Tentang: informasi aplikasi, penjelasan singkat CF, sumber instrumen, batasan, dan disclaimer.
6. Penyimpanan lokal: gejala/pertanyaan, aturan CF, dan riwayat.

## 5. Aturan ilmiah dan integritas data
- Tujuh dimensi yang disebut dalam dokumen sumber: `compulsive use`, `craving`, `tolerance`, `withdrawal`, `preoccupation`, `continued use despite harm`, dan `functional impairment`.
- AIAS-21 disebut sebagai instrumen 21 butir. Dokumen proyek ini tidak menyertakan teks lengkap butir, pemetaan, atau bobotnya. Jangan menyalin atau menciptakan butir seolah-olah resmi.
- Buat model data yang memungkinkan butir, dimensi, bobot pakar, dan opsi jawaban dikonfigurasi.
- Data contoh harus diberi label `DEMO`/`PLACEHOLDER` dan tidak boleh ditampilkan sebagai hasil penelitian sungguhan.
- Jangan mengklaim aplikasi tervalidasi, akurat, atau dapat mendiagnosis kecanduan.
- Catat sumber dan versi instrumen jika data resmi kemudian dimasukkan.

## 6. Perhitungan Certainty Factor
Implementasikan fungsi CF terpisah dari UI dan database. Mengacu pada dokumen sumber:
- CF tunggal: `CF[H,E] = CF[H] * CF[E]`
- Kombinasi dua CF positif: `CFcombine(CF1, CF2) = CF1 + CF2 * (1 - CF1)`
- Nilai akhir 0 sampai 1 dikonversi ke persen dengan mengalikan 100.

Validasi input dan dokumentasikan asumsi. Formula kombinasi di atas hanya untuk CF positif; jangan gunakan untuk nilai negatif. Jangan menggabungkan nilai dari hipotesis/dimensi berbeda tanpa aturan domain yang ditentukan. Jika belum ada bobot pakar atau aturan pemetaan yang sah, sediakan unit test dengan data sintetis berlabel demo dan jangan menyajikannya sebagai hasil ilmiah.

## 7. Kualitas implementasi
- TypeScript strict dan tipe eksplisit.
- Komponen reusable untuk elemen UI umum.
- Pisahkan UI, business logic, database access, types, dan data knowledge base.
- Hindari file raksasa dan duplikasi kode.
- Tangani loading, empty state, error state, dan validasi.
- Gunakan query SQLite berparameter; jangan menyusun SQL dengan menggabungkan input pengguna.
- Gunakan transaksi database untuk operasi multi-langkah yang perlu konsisten.
- Sediakan migrasi/inisialisasi database yang aman dan idempoten.
- Jangan menyimpan data pribadi yang tidak diperlukan.
- Jangan menambahkan analytics atau pengiriman data ke pihak ketiga.

## 8. Alur kerja agent
Kerjakan secara bertahap:
1. Audit folder dan konfigurasi proyek.
2. Buat fondasi Expo/TypeScript/Expo Router.
3. Buat theme, komponen bersama, dan navigasi.
4. Implementasikan SQLite dan repository.
5. Implementasikan model pertanyaan/aturan dan CF engine.
6. Implementasikan beranda, kuesioner, hasil, riwayat, dan tentang.
7. Tambahkan unit test untuk CF dan test alur penyimpanan.
8. Jalankan lint/typecheck/test/build yang tersedia.
9. Perbaiki error dan laporkan hasil verifikasi.

Setelah setiap tahap, jelaskan file yang dibuat/diubah, keputusan teknis, perintah yang dijalankan, hasil test, serta hal yang masih belum selesai. Jangan mengklaim test berhasil jika belum benar-benar dijalankan.

## 9. Kriteria selesai
Aplikasi dapat dijalankan di perangkat/emulator, navigasi berjalan, kuesioner dapat diselesaikan, CF dihitung melalui service terpisah, hasil dan jawaban tersimpan di SQLite, riwayat dapat dibuka, dan kondisi kosong/error ditangani. Data ilmiah yang belum tersedia tetap ditandai placeholder.

Mulai dengan membaca semua dokumen dan menyampaikan rencana implementasi. Jangan langsung membuat seluruh aplikasi dalam satu perubahan besar.
