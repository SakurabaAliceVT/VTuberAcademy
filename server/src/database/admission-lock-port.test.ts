import { describe, expect, it } from "vitest";
import {
  AdmissionTargetNotFoundError,
  withAdmissionTargetLocks,
  type AdmissionLockPort,
} from "./admission-lock-port.js";
import { tenantIdFromAuthenticatedIdentity } from "./tenant-context.js";

const academyId = tenantIdFromAuthenticatedIdentity("00000000-0000-4000-8000-000000000001");

function fakePort(calls: string[], missing?: string): AdmissionLockPort {
  return {
    async lockAcademy(id) { calls.push(`academy:${id}`); return missing !== "academy"; },
    async lockGrade(_id, gradeId) { calls.push(`grade:${gradeId}`); return missing !== "grade"; },
    async lockClass(_id, classId) { calls.push(`class:${classId}`); return missing === "wrong-grade" ? { gradeId: "other" } : { gradeId: "grade-1" }; },
    async lockSlot(_id, slotId) { calls.push(`slot:${slotId}`); return missing === slotId ? null : { classId: "class-1" }; },
  };
}

describe("withAdmissionTargetLocks", () => {
  it("locks academy, grade, class, and slots in order with sorted slot ids", async () => {
    const calls: string[] = [];
    await withAdmissionTargetLocks(fakePort(calls), academyId, {
      gradeId: "grade-1", classId: "class-1", slotIds: ["slot-b", "slot-a"],
    }, async () => { calls.push("operation"); });

    expect(calls).toEqual([
      `academy:${academyId}`, "grade:grade-1", "class:class-1", "slot:slot-a", "slot:slot-b", "operation",
    ]);
  });

  it("stops before business logic when a tenant row or relationship is missing", async () => {
    const calls: string[] = [];
    await expect(withAdmissionTargetLocks(fakePort(calls, "wrong-grade"), academyId, {
      gradeId: "grade-1", classId: "class-1", slotIds: ["slot-a"],
    }, async () => "must not run")).rejects.toBeInstanceOf(AdmissionTargetNotFoundError);
    expect(calls).toEqual([`academy:${academyId}`, "grade:grade-1", "class:class-1"]);
  });

  it("rejects an empty or duplicate seat list before taking locks", async () => {
    const calls: string[] = [];
    const port = fakePort(calls);
    await expect(withAdmissionTargetLocks(port, academyId, { gradeId: "g", classId: "c", slotIds: [] }, async () => {}))
      .rejects.toThrow("distinct slot ids");
    await expect(withAdmissionTargetLocks(port, academyId, { gradeId: "g", classId: "c", slotIds: ["s", "s"] }, async () => {}))
      .rejects.toThrow("distinct slot ids");
    expect(calls).toEqual([]);
  });
});
