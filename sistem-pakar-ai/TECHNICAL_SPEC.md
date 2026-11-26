# Technical Specification

## 1. Stack
- React Native + Expo.
- TypeScript.
- Expo Router.
- SQLite lokal melalui integrasi Expo yang kompatibel dengan SDK proyek.
- React hooks untuk state lokal.
- Unit test menggunakan tool yang kompatibel dengan setup Expo/TypeScript yang dipilih agent.

Agent harus memeriksa versi Expo dan memasang dependency dengan `npx expo install` jika sesuai. Hindari memasang versi paket secara acak.

## 2. Arsitektur
Gunakan Feature-First Architecture. `app/` berisi route Expo Router; `src/` berisi domain dan implementasi fitur.

```text
project-root/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── history.tsx
│   │   └── about.tsx
│   ├── diagnosis/
│   │   ├── questionnaire.tsx
│   │   └── result.tsx
│   └── _layout.tsx
├── src/
│   ├── features/
│   │   ├── diagnosis/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   │   └── certaintyFactor.ts
│   │   │   └── data/
│   │   │       └── knowledgeBase.ts
│   │   └── history/
│   │       ├── components/
│   │       └── hooks/
│   ├── shared/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── database/
│   │   │   ├── db.ts
│   │   │   ├── schema.ts
│   │   │   └── repositories/
│   │   └── types/
│   └── utils/
├── assets/
├── tests/
├── app.json
├── package.json
└── tsconfig.json
```

Struktur dapat disesuaikan bila proyek yang sudah ada memiliki konvensi yang baik. Jangan memindahkan atau menghapus file tanpa memeriksa dampaknya.

## 3. Batas tanggung jawab
- `app/`: route dan layout.
- `features/diagnosis/components`: komponen khusus kuesioner/hasil.
- `features/diagnosis/services`: perhitungan CF murni, tanpa dependensi UI.
- `features/diagnosis/data`: knowledge base yang dapat diganti dengan data resmi.
- `features/history`: tampilan dan logika riwayat.
- `shared/database`: inisialisasi, schema, migrasi, repository SQLite.
- `shared/types`: tipe domain.
- `shared/components`: Button, Card, Progress, EmptyState, dan komponen generik.
- `constants`: tema, spacing, dan konfigurasi umum.

## 4. Model domain minimum
- `Dimension`: kode dan nama dimensi.
- `Symptom` atau `Question`: kode, teks, dimensi, urutan, status aktif, sumber.
- `AnswerOption`: label pilihan dan nilai CF pengguna.
- `ExpertRule`: referensi gejala/hipotesis dan CF pakar.
- `DiagnosisSession`: waktu pengerjaan dan versi knowledge base.
- `DiagnosisAnswer`: jawaban per pertanyaan.
- `DiagnosisResult`: CF akhir, persentase, label (nullable jika belum ditetapkan).

Gunakan nama `screening` atau `assessment` pada UI bila lebih tepat untuk menghindari kesan diagnosis klinis.

## 5. Prinsip implementasi
- Pisahkan domain logic dari persistence dan UI.
- Buat repository untuk akses data.
- Inisialisasi database sekali dan tangani lifecycle dengan benar.
- Gunakan migrasi/versioning schema.
- Gunakan foreign key dan aktifkan dukungan foreign key SQLite.
- Gunakan parameter binding pada query.
- Gunakan transaksi untuk menyimpan sesi, jawaban, dan hasil sebagai satu unit.
- Buat fungsi format tanggal/persentase terpisah.
- Pastikan semua akses data asynchronous ditangani dengan loading/error state.

## 6. Kualitas kode
- TypeScript strict.
- Hindari `any`; jika terpaksa, beri alasan.
- Nama fungsi dan variabel deskriptif.
- Komentar menjelaskan alasan, bukan mengulang kode.
- Tidak ada secret/API key karena MVP tidak memakai backend.
- Tidak ada ketergantungan jaringan untuk fitur inti.

## 7. Verifikasi
Sediakan perintah script yang sesuai untuk:
- lint
- typecheck
- test
- start Expo

Jalankan pemeriksaan yang benar-benar tersedia di repository. Laporkan hasil aktual.
