import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { readEnv } from "../src/env.js";

const silentLogger = { error() {}, info() {} };

describe("GET /health", () => {
  it("reports demo mode without a Jupiter key", async () => {
    const app = createApp({ env: readEnv({}), logger: silentLogger });
    const response = await request(app).get("/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true, mode: "demo" });
  });

  it("reports real mode with a Jupiter key", async () => {
    const app = createApp({ env: readEnv({ JUPITER_API_KEY: "x" }), logger: silentLogger });
    const response = await request(app).get("/health");
    expect(response.body.mode).toBe("real");
  });

  it("answers unknown routes with a structured error", async () => {
    const app = createApp({ env: readEnv({}), logger: silentLogger });
    const response = await request(app).get("/nope");
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ code: "not_found", message: "Not found.", retryable: false, nextAction: "Go back." });
  });
});
