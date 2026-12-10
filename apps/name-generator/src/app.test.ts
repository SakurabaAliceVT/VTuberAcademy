import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";

describe("name-generator liveness", () => {
  it("returns a minimal liveness response without exposing internals", async () => {
    const response = await request(createApp()).get("/healthz");

    expect(response.status).toBe(200);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.body).toEqual({ status: "ok" });
  });
});
