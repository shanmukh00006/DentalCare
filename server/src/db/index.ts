import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data directory for persistent SQLite database
const DATA_DIR = path.resolve(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, 'vijay_dental.db');

// Initialize SQLite database instance
export const db = new DatabaseSync(DB_PATH);

// Configure WAL mode and foreign key constraints for maximum reliability and concurrency
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');

/**
 * Execute a query returning multiple rows
 */
export function query<T = any>(sql: string, params: any[] = []): T[] {
  const stmt = db.prepare(sql);
  return stmt.all(...params) as T[];
}

/**
 * Execute a query returning a single row or null
 */
export function queryOne<T = any>(sql: string, params: any[] = []): T | null {
  const stmt = db.prepare(sql);
  const rows = stmt.all(...params) as T[];
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Execute a non-query command (INSERT, UPDATE, DELETE)
 */
export function execute(sql: string, params: any[] = []): { changes: number; lastInsertRowid: number | bigint } {
  const stmt = db.prepare(sql);
  const result = stmt.run(...params);
  return {
    changes: Number(result.changes),
    lastInsertRowid: result.lastInsertRowid,
  };
}

let inTransaction = false;

/**
 * Transaction wrapper ensuring atomic consistency with nested transaction support
 */
export function transaction<T>(fn: () => T): T {
  if (inTransaction) {
    return fn();
  }

  inTransaction = true;
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  } finally {
    inTransaction = false;
  }
}

/**
 * Generate sequential OP Token: VDC-{YEAR}-{NNN}
 * Protected by atomic transaction and DB counter table
 */
export function generateOPToken(): string {
  const currentYear = new Date().getFullYear();

  return transaction(() => {
    // Ensure counter row exists for current year
    const existing = queryOne<{ last_number: number }>(
      'SELECT last_number FROM op_token_counters WHERE year = ?',
      [currentYear]
    );

    let nextNumber = 101;
    if (existing) {
      nextNumber = existing.last_number + 1;
      execute(
        'UPDATE op_token_counters SET last_number = ? WHERE year = ?',
        [nextNumber, currentYear]
      );
    } else {
      execute(
        'INSERT INTO op_token_counters (year, last_number) VALUES (?, ?)',
        [currentYear, nextNumber]
      );
    }

    return `VDC-${currentYear}-${String(nextNumber).padStart(3, '0')}`;
  });
}
