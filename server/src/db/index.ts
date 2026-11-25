import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { AsyncLocalStorage } from 'node:async_hooks';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database mode detection
export const isPostgres = Boolean(process.env.DATABASE_URL && process.env.USE_SQLITE !== 'true');

// Postgres Pool & Client Storage for Transactions
let pgPool: pg.Pool | null = null;
const txStorage = new AsyncLocalStorage<pg.PoolClient>();

// SQLite Instance (Local dev fallback)
export let sqliteDb: DatabaseSync | null = null;
export { sqliteDb as db };
let sqliteInTx = false;

if (isPostgres) {
  const connectionString = process.env.DATABASE_URL!;
  const isLocalhost = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

  pgPool = new pg.Pool({
    connectionString,
    ssl: isLocalhost ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  pgPool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client:', err);
  });
} else {
  const DATA_DIR = path.resolve(__dirname, '../../data');
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const DB_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, 'vijay_dental.db');
  sqliteDb = new DatabaseSync(DB_PATH);

  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  sqliteDb.exec('PRAGMA busy_timeout = 5000;');
}

/**
 * Convert standard '?' placeholders to PostgreSQL '$1, $2...' positional parameters
 */
export function toPgSql(sql: string): string {
  let paramIndex = 1;
  return sql.replace(/\?/g, () => `$${paramIndex++}`);
}

/**
 * Execute a query returning an array of typed rows
 */
export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  if (isPostgres && pgPool) {
    const txClient = txStorage.getStore();
    const pgSql = toPgSql(sql);
    const result = txClient
      ? await txClient.query(pgSql, params)
      : await pgPool.query(pgSql, params);
    return result.rows as T[];
  }

  if (sqliteDb) {
    const stmt = sqliteDb.prepare(sql);
    return stmt.all(...params) as T[];
  }

  throw new Error('Database client not initialized');
}

/**
 * Execute a query returning a single row or null
 */
export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Execute a non-query command (INSERT, UPDATE, DELETE)
 */
export async function execute(
  sql: string,
  params: any[] = []
): Promise<{ changes: number; lastInsertRowid?: number | bigint }> {
  if (isPostgres && pgPool) {
    const txClient = txStorage.getStore();
    const pgSql = toPgSql(sql);
    const result = txClient
      ? await txClient.query(pgSql, params)
      : await pgPool.query(pgSql, params);
    return { changes: result.rowCount || 0 };
  }

  if (sqliteDb) {
    const stmt = sqliteDb.prepare(sql);
    const result = stmt.run(...params);
    return {
      changes: Number(result.changes),
      lastInsertRowid: result.lastInsertRowid,
    };
  }

  throw new Error('Database client not initialized');
}

/**
 * Transaction wrapper ensuring atomic consistency across both PostgreSQL and SQLite
 */
export async function transaction<T>(fn: () => Promise<T>): Promise<T> {
  if (isPostgres && pgPool) {
    // If already inside a transaction, run re-entrantly
    if (txStorage.getStore()) {
      return await fn();
    }

    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      const result = await txStorage.run(client, async () => {
        return await fn();
      });
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  if (sqliteDb) {
    if (sqliteInTx) {
      return await fn();
    }

    sqliteInTx = true;
    sqliteDb.exec('BEGIN IMMEDIATE;');
    try {
      const result = await fn();
      sqliteDb.exec('COMMIT;');
      return result;
    } catch (err) {
      sqliteDb.exec('ROLLBACK;');
      throw err;
    } finally {
      sqliteInTx = false;
    }
  }

  throw new Error('Database client not initialized');
}

/**
 * Generate sequential OP Token: VDC-{YEAR}-{NNN}
 * Protected by atomic transaction and DB counter table
 */
export async function generateOPToken(): Promise<string> {
  const currentYear = new Date().getFullYear();

  return transaction(async () => {
    let existing: { last_number: number } | null;

    if (isPostgres) {
      existing = await queryOne<{ last_number: number }>(
        'SELECT last_number FROM op_token_counters WHERE year = ? FOR UPDATE',
        [currentYear]
      );
    } else {
      existing = await queryOne<{ last_number: number }>(
        'SELECT last_number FROM op_token_counters WHERE year = ?',
        [currentYear]
      );
    }

    let nextNumber = 101;
    if (existing) {
      nextNumber = Number(existing.last_number) + 1;
      await execute(
        'UPDATE op_token_counters SET last_number = ? WHERE year = ?',
        [nextNumber, currentYear]
      );
    } else {
      await execute(
        'INSERT INTO op_token_counters (year, last_number) VALUES (?, ?)',
        [currentYear, nextNumber]
      );
    }

    return `VDC-${currentYear}-${String(nextNumber).padStart(3, '0')}`;
  });
}

/**
 * Graceful close for server teardown
 */
export async function closeDb(): Promise<void> {
  if (pgPool) {
    await pgPool.end();
  }
}
