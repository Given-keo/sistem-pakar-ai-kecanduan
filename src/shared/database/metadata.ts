import type { AppDatabase } from './types';

/** Keys stored in the local `app_metadata` table. */
export const KNOWLEDGE_BASE_VERSION_KEY = 'knowledge_base_version';
export const KNOWLEDGE_BASE_SOURCE_KEY = 'knowledge_base_source';
export const INSTRUMENT_METADATA_KEY = 'instrument_metadata';

export const KNOWLEDGE_BASE_SOURCE_BUNDLED = 'bundled';
export const KNOWLEDGE_BASE_SOURCE_SUPABASE = 'supabase';

interface MetadataRow {
  value: string;
}

/** Reads one metadata value, or null when the key has never been written. */
export async function getMetadataValue(
  db: AppDatabase,
  key: string,
): Promise<string | null> {
  const row = await db.getFirstAsync<MetadataRow>(
    'SELECT value FROM app_metadata WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

/** Inserts or replaces one metadata value. */
export async function setMetadataValue(
  db: AppDatabase,
  key: string,
  value: string,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO app_metadata (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
}
