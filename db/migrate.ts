import fs from 'node:fs';
import path from 'node:path';
import type { DbConnection } from '@/lib/db/client';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'db/migrations');
const migratedKeys = new Set<string>();

export function runMigrations(db: DbConnection): string[] {
  const key = `${db.target}::${db.databaseUrl}`;
  if (migratedKeys.has(key)) {
    return [];
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const applied = new Set(
    db
      .all<{ version: string }>('SELECT version FROM schema_migrations')
      .map((r) => r.version)
  );

  const newlyApplied: string[] = [];

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    db.transaction(() => {
      db.exec(sql);
      db.run(
        'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        [file, new Date().toISOString()]
      );
    });
    newlyApplied.push(file);
  }

  migratedKeys.add(key);
  return newlyApplied;
}

export function getMigrationStatus(db: DbConnection): {
  applied: string[];
  pending: string[];
} {
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const tableExists = db.get<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'"
  );
  if (!tableExists) {
    return { applied: [], pending: files };
  }

  const applied = db
    .all<{ version: string }>('SELECT version FROM schema_migrations ORDER BY version ASC')
    .map((r) => r.version);
  const appliedSet = new Set(applied);
  const pending = files.filter((f) => !appliedSet.has(f));
  return { applied, pending };
}

export function clearMigrationCache(): void {
  migratedKeys.clear();
}
