import express, { type Express } from "express";
import { errorHandler, notFoundHandler } from "./api-errors.js";
import { requestIdMiddleware } from "./request-id.js";

export interface LivenessResponse {
  status: "ok";
}

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestIdMiddleware);
  app.get("/healthz", (_request, response) => {
    response.setHeader("Cache-Control", "no-store");
    const result: LivenessResponse = { status: "ok" };
    response.status(200).json(result);
  });
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
