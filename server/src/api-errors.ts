import type { ApiErrorResponse } from "@vtuber-academy/api-contracts";
import type { ErrorRequestHandler, Request, Response } from "express";
import type { RequestLocals } from "./request-id.js";

export type ApiResponse = Response<ApiErrorResponse, RequestLocals>;

export function notFoundHandler(_request: Request, response: ApiResponse): void {
  response.setHeader("Cache-Control", "no-store");
  response.status(404).json({
    code: "NOT_FOUND",
    message: "The requested resource was not found.",
    requestId: response.locals.requestId
  });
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
  apiResponse.status(500).json({
    code: "INTERNAL_ERROR",
    message: "An internal error occurred.",
    requestId: apiResponse.locals.requestId
  });
};
