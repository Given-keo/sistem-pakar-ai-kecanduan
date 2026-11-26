# Spesifikasi Metode Certainty Factor

## 1. Tujuan
Mesin CF mengolah jawaban pengguna bersama bobot pakar untuk menghasilkan nilai keyakinan terhadap hipotesis/indikator yang telah ditentukan dalam knowledge base.

## 2. Notasi
- `H`: hipotesis.
- `E`: evidence/gejala.
- `CF[H]`: CF pakar untuk hubungan evidence dengan hipotesis.
- `CF[E]`: CF pengguna atas evidence.
- `CF[H,E]`: CF evidence terhadap hipotesis setelah mempertimbangkan keyakinan pengguna.

## 3. Formula dari dokumen acuan
### CF tunggal
```text
CF[H,E] = CF[H] * CF[E]
```

### Kombinasi dua CF positif
```text
CFcombine(CF1, CF2) = CF1 + CF2 * (1 - CF1)
```

Formula tersebut digunakan berurutan untuk mengombinasikan evidence positif yang mengarah ke hipotesis yang sama.

### Konversi ke persentase
```text
percentage = finalCF * 100
```

## 4. Ketentuan implementasi
1. Fungsi CF harus murni (pure function), terpisah dari React component, SQLite, dan navigasi.
2. Validasi nilai input sesuai rentang yang ditetapkan knowledge base.
3. Kombinasikan CF hanya untuk evidence yang mengarah pada hipotesis yang sama.
4. Jangan memakai formula positif untuk nilai CF negatif.
5. Jangan menganggap tujuh dimensi otomatis menjadi tujuh diagnosis terpisah. Definisi hipotesis dan agregasi harus ditetapkan peneliti/pakar.
6. Jangan menampilkan label rendah/sedang/tinggi sebelum ambang batas ditentukan.
7. Simpan versi knowledge base yang dipakai pada setiap hasil.

## 5. Pseudocode
```text
for each hypothesis H:
    evidenceValues = []

    for each answered evidence E related to H:
        expertCF = getExpertCF(H, E)
        userCF = getUserCF(answer(E))
        evidenceCF = expertCF * userCF
        append evidenceCF to evidenceValues

    if evidenceValues is empty:
        result[H] = null
    else:
        combined = evidenceValues[0]
        for each nextCF in evidenceValues[1:]:
            combined = combined + nextCF * (1 - combined)
        result[H] = combined
```

Pseudocode ini hanya berlaku untuk CF positif dan satu hipotesis. Definisi hasil akhir aplikasi harus ditetapkan sebelum implementasi final.

## 6. Contoh uji sintetis (bukan bobot penelitian)
Contoh berikut hanya untuk memeriksa implementasi formula:
- CF pakar = 0.8
- CF pengguna = 0.5
- CF evidence = 0.8 × 0.5 = 0.4
- Evidence positif kedua = 0.3
- Kombinasi = 0.4 + 0.3 × (1 − 0.4) = 0.58
- Persentase = 58%

Tandai contoh ini sebagai data demo di test dan dokumentasi. Jangan masukkan ke knowledge base produksi sebagai bobot pakar.

## 7. Unit test minimum
- CF tunggal menghasilkan perkalian yang benar.
- Kombinasi dua nilai positif menghasilkan hasil sesuai formula.
- Kombinasi berulang berjalan sesuai urutan.
- Nilai kosong ditangani sesuai kontrak fungsi.
- Nilai di luar rentang ditolak atau ditangani sesuai validasi.
- CF tidak tercampur antarhipotesis.
- Hasil akhir dikonversi ke persentase dengan benar.
