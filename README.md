# README.md

# Sistem Pakar Identifikasi Dini Kecenderungan Kecanduan AI pada Generasi Z

Aplikasi berbasis **React Native** untuk melakukan skrining awal kecenderungan kecanduan Artificial Intelligence (AI) menggunakan metode **Certainty Factor (CF)** dan **Naive Bayes** sebagai lapisan probabilitas pemeringkatan kategori.

> **Disclaimer:** Aplikasi ini bukan alat diagnosis medis. Hasil hanya berupa skrining edukatif dan rekomendasi awal. Pengguna dengan indikasi kuat disarankan berkonsultasi dengan psikolog/tenaga profesional.

## Tujuan
- Mengidentifikasi gejala awal kecenderungan AI Addiction.
- Menghitung tingkat keyakinan berdasarkan jawaban pengguna.
- Menampilkan kategori dominan dan rekomendasi penanganan.
- Menyimpan riwayat skrining pengguna.
- Menjadi media edukasi digital bagi Generasi Z.

## Metode
1. **Certainty Factor (CF)**  
   Menghitung keyakinan pakar terhadap hubungan gejala dengan kategori adiksi.
2. **Naive Bayes**  
   Menghitung posterior probability tiap kategori berdasarkan pola jawaban pengguna.
3. **Hybrid Score**  
   Menggabungkan CF dan Naive Bayes untuk menentukan kategori dominan.

## Kategori Adiksi
Mengadaptasi AI Addiction Scale (AIAS-21):
1. Compulsive Use / Loss of Control
2. Craving
3. Tolerance
4. Withdrawal
5. Preoccupation / Salience
6. Continued Use Despite Harm
7. Functional Impairment

## Stack
- React Native + Expo
- TypeScript
- React Navigation
- Zustand / Context API
- AsyncStorage / SQLite
- React Native Chart Kit / Victory Native
- Expo Print / PDF
- Jest + React Native Testing Library
- ESLint + Prettier

## Struktur Folder
```text
src/
  components/
  screens/
  navigation/
  engine/
    certaintyFactor.ts
    naiveBayes.ts
    hybrid.ts
  data/
    knowledgeBase.ts
    recommendations.ts
  storage/
  types/
  utils/
docs/
```

## Menjalankan Proyek
```bash
npx create-expo-app ai-addiction-expert --template
cd ai-addiction-expert
npm install
npx expo start
```

## Alur Pengguna
1. Buka aplikasi.
2. Isi profil singkat.
3. Jawab 21 pertanyaan gejala.
4. Sistem menghitung CF + Naive Bayes.
5. Lihat hasil kategori dominan, skor, dan rekomendasi.
6. Simpan/unduh hasil.
7. Lihat riwayat skrining.

## Referensi Utama
Putera, B. R., & Nursakinah, B. (2025). Implementasi Sistem Pakar Diagnosa Artificial Intelligence Addiction Berbasis Web Menggunakan Metode Certainty Factor Studi Kasus HIMAGIRI UNS. *Jurnal Informatika Universitas Pamulang*, 10(4), 143–152.

## Lisensi
Untuk tugas akademik. Gunakan dengan sitasi yang sesuai.