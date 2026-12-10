import { describe, expect, it } from "vitest";
import { readDatabaseConfig } from "./connection.js";

describe("readDatabaseConfig", () => {
  it("requires a PostgreSQL URL and returns bounded pool defaults", () => {
    expect(readDatabaseConfig({ ACADEMY_DATABASE_URL: "postgresql://academy:secret@localhost/academy" })).toEqual({
      connectionString: "postgresql://academy:secret@localhost/academy",
      maxConnections: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  });

  it("rejects non-PostgreSQL schemes and invalid pool limits without echoing secrets", () => {
    expect(() => readDatabaseConfig({ ACADEMY_DATABASE_URL: "sqlite://secret" })).toThrow(/postgres or postgresql protocol/i);
    expect(() => readDatabaseConfig({ ACADEMY_DATABASE_URL: "postgres://secret@host/db", ACADEMY_DB_POOL_MAX: "0" })).toThrow(/ACADEMY_DB_POOL_MAX/);
    expect(() => readDatabaseConfig({})).toThrow(/ACADEMY_DATABASE_URL is required/);
  });
});
