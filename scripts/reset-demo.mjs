#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const appEnv = (process.env.APP_ENV || 'development').toLowerCase();
const dataMode = (process.env.DATA_MODE || 'sqlite').toLowerCase();

if (appEnv === 'production' || dataMode !== 'sqlite') {
  console.error('SECURITY_ABORT: scripts/reset-demo.mjs is strictly forbidden in production/supabase mode.');
  process.exit(1);
}

const dbPath = path.resolve(process.cwd(), process.env.SQLITE_DATABASE_PATH || './data/demo.sqlite');
if (!fs.existsSync(dbPath)) {
  console.log('No existing SQLite demo file found; run the app or db:seed:demo to initialize.');
  process.exit(0);
}

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('BEGIN IMMEDIATE;');
try {
  for (const tbl of [
    'activity_logs',
    'notifications',
    'impact_records',
    'collections',
    'allocations',
    'matching_records',
    'donations',
    'organisation_memberships',
    'sessions',
    'organisations',
    'users',
  ]) {
    const exists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(tbl);
    if (exists) db.prepare(`DELETE FROM ${tbl}`).run();
  }
  db.exec('COMMIT;');
  console.log('Cleared demo SQLite tables at:', dbPath, '(next request will re-seed fresh demo data)');
} catch (e) {
  db.exec('ROLLBACK;');
  throw e;
} finally {
  db.close();
}
