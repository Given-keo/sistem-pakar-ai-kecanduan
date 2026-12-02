import { KNOWLEDGE_BASE_VERSION } from '@/features/screening/data/knowledgeBase';
import type {
  AnswerOption,
  ExpertRule,
  InstrumentMetadata,
  KnowledgeBaseSource,
  SaveScreeningInput,
  ScreeningBundle,
  ScreeningHistoryAnswer,
  ScreeningHistoryDetail,
  ScreeningHistorySummary,
  ScreeningHypothesis,
  ScreeningQuestion,
} from '@/shared/types/domain';

import {
  INSTRUMENT_METADATA_KEY,
  KNOWLEDGE_BASE_SOURCE_BUNDLED,
  KNOWLEDGE_BASE_SOURCE_KEY,
  KNOWLEDGE_BASE_SOURCE_SUPABASE,
  KNOWLEDGE_BASE_VERSION_KEY,
  getMetadataValue,
} from '../metadata';
import type { AppDatabase } from '../types';

interface QuestionRow {
  id: number;
  code: string;
  question_text: string;
  sort_order: number;
  source_reference: string | null;
  is_demo: number;
  dimension_code: string;
  dimension_name: string;
}

interface AnswerOptionRow {
  id: number;
  code: string;
  label: string;
  cf_user: number;
  likert_score: number;
  sort_order: number;
}

interface RuleRow {
  symptom_id: number;
  hypothesis_code: string;
  cf_expert: number;
  source_reference: string | null;
  is_demo: number;
}

interface HypothesisRow {
  code: string;
  name: string;
  description: string;
  prior: number | null;
  is_demo: number;
}

interface HistoryRow {
  id: number;
  diagnosis_date: string;
  cf_result: number | null;
  category_result: string | null;
  hypothesis_code: string | null;
  nb_hypothesis_code: string | null;
  nb_posterior: number | null;
  likert_mean: number | null;
  knowledge_base_version: string;
  is_demo: number;
}

interface HistoryAnswerRow {
  id: number;
  question_text_snapshot: string;
  answer_label_snapshot: string;
  dimension_name_snapshot: string;
  cf_user_snapshot: number;
  likert_score_snapshot: number;
  cf_expert_snapshot: number;
  hypothesis_code: string;
}

export interface KnowledgeBaseMeta {
  version: string;
  source: KnowledgeBaseSource;
  instrumentMetadata: InstrumentMetadata | null;
}

/** Reads the version/source actually cached on this device. */
export async function getKnowledgeBaseMeta(db: AppDatabase): Promise<KnowledgeBaseMeta> {
  const [version, source, rawInstrument] = await Promise.all([
    getMetadataValue(db, KNOWLEDGE_BASE_VERSION_KEY),
    getMetadataValue(db, KNOWLEDGE_BASE_SOURCE_KEY),
    getMetadataValue(db, INSTRUMENT_METADATA_KEY),
  ]);

  let instrumentMetadata: InstrumentMetadata | null = null;
  if (rawInstrument) {
    try {
      const parsed: unknown = JSON.parse(rawInstrument);
      if (typeof parsed === 'object' && parsed !== null) {
        const value = parsed as Record<string, unknown>;
        instrumentMetadata = {
          version: typeof value.version === 'string' ? value.version : version ?? KNOWLEDGE_BASE_VERSION,
          instrumentName:
            typeof value.instrumentName === 'string' ? value.instrumentName : 'Tidak tersedia',
          categorySource:
            typeof value.categorySource === 'string' ? value.categorySource : 'Tidak tersedia',
          publishedAt: typeof value.publishedAt === 'string' ? value.publishedAt : null,
        };
      }
    } catch {
      instrumentMetadata = null;
    }
  }

  const resolvedSource: KnowledgeBaseSource =
    source === KNOWLEDGE_BASE_SOURCE_SUPABASE
      ? KNOWLEDGE_BASE_SOURCE_SUPABASE
      : source === KNOWLEDGE_BASE_SOURCE_BUNDLED
        ? KNOWLEDGE_BASE_SOURCE_BUNDLED
        : 'unknown';

  return {
    version: version ?? KNOWLEDGE_BASE_VERSION,
    source: resolvedSource,
    instrumentMetadata,
  };
}

export async function loadScreeningBundle(db: AppDatabase): Promise<ScreeningBundle> {
  const questionRows = await db.getAllAsync<QuestionRow>(
    `SELECT
       s.id,
       s.code,
       s.question_text,
       s.sort_order,
       s.source_reference,
       s.is_demo,
       d.code AS dimension_code,
       d.name AS dimension_name
     FROM symptoms s
     INNER JOIN dimensions d ON d.id = s.dimension_id
     WHERE s.is_active = 1
     ORDER BY s.sort_order ASC, s.id ASC`,
    [],
  );

  const optionRows = await db.getAllAsync<AnswerOptionRow>(
    `SELECT id, code, label, cf_user, likert_score, sort_order
     FROM answer_options
     ORDER BY sort_order ASC, id ASC`,
    [],
  );

  const ruleRows = await db.getAllAsync<RuleRow>(
    `SELECT symptom_id, hypothesis_code, cf_expert, source_reference, is_demo
     FROM rules
     ORDER BY symptom_id ASC, id ASC`,
    [],
  );

  const questions: ScreeningQuestion[] = questionRows.map((row) => ({
    id: row.id,
    code: row.code,
    text: row.question_text,
    dimensionCode: row.dimension_code,
    dimensionName: row.dimension_name,
    sortOrder: row.sort_order,
    sourceReference: row.source_reference,
    isDemo: row.is_demo === 1,
  }));

  const answerOptions: AnswerOption[] = optionRows.map((row) => ({
    id: row.id,
    code: row.code,
    label: row.label,
    cfUser: row.cf_user,
    likertScore: row.likert_score,
    sortOrder: row.sort_order,
  }));

  const rules: ExpertRule[] = ruleRows.map((row) => ({
    symptomId: row.symptom_id,
    hypothesisCode: row.hypothesis_code,
    cfExpert: row.cf_expert,
    sourceReference: row.source_reference,
    isDemo: row.is_demo === 1,
  }));

  const hypothesisRows = await db.getAllAsync<HypothesisRow>(
    `SELECT code, name, description, prior, is_demo
      FROM hypotheses
      ORDER BY code ASC`,
    [],
  );
  const hypotheses: ScreeningHypothesis[] = hypothesisRows.map((row) => ({
    code: row.code,
    name: row.name,
    description: row.description,
    prior: row.prior,
    isDemo: row.is_demo === 1,
  }));

  const meta = await getKnowledgeBaseMeta(db);
  const isDemo =
    questions.some((item) => item.isDemo) ||
    rules.some((item) => item.isDemo) ||
    hypotheses.some((item) => item.isDemo === true);

  return {
    questions,
    answerOptions,
    rules,
    hypotheses,
    knowledgeBaseVersion: meta.version,
    knowledgeBaseSource: meta.source,
    instrumentMetadata: meta.instrumentMetadata,
    isDemo,
  };
}

/**
 * Saves the history row, every answer, and the result in one transaction.
 * All values are bound parameters; no user input is interpolated into SQL.
 * `hypothesis_code` mirrors the hypothesis chosen by Naive Bayes. `nb_posterior`,
 * `likert_mean`, and `category_result` are snapshots of that same session.
 */
export async function saveScreeningEvaluation(
  db: AppDatabase,
  input: SaveScreeningInput,
): Promise<number> {
  const { evaluation, knowledgeBaseVersion, isDemo, createdAt } = input;
  let historyId: number | null = null;

  await db.withTransactionAsync(async () => {
    const historyResult = await db.runAsync(
      `INSERT INTO diagnosis_history
         (user_name, diagnosis_date, cf_result, category_result, hypothesis_code,
          nb_hypothesis_code, nb_posterior, likert_mean, knowledge_base_version, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        null,
        createdAt,
        evaluation.overallCf,
        evaluation.categoryResult,
        evaluation.overallHypothesisCode,
        evaluation.nbHypothesisCode,
        evaluation.nbPosterior,
        evaluation.likertMean,
        knowledgeBaseVersion,
        isDemo ? 1 : 0,
      ],
    );

    historyId = historyResult.lastInsertRowId;

    for (const answer of evaluation.answers) {
      await db.runAsync(
        `INSERT INTO diagnosis_answers
           (history_id, symptom_id, answer_option_id, cf_user_snapshot,
            likert_score_snapshot, cf_expert_snapshot, hypothesis_code,
            question_text_snapshot, answer_label_snapshot,
            dimension_name_snapshot, sort_order_snapshot)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          historyId,
          answer.questionId,
          answer.optionId,
          answer.cfUser,
          answer.likertScore,
          answer.cfExpert,
          answer.hypothesisCode,
          answer.questionText,
          answer.optionLabel,
          answer.dimensionName,
          answer.sortOrder,
        ],
      );
    }
  });

  if (historyId === null) {
    throw new Error('Gagal menyimpan hasil screening.');
  }

  return historyId;
}

export async function listScreeningHistory(
  db: AppDatabase,
): Promise<ScreeningHistorySummary[]> {
  const rows = await db.getAllAsync<HistoryRow>(
    `SELECT
       id,
       diagnosis_date,
       cf_result,
       category_result,
       hypothesis_code,
       nb_hypothesis_code,
       nb_posterior,
       likert_mean,
       knowledge_base_version,
       is_demo
     FROM diagnosis_history
     ORDER BY diagnosis_date DESC, id DESC`,
    [],
  );

  return rows.map(mapHistorySummary);
}

export async function getScreeningHistoryDetail(
  db: AppDatabase,
  historyId: number,
): Promise<ScreeningHistoryDetail | null> {
  const historyRow = await db.getFirstAsync<HistoryRow>(
    `SELECT
       id,
       diagnosis_date,
       cf_result,
       category_result,
       hypothesis_code,
       nb_hypothesis_code,
       nb_posterior,
       likert_mean,
       knowledge_base_version,
       is_demo
     FROM diagnosis_history
     WHERE id = ?`,
    [historyId],
  );

  if (!historyRow) {
    return null;
  }

  const answerRows = await db.getAllAsync<HistoryAnswerRow>(
    `SELECT
       id,
       question_text_snapshot,
       answer_label_snapshot,
       dimension_name_snapshot,
       cf_user_snapshot,
       likert_score_snapshot,
       cf_expert_snapshot,
       hypothesis_code
     FROM diagnosis_answers
     WHERE history_id = ?
     ORDER BY sort_order_snapshot ASC, id ASC`,
    [historyId],
  );

  const answers: ScreeningHistoryAnswer[] = answerRows.map((row) => ({
    id: row.id,
    questionText: row.question_text_snapshot,
    answerLabel: row.answer_label_snapshot,
    dimensionName: row.dimension_name_snapshot,
    cfUser: row.cf_user_snapshot,
    likertScore: row.likert_score_snapshot,
    cfExpert: row.cf_expert_snapshot,
    hypothesisCode: row.hypothesis_code,
  }));

  return {
    ...mapHistorySummary(historyRow),
    answers,
  };
}

function mapHistorySummary(row: HistoryRow): ScreeningHistorySummary {
  return {
    id: row.id,
    createdAt: row.diagnosis_date,
    cfResult: row.cf_result,
    categoryResult: row.category_result,
    hypothesisCode: row.hypothesis_code,
    nbHypothesisCode: row.nb_hypothesis_code,
    nbPosterior: row.nb_posterior,
    likertMean: row.likert_mean,
    knowledgeBaseVersion: row.knowledge_base_version,
    isDemo: row.is_demo === 1,
  };
}
