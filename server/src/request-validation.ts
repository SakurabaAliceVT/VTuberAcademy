import { Ajv, type JSONSchemaType } from "ajv";
import type { RequestHandler } from "express";

const ajv = new Ajv({ allErrors: true, strict: true });

export class InvalidRequestError extends Error {
  readonly code = "INVALID_REQUEST";
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(fieldErrors: Readonly<Record<string, string>>) {
    super("The request does not match the expected format.");
    this.name = "InvalidRequestError";
    this.fieldErrors = fieldErrors;
  }
}

/** Validate an Express JSON body without retaining or logging invalid input values. */
export function validateJsonBody<T>(schema: JSONSchemaType<T>): RequestHandler {
  const validate = ajv.compile(schema);
  return (request, _response, next): void => {
    if (validate(request.body)) {
      next();
      return;
    }

    const fieldErrors: Record<string, string> = {};
    for (const error of validate.errors ?? []) {
      const missingProperty =
        typeof error.params.missingProperty === "string" ? error.params.missingProperty : undefined;
      const field = `${error.instancePath}${missingProperty === undefined ? "" : `/${missingProperty}`}` || "/";
      fieldErrors[field] = error.message ?? "Invalid value.";
    }
    next(new InvalidRequestError(fieldErrors));
  };
}
