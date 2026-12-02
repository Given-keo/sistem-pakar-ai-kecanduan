# AI Awareness

Aplikasi mobile screening edukatif untuk membantu Generasi Z merefleksikan pola penggunaan AI. Dibangun dengan Expo SDK 58, React Native, TypeScript, Expo Router, SQLite lokal, dan client Supabase read-only (scaffold knowledge base). Tidak ada akun atau pengiriman jawaban pengguna ke cloud pada MVP.

> **PENTING — data DEMO.** Aplikasi ini **bukan** AIAS-21 resmi. Seluruh 21 butir pertanyaan, skala frekuensi, tujuh dimensi, hipotesis, dan bobot Certainty Factor (CF) di dalam aplikasi adalah **data sintetis berlabel DEMO** (`DEMO-1.1.0`) untuk pengembangan dan pengujian. Data tersebut belum divalidasi dan tidak boleh dipakai sebagai hasil penelitian, diagnosis, atau klaim klinis. Lihat [`sistem-pakar-ai/OPEN_QUESTIONS.md`](sistem-pakar-ai/OPEN_QUESTIONS.md).

## Fitur MVP

- **Beranda** dengan penjelasan singkat, alur, dan disclaimer.
- **Kuesioner** 21 butir demo, satu pertanyaan per layar, progres, validasi jawaban, dan state loading/error.
- **Hasil** berupa hipotesis terpilih, posterior Naive Bayes, CF, rata-rata Likert, dan kategori adaptasi AIDep-22 berlabel DEMO.
- **Riwayat** tersimpan di SQLite, lengkap dengan detail jawaban dan snapshot seluruh nilai saat sesi dikerjakan.
- **Tentang** berisi alur hybrid NB → CF, daftar dimensi, batasan, dan informasi privasi.
- Dukungan mode terang/gelap dan layout responsif untuk web.

## Metode hybrid: Naive Bayes → Certainty Factor

Keputusan desain lengkap ada di [`sistem-pakar-ai/HYBRID_INFERENCE.md`](sistem-pakar-ai/HYBRID_INFERENCE.md). Implementasi service berada di `src/features/screening/services/naiveBayes.ts`, `certaintyFactor.ts`, dan `screeningService.ts`, bebas dari dependensi React, Expo, maupun database.

```text
P(H|E)       = P(H) × ∏ P(Ei|H) / Σk [P(Hk) × ∏ P(Ei|Hk)]
CF[H,Ei]     = CF pakar × CF user
CFgabung     = CF1 + CF2 × (1 − CF1)
Kategori     = mean Likert 1–5 → Rendah / Sedang / Tinggi (adaptasi AIDep-22, DEMO)
```

- NB memilih hipotesis `H*` dengan posterior terbesar; CF lalu mengukur keyakinan **hanya** untuk evidence yang mengarah ke `H*`. Keduanya tidak dijumlahkan.
- Prior seragam dan likelihood = `cfExpert` adalah placeholder DEMO karena data latih berlabel belum ada.
- Kelima jurnal yang ada adalah landasan CF/instrumen, bukan hybrid. Referensi hybrid berada di domain lain dan tidak dipakai sebagai klaim akurasi.
- CF tunggal dan CF pakar divalidasi pada rentang `0–1`; nilai negatif ditolak.
- Evidence dari hipotesis berbeda tidak pernah dicampur.
- Karena knowledge base demo hanya punya satu hipotesis, posterior NB selalu 100% — ini keterbatasan demo, bukan bukti akurasi.

## Struktur proyek

```text
src/
  app/                         # Route Expo Router
    (tabs)/                    # Beranda, Riwayat, Tentang
    screening/                 # Kuesioner dan hasil
    history/[id].tsx           # Detail riwayat
  features/
    screening/
      components/              # Komponen kuesioner
      data/knowledgeBase.ts    # Knowledge base DEMO
      hooks/                   # Pemuat data screening
      services/                # Mesin NB + CF + orkestrasi screening
    history/hooks/             # Pemuat riwayat
  shared/
    components/                # Tombol, kartu, badge, state view, dll.
    database/                  # Schema, migrasi/seeding, repository, metadata, client + fetch Supabase
    types/                     # Tipe domain
    utils/                     # Format tanggal/persentase, error
  constants/theme.ts           # Design token
tests/                         # Vitest: NB, CF, kategori, service, knowledge base, SQLite
```

## Menjalankan

Prasyarat: Node.js dan npm.

```bash
npm install
npx expo start          # pilih Android, iOS, atau web
```

Perintah kualitas:

```bash
npm run lint            # ESLint (eslint-config-expo)
npm run typecheck       # tsc --noEmit
npm run test            # Vitest, sekali jalan
npm run test:watch      # Vitest watch mode
npx expo export --platform web
npx expo-doctor
```

Di PowerShell Windows, gunakan `npm.cmd`/`npx.cmd` bila skrip `npm.ps1` diblokir.

### Menghubungkan Supabase (opsional)

1. Buat project di Supabase, lalu buka **SQL Editor**.
2. Jalankan isi `supabase/migrations/0001_knowledge_base.sql` (tabel + RLS `SELECT`-only), lalu `supabase/seed.sql` (data DEMO).
3. Salin `.env.example` menjadi `.env.local` dan isi URL serta publishable key dari dashboard.
4. Mulai ulang `npx expo start`. Aplikasi mengambil knowledge base saat startup dan menyimpannya ke cache lokal.

Tanpa langkah di atas, aplikasi tetap memakai knowledge base DEMO yang di-seed dari bundle.

## Database: SQLite lokal + Supabase

- **Supabase** menyimpan knowledge base (`dimensions`, `symptoms`, `answer_options`, `rules`, `hypotheses`, `instrument_metadata`) dengan RLS `SELECT`-only untuk klien. SQL siap pakai ada di `supabase/migrations/0001_knowledge_base.sql` dan `supabase/seed.sql` (seed berisi data **DEMO**, bukan instrumen resmi).
- Konfigurasi: salin `.env.example` ke `.env.local` lalu isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Jangan pernah menaruh `service_role` di aplikasi.
- Saat startup, aplikasi menjalankan migrasi lokal lalu mencoba sinkronisasi knowledge base Supabase secara read-only (`src/shared/database/remoteKnowledgeBase.ts`). Payload divalidasi sebelum ditulis ke cache; jika gagal/timeout/offline/env absen, cache lokal terakhir tetap dipakai.
- `getSupabaseClient()` mengembalikan `null` bila env var absen, sehingga aplikasi tetap berjalan tanpa Supabase.
- Jawaban tidak dikirim ke Supabase pada MVP.
- Nama database lokal: `ai-awareness.db` (`src/shared/database/schema.ts`).
- Schema dibuat dan knowledge base demo di-seed saat aplikasi pertama kali dibuka (`src/shared/database/migrate.ts`).
- Tabel `app_metadata` menyimpan versi knowledge base aktif, sumbernya (`bundled`/`supabase`), dan metadata instrumen dalam JSON. Bila versi berubah pada cache bundled, seeding diulang; cache Supabase tidak ditimpa oleh seed bundled saat migrasi.
- Seeding bersifat idempotent menggunakan `ON CONFLICT` berdasarkan kode stabil.
- Tabel lokal: cache `dimensions`, `symptoms`, `answer_options`, `rules`, `hypotheses`, serta `diagnosis_history`, `diagnosis_answers`. Metadata instrumen disimpan sebagai JSON di `app_metadata`.
- Sesi disimpan dalam satu transaksi. Teks pertanyaan, label jawaban, CF pengguna, skor Likert, dan kode hipotesis disimpan sebagai snapshot agar riwayat lama tetap terbaca.
- `diagnosis_history` menyimpan `nb_hypothesis_code`, `nb_posterior`, `cf_result`, `likert_mean`, dan `category_result` (adaptasi AIDep-22, DEMO).

## Pengujian

56 unit test berjalan dengan Vitest. Test database memakai `sql.js` (dev-only) sebagai SQLite in-memory sehingga migrasi, pengecekan versi knowledge base, seeding, penyimpanan, pembacaan riwayat, validasi payload Supabase, dan penulisan cache diuji tanpa emulator.

Cakupan:

- Perkalian CF evidence, kombinasi positif, konversi persentase, penolakan CF negatif/out-of-range, dan pemisahan hipotesis.
- Naive Bayes: prior dari knowledge base bila tersedia (jika tidak, prior seragam DEMO), likelihood dari `cfExpert`, normalisasi posterior, pemilihan `H*`, pengecualian jawaban `cfUser = 0`, dan fallback prior saat semua likelihood nol.
- Kategori AIDep-22 adaptasi: batas 2,49 / 2,50 / 3,49 / 3,50 dan nilai di luar rentang Likert.
- Evaluasi screening: urutan pertanyaan, jawaban tidak lengkap, opsi tidak dikenal, aturan ganda/kurang, seleksi hipotesis NB, CF hanya untuk `H*`, dan `likertMean`.
- Integritas knowledge base demo: 21 butir, 7 dimensi, 3 butir per dimensi, satu aturan per butir.
- Migrasi idempotent, deteksi perubahan versi knowledge base, seeding, save/list/detail riwayat, dan snapshot riwayat (termasuk `nb_hypothesis_code`, `nb_posterior`, `likert_mean`, `category_result`, serta `likert_score`/`hypothesis_code` per jawaban).
- Opsi jawaban ikut ditandai sebagai data demo, dan kode hipotesis pada riwayat berasal dari hasil seleksi NB, bukan rekaan.
- Supabase: payload lengkap diterima, payload rusak/cf di luar rentang/relasi tidak valid ditolak, cache remote menimpa cache lama tanpa merusak riwayat, dan gejala yang hilang dinonaktifkan.

## Catatan web

Web memakai output SPA (`web.output: "single"`). `expo-sqlite` di web memerlukan WebAssembly dan header `Cross-Origin-Embedder-Policy: credentialless` serta `Cross-Origin-Opener-Policy: same-origin`; keduanya dikonfigurasi di `metro.config.js` (dev server) dan plugin `expo-router` pada `app.json` (EAS Hosting). Saat men-deploy folder `dist`, host statis juga **wajib** mengirim kedua header tersebut agar SQLite web berfungsi. `public/_headers` menyediakan header itu untuk host yang mendukung format Netlify/Cloudflare Pages; untuk host lain, konfigurasikan setara di server atau CDN. Verifikasi di `https://` atau `localhost` bahwa `crossOriginIsolated === true`, `SharedArrayBuffer` tersedia, dan aset WASM termuat.

### Error `createSyncAccessHandle` / "Access Handles cannot be created"

Ini bukan kerusakan data aplikasi. Backend OPFS `expo-sqlite` di web hanya mengizinkan **satu tab/jendela per alamat aplikasi** membuka file database yang sama. Jika dua tab `localhost:8081` terbuka, tab kedua gagal saat aplikasi disiapkan.

Cara memulihkan:

1. Tutup semua tab/jendela browser lain yang masih membuka aplikasi di origin yang sama (termasuk tab lama dari sesi development sebelumnya).
2. Tunggu beberapa detik, lalu muat ulang tab yang tersisa (`Ctrl+R`) atau tekan `r` di terminal Expo.
3. Jika masih gagal, hentikan dev server (`Ctrl+C`), jalankan `npx.cmd expo start --clear`, lalu buka **satu tab saja**.
4. Sebagai alternatif, jalankan di Expo Go / emulator (`a` atau `i`) yang tidak memiliki batasan OPFS ini.

Sinkronisasi antar-tab belum didukung `expo-sqlite`; lihat [expo/expo#36835](https://github.com/expo/expo/issues/36835).

## Build EAS

`eas.json` menyediakan dua profil: `preview` (distribusi internal, APK Android dan simulator iOS) serta `production`. Proyek ini memakai npm, sehingga jalankan misalnya:

```bash
npx eas-cli@latest build --profile preview --platform android
```

Pada proyek berbasis bun, gunakan `bunx eas-cli` menggantikan `npx eas-cli@latest`. Build memerlukan akun Expo dan login terlebih dahulu; tidak ada build native lokal dalam repositori ini.

## Batasan yang disengaja

- Kategori hanya berupa adaptasi AIDep-22 pada butir demo dan selalu ditandai DEMO; bukan skor resmi maupun hasil tervalidasi.
- Tidak mengklaim validitas, akurasi, atau kemampuan diagnosis.
- Tidak ada fitur hapus riwayat, ekspor, atau backup pada MVP.
- Tidak ada autentikasi; jawaban tidak disinkronisasi ke Supabase pada MVP.

Pertanyaan ilmiah dan produk yang masih terbuka dicatat di [`sistem-pakar-ai/OPEN_QUESTIONS.md`](sistem-pakar-ai/OPEN_QUESTIONS.md).
