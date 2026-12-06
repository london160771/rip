import { afterEach, describe, expect, it, vi } from "vitest";
import { pollOrderStatus } from "../src/wallet/pollOrder.js";

function answer(body, ok = true) {
  return { ok, json: async () => body };
}

afterEach(() => vi.unstubAllGlobals());

describe("pollOrderStatus (FR-BET-002, INV-5)", () => {
  it("returns filled only when the server says filled", async () => {
    const replies = [answer({ status: "pending" }), answer({ status: "pending" }), answer({ status: "filled" })];
    vi.stubGlobal("fetch", vi.fn(async () => replies.shift()));
    expect(await pollOrderStatus({ token: "t", orderPubkey: "o", intervalMs: 1, limitMs: 10 })).toBe("filled");
  });

  it("returns unknown, never filled, when time runs out", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => answer({ status: "pending" })));
    expect(await pollOrderStatus({ token: "t", orderPubkey: "o", intervalMs: 1, limitMs: 5 })).toBe("unknown");
  });

  it("returns unknown on order_unknown", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => answer({ code: "order_unknown", retryable: true }, false)));
    expect(await pollOrderStatus({ token: "t", orderPubkey: "o", intervalMs: 1, limitMs: 10 })).toBe("unknown");
  });

  it("reports failed orders", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => answer({ status: "failed" })));
    expect(await pollOrderStatus({ token: "t", orderPubkey: "o", intervalMs: 1, limitMs: 10 })).toBe("failed");
  });
});
