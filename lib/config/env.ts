export type RippleAppEnv = 'development' | 'production';
export type DataMode = 'sqlite' | 'supabase';
export type DatabaseTarget = 'demo' | 'live';

export interface HybridRuntimeConfig {
  appEnv: RippleAppEnv;
  dataMode: DataMode;
  target: DatabaseTarget;
  isDemoMode: boolean;
  sqliteDatabasePath: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  sessionSecret: string;
}

function resolveAppEnv(): RippleAppEnv {
  const raw = process.env.APP_ENV?.trim().toLowerCase();
  if (raw === 'production') return 'production';
  if (raw === 'development') return 'development';
  if (process.env.NODE_ENV === 'production' && process.env.DATA_MODE === 'supabase') {
    return 'production';
  }
  return 'development';
}

function resolveDataMode(appEnv: RippleAppEnv, overrideTarget?: DatabaseTarget): DataMode {
  if (overrideTarget === 'demo') return 'sqlite';
  if (overrideTarget === 'live') return 'supabase';

  const raw = process.env.DATA_MODE?.trim().toLowerCase();
  if (raw === 'supabase') return 'supabase';
  if (raw === 'sqlite') {
    if (appEnv === 'production') {
      throw new Error(
        'SECURITY_ERROR: APP_ENV=production cannot run with DATA_MODE=sqlite. Production must use DATA_MODE=supabase.'
      );
    }
    return 'sqlite';
  }

  if (appEnv === 'production') {
    throw new Error(
      'CONFIGURATION_ERROR: DATA_MODE=supabase is required when APP_ENV=production.'
    );
  }
  return 'sqlite';
}

export function getHybridConfig(overrideTarget?: DatabaseTarget): HybridRuntimeConfig {
  const appEnv = resolveAppEnv();
  const dataMode = resolveDataMode(appEnv, overrideTarget);
  const target: DatabaseTarget = dataMode === 'sqlite' ? 'demo' : 'live';

  const sqliteDatabasePath =
    process.env.SQLITE_DATABASE_PATH?.trim() || './data/demo.sqlite';

  const supabaseUrl = process.env.SUPABASE_URL?.trim() || '';
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    '';
  const supabaseServiceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    '';

  if (dataMode === 'supabase') {
    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      throw new Error(
        'CONFIGURATION_ERROR: SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY are required when DATA_MODE=supabase.'
      );
    }
  }

  const sessionSecret = process.env.AUTH_SESSION_SECRET?.trim() || '';
  if (appEnv === 'production' && sessionSecret.length < 24) {
    throw new Error(
      'CONFIGURATION_ERROR: AUTH_SESSION_SECRET (24+ chars) is required in production.'
    );
  }

  return {
    appEnv,
    dataMode,
    target,
    isDemoMode: dataMode === 'sqlite',
    sqliteDatabasePath,
    supabaseUrl,
    supabaseAnonKey,
    supabaseServiceRoleKey,
    sessionSecret: sessionSecret || 'ripple-bite-local-dev-secret-key',
  };
}

// Backwards-compatible helper for existing SQLite client & isolation tests
export function getServerDatabaseConfig(overrideTarget?: DatabaseTarget) {
  if (overrideTarget === 'live' && process.env.LIVE_DATABASE_URL?.startsWith('file:')) {
    return {
      appEnv: resolveAppEnv(),
      target: 'live' as const,
      databaseUrl: process.env.LIVE_DATABASE_URL.trim(),
      isDemoMode: false,
      sessionSecret: process.env.AUTH_SESSION_SECRET?.trim() || 'ripple-bite-local-dev-secret-key',
    };
  }

  const cfg = getHybridConfig(overrideTarget);
  const databaseUrl =
    cfg.target === 'demo'
      ? process.env.DEMO_DATABASE_URL?.trim() || `file:${cfg.sqliteDatabasePath}`
      : process.env.LIVE_DATABASE_URL?.trim() || 'supabase://remote';

  return {
    appEnv: cfg.appEnv,
    target: cfg.target,
    databaseUrl,
    isDemoMode: cfg.isDemoMode,
    sessionSecret: cfg.sessionSecret,
  };
}
