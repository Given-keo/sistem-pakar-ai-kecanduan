# 1. Ruang Lingkup dan Batasan

## 1.1 Latar Belakang
Penggunaan AI seperti ChatGPT, Gemini, dan工具 AI lainnya meningkat pesat di kalangan mahasiswa/Generasi Z. Penggunaan berlebihan berpotensi menimbulkan:
- penurunan berpikir kritis,
- ketergantungan dalam menyelesaikan tugas,
- gangguan kontrol diri,
- dampak pada akademik dan sosial.

## 1.2 Tujuan Sistem
Membangun aplikasi React Native yang mampu:
1. Menampilkan 21 gejala adiksi AI.
2. Menerima tingkat keyakinan pengguna.
3. Menghitung CF tiap gejala dan kategori.
4. Menghitung Naive Bayes posterior tiap kategori.
5. Menggabungkan skor CF dan Naive Bayes.
6. Menampilkan kategori dominan dan rekomendasi.
7. Menyimpan riwayat skrining.

## 1.3 Batasan
- Skrining bukan diagnosis klinis.
- Data knowledge base berasal dari adaptasi AIAS-21 dan wawancara pakar pada jurnal acuan.
- Bobot CF pakar menggunakan tabel jurnal.
- Naive Bayes menggunakan pendekatan pseudo-likelihood dari bobot pakar karena data training terbatas.
- Aplikasi bersifat edukatif dan preventif.

## 1.4 Pengguna
- Generasi Z / mahasiswa.
- Admin/pakar untuk memperbarui knowledge base di masa depan.
- Peneliti untuk evaluasi akurasi.

## 1.5 Output
- Kategori adiksi dominan.
- Nilai CF total.
- Nilai posterior Naive Bayes.
- Hybrid score.
- Tingkat kecenderungan: Rendah / Sedang / Tinggi.
- Rekomendasi tindakan.
- Riwayat skrining.