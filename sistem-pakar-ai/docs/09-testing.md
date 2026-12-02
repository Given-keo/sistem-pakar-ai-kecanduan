# 9. Rencana Pengujian

## 9.1 Unit Test
| Test | Skenario | Expected |
|---|---|---|
| CF combine | CF1=0.6, CF2=0.9 | 0.96 |
| CF evidence | CF_pakar=0.9, CF_user=1.0 | 0.9 |
| CF evidence | CF_pakar=0.6, CF_user=0.5 | 0.3 |
| NB posterior | Semua jawaban 0 | Prior uniform |
| Hybrid | CF=0.8, NB=0.5, λ=0.6 | 0.68 |
| Level | Hybrid 0.35 | Rendah |
| Level | Hybrid 0.55 | Sedang |
| Level | Hybrid 0.75 | Tinggi |

## 9.2 Black Box Testing
| Fitur | Input | Output |
|---|---|---|
| Mulai skrining | Tekan tombol mulai | Form tampil |
| Jawab pertanyaan | Pilih Likert | Nilai tersimpan |
| Submit belum lengkap | 20 jawaban | Peringatan |
| Submit lengkap | 21 jawaban | Hasil tampil |
| Simpan riwayat | Selesai skrining | Riwayat bertambah |
| Unduh PDF | Tekan unduh | File PDF terbentuk |

## 9.3 White Box Testing
- Cek cabang `cfCombine` untuk nilai positif, negatif, campuran.
- Cek normalisasi Naive Bayes.
- Cek pembagian nol.
- Cek kategori tanpa gejala.
- Cek semua jawaban nol.

## 9.4 Validasi Pakar
Target mengikuti jurnal: tingkat kesesuaian dengan pakar sekitar **94,5%**. Lakukan uji sampel hasil sistem vs penilaian pakar.

## 9.5 Uji Usability
- 5–10 responden.
- Ukur waktu pengisian.
- Ukur pemahaman hasil.
- Kumpulkan feedback tampilan dan rekomendasi.