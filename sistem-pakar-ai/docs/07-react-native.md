# 7. Spesifikasi React Native

## 7.1 Screen

| Screen | Fungsi |
|---|---|
| SplashScreen | Loading awal |
| HomeScreen | Pengantar dan mulai skrining |
| ProfileScreen | Nama, usia, gender opsional |
| DiagnosisScreen | Form 21 pertanyaan |
| ResultScreen | Hasil kategori dominan, skor, rekomendasi |
| HistoryScreen | Riwayat skrining |
| DetailHistoryScreen | Detail hasil lama |
| FAQScreen | Edukasi AI Addiction |
| AboutScreen | Info aplikasi dan disclaimer |
| SettingsScreen | Reset data, preferensi |

## 7.2 Komponen
- `LikertSelector`
- `QuestionCard`
- `ProgressBar`
- `ScoreBar`
- `CategoryRankingList`
- `RecommendationCard`
- `DisclaimerBanner`
- `HistoryItem`

## 7.3 State Management
Gunakan Zustand:
```ts
type AssessmentState = {
  answers: Record<string, number>;
  setAnswer: (code: string, value: number) => void;
  reset: () => void;
  calculate: () => Result;
};
```

## 7.4 Navigasi
```text
Home
 ├── Profile → Diagnosis → Result
 ├── History → Detail
 ├── FAQ
 ├── About
 └── Settings
```

## 7.5 Validasi Form
- Semua 21 pertanyaan wajib dijawab.
- Tampilkan progress.
- Cegah submit jika belum lengkap.
- Tampilkan konfirmasi sebelum reset.

## 7.6 Aksesibilitas
- Ukuran tombol minimal 44x44.
- Kontras warna memadai.
- Label teks jelas.
- Dukungan font scaling.

## 7.7 Output PDF
Gunakan `expo-print`.
Isi PDF:
- Identitas singkat.
- Tanggal.
- Skor CF, NB, hybrid.
- Kategori dominan.
- Rekomendasi.
- Disclaimer.