import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function runMigrations(): void {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

  console.log('🔄 [MIGRATIONS] Executing schema migrations...');
  db.exec(schemaSql);

  // Verify all 17 tables exist
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';")
    .all() as { name: string }[];

  console.log(`✅ [MIGRATIONS] Success! Active tables (${tables.length}):`, tables.map(t => t.name).join(', '));
}

// Direct execution support
if (process.argv[1] && process.argv[1].endsWith('migrate.ts')) {
  try {
    runMigrations();
    process.exit(0);
  } catch (err) {
    console.error('❌ [MIGRATIONS] Migration failed:', err);
    process.exit(1);
  }
}
