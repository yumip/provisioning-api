import { describe, expect, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/server";

const AUTH = { "x-api-key": "dev-placeholder-api-key" };

const basePayload = {
  requestor: "engineer@example.com",
  environment: "dev",
  workloadName: "my-service",
  components: ["compute", "storage"],
};

describe("POST /api/provision", () => {
  test("successful POST returns 201 and requestId", async () => {
    const res = await request(app)
      .post("/api/provision")
      .set(AUTH)
      .send({ ...basePayload, idempotencyKey: "key-success-1" });

    expect(res.status).toBe(201);
    expect(typeof res.body.requestId).toBe("string");
    expect(res.body.status).toBe("RECEIVED");
  });

  test("idempotent retry with same payload returns same requestId and does not create duplicates", async () => {
    const payload = { ...basePayload, idempotencyKey: "key-idempotent-1" };

    const first = await request(app)
      .post("/api/provision")
      .set(AUTH)
      .send(payload);
    const second = await request(app)
      .post("/api/provision")
      .set(AUTH)
      .send(payload);

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.requestId).toBe(first.body.requestId);
  });

  test("same idempotencyKey with different payload returns 409", async () => {
    const key = "key-conflict-1";

    await request(app)
      .post("/api/provision")
      .set(AUTH)
      .send({ ...basePayload, idempotencyKey: key });

    const res = await request(app)
      .post("/api/provision")
      .set(AUTH)
      .send({
        ...basePayload,
        idempotencyKey: key,
        workloadName: "different-name",
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  test("prod request missing key-vault returns 400", async () => {
    const res = await request(app)
      .post("/api/provision")
      .set(AUTH)
      .send({
        ...basePayload,
        idempotencyKey: "key-prod-1",
        environment: "prod",
        components: ["compute"],
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/key-vault/);
  });
});

describe("GET /api/provision/:requestId", () => {
  test("GET unknown requestId returns 404", async () => {
    const res = await request(app)
      .get("/api/provision/00000000-0000-0000-0000-000000000000")
      .set(AUTH);

    expect(res.status).toBe(404);
  });
});
