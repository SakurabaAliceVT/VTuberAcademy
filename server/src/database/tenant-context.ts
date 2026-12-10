const tenantIdBrand: unique symbol = Symbol("TenantId");

/** A tenant identifier created only from authenticated server-side identity. */
export type TenantId = string & { readonly [tenantIdBrand]: true };

export function tenantIdFromAuthenticatedIdentity(value: string): TenantId {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("Authenticated identity did not contain a valid academy id");
  }
  return value.toLowerCase() as TenantId;
}
