import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { TenantId } from "./tenant-context.js";
import * as schema from "./schema.js";

export type AcademyTransaction = Parameters<Parameters<NodePgDatabase<typeof schema>["transaction"]>[0]>[0];

export function withAcademyTransaction<T>(
  db: NodePgDatabase<typeof schema>,
  tenantId: TenantId,
  operation: (transaction: AcademyTransaction) => Promise<T>,
): Promise<T> {
  // tenantId is accepted from trusted middleware/application context, never from request input.
  // `set_config(..., true)` scopes the context to this transaction and is safe with pooled sessions.
  return db.transaction(async (transaction) => {
    await transaction.execute(sql`select set_config('app.academy_id', ${tenantId}, true)`);
    return operation(transaction);
  });
}
