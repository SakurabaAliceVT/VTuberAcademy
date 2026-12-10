import express, { type Express } from "express";

export interface LivenessResponse {
  status: "ok";
}

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.get("/healthz", (_request, response) => {
    response.setHeader("Cache-Control", "no-store");
    const result: LivenessResponse = { status: "ok" };
    response.status(200).json(result);
  });
  return app;
}
