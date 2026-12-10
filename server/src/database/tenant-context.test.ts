import { describe, expect, it } from "vitest";
import { tenantIdFromAuthenticatedIdentity } from "./tenant-context.js";

describe("tenantIdFromAuthenticatedIdentity", () => {
  it("normalizes a UUID from authenticated identity", () => {
    expect(tenantIdFromAuthenticatedIdentity("A0B1C2D3-E4F5-4678-9ABC-DEF012345678"))
      .toBe("a0b1c2d3-e4f5-4678-9abc-def012345678");
  });

  it("rejects non-UUID or untrusted-shaped identifiers", () => {
    expect(() => tenantIdFromAuthenticatedIdentity("other-academy"))
      .toThrow("Authenticated identity did not contain a valid academy id");
  });
});
