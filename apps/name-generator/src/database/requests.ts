import { sql } from "drizzle-orm";
import type { GeneratorDatabase } from "./connection.js";

export async function claimGenerationRequest(database: GeneratorDatabase, leaseSeconds: number) {
  if (!Number.isSafeInteger(leaseSeconds) || leaseSeconds < 1) throw new Error("leaseSeconds must be a positive integer");
  return database.db.transaction(async (transaction) => {
    const rows = await transaction.execute(sql`
      UPDATE generation_requests
      SET status = 'RUNNING', lease_until = now() + (${leaseSeconds} * interval '1 second')
      WHERE id = (
        SELECT id FROM generation_requests
        WHERE status = 'PENDING' OR (status = 'RUNNING' AND lease_until < now())
        ORDER BY created_at, id
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      )
      RETURNING id, idempotency_key, request_hash, input, lease_until
    `);
    return rows.rows[0] ?? null;
  });
}
