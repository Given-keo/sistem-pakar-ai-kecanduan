export const DATABASE_NAME = 'ai-awareness.db';
export const DATABASE_VERSION = 4;

/**
 * Schema version 3 added the DEMO hybrid fields (NB posterior, Likert mean,
 * category, and per-answer hypothesis snapshot). Version 4 adds the local
 * `hypotheses` cache so priors and names can be mirrored from Supabase.
 *
 * Scientific data remains in the knowledge base tables so it can be replaced
 * without touching the NB/CF engines. History stores snapshots so old sessions
 * stay readable when the knowledge base changes. `app_metadata` records which
 * knowledge base version was seeded, so a content change can be detected even
 * when the schema version itself stays the same.
 */
export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS app_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dimensions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS hypotheses (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  prior REAL CHECK (prior IS NULL OR (prior >= 0 AND prior <= 1)),
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS symptoms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  question_text TEXT NOT NULL,
  dimension_id INTEGER NOT NULL,
  sort_order INTEGER NOT NULL,
  source_reference TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1)),
  FOREIGN KEY (dimension_id) REFERENCES dimensions(id)
);

CREATE TABLE IF NOT EXISTS answer_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  cf_user REAL NOT NULL CHECK (cf_user >= 0 AND cf_user <= 1),
  likert_score INTEGER NOT NULL DEFAULT 1 CHECK (likert_score >= 1 AND likert_score <= 5),
  sort_order INTEGER NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1)),
  source_reference TEXT
);

CREATE TABLE IF NOT EXISTS rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  symptom_id INTEGER NOT NULL,
  hypothesis_code TEXT NOT NULL,
  cf_expert REAL NOT NULL CHECK (cf_expert >= 0 AND cf_expert <= 1),
  source_reference TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1)),
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE,
  UNIQUE (symptom_id, hypothesis_code)
);

CREATE TABLE IF NOT EXISTS diagnosis_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name TEXT,
  diagnosis_date TEXT NOT NULL,
  cf_result REAL CHECK (cf_result IS NULL OR (cf_result >= 0 AND cf_result <= 1)),
  category_result TEXT,
  hypothesis_code TEXT,
  nb_hypothesis_code TEXT,
  nb_posterior REAL CHECK (nb_posterior IS NULL OR (nb_posterior >= 0 AND nb_posterior <= 1)),
  likert_mean REAL CHECK (likert_mean IS NULL OR (likert_mean >= 1 AND likert_mean <= 5)),
  knowledge_base_version TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS diagnosis_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  history_id INTEGER NOT NULL,
  symptom_id INTEGER NOT NULL,
  answer_option_id INTEGER NOT NULL,
  cf_user_snapshot REAL NOT NULL CHECK (cf_user_snapshot >= 0 AND cf_user_snapshot <= 1),
  cf_expert_snapshot REAL NOT NULL CHECK (cf_expert_snapshot >= 0 AND cf_expert_snapshot <= 1),
  hypothesis_code TEXT NOT NULL DEFAULT '',
  likert_score_snapshot INTEGER NOT NULL DEFAULT 1
    CHECK (likert_score_snapshot >= 1 AND likert_score_snapshot <= 5),
  question_text_snapshot TEXT NOT NULL,
  answer_label_snapshot TEXT NOT NULL,
  dimension_name_snapshot TEXT NOT NULL,
  sort_order_snapshot INTEGER NOT NULL,
  FOREIGN KEY (history_id) REFERENCES diagnosis_history(id) ON DELETE CASCADE,
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id),
  FOREIGN KEY (answer_option_id) REFERENCES answer_options(id)
);

CREATE INDEX IF NOT EXISTS idx_history_date
  ON diagnosis_history (diagnosis_date DESC);

CREATE INDEX IF NOT EXISTS idx_answers_history
  ON diagnosis_answers (history_id);

CREATE INDEX IF NOT EXISTS idx_symptoms_dimension
  ON symptoms (dimension_id);

CREATE INDEX IF NOT EXISTS idx_rules_symptom
  ON rules (symptom_id);
`;
