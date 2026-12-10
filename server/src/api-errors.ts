import type { ApiErrorResponse } from "@vtuber-academy/api-contracts";
import type { ErrorRequestHandler, Request, Response } from "express";
import type { RequestLocals } from "./request-id.js";
import { InvalidRequestError } from "./request-validation.js";

export type ApiResponse = Response<ApiErrorResponse, RequestLocals>;

export function notFoundHandler(_request: Request, response: ApiResponse): void {
  response.setHeader("Cache-Control", "no-store");
  response.status(404).json({
    code: "NOT_FOUND",
    message: "The requested resource was not found.",
    requestId: response.locals.requestId
  });
}

function isJsonParseError(error: unknown): error is SyntaxError & { readonly type: "entity.parse.failed" } {
  return (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}

export const errorHandler: ErrorRequestHandler<unknown, ApiErrorResponse, unknown, unknown, RequestLocals> = (
  error,
  _request,
  response,
  next
): void => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const apiResponse = response as ApiResponse;
  apiResponse.setHeader("Cache-Control", "no-store");
  if (isJsonParseError(error)) {
    apiResponse.status(400).json({
      code: "INVALID_JSON",
      message: "The request body is not valid JSON.",
      requestId: apiResponse.locals.requestId
    });
    return;
  }
  if (error instanceof InvalidRequestError) {
    apiResponse.status(400).json({
      code: error.code,
      message: error.message,
      requestId: apiResponse.locals.requestId,
      fieldErrors: error.fieldErrors
    });
    return;
  }
  apiResponse.status(500).json({
    code: "INTERNAL_ERROR",
    message: "An internal error occurred.",
    requestId: apiResponse.locals.requestId
  });
};
