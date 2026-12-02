import {
  DEMO_ANSWER_OPTIONS,
  DEMO_DIMENSIONS,
  DEMO_HYPOTHESIS,
  DEMO_QUESTIONS,
  DEMO_RULES,
  KNOWLEDGE_BASE_VERSION,
} from '@/features/screening/data/knowledgeBase';

import {
  KNOWLEDGE_BASE_SOURCE_BUNDLED,
  KNOWLEDGE_BASE_SOURCE_KEY,
  KNOWLEDGE_BASE_SOURCE_SUPABASE,
  KNOWLEDGE_BASE_VERSION_KEY,
  getMetadataValue,
  setMetadataValue,
} from './metadata';
import { DATABASE_VERSION, SCHEMA_SQL } from './schema';
import type { AppDatabase } from './types';

export { KNOWLEDGE_BASE_VERSION_KEY } from './metadata';

interface IdByCodeRow {
  id: number;
  code: string;
}

interface UserVersionRow {
  user_version: number;
}

interface ColumnInfoRow {
  name: string;
}

interface CountRow {
  c: number;
}

/**
 * Creates the schema, upgrades older databases, and seeds or refreshes the demo
 * knowledge base. Safe to run on every app start: rows are upserted by stable
 * code and seeding only runs when the recorded knowledge base version changes.
 */
export async function migrateDbIfNeeded(db: AppDatabase): Promise<void> {
  // Foreign keys are a per-connection setting and must be enabled before use.
  await db.execAsync('PRAGMA foreign_keys = ON');

  const versionRow = await db.getFirstAsync<UserVersionRow>('PRAGMA user_version', []);
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion > DATABASE_VERSION) {
    throw new Error(
      `Versi database ${currentVersion} lebih baru daripada versi yang didukung (${DATABASE_VERSION}).`,
    );
  }

  await db.execAsync(SCHEMA_SQL);
  await ensureAnswerOptionMetadataColumns(db);
  await ensureHybridColumns(db);

  const storedVersion = await getMetadataValue(db, KNOWLEDGE_BASE_VERSION_KEY);
  const source = await getMetadataValue(db, KNOWLEDGE_BASE_SOURCE_KEY);
  const countRow = await db.getFirstAsync<CountRow>(
    'SELECT COUNT(*) AS c FROM symptoms',
    [],
  );
  const hasKnowledgeBase = (countRow?.c ?? 0) > 0;
  const isRemoteCache = source === KNOWLEDGE_BASE_SOURCE_SUPABASE;

  // A Supabase-sourced cache is authoritative. A schema upgrade must add new
  // tables/columns without replacing it with bundled DEMO rows.
  const needsSeed =
    !hasKnowledgeBase ||
    (!isRemoteCache &&
      (currentVersion < DATABASE_VERSION || storedVersion !== KNOWLEDGE_BASE_VERSION));

  if (needsSeed) {
    await db.withTransactionAsync(async () => {
      await seedKnowledgeBase(db);
      await setMetadataValue(db, KNOWLEDGE_BASE_VERSION_KEY, KNOWLEDGE_BASE_VERSION);
      await setMetadataValue(db, KNOWLEDGE_BASE_SOURCE_KEY, KNOWLEDGE_BASE_SOURCE_BUNDLED);
    });
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

/**
 * Version 3 databases add the DEMO hybrid result fields. Existing history rows
 * keep NULL for new columns instead of being rewritten.
 */
async function ensureHybridColumns(db: AppDatabase): Promise<void> {
  await addColumnIfMissing(
    db,
    'answer_options',
    'likert_score',
    'INTEGER NOT NULL DEFAULT 1 CHECK (likert_score >= 1 AND likert_score <= 5)',
  );
  await addColumnIfMissing(db, 'diagnosis_history', 'nb_hypothesis_code', 'TEXT');
  await addColumnIfMissing(
    db,
    'diagnosis_history',
    'nb_posterior',
    'REAL CHECK (nb_posterior IS NULL OR (nb_posterior >= 0 AND nb_posterior <= 1))',
  );
  await addColumnIfMissing(
    db,
    'diagnosis_history',
    'likert_mean',
    'REAL CHECK (likert_mean IS NULL OR (likert_mean >= 1 AND likert_mean <= 5))',
  );
  await addColumnIfMissing(
    db,
    'diagnosis_answers',
    'hypothesis_code',
    "TEXT NOT NULL DEFAULT ''",
  );
  await addColumnIfMissing(
    db,
    'diagnosis_answers',
    'likert_score_snapshot',
    'INTEGER NOT NULL DEFAULT 1 CHECK (likert_score_snapshot >= 1 AND likert_score_snapshot <= 5)',
  );
}

async function addColumnIfMissing(
  db: AppDatabase,
  table: string,
  column: string,
  definition: string,
): Promise<void> {
  const columns = await db.getAllAsync<ColumnInfoRow>(`PRAGMA table_info(${table})`, []);
  if (!columns.some((item) => item.name === column)) {
    await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

/**
 * Version 1 databases predate the demo metadata on answer options. Add the
 * columns in place so existing history rows and foreign keys stay intact.
 */
async function ensureAnswerOptionMetadataColumns(db: AppDatabase): Promise<void> {
  const columns = await db.getAllAsync<ColumnInfoRow>('PRAGMA table_info(answer_options)', []);
  const columnNames = new Set(columns.map((column) => column.name));

  if (!columnNames.has('is_demo')) {
    await db.execAsync('ALTER TABLE answer_options ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0');
  }

  if (!columnNames.has('source_reference')) {
    await db.execAsync('ALTER TABLE answer_options ADD COLUMN source_reference TEXT');
  }
}

export async function seedKnowledgeBase(db: AppDatabase): Promise<void> {
  await db.runAsync(
    `INSERT INTO hypotheses (code, name, description, prior, is_demo)
     VALUES (?, ?, ?, NULL, 1)
     ON CONFLICT(code) DO UPDATE SET
       name = excluded.name,
       description = excluded.description,
       is_demo = 1`,
    [DEMO_HYPOTHESIS.code, DEMO_HYPOTHESIS.name, DEMO_HYPOTHESIS.description],
  );

  for (const dimension of DEMO_DIMENSIONS) {
    await db.runAsync(
      `INSERT INTO dimensions (code, name, description, sort_order)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(code) DO UPDATE SET
         name = excluded.name,
         description = excluded.description,
         sort_order = excluded.sort_order`,
      [dimension.code, dimension.name, dimension.description, dimension.sortOrder],
    );
  }

  for (const option of DEMO_ANSWER_OPTIONS) {
    await db.runAsync(
      `INSERT INTO answer_options
         (code, label, cf_user, likert_score, sort_order, is_demo, source_reference)
       VALUES (?, ?, ?, ?, ?, 1, ?)
       ON CONFLICT(code) DO UPDATE SET
         label = excluded.label,
         cf_user = excluded.cf_user,
         likert_score = excluded.likert_score,
         sort_order = excluded.sort_order,
         is_demo = 1,
         source_reference = excluded.source_reference`,
      [
        option.code,
        option.label,
        option.cfUser,
        option.likertScore,
        option.sortOrder,
        option.sourceReference,
      ],
    );
  }

  const dimensionRows = await db.getAllAsync<IdByCodeRow>(
    'SELECT id, code FROM dimensions',
    [],
  );
  const dimensionIdByCode = new Map(
    dimensionRows.map((row) => [row.code, row.id] as const),
  );

  for (const question of DEMO_QUESTIONS) {
    const dimensionId = dimensionIdByCode.get(question.dimensionCode);
    if (dimensionId === undefined) {
      throw new Error(`Dimensi ${question.dimensionCode} tidak ditemukan saat seeding.`);
    }

    await db.runAsync(
      `INSERT INTO symptoms
         (code, question_text, dimension_id, sort_order, source_reference, is_active, is_demo)
       VALUES (?, ?, ?, ?, ?, 1, 1)
       ON CONFLICT(code) DO UPDATE SET
         question_text = excluded.question_text,
         dimension_id = excluded.dimension_id,
         sort_order = excluded.sort_order,
         source_reference = excluded.source_reference,
         is_active = 1,
         is_demo = 1`,
      [
        question.code,
        question.text,
        dimensionId,
        question.sortOrder,
        question.sourceReference,
      ],
    );
  }

  const symptomRows = await db.getAllAsync<IdByCodeRow>(
    'SELECT id, code FROM symptoms',
    [],
  );
  const symptomIdByCode = new Map(
    symptomRows.map((row) => [row.code, row.id] as const),
  );

  for (const rule of DEMO_RULES) {
    const symptomId = symptomIdByCode.get(rule.symptomCode);
    if (symptomId === undefined) {
      throw new Error(`Pertanyaan ${rule.symptomCode} tidak ditemukan saat seeding.`);
    }

    await db.runAsync(
      `INSERT INTO rules
         (symptom_id, hypothesis_code, cf_expert, source_reference, is_demo)
       VALUES (?, ?, ?, ?, 1)
       ON CONFLICT(symptom_id, hypothesis_code) DO UPDATE SET
         cf_expert = excluded.cf_expert,
         source_reference = excluded.source_reference,
         is_demo = 1`,
      [
        symptomId,
        rule.hypothesisCode,
        rule.cfExpert,
        rule.sourceReference,
      ],
    );
  }

  // Keeps the single demo hypothesis traceable in the seeded database.
  const existingHypothesis = await db.getFirstAsync<{ hypothesis_code: string }>(
    'SELECT hypothesis_code FROM rules WHERE hypothesis_code = ? LIMIT 1',
    [DEMO_HYPOTHESIS.code],
  );

  if (!existingHypothesis) {
    throw new Error('Seeding aturan demo gagal: hipotesis demo tidak ditemukan.');
  }
}
