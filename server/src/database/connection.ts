import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";

export interface DatabaseConfig {
  readonly connectionString: string;
  readonly maxConnections: number;
  readonly idleTimeoutMillis: number;
  readonly connectionTimeoutMillis: number;
}

export function readDatabaseConfig(env: NodeJS.ProcessEnv = process.env): DatabaseConfig {
  const connectionString = env.ACADEMY_DATABASE_URL;
  if (!connectionString) throw new Error("ACADEMY_DATABASE_URL is required");

  let parsed: URL;
  try {
    parsed = new URL(connectionString);
  } catch {
    throw new Error("ACADEMY_DATABASE_URL must be a valid PostgreSQL URL");
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error("ACADEMY_DATABASE_URL must use postgres or postgresql protocol");
  }

  return {
    connectionString,
    maxConnections: readPositiveInt(env.ACADEMY_DB_POOL_MAX, 10, "ACADEMY_DB_POOL_MAX"),
    idleTimeoutMillis: readPositiveInt(env.ACADEMY_DB_IDLE_TIMEOUT_MS, 30_000, "ACADEMY_DB_IDLE_TIMEOUT_MS"),
    connectionTimeoutMillis: readPositiveInt(env.ACADEMY_DB_CONNECT_TIMEOUT_MS, 5_000, "ACADEMY_DB_CONNECT_TIMEOUT_MS"),
  };
}

function readPositiveInt(value: string | undefined, fallback: number, name: string): number {
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(value)) throw new Error(`${name} must be a positive integer`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) throw new Error(`${name} must be a positive integer`);
  return parsed;
}

export interface AcademyDatabase {
  readonly pool: Pool;
  readonly db: NodePgDatabase<typeof schema>;
  close(): Promise<void>;
}

export function createAcademyDatabase(config = readDatabaseConfig()): AcademyDatabase {
  const pool = new Pool({
    connectionString: config.connectionString,
    max: config.maxConnections,
    idleTimeoutMillis: config.idleTimeoutMillis,
    connectionTimeoutMillis: config.connectionTimeoutMillis,
    application_name: "vtuber-academy-server",
  });

  return {
    pool,
    db: drizzle(pool, { schema }),
    close: () => pool.end(),
  };
}
