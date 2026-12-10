import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { errorHandler } from "./api-errors.js";
import { requestIdMiddleware } from "./request-id.js";
import { validateJsonBody } from "./request-validation.js";

interface AdmissionBody {
  readonly platform: string;
  readonly listenerId: string;
}

const admissionSchema = {
  type: "object",
  properties: {
    platform: { type: "string", minLength: 1 },
    listenerId: { type: "string", minLength: 1 }
  },
  required: ["platform", "listenerId"],
  additionalProperties: false
} as const;

function createValidationApp() {
  const app = express();
  app.use(express.json());
  app.use(requestIdMiddleware);
  app.post("/api/v1/validation-test", validateJsonBody<AdmissionBody>(admissionSchema), (req, res) => {
    res.status(200).json({ accepted: true, body: req.body });
  });
  app.use(errorHandler);
  return app;
}

describe("JSON request validation", () => {
  it("passes a body matching its schema", async () => {
    const response = await request(createValidationApp())
      .post("/api/v1/validation-test")
      .send({ platform: "example", listenerId: "listener-1" });

    expect(response.status).toBe(200);
    expect(response.body.accepted).toBe(true);
  });

  it("returns the shared 400 envelope without echoing rejected values", async () => {
    const response = await request(createValidationApp())
      .post("/api/v1/validation-test")
      .send({ platform: "example", listenerId: "private-listener-value", extra: "secret" });

    expect(response.status).toBe(400);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.body).toMatchObject({
      code: "INVALID_REQUEST",
      message: "The request does not match the expected format."
    });
    expect(response.body.requestId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(JSON.stringify(response.body)).not.toContain("private-listener-value");
    expect(JSON.stringify(response.body)).not.toContain("secret");
  });

  it("returns a shared 400 response for malformed JSON", async () => {
    const response = await request(createValidationApp())
      .post("/api/v1/validation-test")
      .set("Content-Type", "application/json")
      .send('{"platform":');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      code: "INVALID_JSON",
      message: "The request body is not valid JSON."
    });
    expect(JSON.stringify(response.body)).not.toContain("platform");
  });
});
