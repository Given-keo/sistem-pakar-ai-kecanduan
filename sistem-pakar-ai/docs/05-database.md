# 5. Desain Database

## 5.1 Opsi Penyimpanan
- **MVP:** AsyncStorage untuk riwayat sederhana.
- **Pengembangan:** SQLite lokal atau Supabase/PostgreSQL.

## 5.2 Skema SQLite

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  age INTEGER,
  gender TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  started_at TEXT,
  completed_at TEXT,
  cf_weight REAL DEFAULT 0.6,
  nb_weight REAL DEFAULT 0.4,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER,
  symptom_code TEXT,
  cf_user REAL,
  answer_label TEXT,
  FOREIGN KEY (assessment_id) REFERENCES assessments(id)
);

CREATE TABLE results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER,
  category_code TEXT,
  cf_total REAL,
  nb_posterior REAL,
  hybrid_score REAL,
  level TEXT,
  recommendation TEXT,
  FOREIGN KEY (assessment_id) REFERENCES assessments(id)
);
```

## 5.3 Contoh Data Hasil

| Field | Contoh |
|---|---|
| category_code | P06 |
| category_name | Continued Use Despite Harm |
| cf_total | 0.72 |
| nb_posterior | 0.31 |
| hybrid_score | 0.56 |
| level | Sedang |
| recommendation | Kurangi durasi penggunaan AI, buat jadwal, evaluasi dampak negatif |

## 5.4 Aturan Penyimpanan
- Simpan jawaban mentah untuk audit.
- Simpan skor CF, NB, dan hybrid.
- Simpan versi knowledge base.
- Jangan simpan data sensitif yang tidak diperlukan.