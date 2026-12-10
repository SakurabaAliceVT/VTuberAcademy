import { sql } from "drizzle-orm";
import { check, jsonb, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

export const generationRequests = pgTable("generation_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  idempotencyKey: text("idempotency_key").notNull(),
  requestHash: text("request_hash").notNull(),
  status: text("status").notNull(),
  input: jsonb("input").notNull(),
  result: jsonb("result"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  ackAt: timestamp("ack_at", { withTimezone: true }),
  errorCode: text("error_code"),
  leaseUntil: timestamp("lease_until", { withTimezone: true }),
}, (table) => [
  unique("generation_requests_idempotency_key_unique").on(table.idempotencyKey),
  check("generation_requests_status_valid", sql`${table.status} IN ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'ACKNOWLEDGED')`),
]);
