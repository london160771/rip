import { describe, expect, it } from "vitest";
import { payoutMicro, priceInCents, usdTextToMicro } from "../src/money.js";

describe("client money helpers", () => {
  it("reads dollar text into micro-units without floats", () => {
    expect(usdTextToMicro("5")).toBe(5_000_000);
    expect(usdTextToMicro("$12.5")).toBe(12_500_000);
    expect(usdTextToMicro("4.99")).toBe(4_990_000);
    expect(usdTextToMicro("abc")).toBeNull();
    expect(usdTextToMicro("1.234")).toBeNull();
  });

  it("matches the server payout math", () => {
    expect(payoutMicro(5_000_000, 230_000)).toBe(21_739_130);
    expect(payoutMicro(0, 230_000)).toBe(0);
  });

  it("shows prices in cents", () => {
    expect(priceInCents(542_000)).toBe("54¢");
  });
});
