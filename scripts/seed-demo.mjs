#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const appEnv = (process.env.APP_ENV || 'development').toLowerCase();
const dataMode = (process.env.DATA_MODE || 'sqlite').toLowerCase();

if (appEnv === 'production' || dataMode !== 'sqlite') {
  console.error('SECURITY_ABORT: scripts/seed-demo.mjs may only run when DATA_MODE=sqlite and APP_ENV!=production.');
  process.exit(1);
}

const dbPath = path.resolve(process.cwd(), process.env.SQLITE_DATABASE_PATH || './data/demo.sqlite');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');

const migrationsDir = path.resolve(process.cwd(), 'db/migrations');
db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL);');
const applied = new Set(db.prepare('SELECT version FROM schema_migrations').all().map((r) => r.version));

for (const file of fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()) {
  if (applied.has(file)) continue;
  const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
  db.exec('BEGIN IMMEDIATE;');
  try {
    db.exec(sql);
    db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)').run(file, new Date().toISOString());
    db.exec('COMMIT;');
    console.log('Applied migration:', file);
  } catch (e) {
    db.exec('ROLLBACK;');
    throw e;
  }
}

console.log('SQLite demo database ready at:', dbPath);
db.close();
