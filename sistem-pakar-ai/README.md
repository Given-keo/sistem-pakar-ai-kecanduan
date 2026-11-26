# Dokumentasi Proyek — Sistem Pakar Identifikasi Dini Kecenderungan Kecanduan AI

## Gambaran
Aplikasi mobile berbasis React Native untuk membantu pengguna Generasi Z melakukan identifikasi dini kecenderungan penggunaan Artificial Intelligence (AI) yang bermasalah. Sistem menggunakan metode **Certainty Factor (CF)** dan menyimpan data secara lokal menggunakan SQLite.

## Dokumen dalam paket
- `PROMPT.md` — instruksi utama yang diberikan kepada AI Agent.
- `PRD.md` — kebutuhan produk, pengguna, fitur, dan ruang lingkup.
- `TECHNICAL_SPEC.md` — stack, arsitektur, struktur folder, dan standar implementasi.
- `DATABASE.md` — rancangan tabel SQLite dan aturan penyimpanan.
- `CERTAINTY_FACTOR.md` — konsep, input, formula, dan ketentuan implementasi CF.
- `UI_UX_SPEC.md` — alur layar dan pedoman antarmuka.
- `IMPLEMENTATION_PLAN.md` — urutan pengerjaan dan kriteria penerimaan.
- `OPEN_QUESTIONS.md` — keputusan yang belum tersedia dalam sumber dan tidak boleh ditebak oleh agent.

## Cara menggunakan
1. Ekstrak paket ini ke folder proyek.
2. Berikan `PROMPT.md` kepada AI Agent.
3. Minta agent membaca seluruh dokumen Markdown sebelum mengubah atau membuat kode.
4. Minta agent mengerjakan secara bertahap sesuai `IMPLEMENTATION_PLAN.md`.
5. Tinjau bagian `OPEN_QUESTIONS.md` sebelum aplikasi dianggap siap digunakan atau hasilnya dipakai untuk penelitian.

## Catatan penting
Dokumen sumber memberikan arah topik, tujuh dimensi AIAS-21, contoh skema SQLite, dan formula CF. Namun, dokumen tersebut belum memberikan daftar 21 butir pertanyaan resmi, pemetaan butir ke gejala, bobot CF pakar, ambang kategori hasil, atau validasi pakar. Agent **tidak boleh mengarang data ilmiah tersebut**. Gunakan placeholder/data dummy yang diberi label jelas sampai data resmi ditetapkan.

Aplikasi ini adalah alat identifikasi/screening edukatif, bukan alat diagnosis klinis dan bukan pengganti konsultasi profesional.
