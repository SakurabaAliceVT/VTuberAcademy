import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "./api-errors.js";
import { createApp } from "./app.js";
import { requestIdMiddleware } from "./request-id.js";

describe("academy-server HTTP boundary", () => {
  it("returns a minimal liveness response without exposing internals", async () => {
    const response = await request(createApp()).get("/healthz");

    expect(response.status).toBe(200);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns a request ID and the shared error envelope for unknown paths", async () => {
    const response = await request(createApp()).get("/api/v1/not-implemented");

    expect(response.status).toBe(404);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.body).toMatchObject({
      code: "NOT_FOUND",
      message: "The requested resource was not found."
    });
    expect(response.body.requestId).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it("does not expose internal errors from a failed handler", async () => {
    const failingApp = express();
    failingApp.use(requestIdMiddleware);
    failingApp.get("/failure", () => {
      throw new Error("sensitive internal detail");
    });
    failingApp.use(errorHandler);

    const response = await request(failingApp).get("/failure");

    expect(response.status).toBe(500);
    expect(response.body).toMatchObject({
      code: "INTERNAL_ERROR",
      message: "An internal error occurred."
    });
    expect(response.body.requestId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(JSON.stringify(response.body)).not.toContain("sensitive internal detail");
  });

  it("delegates errors after response headers have been sent", () => {
    const next = vi.fn();
    const error = new Error("stream failed");

    errorHandler(
      error,
      {} as never,
      { headersSent: true } as never,
      next
    );

    expect(next).toHaveBeenCalledExactlyOnceWith(error);
  });
});
