import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { KNOWLEDGE_BASE_VERSION } from '@/features/screening/data/knowledgeBase';
import { evaluateScreening } from '@/features/screening/services/screeningService';
import { KNOWLEDGE_BASE_VERSION_KEY, migrateDbIfNeeded } from '@/shared/database/migrate';
import {
  getScreeningHistoryDetail,
  listScreeningHistory,
  loadScreeningBundle,
  saveScreeningEvaluation,
} from '@/shared/database/repositories/screeningRepository';
import type { AppDatabase } from '@/shared/database/types';

import { createTestDatabase, type TestDatabase } from './helpers/sqljs-database';

describe('SQLite migration, seeding, and screening repository', () => {
  let harness: TestDatabase;
  let db: AppDatabase;

  beforeEach(async () => {
    harness = await createTestDatabase();
    db = harness.database;
    await migrateDbIfNeeded(db);
  });

  afterEach(() => {
    harness.close();
  });

  it('seeds 21 demo questions, 5 options, and one rule per question', async () => {
    const bundle = await loadScreeningBundle(db);

    expect(bundle.questions).toHaveLength(21);
    expect(bundle.answerOptions).toHaveLength(5);
    expect(bundle.rules).toHaveLength(21);

    expect(bundle.questions[0]).toMatchObject({
      code: 'DEMO-CU-01',
      dimensionName: 'Penggunaan Kompulsif',
      isDemo: true,
    });
    expect(bundle.questions[20]).toMatchObject({ code: 'DEMO-FI-03' });
  });

  it('is idempotent when migrations run again', async () => {
    await migrateDbIfNeeded(db);
    await migrateDbIfNeeded(db);

    const bundle = await loadScreeningBundle(db);
    expect(bundle.questions).toHaveLength(21);
    expect(bundle.answerOptions).toHaveLength(5);
    expect(bundle.rules).toHaveLength(21);
  });

  it('records the knowledge base version and re-seeds when it changes', async () => {
    const stored = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_metadata WHERE key = ?',
      [KNOWLEDGE_BASE_VERSION_KEY],
    );
    expect(stored?.value).toBe(KNOWLEDGE_BASE_VERSION);

    // Simulate an installed app whose stored data came from an older KB.
    await db.runAsync(
      `UPDATE symptoms SET question_text = 'Teks usang' WHERE code = 'DEMO-CU-01'`,
      [],
    );
    await db.runAsync('UPDATE app_metadata SET value = ? WHERE key = ?', [
      'DEMO-0.0.0',
      KNOWLEDGE_BASE_VERSION_KEY,
    ]);

    await migrateDbIfNeeded(db);

    const bundle = await loadScreeningBundle(db);
    expect(bundle.questions.find((question) => question.code === 'DEMO-CU-01')?.text).not.toBe(
      'Teks usang',
    );

    const refreshed = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_metadata WHERE key = ?',
      [KNOWLEDGE_BASE_VERSION_KEY],
    );
    expect(refreshed?.value).toBe(KNOWLEDGE_BASE_VERSION);
  });

  it('marks every demo answer option in the database', async () => {
    const rows = await db.getAllAsync<{ is_demo: number; source_reference: string | null }>(
      'SELECT is_demo, source_reference FROM answer_options',
      [],
    );

    expect(rows).toHaveLength(5);
    for (const row of rows) {
      expect(row.is_demo).toBe(1);
      expect(row.source_reference).toContain('DEMO');
    }
  });

  it('persists the NB-selected hypothesis for a multi-hypothesis result', async () => {
    const historyId = await saveScreeningEvaluation(db, {
      evaluation: {
        answers: [],
        hypothesisResults: [{ hypothesisCode: 'H_A', cf: 0.4, evidenceCount: 1 }],
        naiveBayesResults: [],
        overallCf: 0.4,
        overallHypothesisCode: 'H_A',
        nbHypothesisCode: 'H_A',
        nbPosterior: 0.6,
        likertMean: 4,
        categoryResult: 'Tinggi',
      },
      knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
      isDemo: true,
      createdAt: '2026-11-27T11:00:00.000Z',
    });

    const detail = await getScreeningHistoryDetail(db, historyId);
    expect(detail?.cfResult).toBeCloseTo(0.4, 10);
    expect(detail?.hypothesisCode).toBe('H_A');
    expect(detail?.nbHypothesisCode).toBe('H_A');
    expect(detail?.nbPosterior).toBeCloseTo(0.6, 10);
    expect(detail?.likertMean).toBe(4);
    expect(detail?.categoryResult).toBe('Tinggi');
  });

  it('persists an evaluation and reads it back as history', async () => {
    const bundle = await loadScreeningBundle(db);
    const oftenOption = bundle.answerOptions.find((option) => option.code === 'OFTEN');
    expect(oftenOption).toBeDefined();

    const answers: Record<number, number> = {};
    for (const question of bundle.questions) {
      answers[question.id] = oftenOption!.id;
    }

    const evaluation = evaluateScreening({ ...bundle, answers });
    expect(evaluation.overallCf).not.toBeNull();
    expect(evaluation.overallCf).toBeGreaterThan(0);

    const createdAt = '2026-11-27T09:15:00.000Z';
    const historyId = await saveScreeningEvaluation(db, {
      evaluation,
      knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
      isDemo: true,
      createdAt,
    });

    expect(historyId).toBeGreaterThan(0);

    const history = await listScreeningHistory(db);
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({
      id: historyId,
      createdAt,
      knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
      isDemo: true,
      categoryResult: 'Tinggi',
      hypothesisCode: 'AI_USE_RISK_DEMO',
      nbHypothesisCode: 'AI_USE_RISK_DEMO',
      nbPosterior: 1,
      likertMean: 4,
    });
    expect(history[0].cfResult).toBeCloseTo(evaluation.overallCf!, 10);

    const detail = await getScreeningHistoryDetail(db, historyId);
    expect(detail).not.toBeNull();
    expect(detail?.answers).toHaveLength(21);
    expect(detail?.answers[0]).toMatchObject({
      answerLabel: 'Sering',
      dimensionName: 'Penggunaan Kompulsif',
      cfUser: 0.75,
      likertScore: 4,
      hypothesisCode: 'AI_USE_RISK_DEMO',
    });
    expect(detail?.answers[0].questionText).toContain('sulit berhenti');
    expect(detail?.answers[0].cfExpert).toBeCloseTo(0.7, 10);
  });

  it('keeps an immutable snapshot when the knowledge base seed changes', async () => {
    const bundle = await loadScreeningBundle(db);
    const neverOption = bundle.answerOptions.find((option) => option.code === 'NEVER')!;

    const answers: Record<number, number> = {};
    for (const question of bundle.questions) {
      answers[question.id] = neverOption.id;
    }

    const evaluation = evaluateScreening({ ...bundle, answers });
    const historyId = await saveScreeningEvaluation(db, {
      evaluation,
      knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
      isDemo: true,
      createdAt: '2026-11-27T10:00:00.000Z',
    });

    // Simulate a later knowledge base revision changing question text and CF.
    await db.runAsync(
      `UPDATE symptoms
       SET question_text = 'Teks baru setelah revisi'
       WHERE code = 'DEMO-CU-01'`,
      [],
    );

    const detail = await getScreeningHistoryDetail(db, historyId);
    expect(detail?.answers[0].questionText).not.toBe('Teks baru setelah revisi');
    expect(detail?.answers[0].questionText).toBe(
      bundle.questions.find((question) => question.code === 'DEMO-CU-01')?.text,
    );
  });

  it('returns null for an unknown history id', async () => {
    await expect(getScreeningHistoryDetail(db, 9999)).resolves.toBeNull();
  });

  it('returns an empty history list before any evaluation is saved', async () => {
    await expect(listScreeningHistory(db)).resolves.toEqual([]);
  });
});
