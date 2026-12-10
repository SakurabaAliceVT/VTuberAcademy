import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export interface RequestLocals {
  requestId: string;
}

export function requestIdMiddleware(
  _request: Request,
  response: Response<unknown, RequestLocals>,
  next: NextFunction
): void {
  response.locals.requestId = randomUUID();
  next();
}
