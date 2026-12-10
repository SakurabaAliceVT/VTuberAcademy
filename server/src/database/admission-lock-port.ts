import type { TenantId } from "./tenant-context.js";

export interface AdmissionLockPort {
  lockAcademy(academyId: TenantId): Promise<boolean>;
  lockGrade(academyId: TenantId, gradeId: string): Promise<boolean>;
  lockClass(academyId: TenantId, classId: string): Promise<{ gradeId: string } | null>;
  lockSlot(academyId: TenantId, slotId: string): Promise<{ classId: string } | null>;
}

export interface AdmissionLockTarget {
  readonly gradeId: string;
  readonly classId: string;
  readonly slotIds: readonly string[];
}

export class AdmissionTargetNotFoundError extends Error {
  constructor() {
    super("Admission target is no longer available");
    this.name = "AdmissionTargetNotFoundError";
  }
}

/** Acquire locks in the project-wide order, sorting multiple seats to avoid lock-order cycles. */
export async function withAdmissionTargetLocks<T>(
  port: AdmissionLockPort,
  academyId: TenantId,
  target: AdmissionLockTarget,
  operation: () => Promise<T>,
): Promise<T> {
  if (target.slotIds.length === 0 || new Set(target.slotIds).size !== target.slotIds.length) {
    throw new Error("Admission target must contain distinct slot ids");
  }
  if (!await port.lockAcademy(academyId)) throw new AdmissionTargetNotFoundError();
  if (!await port.lockGrade(academyId, target.gradeId)) throw new AdmissionTargetNotFoundError();

  const classRow = await port.lockClass(academyId, target.classId);
  if (!classRow || classRow.gradeId !== target.gradeId) throw new AdmissionTargetNotFoundError();

  for (const slotId of [...target.slotIds].sort((a, b) => a < b ? -1 : a > b ? 1 : 0)) {
    // eslint-disable-next-line no-await-in-loop -- acquiring ordered row locks concurrently would break the global lock order.
    const slotRow = await port.lockSlot(academyId, slotId);
    if (!slotRow || slotRow.classId !== target.classId) throw new AdmissionTargetNotFoundError();
  }
  return operation();
}
