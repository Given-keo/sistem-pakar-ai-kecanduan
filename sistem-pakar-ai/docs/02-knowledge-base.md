# 2. Knowledge Base

## 2.1 Daftar Gejala

| Kode | Gejala |
|---|---|
| G01 | Apakah Anda sering menggunakan AI lebih lama dari yang direncanakan? |
| G02 | Apakah Anda pernah mencoba mengurangi penggunaan AI tetapi gagal? |
| G03 | Apakah Anda merasa kesulitan mengatur waktu penggunaan AI? |
| G04 | Apakah Anda merasa dorongan kuat untuk menggunakan AI ketika berhenti sebentar? |
| G05 | Apakah Anda sering memikirkan AI meskipun sedang ada hal lain yang harus dilakukan? |
| G06 | Apakah Anda menunggu-nunggu waktu berikutnya untuk bisa menggunakan AI? |
| G07 | Apakah Anda perlu menggunakan AI lebih sering atau lebih lama untuk merasa puas? |
| G08 | Apakah Anda mencari cara baru atau lebih kompleks dalam menggunakan AI karena tidak puas seperti dulu? |
| G09 | Apakah Anda semakin sering menggunakan AI dalam banyak aspek hidup Anda? |
| G10 | Apakah Anda merasa cemas atau gelisah ketika tidak bisa menggunakan AI? |
| G11 | Apakah Anda merasa jengkel jika terganggu saat menggunakan AI? |
| G12 | Apakah Anda merasa emosi tidak enak saat mencoba berhenti atau mengurangi AI? |
| G13 | Apakah Anda sering memikirkan AI ketika sedang tidak menggunakannya? |
| G14 | Apakah minat Anda terhadap AI mulai mengalahkan hobi atau minat lain? |
| G15 | Apakah Anda sering merencanakan hari berdasarkan kapan bisa menggunakan AI? |
| G16 | Apakah Anda tetap menggunakan AI meskipun sadar ada dampak negatif? |
| G17 | Apakah Anda pernah melewatkan tugas atau tanggung jawab karena sibuk dengan AI? |
| G18 | Apakah Anda tetap menggunakan AI meskipun tahu menimbulkan masalah? |
| G19 | Apakah penggunaan AI Anda mengganggu pekerjaan, sekolah, atau kehidupan sosial? |
| G20 | Apakah orang terdekat Anda khawatir dengan frekuensi penggunaan AI Anda? |
| G21 | Apakah produktivitas atau kinerja Anda menurun karena penggunaan AI berlebihan? |

## 2.2 Kategori Adiksi

| Kode | Kategori |
|---|---|
| P01 | Compulsive Use / Loss of Control |
| P02 | Craving |
| P03 | Tolerance |
| P04 | Withdrawal |
| P05 | Preoccupation / Salience |
| P06 | Continued Use Despite Harm |
| P07 | Functional Impairment |

## 2.3 Aturan dan Nilai CF Pakar

| No | Kode Gejala | CF Pakar | Kode Adiksi |
|---|---|---|---|
| 1 | G01 | 0.9 | P01 |
| 2 | G02 | 0.6 | P01 |
| 3 | G03 | 0.9 | P01 |
| 4 | G04 | 0.6 | P02 |
| 5 | G05 | 0.9 | P02 |
| 6 | G06 | 0.2 | P02 |
| 7 | G07 | 0.9 | P03 |
| 8 | G08 | 0.6 | P03 |
| 9 | G09 | 0.6 | P03 |
| 10 | G10 | 0.9 | P04 |
| 11 | G11 | 0.9 | P04 |
| 12 | G12 | 0.9 | P04 |
| 13 | G13 | 0.9 | P05 |
| 14 | G14 | 0.9 | P05 |
| 15 | G15 | 0.6 | P05 |
| 16 | G16 | 0.9 | P06 |
| 17 | G17 | 0.9 | P06 |
| 18 | G18 | 0.9 | P06 |
| 19 | G19 | 0.9 | P07 |
| 20 | G20 | 0.6 | P07 |
| 21 | G21 | 0.6 | P07 |

## 2.4 Skala Jawaban Pengguna

| Label | Nilai CF User |
|---|---|
| Tidak Yakin | 0.0 |
| Sedikit Yakin | 0.25 |
| Cukup Yakin | 0.50 |
| Yakin | 0.75 |
| Sangat Yakin | 1.00 |

Nilai dapat dikalibrasi ulang bersama pakar.

## 2.5 Knowledge Base JSON

```json
{
  "categories": [
    { "code": "P01", "name": "Compulsive Use / Loss of Control" },
    { "code": "P02", "name": "Craving" },
    { "code": "P03", "name": "Tolerance" },
    { "code": "P04", "name": "Withdrawal" },
    { "code": "P05", "name": "Preoccupation / Salience" },
    { "code": "P06", "name": "Continued Use Despite Harm" },
    { "code": "P07", "name": "Functional Impairment" }
  ],
  "symptoms": [
    { "code": "G01", "text": "Apakah Anda sering menggunakan AI lebih lama dari yang direncanakan?", "category": "P01", "cfPakar": 0.9 },
    { "code": "G02", "text": "Apakah Anda pernah mencoba mengurangi penggunaan AI tetapi gagal?", "category": "P01", "cfPakar": 0.6 },
    { "code": "G03", "text": "Apakah Anda merasa kesulitan mengatur waktu penggunaan AI?", "category": "P01", "cfPakar": 0.9 },
    { "code": "G04", "text": "Apakah Anda merasa dorongan kuat untuk menggunakan AI ketika berhenti sebentar?", "category": "P02", "cfPakar": 0.6 },
    { "code": "G05", "text": "Apakah Anda sering memikirkan AI meskipun sedang ada hal lain yang harus dilakukan?", "category": "P02", "cfPakar": 0.9 },
    { "code": "G06", "text": "Apakah Anda menunggu-nunggu waktu berikutnya untuk bisa menggunakan AI?", "category": "P02", "cfPakar": 0.2 },
    { "code": "G07", "text": "Apakah Anda perlu menggunakan AI lebih sering atau lebih lama untuk merasa puas?", "category": "P03", "cfPakar": 0.9 },
    { "code": "G08", "text": "Apakah Anda mencari cara baru atau lebih kompleks dalam menggunakan AI karena tidak puas seperti dulu?", "category": "P03", "cfPakar": 0.6 },
    { "code": "G09", "text": "Apakah Anda semakin sering menggunakan AI dalam banyak aspek hidup Anda?", "category": "P03", "cfPakar": 0.6 },
    { "code": "G10", "text": "Apakah Anda merasa cemas atau gelisah ketika tidak bisa menggunakan AI?", "category": "P04", "cfPakar": 0.9 },
    { "code": "G11", "text": "Apakah Anda merasa jengkel jika terganggu saat menggunakan AI?", "category": "P04", "cfPakar": 0.9 },
    { "code": "G12", "text": "Apakah Anda merasa emosi tidak enak saat mencoba berhenti atau mengurangi AI?", "category": "P04", "cfPakar": 0.9 },
    { "code": "G13", "text": "Apakah Anda sering memikirkan AI ketika sedang tidak menggunakannya?", "category": "P05", "cfPakar": 0.9 },
    { "code": "G14", "text": "Apakah minat Anda terhadap AI mulai mengalahkan hobi atau minat lain?", "category": "P05", "cfPakar": 0.9 },
    { "code": "G15", "text": "Apakah Anda sering merencanakan hari berdasarkan kapan bisa menggunakan AI?", "category": "P05", "cfPakar": 0.6 },
    { "code": "G16", "text": "Apakah Anda tetap menggunakan AI meskipun sadar ada dampak negatif?", "category": "P06", "cfPakar": 0.9 },
    { "code": "G17", "text": "Apakah Anda pernah melewatkan tugas atau tanggung jawab karena sibuk dengan AI?", "category": "P06", "cfPakar": 0.9 },
    { "code": "G18", "text": "Apakah Anda tetap menggunakan AI meskipun tahu menimbulkan masalah?", "category": "P06", "cfPakar": 0.9 },
    { "code": "G19", "text": "Apakah penggunaan AI Anda mengganggu pekerjaan, sekolah, atau kehidupan sosial?", "category": "P07", "cfPakar": 0.9 },
    { "code": "G20", "text": "Apakah orang terdekat Anda khawatir dengan frekuensi penggunaan AI Anda?", "category": "P07", "cfPakar": 0.6 },
    { "code": "G21", "text": "Apakah produktivitas atau kinerja Anda menurun karena penggunaan AI berlebihan?", "category": "P07", "cfPakar": 0.6 }
  ]
}
```