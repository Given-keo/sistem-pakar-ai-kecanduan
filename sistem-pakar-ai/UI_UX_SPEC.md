# UI/UX Specification

## 1. Arah desain
Buat antarmuka mobile yang sederhana, modern, tenang, dan mudah digunakan. Prioritaskan keterbacaan, ruang kosong yang cukup, hierarki informasi, dan navigasi yang konsisten. Hindari tampilan yang menghakimi atau menakut-nakuti pengguna.

Agent boleh mengusulkan palet warna dan tipografi, tetapi konsistenkan melalui design tokens. Pastikan kontras teks memadai dan ukuran tap target nyaman.

## 2. Navigasi utama
Gunakan tab bawah untuk:
- Beranda
- Riwayat
- Tentang

Alur kuesioner dan hasil dapat menjadi route terpisah di luar tab.

## 3. Layar
### Beranda
- Nama/logo aplikasi.
- Headline yang menjelaskan fungsi identifikasi dini.
- Deskripsi singkat.
- Disclaimer ringkas.
- Tombol utama “Mulai Identifikasi”.
- Informasi singkat bahwa data disimpan di perangkat.

### Kuesioner
- Indikator progres (contoh: Pertanyaan 3 dari N).
- Satu pertanyaan per tampilan atau kelompok kecil yang mudah dibaca.
- Pilihan jawaban berbentuk radio/card.
- Tombol Kembali dan Lanjut.
- Validasi sebelum lanjut/selesai.
- Jangan mengubah teks pertanyaan resmi tanpa persetujuan.

### Hasil
- Nilai persentase CF.
- Penjelasan sederhana mengenai arti nilai.
- Label kategori hanya jika threshold telah disahkan.
- Ringkasan dan saran umum yang suportif.
- Disclaimer bahwa hasil bukan diagnosis klinis.
- Tombol lihat riwayat dan kembali ke beranda.

### Riwayat
- Daftar berdasarkan tanggal terbaru.
- Tampilkan nilai dan kategori jika tersedia.
- Empty state jika belum ada riwayat.
- Detail berisi jawaban dan hasil yang tersimpan.
- Jika hasil berasal dari data demo, beri label DEMO.

### Tentang
- Tujuan aplikasi.
- Penjelasan singkat metode Certainty Factor.
- Penjelasan instrumen dan tujuh dimensi sesuai sumber.
- Referensi penelitian yang digunakan.
- Batasan aplikasi dan disclaimer.

## 4. Interaksi dan aksesibilitas
- Tombol memiliki state normal, pressed, disabled, dan loading bila relevan.
- Berikan feedback saat penyimpanan berhasil/gagal.
- Jangan hanya mengandalkan warna untuk membedakan status.
- Gunakan label yang jelas untuk screen reader.
- Hindari animasi berlebihan.
- Pastikan layout tidak tertutup safe area/keyboard.

## 5. Bahasa
Gunakan Bahasa Indonesia yang ringkas dan mudah dimengerti. Gunakan istilah “identifikasi dini kecenderungan” atau “screening”. Hindari menyebut hasil sebagai diagnosis medis.
