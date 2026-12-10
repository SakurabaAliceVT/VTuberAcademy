import { describe, expect, it } from "vitest";
import { readGeneratorDatabaseConfig } from "./connection.js";

describe("readGeneratorDatabaseConfig", () => {
  it("requires an explicit generator PostgreSQL URL and uses a bounded pool", () => {
    expect(readGeneratorDatabaseConfig({ GENERATOR_DATABASE_URL: "postgres://generator:secret@localhost/generator" }))
      .toEqual({ connectionString: "postgres://generator:secret@localhost/generator", maxConnections: 5, connectionTimeoutMillis: 5_000 });
  });

  it("does not accept SQLite or invalid pool sizing", () => {
    expect(() => readGeneratorDatabaseConfig({ GENERATOR_DATABASE_URL: "sqlite://secret" })).toThrow(/postgres or postgresql protocol/);
    expect(() => readGeneratorDatabaseConfig({ GENERATOR_DATABASE_URL: "postgres://host/db", GENERATOR_DB_POOL_MAX: "-1" }))
      .toThrow(/GENERATOR_DB_POOL_MAX/);
  });
});
