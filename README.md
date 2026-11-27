# AI Awareness

Aplikasi mobile screening edukatif untuk membantu Generasi Z merefleksikan pola penggunaan AI. Dibangun dengan Expo SDK 58, React Native, TypeScript, Expo Router, dan SQLite lokal. Tidak ada akun, backend, cloud sync, atau pengiriman data ke pihak ketiga.

> **PENTING — data DEMO.** Aplikasi ini **bukan** AIAS-21 resmi. Seluruh 21 butir pertanyaan, skala frekuensi, tujuh dimensi, hipotesis, dan bobot Certainty Factor (CF) di dalam aplikasi adalah **data sintetis berlabel DEMO** (`DEMO-1.0.0`) untuk pengembangan dan pengujian. Data tersebut belum divalidasi dan tidak boleh dipakai sebagai hasil penelitian, diagnosis, atau klaim klinis. Lihat [`sistem-pakar-ai/OPEN_QUESTIONS.md`](sistem-pakar-ai/OPEN_QUESTIONS.md).

## Fitur MVP

- **Beranda** dengan penjelasan singkat, alur, dan disclaimer.
- **Kuesioner** 21 butir demo, satu pertanyaan per layar, progres, validasi jawaban, dan state loading/error.
- **Hasil** berupa persentase CF, tanpa label rendah/sedang/tinggi karena ambang kategori belum disahkan.
- **Riwayat** tersimpan di SQLite, lengkap dengan detail jawaban dan snapshot nilai CF saat sesi dikerjakan.
- **Tentang** berisi formula CF, daftar dimensi, batasan, dan informasi privasi.
- Dukungan mode terang/gelap dan layout responsif untuk web.

## Metode Certainty Factor

Implementasi berada di [`src/features/screening/services/certaintyFactor.ts`](src/features/screening/services/certaintyFactor.ts) dan bebas dari dependensi React, Expo, maupun database.

```text
CF[H,E]      = CF[H] × CF[E]
CFgabung     = CF1 + CF2 × (1 − CF1)
Persentase   = CF akhir × 100
```

Aturan implementasi:

- CF tunggal dan CF pakar divalidasi harus berupa angka berhingga pada rentang `0–1`.
- Nilai negatif **ditolak** dengan error khusus, karena dokumen sumber hanya mendefinisikan kombinasi untuk CF positif.
- Evidence dikelompokkan per hipotesis; evidence dari hipotesis berbeda tidak pernah dicampur.
- Kombinasi dilakukan berurutan untuk seluruh evidence positif pada hipotesis yang sama.
- Bila knowledge base memiliki lebih dari satu hipotesis, aplikasi tidak mengarang nilai akhir gabungan (`overallCf = null`) sampai aturan agregasi disahkan peneliti.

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
      services/                # CF engine + evaluasi screening
    history/hooks/             # Pemuat riwayat
  shared/
    components/                # Tombol, kartu, badge, state view, dll.
    database/                  # Schema, migrasi/seeding, repository
    types/                     # Tipe domain
    utils/                     # Format tanggal/persentase, error
  constants/theme.ts           # Design token
tests/                         # Vitest: CF, service, knowledge base, SQLite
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

## Database lokal

- Nama database: `ai-awareness.db` (`src/shared/database/schema.ts`).
- Schema dibuat dan knowledge base demo di-seed saat aplikasi pertama kali dibuka (`src/shared/database/migrate.ts`).
- Tabel `app_metadata` menyimpan versi knowledge base yang aktif. Bila versi berubah, seeding diulang otomatis walaupun `DATABASE_VERSION` tidak dinaikkan.
- Seeding bersifat idempotent menggunakan `ON CONFLICT` berdasarkan kode stabil.
- Tabel: `dimensions`, `symptoms`, `answer_options`, `rules`, `diagnosis_history`, `diagnosis_answers`.
- Sesi disimpan dalam satu transaksi. Teks pertanyaan, label jawaban, CF pengguna, dan CF pakar disimpan sebagai snapshot agar riwayat lama tetap terbaca ketika knowledge base diperbarui.
- `category_result` sengaja dibiarkan `NULL` karena ambang kategori belum ditetapkan.

## Pengujian

40 unit test berjalan dengan Vitest. Test database memakai `sql.js` (dev-only) sebagai SQLite in-memory sehingga migrasi, pengecekan versi knowledge base, seeding, penyimpanan, dan pembacaan riwayat diuji tanpa emulator.

Cakupan:

- Perkalian CF evidence, kombinasi positif, konversi persentase, penolakan CF negatif/out-of-range, dan pemisahan hipotesis.
- Evaluasi screening: urutan pertanyaan, jawaban tidak lengkap, opsi tidak dikenal, aturan ganda/kurang, dan multi-hipotesis.
- Integritas knowledge base demo: 21 butir, 7 dimensi, 3 butir per dimensi, satu aturan per butir.
- Migrasi idempotent, deteksi perubahan versi knowledge base, seeding, save/list/detail riwayat, dan snapshot riwayat.
- Opsi jawaban ikut ditandai sebagai data demo, dan hasil multi-hipotesis tidak diisi dengan kode hipotesis rekaan.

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

- Tidak menampilkan kategori risiko karena ambang belum disahkan.
- Tidak mengklaim validitas, akurasi, atau kemampuan diagnosis.
- Tidak ada fitur hapus riwayat, ekspor, atau backup pada MVP.
- Tidak ada autentikasi, sinkronisasi, atau backend.

Pertanyaan ilmiah dan produk yang masih terbuka dicatat di [`sistem-pakar-ai/OPEN_QUESTIONS.md`](sistem-pakar-ai/OPEN_QUESTIONS.md).
