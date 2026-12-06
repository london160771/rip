import { describe, expect, it, vi } from "vitest";
import { isAllowedRoute } from "../src/jupiter/endpoints.js";
import { createFixtureClient, loadFixtureEvents } from "../src/jupiter/fixtureClient.js";
import { createJupiterClient } from "../src/jupiter/jupiterClient.js";

const recordedEvents = loadFixtureEvents();

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function recordingFetch(responder) {
  const calls = [];
  const fetchImpl = vi.fn(async (url, init) => {
    calls.push({ method: init.method, url: new URL(url), headers: init.headers, body: init.body });
    return responder(calls.length);
  });
  return { calls, fetchImpl };
}

describe("Jupiter client", () => {
  it("sends the API key and returns recorded events", async () => {
    const { calls, fetchImpl } = recordingFetch(() => jsonResponse(recordedEvents));
    const client = createJupiterClient({ apiKey: "test-key", fetchImpl });
    const result = await client.listEvents();
    expect(result.data.length).toBe(recordedEvents.data.length);
    expect(calls[0].headers["x-api-key"]).toBe("test-key");
    expect(calls[0].url.pathname).toBe("/prediction/v1/events");
    expect(calls[0].url.searchParams.get("includeMarkets")).toBe("true");
  });

  it("calls only the INV-7 endpoints", async () => {
    const { calls, fetchImpl } = recordingFetch(() => jsonResponse({}));
    const client = createJupiterClient({ apiKey: "k", fetchImpl });
    await client.listEvents();
    await client.getMarket("POLY-1");
    await client.createOrder({ marketId: "POLY-1" });
    await client.getOrderStatus("Order1");
    await client.getPositions("Owner1");
    await client.closePosition("Pos1");
    await client.claimPosition("Pos1");
    expect(calls).toHaveLength(7);
    for (const call of calls) {
      const path = call.url.pathname.replace("/prediction/v1", "");
      expect(isAllowedRoute(call.method, path)).toBe(true);
    }
  });

  it("rejects routes outside the allowlist", () => {
    expect(isAllowedRoute("GET", "/orders")).toBe(false);
    expect(isAllowedRoute("POST", "/markets/x")).toBe(false);
  });

  it("maps a non-2xx answer to upstream_unavailable", async () => {
    const { fetchImpl } = recordingFetch(() => jsonResponse({ error: "down" }, 500));
    const client = createJupiterClient({ apiKey: "k", fetchImpl });
    await expect(client.getMarket("x")).rejects.toMatchObject({ code: "upstream_unavailable", retryable: true });
  });

  it("retries a GET once on a network error", async () => {
    const { calls, fetchImpl } = recordingFetch((count) => {
      if (count === 1) throw new TypeError("network down");
      return jsonResponse({ marketId: "x" });
    });
    const client = createJupiterClient({ apiKey: "k", fetchImpl });
    await expect(client.getMarket("x")).resolves.toEqual({ marketId: "x" });
    expect(calls).toHaveLength(2);
  });

  it("never retries POST /orders", async () => {
    const { calls, fetchImpl } = recordingFetch(() => {
      throw new TypeError("network down");
    });
    const client = createJupiterClient({ apiKey: "k", fetchImpl });
    await expect(client.createOrder({})).rejects.toMatchObject({ code: "upstream_unavailable" });
    expect(calls).toHaveLength(1);
  });

  it("times out to upstream_unavailable", async () => {
    const fetchImpl = (_url, init) =>
      new Promise((_resolve, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason)));
    const client = createJupiterClient({ apiKey: "k", fetchImpl, timeoutMs: 5 });
    await expect(client.getMarket("x")).rejects.toMatchObject({ code: "upstream_unavailable" });
  });
});

describe("fixture client (DEMO MODE)", () => {
  it("serves at least 20 markets with mixed rarities", async () => {
    const client = createFixtureClient();
    const events = await client.listEvents();
    const prices = events.data.flatMap((event) => event.markets).filter((m) => m.status === "open").map((m) => m.pricing.buyYesPriceUsd);
    expect(prices.length).toBeGreaterThanOrEqual(20);
    expect(prices.some((p) => p >= 700_000)).toBe(true);
    expect(prices.some((p) => p >= 300_000 && p < 700_000)).toBe(true);
    expect(prices.some((p) => p < 300_000)).toBe(true);
  });

  it("finds a market by id and reports unknown ids", async () => {
    const client = createFixtureClient();
    const first = recordedEvents.data[0].markets[0];
    await expect(client.getMarket(first.marketId)).resolves.toEqual(first);
    await expect(client.getMarket("nope")).rejects.toMatchObject({ code: "not_found" });
  });
});
