import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPostgres, query, execute } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations(): Promise<void> {
  console.log(`🔄 [MIGRATIONS] Executing schema migrations (${isPostgres ? 'PostgreSQL' : 'SQLite'})...`);

  const schemaFile = isPostgres ? 'schema.pg.sql' : 'schema.sql';
  let schemaPath = path.join(__dirname, schemaFile);
  if (!fs.existsSync(schemaPath)) {
    const srcFallback = path.resolve(__dirname, '../../src/db', schemaFile);
    if (fs.existsSync(srcFallback)) {
      schemaPath = srcFallback;
    }
  }
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

  // Split and execute statements
  if (isPostgres) {
    // In PostgreSQL, execute the DDL block
    await execute(schemaSql);

    const tables = await query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';"
    );
    console.log(
      `✅ [MIGRATIONS] Success! Active PostgreSQL tables (${tables.length}):`,
      tables.map((t) => t.table_name).join(', ')
    );
  } else {
    // In SQLite mode
    const { db } = await import('./index.js');
    (db as any)?.exec(schemaSql);

    const tables = await query<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
    );
    console.log(
      `✅ [MIGRATIONS] Success! Active SQLite tables (${tables.length}):`,
      tables.map((t) => t.name).join(', ')
    );
  }
}

// Direct execution support
if (process.argv[1] && (process.argv[1].endsWith('migrate.ts') || process.argv[1].endsWith('migrate.js'))) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ [MIGRATIONS] Migration failed:', err);
      process.exit(1);
    });
}
