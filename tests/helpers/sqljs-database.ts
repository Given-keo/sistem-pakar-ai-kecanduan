import { fileURLToPath } from 'node:url';

import initSqlJs, { type Database, type SqlValue } from 'sql.js';

import type { AppDatabase, DatabaseParams } from '@/shared/database/types';

const WASM_PATH = fileURLToPath(
  new URL('../../node_modules/sql.js/dist/sql-wasm.wasm', import.meta.url),
);

/**
 * Adapts sql.js to the app's minimal `AppDatabase` interface so the real
 * migrations and repositories can be exercised in Node during tests.
 */
export interface TestDatabase {
  database: AppDatabase;
  raw: Database;
  close: () => void;
}

export async function createTestDatabase(): Promise<TestDatabase> {
  const SQL = await initSqlJs({
    locateFile: () => WASM_PATH,
  });

  const raw = new SQL.Database();

  const database: AppDatabase = {
    async execAsync(source: string): Promise<void> {
      raw.exec(source);
    },

    async runAsync(source: string, params: DatabaseParams) {
      const statement = raw.prepare(source);
      try {
        statement.bind(params as SqlValue[]);
        statement.step();
      } finally {
        statement.free();
      }

      const changes = raw.getRowsModified();
      const lastInsertRowId = readLastInsertRowId(raw);

      return { lastInsertRowId, changes };
    },

    async getFirstAsync<T>(source: string, params: DatabaseParams): Promise<T | null> {
      const rows = readRows<T>(raw, source, params);
      return rows[0] ?? null;
    },

    async getAllAsync<T>(source: string, params: DatabaseParams): Promise<T[]> {
      return readRows<T>(raw, source, params);
    },

    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };

  return {
    database,
    raw,
    close: () => raw.close(),
  };
}

function readRows<T>(raw: Database, source: string, params: DatabaseParams): T[] {
  const statement = raw.prepare(source);
  const rows: T[] = [];

  try {
    statement.bind(params as SqlValue[]);
    while (statement.step()) {
      rows.push(statement.getAsObject() as T);
    }
  } finally {
    statement.free();
  }

  return rows;
}

function readLastInsertRowId(raw: Database): number {
  const result = raw.exec('SELECT last_insert_rowid() AS id');
  const value = result[0]?.values[0]?.[0];
  return typeof value === 'number' ? value : 0;
}
