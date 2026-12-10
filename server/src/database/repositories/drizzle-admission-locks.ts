import { sql } from "drizzle-orm";
import type { AcademyTransaction } from "../transaction.js";
import type { AdmissionLockPort } from "../admission-lock-port.js";
import type { TenantId } from "../tenant-context.js";

export class DrizzleAdmissionLockAdapter implements AdmissionLockPort {
  constructor(private readonly transaction: AcademyTransaction) {}

  async lockAcademy(academyId: TenantId): Promise<boolean> {
    const result = await this.transaction.execute(sql`
      SELECT id FROM academies WHERE id = ${academyId} FOR UPDATE
    `);
    return result.rows.length === 1;
  }

  async lockGrade(academyId: TenantId, gradeId: string): Promise<boolean> {
    const result = await this.transaction.execute(sql`
      SELECT id FROM grades WHERE academy_id = ${academyId} AND id = ${gradeId} FOR UPDATE
    `);
    return result.rows.length === 1;
  }

  async lockClass(academyId: TenantId, classId: string): Promise<{ gradeId: string } | null> {
    const result = await this.transaction.execute(sql`
      SELECT grade_id FROM classes WHERE academy_id = ${academyId} AND id = ${classId} FOR UPDATE
    `);
    const row = result.rows[0] as { grade_id: string } | undefined;
    return row ? { gradeId: row.grade_id } : null;
  }

  async lockSlot(academyId: TenantId, slotId: string): Promise<{ classId: string } | null> {
    const result = await this.transaction.execute(sql`
      SELECT class_id FROM slots WHERE academy_id = ${academyId} AND id = ${slotId} FOR UPDATE
    `);
    const row = result.rows[0] as { class_id: string } | undefined;
    return row ? { classId: row.class_id } : null;
  }
}
