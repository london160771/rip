import { describe, expect, it } from "vitest";
import { createUsdcBalanceReader } from "../src/solana/usdcBalance.js";

function rpc(payload) {
  return async () => new Response(JSON.stringify(payload));
}

describe("USDC balance via RPC", () => {
  it("adds up every USDC account of the wallet", async () => {
    const accounts = ["3000000", "2500000"].map((amount) => ({ account: { data: { parsed: { info: { tokenAmount: { amount } } } } } }));
    const read = createUsdcBalanceReader({ rpcUrl: "https://rpc.test", fetchImpl: rpc({ result: { value: accounts } }) });
    expect(await read("W")).toBe(5_500_000);
  });

  it("is zero with no USDC account", async () => {
    const read = createUsdcBalanceReader({ rpcUrl: "https://rpc.test", fetchImpl: rpc({ result: { value: [] } }) });
    expect(await read("W")).toBe(0);
  });

  it("fails closed when the RPC errors", async () => {
    const read = createUsdcBalanceReader({ rpcUrl: "https://rpc.test", fetchImpl: rpc({ error: { message: "nope" } }) });
    await expect(read("W")).rejects.toMatchObject({ code: "upstream_unavailable" });
  });
});
