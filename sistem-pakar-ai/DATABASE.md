# Rancangan Database SQLite

## 1. Prinsip
SQLite digunakan untuk menyimpan knowledge base dan riwayat secara lokal. Skema berikut adalah rancangan awal yang lebih terstruktur dari contoh pada dokumen acuan. Agent boleh menyesuaikan detail teknis, tetapi harus menjaga kebutuhan dan tidak memasukkan data ilmiah rekaan.

## 2. Tabel yang disarankan

### `dimensions`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK | ID internal |
| code | TEXT UNIQUE NOT NULL | Kode dimensi |
| name | TEXT NOT NULL | Nama dimensi |

### `symptoms`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK | ID internal |
| code | TEXT UNIQUE NOT NULL | Contoh format G01 |
| question_text | TEXT NOT NULL | Teks pertanyaan yang telah disetujui |
| dimension_id | INTEGER FK | Relasi ke dimensions |
| sort_order | INTEGER NOT NULL | Urutan pertanyaan |
| source_reference | TEXT NULL | Rujukan butir/instrumen |
| is_active | INTEGER NOT NULL DEFAULT 1 | Status aktif |
| is_demo | INTEGER NOT NULL DEFAULT 0 | Penanda data demonstrasi |

### `answer_options`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK | ID internal |
| code | TEXT UNIQUE NOT NULL | Kode pilihan |
| label | TEXT NOT NULL | Label yang ditampilkan |
| cf_user | REAL NOT NULL | Nilai CF pengguna |
| sort_order | INTEGER NOT NULL | Urutan |

Rentang dan pemetaan nilai opsi harus ditetapkan dalam protokol penelitian. Jangan menganggap contoh frekuensi otomatis merupakan skala resmi AIAS-21.

### `rules`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK | ID internal |
| symptom_id | INTEGER FK NOT NULL | Gejala terkait |
| hypothesis_code | TEXT NOT NULL | Kode hipotesis/hasil yang dituju |
| cf_expert | REAL NOT NULL | Nilai CF pakar |
| source_reference | TEXT NULL | Dasar bobot |
| is_demo | INTEGER NOT NULL DEFAULT 0 | Penanda data demonstrasi |

### `diagnosis_history`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK | ID sesi |
| user_name | TEXT NULL | Opsional; hindari meminta nama jika tidak diperlukan |
| diagnosis_date | TEXT NOT NULL | Timestamp ISO |
| cf_result | REAL NULL | CF akhir 0–1 |
| category_result | TEXT NULL | NULL jika ambang belum ditentukan |
| knowledge_base_version | TEXT NOT NULL | Versi data yang dipakai |
| is_demo | INTEGER NOT NULL DEFAULT 0 | Penanda hasil demo |

### `diagnosis_answers`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER PK | ID jawaban |
| history_id | INTEGER FK NOT NULL | Relasi sesi |
| symptom_id | INTEGER FK NOT NULL | Pertanyaan |
| answer_option_id | INTEGER FK NOT NULL | Pilihan |
| cf_user_snapshot | REAL NOT NULL | Nilai saat pengerjaan |
| question_text_snapshot | TEXT NOT NULL | Snapshot teks pertanyaan |

Snapshot membantu menjaga riwayat tetap terbaca bila knowledge base berubah.

## 3. Relasi
- Satu `dimension` memiliki banyak `symptoms`.
- Satu `symptom` dapat memiliki banyak `rules` jika aturan domain memang mendefinisikannya.
- Satu `diagnosis_history` memiliki banyak `diagnosis_answers`.
- Setiap jawaban merujuk pada satu `symptom` dan satu `answer_option`.

## 4. Indeks dan constraint
- UNIQUE pada `dimensions.code`, `symptoms.code`, `answer_options.code`.
- CHECK `cf_user` dan `cf_expert` berada dalam rentang yang disepakati (umumnya 0–1 untuk CF positif pada model awal).
- Foreign key diaktifkan.
- Indeks pada `diagnosis_history.diagnosis_date` dan foreign key yang sering dicari.
- Gunakan transaksi saat menyimpan sesi dan jawaban.

## 5. Catatan privasi
Nama pengguna opsional dan sebaiknya tidak diminta pada MVP. Simpan hanya informasi yang diperlukan. Tidak ada sinkronisasi cloud. Jelaskan kepada pengguna bahwa menghapus aplikasi dapat menghapus data lokal.

## 6. Contoh SQL konseptual
```sql
CREATE TABLE dimensions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE symptoms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  question_text TEXT NOT NULL,
  dimension_id INTEGER,
  sort_order INTEGER NOT NULL,
  source_reference TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  is_demo INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (dimension_id) REFERENCES dimensions(id)
);

CREATE TABLE answer_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  cf_user REAL NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  symptom_id INTEGER NOT NULL,
  hypothesis_code TEXT NOT NULL,
  cf_expert REAL NOT NULL,
  source_reference TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id)
);

CREATE TABLE diagnosis_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name TEXT,
  diagnosis_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cf_result REAL,
  category_result TEXT,
  knowledge_base_version TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE diagnosis_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  history_id INTEGER NOT NULL,
  symptom_id INTEGER NOT NULL,
  answer_option_id INTEGER NOT NULL,
  cf_user_snapshot REAL NOT NULL,
  question_text_snapshot TEXT NOT NULL,
  FOREIGN KEY (history_id) REFERENCES diagnosis_history(id) ON DELETE CASCADE,
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id),
  FOREIGN KEY (answer_option_id) REFERENCES answer_options(id)
);
```

SQL di atas adalah skema konseptual awal. Agent perlu menambahkan migrasi, validasi CHECK yang sesuai, indeks, dan strategi seeding. Jangan mengisi pertanyaan/bobot resmi dengan data buatan.
