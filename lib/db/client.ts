import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { getServerDatabaseConfig, type DatabaseTarget } from '@/lib/config/env';

export interface DbConnection {
  target: DatabaseTarget;
  databaseUrl: string;
  raw: DatabaseSync;
  all<T = Record<string, unknown>>(sql: string, params?: SQLInputValue[]): T[];
  get<T = Record<string, unknown>>(sql: string, params?: SQLInputValue[]): T | undefined;
  run(sql: string, params?: SQLInputValue[]): { changes: number; lastInsertRowid: number | bigint };
  exec(sql: string): void;
  transaction<T>(fn: () => T): T;
}

const connectionPool = new Map<string, DbConnection>();

function resolveSqlitePath(databaseUrl: string): string {
  if (databaseUrl === ':memory:') return ':memory:';
  if (!databaseUrl.startsWith('file:')) {
    throw new Error(
      `UNSUPPORTED_DATABASE_URL: Local runtime uses file: SQLite URLs (got "${databaseUrl.split(':')[0]}:..."). For PostgreSQL deployments, use the pg adapter.`
    );
  }
  const rel = databaseUrl.slice('file:'.length);
  const abs = path.isAbsolute(rel) ? rel : path.resolve(process.cwd(), rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  return abs;
}

export function getDbConnection(overrideTarget?: DatabaseTarget): DbConnection {
  const cfg = getServerDatabaseConfig(overrideTarget);
  const cacheKey = `${cfg.target}::${cfg.databaseUrl}`;

  const existing = connectionPool.get(cacheKey);
  if (existing) {
    return existing;
  }

  const filePath = resolveSqlitePath(cfg.databaseUrl);
  const raw = new DatabaseSync(filePath);
  raw.exec('PRAGMA foreign_keys = ON;');
  if (filePath !== ':memory:') {
    raw.exec('PRAGMA journal_mode = WAL;');
    raw.exec('PRAGMA busy_timeout = 5000;');
  }

  const conn: DbConnection = {
    target: cfg.target,
    databaseUrl: cfg.databaseUrl,
    raw,
    all<T>(sql: string, params: SQLInputValue[] = []): T[] {
      const stmt = raw.prepare(sql);
      return stmt.all(...params) as T[];
    },
    get<T>(sql: string, params: SQLInputValue[] = []): T | undefined {
      const stmt = raw.prepare(sql);
      return stmt.get(...params) as T | undefined;
    },
    run(sql: string, params: SQLInputValue[] = []) {
      const stmt = raw.prepare(sql);
      return stmt.run(...params);
    },
    exec(sql: string) {
      raw.exec(sql);
    },
    transaction<T>(fn: () => T): T {
      raw.exec('BEGIN IMMEDIATE;');
      try {
        const result = fn();
        raw.exec('COMMIT;');
        return result;
      } catch (err) {
        try {
          raw.exec('ROLLBACK;');
        } catch {
          // Ignore rollback error if transaction was already closed
        }
        throw err;
      }
    },
  };

  connectionPool.set(cacheKey, conn);
  return conn;
}

export function closeAllDbConnections(): void {
  for (const conn of connectionPool.values()) {
    try {
      conn.raw.close();
    } catch {
      // Ignore already closed
    }
  }
  connectionPool.clear();
}
