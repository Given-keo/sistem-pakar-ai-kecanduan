# 4. Arsitektur Sistem

## 4.1 Arsitektur MVP
```text
React Native App
  ├── UI Screens
  ├── State Management
  ├── Local Storage
  └── Expert System Engine
        ├── Certainty Factor
        ├── Naive Bayes
        └── Hybrid Ranker
```

Knowledge base disimpan sebagai file JSON/TypeScript di aplikasi. Riwayat disimpan di AsyncStorage/SQLite.

## 4.2 Arsitektur Pengembangan
```text
Mobile App → Optional API → Database
                │
                └── Admin/Pakar dapat memperbarui knowledge base
```

## 4.3 Komponen Utama
| Komponen | Fungsi |
|---|---|
| `knowledgeBase.ts` | Data gejala, kategori, CF pakar |
| `certaintyFactor.ts` | Perhitungan CF |
| `naiveBayes.ts` | Perhitungan posterior |
| `hybrid.ts` | Penggabungan skor |
| `recommendations.ts` | Rekomendasi per kategori |
| `assessmentStorage.ts` | Simpan riwayat |
| `DiagnosisScreen` | Form pertanyaan |
| `ResultScreen` | Hasil dan rekomendasi |
| `HistoryScreen` | Riwayat skrining |

## 4.4 Alur Data
1. Pengguna mengisi profil.
2. Pengguna menjawab 21 gejala.
3. Engine menghitung `CF_evidence`.
4. Engine menggabungkan CF per kategori.
5. Engine menghitung Naive Bayes posterior.
6. Engine menghitung hybrid score.
7. Sistem memilih kategori dominan.
8. Sistem menampilkan hasil dan rekomendasi.
9. Hasil disimpan ke riwayat.

## 4.5 Non-Functional Requirements
- Responsif dan mobile-friendly.
- Waktu perhitungan < 1 detik.
- Dapat digunakan offline untuk MVP.
- Data pengguna tidak dibagikan tanpa izin.
- Aksesibel: font jelas, tombol besar, kontras cukup.