# Open Questions — Wajib Diputuskan Sebelum Rilis Penelitian

Dokumen acuan belum menjelaskan hal-hal berikut. AI Agent tidak boleh mengarang jawabannya.

## Instrumen dan konten
- [ ] Apakah penelitian akan menggunakan AIAS-21 versi asli, versi terjemahan tervalidasi, atau adaptasi tertentu?
- [ ] Di mana teks 21 butir resmi yang boleh digunakan dan bagaimana izin/persyaratan penggunaannya?
- [ ] Apakah setiap butir dipetakan ke satu atau lebih dari tujuh dimensi? Apa pemetaan resminya?
- [ ] Apakah pilihan jawaban mengikuti skala AIAS-21 atau skala frekuensi lain? Apa label dan skornya?

## Knowledge base dan CF
- [ ] Siapa pakar yang menetapkan CF pakar?
- [ ] Apa daftar hipotesis/kelas hasil yang akan dihitung?
- [ ] Berapa CF pakar untuk setiap relasi gejala–hipotesis dan apa dasar penetapannya?
- [ ] Apakah seluruh evidence bernilai positif? Jika ada CF negatif, formula kombinasi apa yang akan digunakan?
- [ ] Bagaimana hasil beberapa dimensi diagregasi menjadi satu nilai akhir (jika memang diperlukan)?
- [ ] Apa ambang kategori rendah/sedang/tinggi dan siapa yang mengesahkannya?
- [ ] Bagaimana penanganan jawaban kosong/tidak relevan?

## Penelitian dan evaluasi
- [ ] Bagaimana validasi instrumen dilakukan?
- [ ] Bagaimana pengujian sistem/akurasi akan dilakukan dan terhadap data pembanding apa?
- [ ] Apakah penelitian memerlukan persetujuan etik atau prosedur informed consent?
- [ ] Apakah hasil hanya untuk edukasi/skrining atau ada tindak lanjut yang ditetapkan peneliti?

## Produk
- [ ] Apakah nama aplikasi final sudah ditentukan?
- [ ] Apakah aplikasi hanya ditujukan untuk Android atau juga iOS?
- [ ] Apakah pengguna boleh menghapus satu atau seluruh riwayat?
- [ ] Apakah fitur ekspor/backup dibutuhkan di luar MVP?

## Keputusan sementara
Sebelum jawaban tersedia:
- Gunakan data demo sintetis hanya untuk pengembangan dan testing.
- Jangan mengeluarkan label risiko yang seolah-olah tervalidasi.
- Jangan menyatakan aplikasi dapat mendiagnosis kecanduan AI.
- Jangan memasukkan teks pertanyaan buatan sebagai AIAS-21 resmi.

## Status implementasi MVP (DEMO-1.0.0)
Catatan ini bukan jawaban atas pertanyaan di atas; hanya mendokumentasikan placeholder yang benar-benar dipakai kode.

- 21 butir sintetis berlabel `DEMO-CU/CR/TO/WD/PR/CH/FI-01..03`, tiga butir per dimensi.
- Skala frekuensi demo lima titik: Tidak pernah `0`, Jarang `0,25`, Kadang-kadang `0,5`, Sering `0,75`, Hampir selalu `1`.
- Satu hipotesis demo `AI_USE_RISK_DEMO` dengan tepat satu aturan CF sintetis per butir (rentang `0,55–0,75`).
- Semua CF yang dihitung bersifat positif. CF negatif ditolak oleh mesin CF dan tidak dapat dikombinasikan.
- Karena hanya ada satu hipotesis, nilai akhir sesi sama dengan CF hipotesis tersebut. Jika kelak ada beberapa hipotesis, aplikasi tidak menghitung nilai akhir gabungan sampai aturan agregasi disahkan.
- `category_result` selalu `NULL`; tidak ada ambang rendah/sedang/tinggi di kode.
- Semua butir, opsi, dan aturan ditandai `isDemo`/`DEMO` di database dan UI.
