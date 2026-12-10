import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema.ts",
  out: "./drizzle",
  // `generate` is offline; this placeholder is never used to connect. Runtime
  // migrations validate ACADEMY_DATABASE_URL in the connection factory.
  dbCredentials: { url: process.env.ACADEMY_DATABASE_URL ?? "postgresql://offline:offline@127.0.0.1/offline" },
  strict: true,
  verbose: true,
});
