import { describe, expect, it } from "vitest";
import { createHarness } from "./appHarness.js";
import { API_RATE_LIMIT } from "../src/config.js";

describe("GET /health", () => {
  it("reports demo mode without a Jupiter key", async () => {
    const response = await createHarness().api().get("/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true, mode: "demo" });
  });

  it("reports real mode with a Jupiter key", async () => {
    const response = await createHarness({ envSource: { JUPITER_API_KEY: "x" } }).api().get("/health");
    expect(response.body.mode).toBe("real");
  });

  it("answers unknown routes with a structured error", async () => {
    const response = await createHarness().api().get("/nope");
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ code: "not_found", message: "Not found.", retryable: false, nextAction: "Go back." });
  });
});

describe("API rate limit", () => {
  it("answers rate_limited after too many requests from one IP", async () => {
    const harness = createHarness();
    let last;
    for (let index = 0; index <= API_RATE_LIMIT.limit; index += 1) {
      last = await harness.api().get("/v1/leaderboard-missing").set("x-forwarded-for", "41.58.0.9");
    }
    expect(last.body.code).toBe("rate_limited");
  });
});
