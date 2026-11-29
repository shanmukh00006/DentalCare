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

// SQLite Instance (Local dev fallback & ephemeral /tmp fallback for serverless)
export let sqliteDb: any = null;
export { sqliteDb as db };
let sqliteInTx = false;

export async function getSqliteDb(): Promise<any> {
  if (sqliteDb) return sqliteDb;
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const isServerless = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
    const DATA_DIR = isServerless ? '/tmp' : path.resolve(__dirname, '../../data');
    if (!fs.existsSync(DATA_DIR)) {
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      } catch {}
    }

    const DB_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, 'vijay_dental.db');
    sqliteDb = new DatabaseSync(DB_PATH);

    sqliteDb.exec('PRAGMA journal_mode = WAL;');
    sqliteDb.exec('PRAGMA foreign_keys = ON;');
    sqliteDb.exec('PRAGMA busy_timeout = 5000;');

    if (isServerless) {
      console.warn('⚠️ [DB NOTICE] Running in serverless without DATABASE_URL. Using /tmp SQLite fallback.');
      console.warn('⚠️ Please add DATABASE_URL (Neon/Supabase PostgreSQL) in Vercel Settings -> Environment Variables for persistent production storage.');
    }
  } catch (err: any) {
    console.warn('⚠️ [DB NOTICE] SQLite not loaded (Node.js runtime environment):', err?.message);
  }
  return sqliteDb;
}

if (isPostgres) {
  const connectionString = process.env.DATABASE_URL!;
  const isLocalhost = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

  pgPool = new pg.Pool({
    connectionString,
    ssl: isLocalhost ? false : { rejectUnauthorized: false },
    max: 4, // serverless pooler friendly, avoids connection starvation
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000, // 10s to gracefully handle cold-starting sleeping databases
  });

  pgPool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client:', err);
  });
}

/**
 * Lazy, atomic database self-healing initializer.
 * If tables do not exist on cold start (e.g. freshly connected Neon DB),
 * migrations and seeds are executed automatically before servicing queries.
 */
let dbInitPromise: Promise<void> | null = null;
let isInitializingDb = false;

export async function ensureDbInitialized(): Promise<void> {
  if (isInitializingDb) return;
  if (dbInitPromise) return dbInitPromise;

  isInitializingDb = true;
  dbInitPromise = (async () => {
    try {
      if (isPostgres && pgPool) {
        const check = await pgPool.query<{ table_exists: string | null }>(
          "SELECT to_regclass('public.appointments') as table_exists;"
        );
        if (!check.rows[0]?.table_exists) {
          console.log('🔄 [DB AUTO-INIT] Production tables not found in PostgreSQL. Executing schema migrations & seeds...');
          const { runMigrations } = await import('./migrate.js');
          await runMigrations();
          const { seedDatabase } = await import('./seed.js');
          await seedDatabase();
          console.log('✅ [DB AUTO-INIT] Migration & seeding completed successfully!');
        } else {
          try {
            const adminEmail = (process.env.ADMIN_EMAIL || 'vijaydental2026@gmail.com').toLowerCase().trim();
            const adminCheck = await pgPool.query<{ id: string }>(
              "SELECT id FROM admin_users WHERE email = $1;",
              [adminEmail]
            );
            const docCheck = await pgPool.query<{ cnt: string }>("SELECT COUNT(*) as cnt FROM doctors;");
            if (!adminCheck.rows[0]?.id || Number(docCheck.rows[0]?.cnt || 0) === 0) {
              console.log(`🌱 [DB AUTO-INIT] Primary admin (${adminEmail}) not found. Seeding clinic records...`);
              const { seedDatabase } = await import('./seed.js');
              await seedDatabase();
              console.log('✅ [DB AUTO-INIT] Seeding completed successfully!');
            }
          } catch {}
        }
      } else {
        const localDb = await getSqliteDb();
        if (localDb) {
          const check = localDb
            .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='appointments';")
            .get();
          if (!check) {
            console.log('🔄 [DB AUTO-INIT] SQLite tables not found. Executing schema migrations & seeds...');
            const { runMigrations } = await import('./migrate.js');
            await runMigrations();
            const { seedDatabase } = await import('./seed.js');
            await seedDatabase();
            console.log('✅ [DB AUTO-INIT] SQLite migration & seeding completed successfully!');
          } else {
            try {
              const adminEmail = (process.env.ADMIN_EMAIL || 'vijaydental2026@gmail.com').toLowerCase().trim();
              const adminCheck: any = localDb.prepare("SELECT id FROM admin_users WHERE email = ?;").get(adminEmail);
              const docCheck: any = localDb.prepare("SELECT COUNT(*) as cnt FROM doctors;").get();
              if (!adminCheck?.id || Number(docCheck?.cnt || 0) === 0) {
                console.log(`🌱 [DB AUTO-INIT] Primary admin (${adminEmail}) not found. Seeding clinic records...`);
                const { seedDatabase } = await import('./seed.js');
                await seedDatabase();
                console.log('✅ [DB AUTO-INIT] SQLite seeding completed successfully!');
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      console.error('❌ [DB AUTO-INIT ERROR] Failed to initialize database:', err);
      dbInitPromise = null; // Allow retry on subsequent request
      throw err;
    } finally {
      isInitializingDb = false;
    }
  })();

  return dbInitPromise;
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
  await ensureDbInitialized();

  if (isPostgres && pgPool) {
    const txClient = txStorage.getStore();
    const pgSql = toPgSql(sql);
    const hasParams = params && params.length > 0;
    const result = txClient
      ? (hasParams ? await txClient.query(pgSql, params) : await txClient.query(pgSql))
      : (hasParams ? await pgPool.query(pgSql, params) : await pgPool.query(pgSql));
    return result.rows as T[];
  }

  const localDb = await getSqliteDb();
  if (localDb) {
    const stmt = localDb.prepare(sql);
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
  await ensureDbInitialized();

  if (isPostgres && pgPool) {
    const txClient = txStorage.getStore();
    const pgSql = toPgSql(sql);
    const hasParams = params && params.length > 0;
    const result = txClient
      ? (hasParams ? await txClient.query(pgSql, params) : await txClient.query(pgSql))
      : (hasParams ? await pgPool.query(pgSql, params) : await pgPool.query(pgSql));
    return { changes: result.rowCount || 0 };
  }

  const localDb = await getSqliteDb();
  if (localDb) {
    const stmt = localDb.prepare(sql);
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
  await ensureDbInitialized();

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

  const localDb = await getSqliteDb();
  if (localDb) {
    if (sqliteInTx) {
      return await fn();
    }

    sqliteInTx = true;
    localDb.exec('BEGIN IMMEDIATE;');
    try {
      const result = await fn();
      localDb.exec('COMMIT;');
      return result;
    } catch (err) {
      localDb.exec('ROLLBACK;');
      throw err;
    } finally {
      sqliteInTx = false;
    }
  }

  throw new Error('Database client not initialized');
}

/**
 * Generate sequential OP Token: VDC-{YEAR}-{NNN}
 * Atomic across both engines via ON CONFLICT ... RETURNING
 */
export async function generateOPToken(): Promise<string> {
  const currentYear = new Date().getFullYear();

  return transaction(async () => {
    const upsertSql = `
      INSERT INTO op_token_counters (year, last_number)
      VALUES (?, 101)
      ON CONFLICT (year) DO UPDATE
      SET last_number = op_token_counters.last_number + 1
      RETURNING last_number;
    `;

    const row = await queryOne<{ last_number: number }>(upsertSql, [currentYear]);
    const num = row ? Number(row.last_number) : 101;
    return `VDC-${currentYear}-${String(num).padStart(3, '0')}`;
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
