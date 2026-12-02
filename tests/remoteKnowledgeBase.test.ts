import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { evaluateScreening } from '@/features/screening/services/screeningService';
import { migrateDbIfNeeded } from '@/shared/database/migrate';
import {
  applyRemoteKnowledgeBase,
  fetchRemoteKnowledgeBase,
  type KnowledgeBaseClient,
  type QueryResponse,
  type RemoteKnowledgeBase,
  type RemoteQuery,
} from '@/shared/database/remoteKnowledgeBase';
import {
  getScreeningHistoryDetail,
  loadScreeningBundle,
  saveScreeningEvaluation,
} from '@/shared/database/repositories/screeningRepository';
import type { AppDatabase } from '@/shared/database/types';

import { createTestDatabase, type TestDatabase } from './helpers/sqljs-database';

function makeQuery(rows: unknown[]): RemoteQuery {
  const query = {
    select: () => query,
    order: () => query,
    limit: () => query,
    then<TResult1 = QueryResponse, TResult2 = never>(
      onfulfilled?: ((value: QueryResponse) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ) {
      const response: QueryResponse = { data: rows, error: null };
      return Promise.resolve(response).then(onfulfilled, onrejected);
    },
  };
  return query as RemoteQuery;
}

function fakeClient(tables: Record<string, unknown[]>): KnowledgeBaseClient {
  return {
    from: (table: string) => ({ select: () => makeQuery(tables[table] ?? []) }),
  };
}

const REMOTE_TABLES: Record<string, unknown[]> = {
  instrument_metadata: [
    {
      version: 'REMOTE-1.0.0',
      instrument_name: 'Instrumen uji',
      category_source: 'Ambang uji',
      published_at: null,
    },
  ],
  dimensions: [{ code: 'd1', name: 'Dimensi 1', description: 'Deskripsi', sort_order: 1 }],
  symptoms: [
    {
      code: 'Q1',
      question_text: 'Pertanyaan remote',
      dimension: { code: 'd1' },
      sort_order: 1,
      source_reference: null,
      is_active: true,
      is_demo: false,
    },
  ],
  answer_options: [
    {
      code: 'YES',
      label: 'Ya',
      cf_user: 0.5,
      likert_score: 3,
      sort_order: 1,
      is_demo: false,
      source_reference: null,
    },
  ],
  rules: [
    {
      symptom: { code: 'Q1' },
      hypothesis_code: 'H_REMOTE',
      cf_expert: 0.6,
      source_reference: null,
      is_demo: false,
    },
  ],
  hypotheses: [
    {
      code: 'H_REMOTE',
      name: 'Hipotesis remote',
      description: '',
      prior: 0.8,
      is_demo: false,
    },
  ],
};

describe('Supabase knowledge base', () => {
  let harness: TestDatabase;
  let db: AppDatabase;
  let remote: RemoteKnowledgeBase;

  beforeEach(async () => {
    harness = await createTestDatabase();
    db = harness.database;
    await migrateDbIfNeeded(db);
    remote = await fetchRemoteKnowledgeBase(fakeClient(REMOTE_TABLES));
  });

  afterEach(() => {
    harness.close();
  });

  it('fetches and normalises every knowledge base table', () => {
    expect(remote.version).toBe('REMOTE-1.0.0');
    expect(remote.symptoms[0]).toMatchObject({
      code: 'Q1',
      dimensionCode: 'd1',
      isActive: true,
      isDemo: false,
    });
    expect(remote.rules[0].cfExpert).toBe(0.6);
    expect(remote.hypotheses[0].prior).toBe(0.8);
  });

  it('rejects an invalid payload instead of caching it', async () => {
    const invalid = {
      ...REMOTE_TABLES,
      answer_options: [
        { ...(REMOTE_TABLES.answer_options[0] as Record<string, unknown>), cf_user: 1.5 },
      ],
    };

    await expect(fetchRemoteKnowledgeBase(fakeClient(invalid))).rejects.toThrow(
      /cf_user di luar rentang/,
    );
  });

  it('rejects a symptom that points to an unknown dimension', async () => {
    const invalid = {
      ...REMOTE_TABLES,
      symptoms: [
        {
          ...(REMOTE_TABLES.symptoms[0] as Record<string, unknown>),
          dimension: { code: 'MISSING' },
        },
      ],
    };

    await expect(fetchRemoteKnowledgeBase(fakeClient(invalid))).rejects.toThrow(
      /merujuk dimensi MISSING/,
    );
  });

  it('caches the remote version, source, hypotheses, and rows locally', async () => {
    await applyRemoteKnowledgeBase(db, remote);

    const bundle = await loadScreeningBundle(db);
    expect(bundle.knowledgeBaseVersion).toBe('REMOTE-1.0.0');
    expect(bundle.knowledgeBaseSource).toBe('supabase');
    expect(bundle.isDemo).toBe(false);
    expect(bundle.questions.map((question) => question.code)).toEqual(['Q1']);
    expect(bundle.questions[0].text).toBe('Pertanyaan remote');
    expect(bundle.hypotheses[0]).toMatchObject({ code: 'H_REMOTE', prior: 0.8 });

    const evaluation = evaluateScreening({
      ...bundle,
      answers: { [bundle.questions[0].id]: bundle.answerOptions[0].id },
    });
    expect(evaluation.nbHypothesisCode).toBe('H_REMOTE');
    expect(evaluation.naiveBayesResults[0].hypothesisName).toBe('Hipotesis remote');
  });

  it('does not destroy saved history when the remote KB replaces cached questions', async () => {
    const localBundle = await loadScreeningBundle(db);
    const answers = Object.fromEntries(
      localBundle.questions.map((question) => [question.id, localBundle.answerOptions[0].id]),
    );
    const evaluation = evaluateScreening({ ...localBundle, answers });
    const historyId = await saveScreeningEvaluation(db, {
      evaluation,
      knowledgeBaseVersion: localBundle.knowledgeBaseVersion,
      isDemo: localBundle.isDemo,
      createdAt: new Date().toISOString(),
    });

    await applyRemoteKnowledgeBase(db, remote);

    const detail = await getScreeningHistoryDetail(db, historyId);
    expect(detail?.answers).toHaveLength(localBundle.questions.length);
    expect(detail?.knowledgeBaseVersion).toBe('DEMO-1.1.0');
  });

  it('deactivates cached questions that are absent from the remote KB', async () => {
    await applyRemoteKnowledgeBase(db, remote);

    const activeCodes = (await loadScreeningBundle(db)).questions.map((item) => item.code);
    expect(activeCodes).toEqual(['Q1']);

    const inactiveCount = await db.getFirstAsync<{ c: number }>(
      'SELECT COUNT(*) AS c FROM symptoms WHERE is_active = 0',
      [],
    );
    expect(inactiveCount?.c).toBeGreaterThan(0);
  });
});
