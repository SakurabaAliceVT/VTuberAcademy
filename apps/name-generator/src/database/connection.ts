import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";

export interface GeneratorDatabaseConfig {
  readonly connectionString: string;
  readonly maxConnections: number;
  readonly connectionTimeoutMillis: number;
}

export function readGeneratorDatabaseConfig(env: NodeJS.ProcessEnv = process.env): GeneratorDatabaseConfig {
  const connectionString = env.GENERATOR_DATABASE_URL;
  if (!connectionString) throw new Error("GENERATOR_DATABASE_URL is required");
  let parsed: URL;
  try { parsed = new URL(connectionString); } catch { throw new Error("GENERATOR_DATABASE_URL must be a valid PostgreSQL URL"); }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error("GENERATOR_DATABASE_URL must use postgres or postgresql protocol");
  }
  const maxConnections = readPositiveInt(env.GENERATOR_DB_POOL_MAX, 5, "GENERATOR_DB_POOL_MAX");
  const connectionTimeoutMillis = readPositiveInt(env.GENERATOR_DB_CONNECT_TIMEOUT_MS, 5_000, "GENERATOR_DB_CONNECT_TIMEOUT_MS");
  return { connectionString, maxConnections, connectionTimeoutMillis };
}

function readPositiveInt(value: string | undefined, fallback: number, name: string): number {
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) {
    throw new Error(`${name} must be a positive integer`);
  }
  return Number(value);
}

export interface GeneratorDatabase {
  readonly pool: Pool;
  readonly db: NodePgDatabase<typeof schema>;
  close(): Promise<void>;
}

export function createGeneratorDatabase(config = readGeneratorDatabaseConfig()): GeneratorDatabase {
  const pool = new Pool({
    connectionString: config.connectionString,
    max: config.maxConnections,
    connectionTimeoutMillis: config.connectionTimeoutMillis,
    application_name: "vtuber-academy-name-generator",
  });
  return { pool, db: drizzle(pool, { schema }), close: () => pool.end() };
}
