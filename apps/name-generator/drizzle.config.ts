import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema.ts",
  out: "./drizzle",
  // Schema generation is offline; runtime migration uses GENERATOR_DATABASE_URL.
  dbCredentials: { url: process.env.GENERATOR_DATABASE_URL ?? "postgresql://offline:offline@127.0.0.1/offline" },
  strict: true,
  verbose: true,
});
