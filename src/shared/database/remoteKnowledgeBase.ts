

import {
  INSTRUMENT_METADATA_KEY,
  KNOWLEDGE_BASE_SOURCE_KEY,
  KNOWLEDGE_BASE_SOURCE_SUPABASE,
  KNOWLEDGE_BASE_VERSION_KEY,
  getMetadataValue,
  setMetadataValue,
} from './metadata';
import { getSupabaseClient } from './supabase';
import type { AppDatabase } from './types';

/** Minimal shape of a PostgREST query builder used by this module. */
export interface QueryResponse {
  data: unknown;
  error: { message: string } | null;
}

export interface RemoteQuery extends PromiseLike<QueryResponse> {
  select(columns: string): RemoteQuery;
  order(column: string, options?: { ascending?: boolean }): RemoteQuery;
  limit(count: number): RemoteQuery;
}

export interface KnowledgeBaseClient {
  from(table: string): { select(columns: string): RemoteQuery };
}

export class RemoteKnowledgeBaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RemoteKnowledgeBaseError';
  }
}

export interface RemoteDimension {
  code: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface RemoteHypothesis {
  code: string;
  name: string;
  description: string;
  prior: number | null;
  isDemo: boolean;
}

export interface RemoteSymptom {
  code: string;
  text: string;
  dimensionCode: string;
  sortOrder: number;
  sourceReference: string | null;
  isActive: boolean;
  isDemo: boolean;
}

export interface RemoteAnswerOption {
  code: string;
  label: string;
  cfUser: number;
  likertScore: number;
  sortOrder: number;
  isDemo: boolean;
  sourceReference: string | null;
}

export interface RemoteRule {
  symptomCode: string;
  hypothesisCode: string;
  cfExpert: number;
  sourceReference: string | null;
  isDemo: boolean;
}

export interface RemoteKnowledgeBase {
  version: string;
  instrumentName: string;
  categorySource: string;
  publishedAt: string | null;
  dimensions: RemoteDimension[];
  hypotheses: RemoteHypothesis[];
  symptoms: RemoteSymptom[];
  answerOptions: RemoteAnswerOption[];
  rules: RemoteRule[];
}

interface IdByCodeRow {
  id: number;
  code: string;
}

interface CountRow {
  c: number;
}

export type SyncStatus = 'skipped' | 'unchanged' | 'applied' | 'error';

export interface SyncResult {
  status: SyncStatus;
  version?: string;
  reason?: string;
}

const SYNC_TIMEOUT_MS = 5000;

function asObject(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new RemoteKnowledgeBaseError(`${label} bukan objek yang valid.`);
  }
  return value as Record<string, unknown>;
}

function readString(row: Record<string, unknown>, key: string, label: string): string {
  const value = row[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new RemoteKnowledgeBaseError(`${label}.${key} harus berupa teks.`);
  }
  return value;
}

function readNullableString(
  row: Record<string, unknown>,
  key: string,
  label: string,
): string | null {
  const value = row[key];
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new RemoteKnowledgeBaseError(`${label}.${key} harus berupa teks atau null.`);
  }
  return value;
}

function readNumber(row: Record<string, unknown>, key: string, label: string): number {
  const value = row[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RemoteKnowledgeBaseError(`${label}.${key} harus berupa angka.`);
  }
  return value;
}

function readInteger(row: Record<string, unknown>, key: string, label: string): number {
  const value = readNumber(row, key, label);
  if (!Number.isInteger(value)) {
    throw new RemoteKnowledgeBaseError(`${label}.${key} harus berupa bilangan bulat.`);
  }
  return value;
}

function readRange(
  row: Record<string, unknown>,
  key: string,
  label: string,
  min: number,
  max: number,
): number {
  const value = readNumber(row, key, label);
  if (value < min || value > max) {
    throw new RemoteKnowledgeBaseError(`${label}.${key} di luar rentang ${min}–${max}.`);
  }
  return value;
}

function readBoolean(row: Record<string, unknown>, key: string, label: string): boolean {
  const value = row[key];
  if (typeof value === 'boolean') {
    return value;
  }
  if (value === 1 || value === 0) {
    return value === 1;
  }
  throw new RemoteKnowledgeBaseError(`${label}.${key} harus berupa boolean.`);
}

/** Handles both `{ code }` and `[{ code }]` shapes from nested PostgREST selects. */
function readNestedCode(value: unknown, label: string): string {
  let nested = value;
  if (Array.isArray(nested)) {
    nested = nested[0];
  }
  const row = asObject(nested, label);
  return readString(row, 'code', label);
}

function assertUniqueCodes(codes: string[], label: string): Set<string> {
  const seen = new Set<string>();
  for (const code of codes) {
    if (seen.has(code)) {
      throw new RemoteKnowledgeBaseError(`${label} memiliki kode ganda: ${code}.`);
    }
    seen.add(code);
  }
  return seen;
}

async function readRows(query: RemoteQuery, label: string): Promise<unknown[]> {
  const response = await query;
  if (response.error) {
    throw new RemoteKnowledgeBaseError(`${label}: ${response.error.message}`);
  }
  if (!Array.isArray(response.data)) {
    throw new RemoteKnowledgeBaseError(`${label} bukan array.`);
  }
  return response.data;
}

/**
 * Fetches every knowledge base table and validates the payload before any local
 * write happens. A malformed payload is rejected instead of wiping the cache.
 */
export async function fetchRemoteKnowledgeBase(
  client: KnowledgeBaseClient,
): Promise<RemoteKnowledgeBase> {
  const [metadataRows, dimensionRows, symptomRows, optionRows, ruleRows, hypothesisRows] =
    await Promise.all([
      readRows(
        client
          .from('instrument_metadata')
          .select('version,instrument_name,category_source,published_at')
          .order('published_at', { ascending: false })
          .limit(1),
        'instrument_metadata',
      ),
      readRows(
        client
          .from('dimensions')
          .select('code,name,description,sort_order')
          .order('sort_order', { ascending: true }),
        'dimensions',
      ),
      readRows(
        client
          .from('symptoms')
          .select(
            'code,question_text,sort_order,source_reference,is_active,is_demo,dimension:dimensions(code)',
          )
          .order('sort_order', { ascending: true }),
        'symptoms',
      ),
      readRows(
        client
          .from('answer_options')
          .select('code,label,cf_user,likert_score,sort_order,is_demo,source_reference')
          .order('sort_order', { ascending: true }),
        'answer_options',
      ),
      readRows(
        client
          .from('rules')
          .select('cf_expert,source_reference,is_demo,symptom:symptoms(code),hypothesis_code')
          .order('symptom_id', { ascending: true }),
        'rules',
      ),
      readRows(
        client.from('hypotheses').select('code,name,description,prior,is_demo'),
        'hypotheses',
      ),
    ]);

  if (metadataRows.length === 0) {
    throw new RemoteKnowledgeBaseError('instrument_metadata tidak memiliki versi aktif.');
  }
  const metadata = asObject(metadataRows[0], 'instrument_metadata');

  const dimensions: RemoteDimension[] = dimensionRows.map((value, index) => {
    const row = asObject(value, `dimensions[${index}]`);
    return {
      code: readString(row, 'code', `dimensions[${index}]`),
      name: readString(row, 'name', `dimensions[${index}]`),
      description: readNullableString(row, 'description', `dimensions[${index}]`) ?? '',
      sortOrder: readInteger(row, 'sort_order', `dimensions[${index}]`),
    };
  });
  const dimensionCodes = assertUniqueCodes(
    dimensions.map((item) => item.code),
    'dimensions',
  );

  const symptoms: RemoteSymptom[] = symptomRows.map((value, index) => {
    const label = `symptoms[${index}]`;
    const row = asObject(value, label);
    const dimensionCode = readNestedCode(row.dimension, `${label}.dimension`);
    if (!dimensionCodes.has(dimensionCode)) {
      throw new RemoteKnowledgeBaseError(`${label} merujuk dimensi ${dimensionCode} yang tidak ada.`);
    }
    return {
      code: readString(row, 'code', label),
      text: readString(row, 'question_text', label),
      dimensionCode,
      sortOrder: readInteger(row, 'sort_order', label),
      sourceReference: readNullableString(row, 'source_reference', label),
      isActive: readBoolean(row, 'is_active', label),
      isDemo: readBoolean(row, 'is_demo', label),
    };
  });
  const symptomCodes = assertUniqueCodes(
    symptoms.map((item) => item.code),
    'symptoms',
  );

  const answerOptions: RemoteAnswerOption[] = optionRows.map((value, index) => {
    const label = `answer_options[${index}]`;
    const row = asObject(value, label);
    return {
      code: readString(row, 'code', label),
      label: readString(row, 'label', label),
      cfUser: readRange(row, 'cf_user', label, 0, 1),
      likertScore: readRange(row, 'likert_score', label, 1, 5),
      sortOrder: readInteger(row, 'sort_order', label),
      isDemo: readBoolean(row, 'is_demo', label),
      sourceReference: readNullableString(row, 'source_reference', label),
    };
  });
  assertUniqueCodes(
    answerOptions.map((item) => item.code),
    'answer_options',
  );

  const hypotheses: RemoteHypothesis[] = hypothesisRows.map((value, index) => {
    const label = `hypotheses[${index}]`;
    const row = asObject(value, label);
    const rawPrior = row.prior;
    const prior =
      rawPrior === null || rawPrior === undefined
        ? null
        : readRange(row, 'prior', label, 0, 1);
    return {
      code: readString(row, 'code', label),
      name: readString(row, 'name', label),
      description: readNullableString(row, 'description', label) ?? '',
      prior,
      isDemo: readBoolean(row, 'is_demo', label),
    };
  });
  assertUniqueCodes(
    hypotheses.map((item) => item.code),
    'hypotheses',
  );

  const rules: RemoteRule[] = ruleRows.map((value, index) => {
    const label = `rules[${index}]`;
    const row = asObject(value, label);
    const symptomCode = readNestedCode(row.symptom, `${label}.symptom`);
    if (!symptomCodes.has(symptomCode)) {
      throw new RemoteKnowledgeBaseError(`${label} merujuk gejala ${symptomCode} yang tidak ada.`);
    }
    return {
      symptomCode,
      hypothesisCode: readString(row, 'hypothesis_code', label),
      cfExpert: readRange(row, 'cf_expert', label, 0, 1),
      sourceReference: readNullableString(row, 'source_reference', label),
      isDemo: readBoolean(row, 'is_demo', label),
    };
  });
  const ruleKeys = new Set<string>();
  for (const rule of rules) {
    const key = `${rule.symptomCode}::${rule.hypothesisCode}`;
    if (ruleKeys.has(key)) {
      throw new RemoteKnowledgeBaseError(`Aturan ganda untuk ${key}.`);
    }
    ruleKeys.add(key);
  }

  if (
    dimensions.length === 0 ||
    answerOptions.length === 0 ||
    rules.length === 0 ||
    !symptoms.some((item) => item.isActive)
  ) {
    throw new RemoteKnowledgeBaseError(
      'Knowledge base Supabase tidak lengkap (dimensi, gejala aktif, opsi, atau aturan kosong).',
    );
  }

  return {
    version: readString(metadata, 'version', 'instrument_metadata'),
    instrumentName: readString(metadata, 'instrument_name', 'instrument_metadata'),
    categorySource: readString(metadata, 'category_source', 'instrument_metadata'),
    publishedAt: readNullableString(metadata, 'published_at', 'instrument_metadata'),
    dimensions,
    hypotheses,
    symptoms,
    answerOptions,
    rules,
  };
}

/**
 * Replaces the cached knowledge base in one transaction. Rows that disappear
 * remotely are deactivated instead of deleted so old history foreign keys stay
 * valid. Rules are snapshots-free and can be rebuilt safely.
 */
export async function applyRemoteKnowledgeBase(
  db: AppDatabase,
  snapshot: RemoteKnowledgeBase,
): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const dimension of snapshot.dimensions) {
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

    const remoteHypothesisCodes = new Set(snapshot.hypotheses.map((item) => item.code));
    for (const hypothesis of snapshot.hypotheses) {
      await db.runAsync(
        `INSERT INTO hypotheses (code, name, description, prior, is_demo)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET
           name = excluded.name,
           description = excluded.description,
           prior = excluded.prior,
           is_demo = excluded.is_demo`,
        [
          hypothesis.code,
          hypothesis.name,
          hypothesis.description,
          hypothesis.prior,
          hypothesis.isDemo ? 1 : 0,
        ],
      );
    }
    const cachedHypothesisRows = await db.getAllAsync<{ code: string }>(
      'SELECT code FROM hypotheses',
      [],
    );
    for (const row of cachedHypothesisRows) {
      if (!remoteHypothesisCodes.has(row.code)) {
        await db.runAsync('DELETE FROM hypotheses WHERE code = ?', [row.code]);
      }
    }

    for (const option of snapshot.answerOptions) {
      await db.runAsync(
        `INSERT INTO answer_options
           (code, label, cf_user, likert_score, sort_order, is_demo, source_reference)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET
           label = excluded.label,
           cf_user = excluded.cf_user,
           likert_score = excluded.likert_score,
           sort_order = excluded.sort_order,
           is_demo = excluded.is_demo,
           source_reference = excluded.source_reference`,
        [
          option.code,
          option.label,
          option.cfUser,
          option.likertScore,
          option.sortOrder,
          option.isDemo ? 1 : 0,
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

    const remoteSymptomCodes = new Set(snapshot.symptoms.map((item) => item.code));
    for (const symptom of snapshot.symptoms) {
      const dimensionId = dimensionIdByCode.get(symptom.dimensionCode);
      if (dimensionId === undefined) {
        throw new RemoteKnowledgeBaseError(
          `Dimensi ${symptom.dimensionCode} gagal disimpan ke cache.`,
        );
      }
      await db.runAsync(
        `INSERT INTO symptoms
           (code, question_text, dimension_id, sort_order, source_reference, is_active, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET
           question_text = excluded.question_text,
           dimension_id = excluded.dimension_id,
           sort_order = excluded.sort_order,
           source_reference = excluded.source_reference,
           is_active = excluded.is_active,
           is_demo = excluded.is_demo`,
        [
          symptom.code,
          symptom.text,
          dimensionId,
          symptom.sortOrder,
          symptom.sourceReference,
          symptom.isActive ? 1 : 0,
          symptom.isDemo ? 1 : 0,
        ],
      );
    }

    const cachedSymptomRows = await db.getAllAsync<IdByCodeRow>(
      'SELECT id, code FROM symptoms',
      [],
    );
    for (const row of cachedSymptomRows) {
      if (!remoteSymptomCodes.has(row.code)) {
        await db.runAsync('UPDATE symptoms SET is_active = 0 WHERE id = ?', [row.id]);
      }
    }

    await db.runAsync('DELETE FROM rules', []);
    const symptomRowsAfterWrite = await db.getAllAsync<IdByCodeRow>(
      'SELECT id, code FROM symptoms',
      [],
    );
    const symptomIdByCode = new Map(
      symptomRowsAfterWrite.map((row) => [row.code, row.id] as const),
    );
    for (const rule of snapshot.rules) {
      const symptomId = symptomIdByCode.get(rule.symptomCode);
      if (symptomId === undefined) {
        throw new RemoteKnowledgeBaseError(
          `Gejala ${rule.symptomCode} gagal disimpan ke cache.`,
        );
      }
      await db.runAsync(
        `INSERT INTO rules
           (symptom_id, hypothesis_code, cf_expert, source_reference, is_demo)
         VALUES (?, ?, ?, ?, ?)`,
        [
          symptomId,
          rule.hypothesisCode,
          rule.cfExpert,
          rule.sourceReference,
          rule.isDemo ? 1 : 0,
        ],
      );
    }

    await setMetadataValue(db, KNOWLEDGE_BASE_VERSION_KEY, snapshot.version);
    await setMetadataValue(db, KNOWLEDGE_BASE_SOURCE_KEY, KNOWLEDGE_BASE_SOURCE_SUPABASE);
    await setMetadataValue(
      db,
      INSTRUMENT_METADATA_KEY,
      JSON.stringify({
        version: snapshot.version,
        instrumentName: snapshot.instrumentName,
        categorySource: snapshot.categorySource,
        publishedAt: snapshot.publishedAt,
      }),
    );
  });
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new RemoteKnowledgeBaseError('Pengambilan knowledge base Supabase timed out.')),
      timeoutMs,
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * Best-effort startup sync. Never throws: an offline or unconfigured device
 * keeps using the last cached (or bundled DEMO) knowledge base.
 */
export async function syncRemoteKnowledgeBase(db: AppDatabase): Promise<SyncResult> {
  const client = getSupabaseClient();
  if (!client) {
    return { status: 'skipped', reason: 'Supabase belum dikonfigurasi.' };
  }

  try {
    const snapshot = await withTimeout(
      fetchRemoteKnowledgeBase(client as unknown as KnowledgeBaseClient),
      SYNC_TIMEOUT_MS,
    );
    const [localVersion, source, hypothesisCount] = await Promise.all([
      getMetadataValue(db, KNOWLEDGE_BASE_VERSION_KEY),
      getMetadataValue(db, KNOWLEDGE_BASE_SOURCE_KEY),
      db.getFirstAsync<CountRow>('SELECT COUNT(*) AS c FROM hypotheses', []),
    ]);

    if (
      localVersion === snapshot.version &&
      source === KNOWLEDGE_BASE_SOURCE_SUPABASE &&
      (hypothesisCount?.c ?? 0) > 0
    ) {
      return { status: 'unchanged', version: snapshot.version };
    }

    await applyRemoteKnowledgeBase(db, snapshot);
    return { status: 'applied', version: snapshot.version };
  } catch (error: unknown) {
    return {
      status: 'error',
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}
