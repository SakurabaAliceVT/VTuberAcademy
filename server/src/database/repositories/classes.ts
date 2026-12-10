import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "../schema.js";
import type { TenantId } from "../tenant-context.js";

export class ClassRepository {
  constructor(private readonly db: NodePgDatabase<typeof schema>) {}

  /** Tenant predicate is mandatory even though the database also has composite tenant FKs. */
  async findById(tenantId: TenantId, classId: string) {
    const [row] = await this.db.select().from(schema.classes).where(and(
      eq(schema.classes.academyId, tenantId),
      eq(schema.classes.id, classId),
    )).limit(1);
    return row ?? null;
  }
}
