import type { SQLiteBindValue, SQLiteRunResult } from 'expo-sqlite';

export type DatabaseParams = SQLiteBindValue[];

/**
 * Minimal database surface used by migrations and repositories. The
 * expo-sqlite `SQLiteDatabase` class satisfies this interface structurally,
 * while tests can provide an in-memory SQLite adapter.
 */
export interface AppDatabase {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, params: DatabaseParams): Promise<SQLiteRunResult>;
  getFirstAsync<T>(source: string, params: DatabaseParams): Promise<T | null>;
  getAllAsync<T>(source: string, params: DatabaseParams): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
